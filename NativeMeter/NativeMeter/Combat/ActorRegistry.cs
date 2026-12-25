using System;
using System.Collections.Generic;
using System.Linq;
using Dalamud.Game.ClientState.Objects.Enums;
using Dalamud.Game.ClientState.Objects.SubKinds;
using Dalamud.Game.ClientState.Objects.Types;
using Dalamud.Plugin.Services;
using FFXIVClientStructs.FFXIV.Client.Game.Group;
using FFXIVClientStructs.FFXIV.Client.Game.Object;
using CsBattleChara = FFXIVClientStructs.FFXIV.Client.Game.Character.BattleChara;
using CsObjectKind = FFXIVClientStructs.FFXIV.Client.Game.Object.ObjectKind;
using ObjectKind = Dalamud.Game.ClientState.Objects.Enums.ObjectKind;
using CsSubKind = FFXIVClientStructs.FFXIV.Client.Game.Object.BattleNpcSubKind;

namespace NativeMeter.Combat;

/// <summary>
/// Entity id → combatant info, owner mapping (pets, summons, chocobo → owner) and party membership.
/// Lookups that touch the object table only run on the framework thread; elsewhere the cache is used.
/// Emits <see cref="CombatantSeen"/> before any event that references a new or changed entity.
/// </summary>
internal sealed unsafe class ActorRegistry {
    private static readonly TimeSpan NpcRefresh = TimeSpan.FromSeconds(2);

    private readonly IObjectTable objectTable;
    private readonly IPartyList partyList;
    private readonly IFramework framework;
    private readonly Action<CombatEvent> enqueue;
    private readonly Func<long> nextSequence;
    private readonly Func<bool> isPvP;

    private readonly object gate = new();
    private readonly Dictionary<uint, Entry> known = [];
    private HashSet<uint> party = [];
    // Alliance party per player: 1 = mine, 2+ = the other parties (from GroupManager, refreshed with the party).
    private Dictionary<uint, int> groupOf = [];
    private uint localPlayerId;

    private sealed record Entry(CombatantSeen Info, DateTime CheckedUtc);

    public ActorRegistry(IObjectTable objectTable, IPartyList partyList, IFramework framework, Action<CombatEvent> enqueue, Func<long> nextSequence, Func<bool> isPvP) {
        this.isPvP = isPvP;
        this.objectTable = objectTable;
        this.partyList = partyList;
        this.framework = framework;
        this.enqueue = enqueue;
        this.nextSequence = nextSequence;
    }

    public uint LocalPlayerId => localPlayerId;

    public IReadOnlyCollection<uint> PartyIds {
        get { lock (gate) return party; }
    }

    public bool IsPartyMember(uint id) {
        lock (gate) return party.Contains(id);
    }

    /// <summary>In the party or any alliance party.</summary>
    public bool IsGroupMember(uint id) {
        lock (gate) return party.Contains(id) || groupOf.ContainsKey(id);
    }

    /// <summary>Owner of a pet/summon (followed up to two levels), else the id itself.</summary>
    public uint OwnerOf(uint entityId) {
        if (!EntityIds.IsValid(entityId)) return entityId;
        var info = Ensure(entityId);
        return info?.OwnerEntityId ?? entityId;
    }

    /// <summary>Kind of a known entity (Other when unknown).</summary>
    public CombatantKind KindOf(uint entityId) {
        lock (gate) return known.TryGetValue(entityId, out var e) ? e.Info.Kind : CombatantKind.Other;
    }

    /// <summary>
    /// Returns the entity's info, creating or refreshing it from the object table when on the
    /// framework thread. A new or changed entry is enqueued as <see cref="CombatantSeen"/>.
    /// </summary>
    public CombatantSeen? Ensure(uint entityId, GameObject* hint = null) {
        if (!EntityIds.IsValid(entityId)) return null;

        Entry? cached;
        lock (gate) known.TryGetValue(entityId, out cached);

        var now = DateTime.UtcNow;
        var needsLookup = cached is null
            || (cached.Info.Kind != CombatantKind.Player && now - cached.CheckedUtc > NpcRefresh);
        if (!needsLookup || !framework.IsInFrameworkUpdateThread) return cached?.Info;

        var fresh = Build(entityId, hint, now);
        if (fresh is null) return cached?.Info;

        lock (gate) known[entityId] = new Entry(fresh, now);
        if (cached is null || !SameIdentity(cached.Info, fresh)) enqueue(fresh);
        return fresh;
    }

    /// <summary>Re-reads the party list and local player (framework thread, about once a second).</summary>
    public void RefreshParty() {
        var local = objectTable.LocalPlayer;
        localPlayerId = local?.EntityId ?? 0;

        var ids = new HashSet<uint>();
        foreach (var member in partyList) {
            if (EntityIds.IsValid(member.EntityId)) ids.Add(member.EntityId);
        }
        if (localPlayerId != 0) ids.Add(localPlayerId);

        var groups = ReadGroups(ids);

        bool changed;
        lock (gate) {
            changed = !ids.SetEquals(party) || !SameGroups(groups, groupOf);
            party = ids;
            groupOf = groups;
        }

        // Re-check party members so job changes and membership show up in CombatantSeen.
        foreach (var id in ids) Recheck(id);
        if (changed) {
            List<uint> stale;
            lock (gate) stale = [.. known.Keys];
            foreach (var id in stale) {
                lock (gate) {
                    if (!known.TryGetValue(id, out var e) || e.Info.Kind != CombatantKind.Player) continue;
                    if (e.Info.IsPartyMember == ids.Contains(id) && e.Info.Group == groups.GetValueOrDefault(id)) continue;
                }
                Recheck(id);
            }
        }
    }

    /// <summary>
    /// Party (group 1) plus, in an alliance, every other party's members: 2 + slot / party size. Party size is
    /// 8 (3 x 8) or 4 (small-group alliances). Plain reads of GroupManager memory, no game calls.
    /// </summary>
    private static Dictionary<uint, int> ReadGroups(HashSet<uint> partyIds) {
        var groups = new Dictionary<uint, int>();
        foreach (var id in partyIds) groups[id] = 1;
        var manager = GroupManager.Instance();
        if (manager is null) return groups;
        ref var main = ref manager->MainGroup;
        if (!main.IsAlliance) return groups;
        var perParty = main.IsSmallGroupAlliance ? 4 : 8;
        var members = main.AllianceMembers;
        for (var slot = 0; slot < members.Length; slot++) {
            var id = members[slot].EntityId;
            if (EntityIds.IsValid(id) && !groups.ContainsKey(id)) groups[id] = 2 + slot / perParty;
        }
        return groups;
    }

    private static bool SameGroups(Dictionary<uint, int> a, Dictionary<uint, int> b) =>
        a.Count == b.Count && a.All(kv => b.TryGetValue(kv.Key, out var g) && g == kv.Value);

    /// <summary>Forces a lookup for one entity (framework thread).</summary>
    public void Recheck(uint entityId) {
        if (!EntityIds.IsValid(entityId) || !framework.IsInFrameworkUpdateThread) return;
        var now = DateTime.UtcNow;
        var fresh = Build(entityId, null, now);
        if (fresh is null) return;
        CombatantSeen? old;
        lock (gate) {
            old = known.TryGetValue(entityId, out var e) ? e.Info : null;
            known[entityId] = new Entry(fresh, now);
        }
        if (old is null || !SameIdentity(old, fresh)) enqueue(fresh);
    }

    public void Clear() {
        lock (gate) known.Clear();
    }

    private static bool SameIdentity(CombatantSeen a, CombatantSeen b) =>
        a.OwnerEntityId == b.OwnerEntityId && a.Name == b.Name && a.Kind == b.Kind && a.ClassJobId == b.ClassJobId
        && a.Level == b.Level && a.IsPartyMember == b.IsPartyMember && a.IsLocalPlayer == b.IsLocalPlayer
        && a.Team == b.Team && a.Group == b.Group;

    private CombatantSeen? Build(uint entityId, GameObject* hint, DateTime now) {
        var obj = objectTable.SearchByEntityId(entityId);
        if (obj is null && hint is null) return null;

        string name;
        uint ownerRaw, baseId, classJob = 0, maxHp = 0;
        byte level = 0, subKind;
        CombatantKind kind;
        bool hostile = false;

        if (obj is not null) {
            name = obj.Name.TextValue;
            ownerRaw = obj.OwnerId;
            baseId = obj.BaseId;
            subKind = obj.SubKind;
            if (obj is ICharacter ch) {
                classJob = ch.ClassJob.RowId;
                level = ch.Level;
                maxHp = ch.MaxHp;
                hostile = (ch.StatusFlags & StatusFlags.Hostile) != 0;
            }
            kind = Classify(obj.ObjectKind, subKind, ownerRaw, entityId, hostile);
        } else {
            // Not in the object table (e.g. a pet that just despawned): use the caller's pointer.
            name = hint->NameString;
            ownerRaw = hint->OwnerId;
            baseId = hint->BaseId;
            subKind = hint->SubKind;
            var csKind = hint->ObjectKind;
            kind = csKind switch {
                CsObjectKind.Pc => CombatantKind.Player,
                CsObjectKind.BattleNpc => Classify(ObjectKind.BattleNpc, subKind, ownerRaw, entityId, hostile: true),
                _ => CombatantKind.Other,
            };
        }

        var owner = entityId;
        if (EntityIds.IsValid(ownerRaw) && ownerRaw != entityId) {
            owner = ownerRaw;
            // Summons of summons (rare): follow one more level.
            var parent = objectTable.SearchByEntityId(ownerRaw);
            if (parent is not null && EntityIds.IsValid(parent.OwnerId) && parent.OwnerId != ownerRaw) owner = parent.OwnerId;
        }

        bool isParty;
        int group, ownerGroup;
        lock (gate) {
            // Trust and Duty Support members are a party the game's party list doesn't have.
            isParty = party.Contains(entityId) || (kind == CombatantKind.FriendlyNpc && (CsSubKind)subKind == CsSubKind.NpcPartyMember);
            group = groupOf.GetValueOrDefault(entityId);
            ownerGroup = groupOf.GetValueOrDefault(owner);
        }

        // PvP team: our party/alliance is team 1, every other player (and their pets) an enemy, team 2.
        // Frontline's two enemy companies can't be told apart from here, so they share team 2.
        var team = 0;
        if (isPvP()) {
            var person = kind == CombatantKind.Player ? group : kind is CombatantKind.Pet or CombatantKind.Chocobo ? ownerGroup : -1;
            var isLocal = entityId == localPlayerId || owner == localPlayerId;
            if (person >= 0) team = person > 0 || isLocal ? 1 : 2;
        }

        return new CombatantSeen(
            nextSequence(), now, entityId, owner, name, kind, classJob, level,
            kind == CombatantKind.Player ? 0 : baseId,
            entityId == localPlayerId && localPlayerId != 0,
            isParty, maxHp) {
            Team = team,
            Group = kind == CombatantKind.Player ? group : 0,
        };
    }

    private static CombatantKind Classify(ObjectKind objectKind, byte subKind, uint ownerRaw, uint entityId, bool hostile) {
        if (objectKind == ObjectKind.Pc) return CombatantKind.Player;
        if (objectKind != ObjectKind.BattleNpc) return CombatantKind.Other;

        var hasOwner = EntityIds.IsValid(ownerRaw) && ownerRaw != entityId;
        return (CsSubKind)subKind switch {
            CsSubKind.Buddy => CombatantKind.Chocobo,
            CsSubKind.Pet => CombatantKind.Pet,
            CsSubKind.NpcPartyMember => CombatantKind.FriendlyNpc,
            _ when hasOwner => CombatantKind.Pet,
            CsSubKind.Combatant when hostile => CombatantKind.Enemy,
            CsSubKind.Combatant => CombatantKind.FriendlyNpc,
            CsSubKind.BNpcPart => CombatantKind.Enemy,
            _ => CombatantKind.Other,
        };
    }

    /// <summary>Native BattleChara for an entity, or null (framework thread only).</summary>
    public CsBattleChara* BattleCharaOf(uint entityId) {
        if (!EntityIds.IsValid(entityId) || !framework.IsInFrameworkUpdateThread) return null;
        var obj = objectTable.SearchByEntityId(entityId);
        if (obj is null || obj.Address == nint.Zero) return null;
        return obj.ObjectKind is ObjectKind.Pc or ObjectKind.BattleNpc ? (CsBattleChara*)obj.Address : null;
    }
}
