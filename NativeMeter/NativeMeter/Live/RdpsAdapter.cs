using System;
using System.Collections.Generic;
using System.Diagnostics;
using NativeMeter.Combat;
using NativeMeter.Rdps;

namespace NativeMeter.Live;

/// <summary>Inputs for one RdpsEngine run, built from one encounter's captured events.</summary>
public sealed record RdpsInput(
    IReadOnlyList<HitEvent> Hits,
    IReadOnlyList<BuffWindow> Buffs,
    TimeSpan ActiveDuration,
    StatsHint? LocalStats,
    // DoT ticks the server sent without a source: left out of rDPS (and out of every player's damage).
    long UnattributedDotDamage,
    int UnattributedDotTicks,
    // DoT ticks with a source but no status id (combined tick): included, snapshot taken from that
    // player's latest status application on the target.
    int CombinedDotTicksWithSource);

/// <summary>One finished engine run.</summary>
public sealed record RdpsRun(
    int EncounterId,
    DateTime ComputedAtUtc,
    RdpsInput Input,
    IReadOnlyDictionary<uint, PlayerRdps> Players,
    TimeSpan AdapterTime,
    TimeSpan EngineTime);

public sealed record AdapterOptions {
    /// <summary>
    /// Pass the DoT application's crit-rate byte to the engine. Off by default: which of the two
    /// snapshot bytes (Param0/Param1) is the crit byte is not verified in game, and a wrong byte would
    /// override that player's crit rate for the whole fight.
    /// </summary>
    public bool UseDotCritByte { get; init; }

    /// <summary>Clips a buff window to gain-time + reported duration when the loss poll comes later.</summary>
    public bool ClipToReportedDuration { get; init; } = true;
}

/// <summary>
/// Maps CombatTracker events onto RdpsEngine inputs. No game dependencies; safe to run on any thread.
/// </summary>
public static class RdpsAdapter {
    // A status gain this soon after the action effect that applied it takes the effect's (exact) time.
    private const long ApplyMatchWindowMs = 1500;

    public static RdpsInput Build(
        EncounterSummary encounter,
        IReadOnlyDictionary<uint, CombatantSeen> combatants,
        PlayerStatsChanged? localStats,
        Func<uint, bool?> isMeleeOrTankJob,
        IReadOnlyDictionary<uint, RaidBuff>? raidBuffs = null,
        AdapterOptions? options = null) {
        raidBuffs ??= RaidBuffs.Dawntrail;
        options ??= new AdapterOptions();

        var start = encounter.StartUtc;
        long T(DateTime t) => (long)Math.Round((t - start).TotalMilliseconds);
        // Half-open windows: +1 so a hit exactly at the end still sees buffs that were up.
        var endMs = T(encounter.EndUtc) + 1;

        bool IsPlayer(uint id) =>
            combatants.TryGetValue(id, out var c) && c.Kind is CombatantKind.Player or CombatantKind.FriendlyNpc;
        bool IsFriendly(uint id) =>
            combatants.TryGetValue(id, out var c) && c.Kind is CombatantKind.Player or CombatantKind.FriendlyNpc or CombatantKind.Pet or CombatantKind.Chocobo;

        var hits = new List<HitEvent>(encounter.Events.Length / 2);
        var buffs = new List<BuffWindow>();
        var open = new Dictionary<(uint Target, uint Status, uint Source), OpenWindow>();
        // (target, status, owner) -> last action-effect application (time, action id, raw bytes)
        var applied = new Dictionary<(uint Target, uint Status, uint Owner), (long Time, uint ActionId, byte Param0)>();
        // (owner, target) -> latest application of anything, for combined DoT ticks
        var lastAppliedOnTarget = new Dictionary<(uint Owner, uint Target), long>();

        long unattributed = 0;
        int unattributedTicks = 0, combinedTicks = 0;

        void Open(uint target, uint status, uint sourceRaw, uint sourceOwner, ushort stacks, float duration, long t) {
            if (!raidBuffs.ContainsKey(status)) return;
            var key = (target, status, sourceRaw);
            if (open.ContainsKey(key)) Close(key, t);

            // Exact start from the applying action effect when it is close enough.
            uint? actionId = null;
            if (applied.TryGetValue((target, status, sourceOwner), out var a) && t - a.Time is >= 0 and <= ApplyMatchWindowMs) {
                t = a.Time;
                actionId = a.ActionId;
            }

            long? expectedEnd = options.ClipToReportedDuration && duration > 0 ? t + (long)(duration * 1000) + 100 : null;
            open[key] = new OpenWindow(t, sourceOwner, stacks, actionId, expectedEnd);
        }

        void Close((uint Target, uint Status, uint Source) key, long t) {
            if (!open.Remove(key, out var w)) return;
            var end = w.ExpectedEnd is { } e && e < t ? e : t;
            if (end <= w.Start) return;
            bool? meleeOrTank = key.Status is 3887 or 3889 && combatants.TryGetValue(key.Target, out var r)
                ? isMeleeOrTankJob(r.ClassJobId)
                : null;
            // Only 1..3 is trusted as a step/coda count; anything else uses the buff's full value.
            int? stacks = w.Stacks is >= 1 and <= 3 ? w.Stacks : null;
            buffs.Add(new BuffWindow(key.Status, w.SourceOwner, key.Target, w.Start, end, stacks, meleeOrTank, w.ActionId));
        }

        foreach (var s in encounter.InitialStatuses) {
            Open(s.TargetId, s.StatusId, s.SourceId, s.SourceOwnerId, s.Stacks, s.DurationSeconds, T(s.TimeUtc));
        }

        foreach (var e in encounter.Events) {
            switch (e) {
                case StatusApplied a: {
                    var t = T(a.TimeUtc);
                    applied[(a.TargetId, a.StatusId, a.OwnerId)] = (t, a.ActionId, a.Param0);
                    if (!a.OnCaster) lastAppliedOnTarget[(a.OwnerId, a.TargetId)] = t;
                    break;
                }
                case StatusGained g:
                    Open(g.TargetId, g.StatusId, g.SourceId, g.SourceOwnerId, g.Stacks, g.DurationSeconds, T(g.TimeUtc));
                    break;
                case StatusRefreshed r: {
                    var key = (r.TargetId, r.StatusId, r.SourceId);
                    if (!raidBuffs.ContainsKey(r.StatusId)) break;
                    var t = T(r.TimeUtc);
                    if (open.TryGetValue(key, out var w) && w.Stacks == r.Stacks) {
                        // Same buff re-applied: extend the expected end.
                        open[key] = w with { ExpectedEnd = options.ClipToReportedDuration && r.DurationSeconds > 0 ? t + (long)(r.DurationSeconds * 1000) + 100 : null };
                    } else {
                        Open(r.TargetId, r.StatusId, r.SourceId, r.SourceOwnerId, r.Stacks, r.DurationSeconds, t);
                    }
                    break;
                }
                case StatusLost l:
                    Close((l.TargetId, l.StatusId, l.SourceId), T(l.TimeUtc));
                    break;

                case DamageDone d when d.Amount > 0 && (d.Flags & HitFlags.LimitBreak) == 0 && IsPlayer(d.OwnerId) && !IsFriendly(d.TargetId):
                    hits.Add(new HitEvent(
                        T(d.TimeUtc), d.OwnerId, d.TargetId, d.ActionId, d.Amount,
                        IsCrit: d.IsCritical,
                        IsDh: d.IsDirectHit,
                        IsAutoCrit: (d.Flags & HitFlags.AutoCritical) != 0,
                        IsAutoDh: (d.Flags & HitFlags.AutoDirectHit) != 0));
                    break;

                case PeriodicTick { Kind: PeriodicKind.Dot } tick when tick.Amount > 0 && !IsFriendly(tick.TargetId): {
                    var owner = EntityIds.IsValid(tick.OwnerId) ? tick.OwnerId : EntityIds.Invalid;
                    if (!EntityIds.IsValid(owner) || !IsPlayer(owner)) {
                        unattributed += tick.Amount;
                        unattributedTicks++;
                        break;
                    }

                    DotSnapshot? snapshot = null;
                    if (tick.StatusId != 0 && applied.TryGetValue((tick.TargetId, tick.StatusId, owner), out var a)) {
                        snapshot = new DotSnapshot(a.Time, options.UseDotCritByte ? a.Param0 : null);
                    } else if (tick.StatusId == 0) {
                        combinedTicks++;
                        if (lastAppliedOnTarget.TryGetValue((owner, tick.TargetId), out var at)) snapshot = new DotSnapshot(at);
                    }
                    hits.Add(new HitEvent(T(tick.TimeUtc), owner, tick.TargetId, tick.StatusId, tick.Amount, IsDot: true, Snapshot: snapshot));
                    break;
                }
            }
        }

        foreach (var key in new List<(uint, uint, uint)>(open.Keys)) Close(key, endMs);

        StatsHint? stats = null;
        if (localStats is { } ls && IsPlayer(ls.EntityId) && ls.CriticalHit >= 420 && ls.DirectHit >= 420) {
            stats = new StatsHint(ls.EntityId, ls.CriticalHit, ls.DirectHit, ls.Level, ls.IsLevelSynced);
        }

        var duration = encounter.Duration < TimeSpan.Zero ? TimeSpan.Zero : encounter.Duration;
        return new RdpsInput(hits, buffs, duration, stats, unattributed, unattributedTicks, combinedTicks);
    }

    /// <summary>Builds inputs and runs the engine, timing both steps.</summary>
    public static RdpsRun Run(
        RdpsEngine engine,
        EncounterSummary encounter,
        IReadOnlyDictionary<uint, CombatantSeen> combatants,
        PlayerStatsChanged? localStats,
        Func<uint, bool?> isMeleeOrTankJob,
        AdapterOptions? options = null) {
        var sw = Stopwatch.StartNew();
        var input = Build(encounter, combatants, localStats, isMeleeOrTankJob, null, options);
        var adapterTime = sw.Elapsed;
        sw.Restart();
        var players = engine.Calculate(input.Hits, input.Buffs, input.ActiveDuration, input.LocalStats);
        return new RdpsRun(encounter.Id, DateTime.UtcNow, input, players, adapterTime, sw.Elapsed);
    }

    private readonly record struct OpenWindow(long Start, uint SourceOwner, ushort Stacks, uint? ActionId, long? ExpectedEnd);
}
