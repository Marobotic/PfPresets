using System;
using System.Collections.Generic;
using System.Collections.Immutable;
using Dalamud.Game.ClientState.Objects.Enums;
using Dalamud.Game.ClientState.Objects.Types;
using Dalamud.Plugin.Services;
using FFXIVClientStructs.FFXIV.Client.Game;
using CsBattleChara = FFXIVClientStructs.FFXIV.Client.Game.Character.BattleChara;

namespace NativeMeter.Combat;

/// <summary>
/// Polls status lists (party members, their pets, and hostile/combatant NPCs) and turns the
/// differences into <see cref="StatusGained"/>/<see cref="StatusRefreshed"/>/<see cref="StatusLost"/>.
/// Framework thread only. Timing resolution is the poll interval; per-hit exactness comes from the
/// status snapshots on <see cref="ActionResolved"/>/<see cref="DamageDone"/> instead.
/// </summary>
internal sealed unsafe class StatusWatcher {
    private const float RefreshEpsilon = 0.5f;

    private readonly IObjectTable objectTable;
    private readonly ActorRegistry actors;
    private readonly Action<CombatEvent> enqueue;
    private readonly Func<long> nextSequence;

    private readonly Dictionary<uint, Dictionary<(uint Status, uint Source), (ushort Param, float Remaining)>> state = [];
    private readonly HashSet<uint> seenThisPoll = [];

    public StatusWatcher(IObjectTable objectTable, ActorRegistry actors, Action<CombatEvent> enqueue, Func<long> nextSequence) {
        this.objectTable = objectTable;
        this.actors = actors;
        this.enqueue = enqueue;
        this.nextSequence = nextSequence;
    }

    public void Poll() {
        var now = DateTime.UtcNow;
        seenThisPoll.Clear();

        foreach (var obj in objectTable) {
            if (obj is not IBattleChara bc || obj.Address == nint.Zero) continue;
            if (!ShouldWatch(bc)) continue;
            var id = obj.EntityId;
            if (!EntityIds.IsValid(id)) continue;
            seenThisPoll.Add(id);
            Diff(id, &((CsBattleChara*)obj.Address)->StatusManager, now);
        }

        // Actors that left the table: their statuses are gone with them.
        List<uint>? gone = null;
        foreach (var id in state.Keys) {
            if (!seenThisPoll.Contains(id)) (gone ??= []).Add(id);
        }
        if (gone is null) return;
        foreach (var id in gone) {
            foreach (var key in state[id].Keys) {
                enqueue(new StatusLost(nextSequence(), now, id, key.Source, actors.OwnerOf(key.Source), key.Status, StatusLossReason.ActorGone));
            }
            state.Remove(id);
        }
    }

    public void Reset() => state.Clear();

    private bool ShouldWatch(IBattleChara bc) {
        // Party and alliance members (alliance raids give every party its own rDPS).
        if (bc.ObjectKind == ObjectKind.Pc) return actors.IsGroupMember(bc.EntityId);
        if (bc.ObjectKind != ObjectKind.BattleNpc) return false;
        if (EntityIds.IsValid(bc.OwnerId)) return actors.IsGroupMember(bc.OwnerId);
        // Enemies and fighting NPCs; skip townsfolk-type battle NPCs.
        return (bc.StatusFlags & (StatusFlags.Hostile | StatusFlags.InCombat)) != 0
            || bc.SubKind == (byte)FFXIVClientStructs.FFXIV.Client.Game.Object.BattleNpcSubKind.NpcPartyMember;
    }

    private void Diff(uint targetId, StatusManager* sm, DateTime now) {
        if (!state.TryGetValue(targetId, out var previous)) state[targetId] = previous = [];
        var current = new Dictionary<(uint, uint), (ushort, float)>(previous.Count + 4);

        foreach (ref readonly var s in sm->Status) {
            if (s.StatusId == 0) continue;
            var key = ((uint)s.StatusId, s.SourceObject.ObjectId);
            current[key] = (s.Param, s.RemainingTime);
        }

        foreach (var (key, now_) in current) {
            var (param, remaining) = now_;
            if (!previous.TryGetValue(key, out var before)) {
                actors.Ensure(targetId);
                var owner = actors.OwnerOf(key.Item2);
                enqueue(new StatusGained(nextSequence(), now, targetId, key.Item2, owner, key.Item1, param, remaining));
            } else if (param != before.Param || remaining > before.Remaining + RefreshEpsilon) {
                var owner = actors.OwnerOf(key.Item2);
                enqueue(new StatusRefreshed(nextSequence(), now, targetId, key.Item2, owner, key.Item1, param, remaining));
            }
        }

        foreach (var key in previous.Keys) {
            if (!current.ContainsKey(key)) {
                enqueue(new StatusLost(nextSequence(), now, targetId, key.Source, actors.OwnerOf(key.Source), key.Status, StatusLossReason.Removed));
            }
        }

        previous.Clear();
        foreach (var (key, value) in current) previous[key] = value;
    }

    /// <summary>Statuses on a native StatusManager right now (used for per-hit snapshots).</summary>
    public static ImmutableArray<StatusSnapshot> Snapshot(StatusManager* sm) {
        if (sm == null) return [];
        var builder = ImmutableArray.CreateBuilder<StatusSnapshot>();
        foreach (ref readonly var s in sm->Status) {
            if (s.StatusId != 0) builder.Add(new StatusSnapshot(s.StatusId, s.SourceObject.ObjectId, s.Param, s.RemainingTime));
        }
        return builder.ToImmutable();
    }
}
