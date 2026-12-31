using System;
using System.Collections.Generic;
using System.Linq;

namespace NativeMeter.Analysis;

/// <summary>One action of the player's, with how long it took then: with their speed and what was on them.</summary>
/// <param name="Began">When its cast began, or when it was used if it has none.</param>
/// <param name="AfterCast">A cast was begun since the global cooldown before it. The log has such an action half a second before the cast bar ends.</param>
/// <param name="Cast">ms, 0 when it was instant.</param>
/// <param name="Recast">The global cooldown it started, ms.</param>
internal sealed record Used(long At, long Began, bool AfterCast, ActionFact Fact, uint Target, int Cast, int Recast, int Hits, int Bonus) {
    /// <summary>When the next one could have begun. Casts as long as the global cooldown have a tenth of a second on top.</summary>
    public long Ready => Began + Math.Max(Cast >= Recast ? Cast + Casting.CasterTax : Cast, Recast);
}

/// <summary>
/// Casting uptime, worked out as xivanalysis does it ("GCD Uptime" in AlwaysBeCasting, with CastTime, SpeedAdjustments and
/// what the jobs change in them), so that the number is the same as theirs. Their licence is in THIRD-PARTY.md.
/// </summary>
/// <remarks>One thing is not theirs: at lower levels they go on with level 100's worth of speed. Here it is the level's own.</remarks>
internal sealed class Casting {
    public const int CasterTax = 100, BaseGcd = 2500;
    private const int ShortestRecast = 1500;

    private const uint ArmysPaeon = 2218, ArmysMuse = 1932, Firestarter = 165, RainbowBright = 3679;
    private const uint FireIII = 152, RainbowDrip = 34688;

    private static readonly uint[] Fire = [141, 147, 152, 3577, 162, 16505, 25794, 36989];
    private static readonly uint[] Ice = [142, 25793, 154, 3576, 159, 25795, 16506];

    /// <summary>What a status does to cast times and, with <paramref name="Recast"/>, to the global cooldown. Every action when <paramref name="Actions"/> is null.</summary>
    private sealed record Haste(double Times, bool Recast, uint[]? Actions = null);

    private static readonly Dictionary<uint, Haste> Hastes = new() {
        [167] = new(0, false),    // Swiftcast
        [1211] = new(0, false),   // Triplecast
        [1368] = new(0, false),   // Requiescat
        [1249] = new(0, false),   // Dualcast
        [1238] = new(0, false, [7507, 25856, 7505, 25855, 7509, 16526]), // Acceleration
        [157] = new(0.80, true),  // Presence of Mind
        [738] = new(0.85, true),  // Circle of Power
        [3669] = new(0.85, true), // Swiftscaled
        [1299] = new(0.87, true), // Fuka
        [3689] = new(0.75, true, [34650, 34651, 34652, 34653, 34654, 34655, 34656, 34657, 34658, 34659, 34660, 34661, 34662, 34663, 34681]), // Inspiration
    };
    private const uint Lightspeed = 841;

    /// <summary>Kept up by standing still: the time counts as casting. With the status that ends it and its longest time.</summary>
    private static readonly Dictionary<uint, (uint Status, int Longest)> Channels = new() {
        [7418] = (1205, 10_000),  // Flamethrower
        [23288] = (2502, 5_000),  // Phantom Flurry
        [34581] = (3644, 10_000), // Apokalypsis
    };
    private const uint Surpanakha = 18323;

    private readonly PullRecord pull;
    private readonly IGameFacts facts;
    private readonly HashSet<uint> on = []; // the player, right now
    private int fire, ice; // a black mage's stacks

    /// <summary>Everything the player used, in order.</summary>
    public List<Used> All { get; } = [];
    public IReadOnlyList<Span> Downtime { get; }

    /// <summary>In percent, or null when there was too little to tell.</summary>
    public double? Uptime { get; }

    /// <summary>The time it is a share of, ms.</summary>
    public long Active { get; }

    /// <summary>What is left of 1000 with the player's skill speed, and with their spell speed.</summary>
    public double[] Speeds { get; }

    /// <summary>The player's global cooldown without anything on them, ms.</summary>
    public double Gcd { get; }

    public Casting(PullRecord pull, IReadOnlyList<Span> downtime, IGameFacts facts) {
        (this.pull, this.facts, Downtime) = (pull, facts, downtime);
        Speeds = pull.Speeds ?? [SpeedOf(SpeedStat.SkillSpeed), SpeedOf(SpeedStat.SpellSpeed)];
        Gcd = Shortened(BaseGcd, IsCaster(pull.JobId) ? SpeedStat.SpellSpeed : SpeedStat.SkillSpeed);

        long casting = 0, army = 0;
        var counted = 0;
        Happening? begun = null;
        long? armySince = null;
        (Span Time, uint Status)? channel = null;

        foreach (var e in pull.Events) {
            switch (e.What) {
                case What.Gain when e.Who == pull.Player:
                    on.Add(e.Id);
                    if (IsArmy(e)) armySince ??= e.At;
                    break;
                case What.Lose when e.Who == pull.Player:
                    on.Remove(e.Id);
                    if (IsArmy(e)) EndArmy(e.At);
                    if (channel is { } running && running.Status == e.Id) EndChannel(e.At);
                    break;
                case What.Death when e.Who == pull.Player:
                    fire = ice = 0;
                    break;
                case What.Begin:
                    begun = e;
                    break;
                case What.Action when facts.Action(e.Id) is { } fact: {
                    if (channel is not null) EndChannel(e.At);
                    var began = fact.OnGcd && begun is { } b && b.Id == e.Id ? b.At : e.At;
                    var used = new Used(e.At, began, fact.OnGcd && begun is not null, fact, e.Who, Time(fact, false), Time(fact, true), e.Value, e.Bonus);
                    All.Add(used);
                    Elements(e);
                    if (e.Id == Surpanakha && e.At >= pull.Start) Count(1000);
                    if (!fact.OnGcd) break;
                    begun = null;
                    if (Channels.TryGetValue(e.Id, out var c)) {
                        channel = (new Span(e.At, Math.Min(e.At + c.Longest, pull.End)), c.Status);
                    } else if (armySince is null && !Analysis.Downtime.At(downtime, began)) { // how fast Army's Paeon makes one is not in the log
                        Count(Counted(used));
                    }
                    break;
                }
            }
        }
        EndArmy(pull.End);
        if (channel is { } last) EndChannel(last.Time.To);

        Active = pull.End - pull.Start - Spans.Within(downtime, pull.Start, pull.End) - army;
        if (counted > 0 && Active >= 10_000) Uptime = Math.Clamp(100.0 * casting / Active, 0, 100);

        void Count(long takes) {
            casting += takes;
            counted++;
        }

        // A bard's song is on the whole party, but it makes only the bard faster.
        bool IsArmy(in Happening e) => pull.JobId == 23 && e.Source == pull.Player && e.Id is ArmysPaeon or ArmysMuse;

        void EndArmy(long at) {
            if (armySince is { } since) army += Math.Max(0, at - Math.Max(since, pull.Start) - Spans.Within(downtime, Math.Max(since, pull.Start), at));
            armySince = null;
        }

        void EndChannel(long at) {
            var time = channel!.Value.Time with { To = at };
            Count((long)Math.Max(time.Length, Gcd) - Spans.Within(downtime, time.From, time.To));
            channel = null;
        }
    }

    /// <summary>How much of an action's time lies in the pull, and before there was nothing to hit.</summary>
    private long Counted(Used used) {
        var cast = used.Cast >= Gcd ? used.Cast + CasterTax : used.Cast;
        long takes = Math.Max(cast, used.Recast), since = used.At - pull.Start;
        if (cast > since) takes = Math.Max(0, since - cast + takes); // begun before the pull
        else if (used.At + takes > pull.End) takes = pull.End - used.At;
        if (!Analysis.Downtime.At(Downtime, used.At + takes)) return takes;
        foreach (var d in Downtime) if (d.To >= used.At && d.From <= used.At + takes) return Math.Max(0, d.From - used.At);
        return takes;
    }

    // ---------------------------------------------------------------- how long things take

    /// <summary>The cast, or the global cooldown, of an action that is used now.</summary>
    private int Time(ActionFact fact, bool recast) {
        double time = recast ? fact.Recast : fact.Cast;
        if (time <= 0 || (recast && time <= ShortestRecast)) return (int)time;
        time = Shortened(time, fact.Speed);
        if (!recast && on.Contains(Lightspeed)) time -= 2500;
        if (recast && fact.Id == RainbowDrip && on.Contains(RainbowBright)) time -= 3500;
        if (recast && time <= ShortestRecast) return ShortestRecast;
        time = Math.Max(0, time) * Times(fact.Id, recast);
        if (recast) time = Math.Max(time, ShortestRecast);
        return (int)Math.Floor(time / 10 + 1e-9) * 10;
    }

    private double Times(uint action, bool recast) {
        var times = 1.0;
        foreach (var status in on) {
            if (Hastes.TryGetValue(status, out var haste) && (haste.Recast || !recast) && (haste.Actions is null || haste.Actions.Contains(action))) {
                times *= TimesOf(status, haste);
            }
        }
        if (recast) return times;
        if (action == FireIII && on.Contains(Firestarter) || action == RainbowDrip && on.Contains(RainbowBright)) return 0;
        if (fire == 3 && Ice.Contains(action) || ice == 3 && Fire.Contains(action)) times *= 0.5;
        return times;
    }

    /// <summary>Fuka is weaker before its trait.</summary>
    private double TimesOf(uint status, Haste haste) => status == 1299 && pull.Level < 78 ? 0.9 : haste.Times;

    /// <summary>With the player's speed, and what their job is faster by.</summary>
    private double Shortened(double time, SpeedStat stat) {
        if (stat == SpeedStat.None) return time;
        var centiseconds = Math.Floor(Math.Floor(Speeds[(int)stat - 1] * time / 1000) / 10);
        return centiseconds * 10 * JobSpeed(pull.JobId, pull.Level);
    }

    /// <summary>Monks and ninjas are faster by a trait, which grows with the monk's level.</summary>
    private static double JobSpeed(uint job, int level) => job switch {
        20 => level >= 76 ? 0.8 : level >= 40 ? 0.85 : level >= 20 ? 0.9 : 0.95,
        30 => level >= 45 ? 0.85 : 1,
        _ => 1,
    };

    private static bool IsCaster(uint job) => job is 6 or 7 or 26 or 24 or 25 or 27 or 28 or 33 or 35 or 36 or 40 or 42;

    private double SpeedOf(SpeedStat stat) {
        var value = stat == SpeedStat.SkillSpeed ? pull.SkillSpeed : pull.SpellSpeed;
        return value > 0 && facts.Speed(pull.Level) is { } level
            ? 1000 - Math.Floor(130.0 * (value - level.Base) / level.Divisor)
            : Guessed(stat);
    }

    // ---------------------------------------------------------------- a black mage's elements

    private void Elements(in Happening e) {
        if (pull.JobId != 25) return;
        switch (e.Id) {
            case 149: (fire, ice) = (ice > 0 ? 1 : 0, fire > 0 ? 1 : 0); break; // Transpose
            case 158: (fire, ice) = (3, 0); break; // Manafont
            case 16506: ice = Math.Min(3, ice + 1); break; // Umbral Soul
            case var _ when !e.Landed: break;
            case 141: (fire, ice) = ice > 0 ? (0, 0) : (Math.Min(3, fire + 1), 0); break;
            case 142: (fire, ice) = fire > 0 ? (0, 0) : (0, Math.Min(3, ice + 1)); break;
            case 147 or 25794 or 152 or 16505 or 162: (fire, ice) = (3, 0); break;
            case 25793 or 25795 or 154: (fire, ice) = (0, 3); break;
            case 3577 when fire == 0: (fire, ice) = (1, 0); break;
            case 159 or 3576 when ice == 0: (fire, ice) = (0, 1); break;
        }
    }

    // ---------------------------------------------------------------- when the log doesn't say how fast the player is

    /// <summary>The speed the times between two actions point to, the way xivanalysis guesses it for everybody but the log's own player.</summary>
    private double Guessed(SpeedStat stat) {
        const int batch = 45; // the log's times come in steps of about that
        var intervals = new List<double>();
        var up = new HashSet<uint>();
        (long Start, ActionFact Fact, bool WasCast, bool Done, double Times)? last = null;
        foreach (var e in pull.Events) {
            if (e.What == What.Gain && e.Who == pull.Player) up.Add(e.Id);
            if (e.What == What.Lose && e.Who == pull.Player) up.Remove(e.Id);
            if (e.What is not (What.Begin or What.Action) || facts.Action(e.Id) is not { OnGcd: true } fact) continue;
            if (e.What == What.Action && last is { Done: false } cast && cast.Fact.Id == e.Id) {
                last = cast with { Done = true };
                continue;
            }
            if (last is { Done: true } before && before.Fact.Speed == stat) {
                var taxed = before.WasCast && before.Fact.Cast >= BaseGcd;
                double takes = taxed ? before.Fact.Cast : before.Fact.Recast;
                intervals.Add((e.At - before.Start - (taxed ? CasterTax : 0)) / (takes / BaseGcd) / before.Times);
            }
            var times = JobSpeed(pull.JobId, pull.Level);
            foreach (var status in up) if (Hastes.TryGetValue(status, out var haste) && haste.Recast) times *= TimesOf(status, haste);
            last = (e.At, fact, e.What == What.Begin, e.What == What.Action, times);
        }
        if (intervals.Count == 0) return 1000;
        var counts = intervals.GroupBy(i => (int)Math.Floor(i / batch)).ToDictionary(g => g.Key, g => g.Count());
        var most = counts.MaxBy(c => c.Value).Key;
        double sum = 0, count = 0;
        for (var b = most - 2; b <= most + 2; b++) {
            var n = counts.GetValueOrDefault(b);
            sum += n * (b * batch + (batch - 1) / 2.0);
            count += n;
        }
        // No gear makes anybody slower than without any, and nothing makes them this much faster.
        return Math.Clamp(Math.Round(sum / count / 10) * 10 / BaseGcd * 1000, 800, 1000);
    }
}
