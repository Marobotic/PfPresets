using System;
using System.Collections.Generic;
using System.Collections.Immutable;
using System.Linq;

namespace NativeMeter.Combat;

public enum ActionKeyKind : byte { Action, DotTick, HotTick }

/// <summary>Per-action breakdown key: an action id, or a status id for DoT/HoT ticks (0 = aggregated tick).</summary>
public readonly record struct ActionKey(ActionKeyKind Kind, uint Id);

public sealed record ActionTotals(
    ActionKey Key, int Hits, long Total, int Crits, int DirectHits, int CritDirectHits, long Max, long Min);

/// <summary>One player's (or friendly NPC's) totals; pets/summons/chocobo are merged into their owner.</summary>
public sealed record CombatantTotals(
    uint EntityId, string Name, uint ClassJobId, CombatantKind Kind, bool IsLocalPlayer, bool IsPartyMember,
    long Damage, double Dps,
    long Healing, double Hps,
    long DamageTaken,
    // Action hits only (DoT ticks have no crit/DH flags).
    int Hits, int Crits, int DirectHits, int CritDirectHits,
    int Deaths,
    ImmutableArray<ActionTotals> DamageActions,
    ImmutableArray<ActionTotals> HealActions) {
    /// <summary>PvP team (0 = PvE, 1 = ours, 2+ = enemy team) and alliance party (0 = none, 1 = mine, 2+ = other party).</summary>
    public int Team { get; init; }
    public int Group { get; init; }

    /// <summary>Players of the other side this one killed (death credit from the packet, else the last hit within 15 s).</summary>
    public int Kos { get; init; }

    public double CritPercent => Hits == 0 ? 0 : 100.0 * Crits / Hits;
    public double DirectHitPercent => Hits == 0 ? 0 : 100.0 * DirectHits / Hits;
    public double CritDirectHitPercent => Hits == 0 ? 0 : 100.0 * CritDirectHits / Hits;
}

public sealed record EncounterSummary(
    int Id,
    string DutyName,
    uint TerritoryId,
    uint ContentFinderConditionId,
    // Enemy that took the most damage (boss name for open-world pulls).
    string? PrimaryTarget,
    DateTime StartUtc,
    DateTime EndUtc,
    bool IsActive,
    EncounterEndReason? EndReason,
    ImmutableArray<CombatantTotals> Combatants,
    // DoT ticks whose source the server did not send; the rDPS engine splits these.
    long UnattributedDotDamage,
    // Statuses already up when the encounter started (pre-pull buffs, food, Medicated...).
    ImmutableArray<StatusGained> InitialStatuses,
    // Every event of the encounter, in order. Empty for live snapshots taken without events.
    ImmutableArray<CombatEvent> Events) {
    public TimeSpan Duration => EndUtc - StartUtc;

    /// <summary>A whole PvP match: both teams' players are in <see cref="Combatants"/>; no events are kept and no rDPS is run.</summary>
    public bool IsPvP { get; init; }

    /// <summary>
    /// The enemy that took the most damage died, and nothing of its side hit us after the last of them fell. A duty with several
    /// bosses says it is completed only once, at the last: this is how the others are known to be kills and not pulls that just stopped.
    /// </summary>
    public bool Killed { get; init; }
}

/// <summary>Zone context the manager stamps on new encounters.</summary>
public readonly record struct ZoneInfo(uint TerritoryId, uint ContentFinderConditionId, string DutyName, bool IsPvP = false);

/// <summary>
/// Splits the event stream into encounters and keeps per-player totals. Not thread-safe: feed it
/// on one thread (the framework thread). Has no game dependencies.
/// </summary>
public sealed class EncounterManager {
    /// <summary>How many past fights keep their raw events, by far the largest part of one. Only /nmeter dump reads them.</summary>
    public const int RawEventsKept = 5;

    private readonly Func<long> nextSequence;
    private readonly TimeSpan outOfCombatGrace;
    private readonly TimeSpan idleTimeout;
    private readonly int maxHistory;
    private readonly bool keepEvents;

    private readonly Dictionary<uint, CombatantSeen> combatants = [];
    private readonly Dictionary<(uint Target, uint Status, uint Source), StatusGained> activeStatuses = [];
    private readonly List<EncounterSummary> history = [];
    private readonly DotShares dots = new();

    private ZoneInfo zone = new(0, 0, string.Empty);
    private LiveEncounter? current;
    private bool inCombat;
    private DateTime? outOfCombatSince;
    private int nextId = 1;

    /// <param name="nextSequence">Sequence source shared with the tracker, so emitted events sort with captured ones.</param>
    /// <param name="outOfCombatGrace">How long the party must be out of combat before the encounter ends.</param>
    /// <param name="idleTimeout">Ends an encounter with no combat activity for this long while not in combat (started by damage only).</param>
    /// <param name="keepEvents">Whether a fight's summary has its raw events.</param>
    public EncounterManager(Func<long> nextSequence, TimeSpan? outOfCombatGrace = null, TimeSpan? idleTimeout = null, int maxHistory = 50, bool keepEvents = true) {
        this.nextSequence = nextSequence;
        this.outOfCombatGrace = outOfCombatGrace ?? TimeSpan.FromSeconds(5);
        this.idleTimeout = idleTimeout ?? TimeSpan.FromSeconds(15);
        this.maxHistory = maxHistory;
        this.keepEvents = keepEvents;
    }

    /// <summary>EncounterStarted / EncounterEnded.</summary>
    public event Action<CombatEvent>? Emitted;

    /// <summary>Raised after an encounter ends, with its final summary (events included).</summary>
    public event Action<EncounterSummary>? EncounterFinished;

    public bool IsActive => current is not null;

    /// <summary>Past encounters, oldest first (at most maxHistory).</summary>
    public IReadOnlyList<EncounterSummary> History => history;

    /// <summary>Whether the past fight at <paramref name="index"/> is recent enough to still have its raw events.</summary>
    public bool KeepsRawEvents(int index) => index >= history.Count - RawEventsKept;

    /// <summary>Known combatants by entity id.</summary>
    public IReadOnlyDictionary<uint, CombatantSeen> Combatants => combatants;

    /// <summary>Where the events come from next, and that they start afresh: from the beginning, or from another source. Not during a fight.</summary>
    public void SetZone(ZoneInfo info) {
        zone = info;
        activeStatuses.Clear();
        dots.Clear();
        inCombat = false;
        outOfCombatSince = null;
    }

    public uint TerritoryId => zone.TerritoryId;

    /// <summary>Live view of the running encounter, or null. Events are omitted unless asked for (copying them is O(n)).</summary>
    public EncounterSummary? SnapshotCurrent(DateTime nowUtc, bool includeEvents = false) =>
        current?.Snapshot(combatants, nowUtc, isActive: true, null, includeEvents);

    public void Process(CombatEvent e) {
        switch (e) {
            case CombatantSeen seen:
                combatants[seen.EntityId] = seen;
                break;

            case TerritoryChanged tc:
                EndCurrent(EncounterEndReason.ZoneChange, tc.TimeUtc);
                zone = new ZoneInfo(tc.TerritoryId, tc.ContentFinderConditionId, tc.DutyName, tc.IsPvP);
                activeStatuses.Clear();
                dots.Clear();
                break;

            case CombatStateChanged cs:
                inCombat = cs.InCombat;
                if (cs.InCombat) {
                    outOfCombatSince = null;
                    if (current is null) Start(cs.TimeUtc);
                } else {
                    outOfCombatSince = cs.TimeUtc;
                }
                break;

            // A PvP match is one encounter: deaths and respawns are not wipes.
            case DutyStateChanged ds when ds.Signal == DutySignal.Wiped && !zone.IsPvP:
                EndCurrent(EncounterEndReason.Wipe, ds.TimeUtc);
                break;
            case DutyStateChanged ds when ds.Signal == DutySignal.Completed:
                EndCurrent(EncounterEndReason.Cleared, ds.TimeUtc);
                break;

            case StatusGained g:
                activeStatuses[(g.TargetId, g.StatusId, g.SourceId)] = g;
                dots.Gained(g.TargetId, g.StatusId, g.SourceId, g.SourceOwnerId, g.TimeUtc, g.DurationSeconds);
                break;
            case StatusRefreshed r:
                activeStatuses[(r.TargetId, r.StatusId, r.SourceId)] =
                    new StatusGained(r.Sequence, r.TimeUtc, r.TargetId, r.SourceId, r.SourceOwnerId, r.StatusId, r.Stacks, r.DurationSeconds);
                dots.Gained(r.TargetId, r.StatusId, r.SourceId, r.SourceOwnerId, r.TimeUtc, r.DurationSeconds);
                break;
            case StatusLost l:
                activeStatuses.Remove((l.TargetId, l.StatusId, l.SourceId));
                dots.Lost(l.TargetId, l.StatusId, l.SourceId);
                break;
            case DamageDone d when !zone.IsPvP:
                dots.Hit(d, LevelOf(d.OwnerId));
                break;
            case PeriodicTick { Kind: PeriodicKind.Dot, StatusId: 0 } t when !zone.IsPvP && current is not null:
                foreach (var part in dots.Split(t, LevelOf)) if (IsOurFight(part)) current.Add(part, combatants);
                return;
        }

        if (!zone.IsPvP && !IsOurFight(e)) return;
        if (current is null && StartsEncounter(e)) Start(e.TimeUtc);
        current?.Add(e, combatants);
    }

    private int LevelOf(uint id) => combatants.TryGetValue(id, out var c) && c.Level > 0 ? c.Level : 100;

    /// <summary>Call every frame: ends the encounter after the out-of-combat grace or idle timeout.</summary>
    public void Tick(DateTime nowUtc) {
        if (current is null) return;
        if (zone.IsPvP) return; // the match ends with the zone (or the duty) only; waiting to respawn is not "out of combat"
        if (!inCombat && outOfCombatSince is { } since && nowUtc - since >= outOfCombatGrace) {
            EndCurrent(EncounterEndReason.OutOfCombat, nowUtc);
        } else if (!inCombat && nowUtc - current.LastActivityUtc >= idleTimeout) {
            EndCurrent(EncounterEndReason.OutOfCombat, nowUtc);
        }
    }

    public void EndCurrent(EncounterEndReason reason, DateTime nowUtc) {
        if (current is null) return;
        var finished = current;
        current = null;
        outOfCombatSince = null;

        // PvP matches keep no event list (72 players for 15+ minutes, 50 matches deep): nothing replays them.
        var summary = finished.Snapshot(combatants, finished.LastActivityUtc, isActive: false, reason, includeEvents: !finished.IsPvP);
        history.Add(summary);
        if (history.Count > maxHistory) history.RemoveRange(0, history.Count - maxHistory);
        if (history.Count > RawEventsKept) history[^(RawEventsKept + 1)] = history[^(RawEventsKept + 1)] with { Events = [] };

        Emitted?.Invoke(new EncounterEnded(nextSequence(), nowUtc, finished.Id, reason));
        EncounterFinished?.Invoke(summary);
    }

    public void ClearHistory() => history.Clear();

    private void Start(DateTime timeUtc) {
        var initial = activeStatuses.Values.OrderBy(s => s.Sequence).ToImmutableArray();
        current = new LiveEncounter(nextId++, zone, timeUtc, initial, keepEvents && !zone.IsPvP);
        // Since the last fight, that is. The game says "in combat" up to a second after the first hit, and this one would be over by then.
        outOfCombatSince = null;
        Emitted?.Invoke(new EncounterStarted(nextSequence(), timeUtc, current.Id, zone.DutyName));
    }

    /// <summary>
    /// Whether something belongs to a fight of ours. Everybody nearby is captured, so without this somebody else's hunt
    /// or dummy would start the clock, keep it running for as long as they go on, and thin out our own numbers.
    /// </summary>
    private bool IsOurFight(CombatEvent e) {
        return e switch {
            ActionResolved a => Counts(a.OwnerId) || a.TargetIds.Any(Counts),
            DamageDone d => Counts(d.OwnerId) || Counts(d.TargetId),
            DamageAvoided a => Counts(a.OwnerId) || Counts(a.TargetId),
            HealDone h => Counts(h.OwnerId) || Counts(h.TargetId),
            StatusApplied s => Counts(s.OwnerId) || Counts(s.TargetId),
            // The server doesn't always say whose tick it is, and it may be ours.
            PeriodicTick t => !EntityIds.IsValid(t.OwnerId) || Counts(t.OwnerId) || Counts(t.TargetId),
            _ => true,
        };

        // An NPC on our side (a quest's, a FATE's) counts in a fight of ours, but doesn't make it one.
        bool Counts(uint id) => IsOurs(id) || (current is not null && combatants.TryGetValue(id, out var c) && c.Kind == CombatantKind.FriendlyNpc);
    }

    /// <summary>Me, my party (Trust and Duty Support too) and my alliance, and what belongs to any of them: pets, summons, the chocobo.</summary>
    private bool IsOurs(uint id) => combatants.TryGetValue(id, out var c)
        && (IsOneOfUs(c) || (combatants.TryGetValue(c.OwnerEntityId, out var owner) && IsOneOfUs(owner)));

    private static bool IsOneOfUs(CombatantSeen c) => c.IsLocalPlayer || c.IsPartyMember || c.Group > 0;

    /// <summary>First hostile damage between the party side and an enemy.</summary>
    private bool StartsEncounter(CombatEvent e) => e switch {
        DamageDone d => d.Amount > 0 && IsHostilePair(d.OwnerId, d.TargetId),
        DamageAvoided a => IsHostilePair(a.OwnerId, a.TargetId),
        // Not in PvE: a DoT goes on ticking after a wipe, or on a mob we walked away from, and that is no new fight.
        PeriodicTick { Kind: PeriodicKind.Dot } t => zone.IsPvP && t.Amount > 0 && IsHostilePair(t.OwnerId, t.TargetId),
        _ => false,
    };

    private bool IsHostilePair(uint source, uint target) {
        var a = Sides.Of(combatants, source);
        var b = Sides.Of(combatants, target);
        return a != Side.None && b != Side.None && a != b;
    }

    /// <summary>Mutable accumulator for the running encounter.</summary>
    private sealed class LiveEncounter {
        private readonly List<CombatEvent> events = [];
        private readonly Dictionary<uint, Totals> totals = [];
        private readonly Dictionary<uint, long> enemyDamageTaken = [];
        private readonly ZoneInfo zone;
        private readonly DateTime startUtc;
        private readonly ImmutableArray<StatusGained> initialStatuses;
        private readonly bool keepEvents;
        private long unattributedDot;

        public LiveEncounter(int id, ZoneInfo zone, DateTime startUtc, ImmutableArray<StatusGained> initialStatuses, bool keepEvents) {
            Id = id;
            this.zone = zone;
            this.startUtc = startUtc;
            this.initialStatuses = initialStatuses;
            this.keepEvents = keepEvents;
            LastActivityUtc = startUtc;
        }

        public int Id { get; }
        public DateTime LastActivityUtc { get; private set; }
        public bool IsPvP => zone.IsPvP;

        // The enemies that died, and the last time one of theirs hit one of ours: a kill is a pull they did not outlast.
        private readonly Dictionary<uint, DateTime> enemyDeaths = [];
        private DateTime lastHitTakenUtc;
        private static readonly TimeSpan HitInFlight = TimeSpan.FromSeconds(3);

        // Last hit from the other side on each player, for death credit when the packet names no killer.
        private readonly Dictionary<uint, (uint Owner, DateTime TimeUtc)> lastHitBy = [];
        private static readonly TimeSpan KoCreditWindow = TimeSpan.FromSeconds(15);

        public void Add(CombatEvent e, Dictionary<uint, CombatantSeen> who) {
            if (keepEvents) events.Add(e); // PvP keeps no event list (see EndCurrent)
            switch (e) {
                case DamageDone d:
                    Touch(d.TimeUtc);
                    AddDamage(who, d.OwnerId, d.TargetId, d.Amount, new ActionKey(ActionKeyKind.Action, d.ActionId), d.Flags, countsAsHit: true, d.TimeUtc);
                    break;
                case PeriodicTick { Kind: PeriodicKind.Dot } t:
                    Touch(t.TimeUtc);
                    if (EntityIds.IsValid(t.OwnerId) && IsPerson(who, t.OwnerId)) {
                        AddDamage(who, t.OwnerId, t.TargetId, t.Amount, new ActionKey(ActionKeyKind.DotTick, t.StatusId), HitFlags.Periodic, countsAsHit: false, t.TimeUtc);
                    } else if (Sides.Of(who, t.TargetId) == Side.Ally) {
                        AddTaken(who, t.TargetId, t.Amount);
                    } else {
                        unattributedDot += t.Amount;
                        AddEnemyTaken(t.TargetId, t.Amount);
                    }
                    break;
                case HealDone h:
                    Touch(h.TimeUtc);
                    AddHeal(who, h.OwnerId, h.TargetId, h.Amount, new ActionKey(ActionKeyKind.Action, h.ActionId), h.IsCritical);
                    break;
                case PeriodicTick { Kind: PeriodicKind.Hot } t:
                    Touch(t.TimeUtc);
                    AddHeal(who, t.OwnerId, t.TargetId, t.Amount, new ActionKey(ActionKeyKind.HotTick, t.StatusId), crit: false);
                    break;
                case DamageAvoided a:
                    Touch(a.TimeUtc);
                    break;
                case Death death when IsPerson(who, death.TargetId):
                    Get(who, death.TargetId).Deaths++;
                    CreditKo(who, death);
                    break;
                case Death death when Sides.Of(who, death.TargetId) == Side.Enemy:
                    enemyDeaths[death.TargetId] = death.TimeUtc;
                    break;
            }
        }

        private void Touch(DateTime t) {
            if (t > LastActivityUtc) LastActivityUtc = t;
        }

        /// <summary>Players (either side) and NPC allies: the ones that get a row.</summary>
        private static bool IsPerson(Dictionary<uint, CombatantSeen> who, uint id) =>
            who.TryGetValue(id, out var c) && c.Kind is CombatantKind.Player or CombatantKind.FriendlyNpc;

        /// <summary>The player a hit on <paramref name="id"/> belongs to (a pet's owner), or the id itself.</summary>
        private static uint PersonOf(Dictionary<uint, CombatantSeen> who, uint id) =>
            who.TryGetValue(id, out var c) && c.Kind is CombatantKind.Pet or CombatantKind.Chocobo ? c.OwnerEntityId : id;

        private void CreditKo(Dictionary<uint, CombatantSeen> who, Death death) {
            var victimSide = Sides.Of(who, death.TargetId);
            var killer = PersonOf(who, death.KillerId);
            if (!(IsPerson(who, killer) && Sides.Opposite(Sides.Of(who, killer), victimSide))) {
                killer = lastHitBy.TryGetValue(death.TargetId, out var last) && death.TimeUtc - last.TimeUtc <= KoCreditWindow ? last.Owner : 0;
            }
            lastHitBy.Remove(death.TargetId);
            if (killer != 0 && IsPerson(who, killer) && Sides.Opposite(Sides.Of(who, killer), victimSide)) Get(who, killer).Kos++;
        }

        private void AddDamage(Dictionary<uint, CombatantSeen> who, uint owner, uint target, long amount, ActionKey key, HitFlags flags, bool countsAsHit, DateTime timeUtc) {
            var ownerSide = Sides.Of(who, owner);
            var victim = PersonOf(who, target);
            var victimSide = Sides.Of(who, victim);

            // Dealt: an ally hits anything not on our side (as before), or an enemy player hits our side (PvP).
            var dealt = IsPerson(who, owner) && (ownerSide == Side.Ally ? Sides.Of(who, target) != Side.Ally : ownerSide == Side.Enemy && victimSide == Side.Ally);
            // Taken: our side hit by anything not on our side (as before), or an enemy player hit by us (PvP).
            var taken = IsPerson(who, victim) && (victimSide == Side.Ally ? ownerSide != Side.Ally : victimSide == Side.Enemy && ownerSide == Side.Ally);

            if (taken) {
                if (victimSide == Side.Ally && ownerSide == Side.Enemy && timeUtc > lastHitTakenUtc) lastHitTakenUtc = timeUtc;
                Get(who, victim).Taken += amount;
                if (IsPerson(who, owner)) lastHitBy[victim] = (owner, timeUtc);
            }
            if (dealt) {
                if (ownerSide == Side.Ally && !zone.IsPvP) AddEnemyTaken(target, amount); // boss name; PvP has none
                if ((flags & HitFlags.LimitBreak) != 0) return;
                var t = Get(who, owner);
                t.Damage += amount;
                if (countsAsHit) {
                    t.Hits++;
                    var crit = (flags & HitFlags.Critical) != 0;
                    var dh = (flags & HitFlags.DirectHit) != 0;
                    if (crit) t.Crits++;
                    if (dh) t.DirectHits++;
                    if (crit && dh) t.CritDirectHits++;
                }
                t.DamageActions.Add(key, amount, flags);
            }
        }

        private void AddTaken(Dictionary<uint, CombatantSeen> who, uint target, long amount) {
            // Damage to a pet counts against the pet's owner only if the owner is a player.
            var owner = PersonOf(who, target);
            if (IsPerson(who, owner)) Get(who, owner).Taken += amount;
        }

        private void AddEnemyTaken(uint target, long amount) {
            if (!EntityIds.IsValid(target)) return;
            enemyDamageTaken[target] = enemyDamageTaken.GetValueOrDefault(target) + amount;
        }

        private void AddHeal(Dictionary<uint, CombatantSeen> who, uint owner, uint target, long amount, ActionKey key, bool crit) {
            // Healing anyone not on the healer's opposite side (an enemy NPC or the other team) counts.
            if (!IsPerson(who, owner) || Sides.Opposite(Sides.Of(who, owner), Sides.Of(who, target))) return;
            var t = Get(who, owner);
            t.Healing += amount;
            t.HealActions.Add(key, amount, crit ? HitFlags.Critical : HitFlags.None);
        }

        private Totals Get(Dictionary<uint, CombatantSeen> who, uint owner) {
            if (!totals.TryGetValue(owner, out var t)) totals[owner] = t = new Totals(owner);
            // Remembered here, so somebody who leaves halfway keeps their row in the fight they were part of.
            if (who.TryGetValue(owner, out var c) && (c.IsPartyMember || c.Group > 0)) (t.IsPartyMember, t.Group) = (c.IsPartyMember, c.Group);
            return t;
        }

        public EncounterSummary Snapshot(Dictionary<uint, CombatantSeen> who, DateTime endUtc, bool isActive, EncounterEndReason? reason, bool includeEvents) {
            var seconds = Math.Max(1.0, (endUtc - startUtc).TotalSeconds);
            var list = totals.Values
                .Select(t => {
                    who.TryGetValue(t.EntityId, out var c);
                    return new CombatantTotals(
                        t.EntityId, c?.Name ?? $"#{t.EntityId:X8}", c?.ClassJobId ?? 0, c?.Kind ?? CombatantKind.Other,
                        c?.IsLocalPlayer ?? false, t.IsPartyMember,
                        t.Damage, t.Damage / seconds, t.Healing, t.Healing / seconds, t.Taken,
                        t.Hits, t.Crits, t.DirectHits, t.CritDirectHits, t.Deaths,
                        t.DamageActions.ToImmutable(), t.HealActions.ToImmutable()) {
                        Team = c?.Team ?? 0,
                        Group = t.Group,
                        Kos = t.Kos,
                    };
                })
                .OrderByDescending(t => t.Damage)
                .ToImmutableArray();

            string? primary = null;
            var killed = false;
            if (enemyDamageTaken.Count > 0) {
                var top = enemyDamageTaken.MaxBy(kv => kv.Value).Key;
                primary = who.TryGetValue(top, out var enemy) ? enemy.Name : null;
                killed = !zone.IsPvP && enemyDeaths.ContainsKey(top) && lastHitTakenUtc <= enemyDeaths.Values.Max() + HitInFlight;
            }

            return new EncounterSummary(
                Id, zone.DutyName, zone.TerritoryId, zone.ContentFinderConditionId, primary,
                startUtc, endUtc < startUtc ? startUtc : endUtc, isActive, reason, list, unattributedDot,
                initialStatuses, includeEvents ? [.. events] : []) { IsPvP = zone.IsPvP, Killed = killed };
        }
    }

    private sealed class Totals(uint entityId) {
        public uint EntityId { get; } = entityId;
        public long Damage, Healing, Taken;
        public int Hits, Crits, DirectHits, CritDirectHits, Deaths, Kos;
        public bool IsPartyMember;
        public int Group;
        public ActionBreakdown DamageActions { get; } = new();
        public ActionBreakdown HealActions { get; } = new();
    }

    private sealed class ActionBreakdown {
        private sealed class Row {
            public int Hits, Crits, Dh, Cdh;
            public long Total, Max = long.MinValue, Min = long.MaxValue;
        }

        private readonly Dictionary<ActionKey, Row> rows = [];

        public void Add(ActionKey key, long amount, HitFlags flags) {
            var crit = (flags & HitFlags.Critical) != 0;
            var dh = (flags & HitFlags.DirectHit) != 0;
            if (!rows.TryGetValue(key, out var r)) rows[key] = r = new Row();
            r.Hits++;
            r.Total += amount;
            if (crit) r.Crits++;
            if (dh) r.Dh++;
            if (crit && dh) r.Cdh++;
            r.Max = Math.Max(r.Max, amount);
            r.Min = Math.Min(r.Min, amount);
        }

        public ImmutableArray<ActionTotals> ToImmutable() =>
            rows.Select(kv => new ActionTotals(kv.Key, kv.Value.Hits, kv.Value.Total, kv.Value.Crits, kv.Value.Dh, kv.Value.Cdh, kv.Value.Max, kv.Value.Min))
                .OrderByDescending(a => a.Total)
                .ToImmutableArray();
    }
}

/// <summary>Which side of a fight an actor is on.</summary>
public enum Side : byte { None, Ally, Enemy }

/// <summary>
/// Side rules. PvE: players, NPC allies and their pets are allies, battle NPCs are enemies. PvP: players of
/// another team (<see cref="CombatantSeen.Team"/> 2+) are enemies too, and pets follow their owner.
/// </summary>
public static class Sides {
    public static Side Of(IReadOnlyDictionary<uint, CombatantSeen> who, uint id) {
        if (!who.TryGetValue(id, out var c)) return Side.None;
        return c.Kind switch {
            CombatantKind.Player => c.Team >= 2 ? Side.Enemy : Side.Ally,
            CombatantKind.FriendlyNpc => Side.Ally,
            CombatantKind.Enemy => Side.Enemy,
            // A pet takes its owner's side; with the owner unknown it stays an ally (as before PvP).
            CombatantKind.Pet or CombatantKind.Chocobo => c.OwnerEntityId != id && who.TryGetValue(c.OwnerEntityId, out var o) && o.Kind == CombatantKind.Player && o.Team >= 2
                ? Side.Enemy
                : c.Team >= 2 ? Side.Enemy : Side.Ally,
            _ => Side.None,
        };
    }

    public static bool Opposite(Side a, Side b) => (a == Side.Ally && b == Side.Enemy) || (a == Side.Enemy && b == Side.Ally);
}
