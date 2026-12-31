using System;
using System.Collections.Generic;
using System.Linq;

namespace NativeMeter.Analysis;

/// <summary>
/// A pull somebody else has on FFLogs, as our server hands it out, made into what the player's own are. So the same code works
/// out its casting uptime and its time line. How fast that player was is not in there: it is told from their own casts.
/// </summary>
/// <param name="Events">[ms from the beginning, what, action or status, on whom, stacks, seconds]. On whom: 1 is the player, 0 anybody else of the party, and each enemy has a number of its own.</param>
public sealed record OtherPull(uint JobId, double Seconds, IReadOnlyList<double[]> Events) {
    /// <summary>The level it was done at: an old fight takes some of a job's actions away.</summary>
    public int Level { get; init; } = 100;

    /// <summary>Whether it was a kill. At the end of a wipe everybody is dead, and that is no mistake.</summary>
    public bool Won { get; init; } = true;

    /// <summary>The bosses of the fight, when they are known.</summary>
    public IReadOnlyList<BossPhase> Phases { get; init; } = [];

    private const uint Me = 0x10000001, Friend = 0x10000002, Foe = 0x40000000;
    private static readonly What[] Kinds = [What.Begin, What.Action, What.Gain, What.Lose, What.Death, What.Targetable, What.Untargetable, What.Hit];

    /// <returns>Null when there is nothing in it.</returns>
    public PullReport? Report(IGameFacts facts, uint territory, DateTime at) {
        var events = new List<Happening>();
        foreach (var e in Events) {
            if (e is not { Length: >= 6 } || e[1] is not (>= 0 and < 8)) continue;
            var (what, who) = (Kinds[(int)e[1]], e[3] switch { 1 => Me, 0 => Friend, _ => Foe + (uint)e[3] });
            events.Add(new Happening((long)e[0], what, (uint)e[2], who, Me, (int)e[4], (float)e[5], Landed: what == What.Action && who >= Foe));
        }
        if (!events.Exists(e => e.What == What.Action)) return null;
        // A boss has invisible helpers that act for it from beginning to end. Only what the player went for can be hit.
        var hit = events.Where(e => e.Who >= Foe && e.What is What.Begin or What.Action).Select(e => e.Who).ToHashSet();
        events.RemoveAll(e => e.What == What.Hit && !hit.Contains(e.Who));
        // An enemy goes on acting while it can't be targeted, and says nothing by it: before the first time it can, and after it can't any more.
        var there = events.Where(e => e.What is What.Targetable or What.Untargetable).GroupBy(e => e.Who).ToDictionary(g => g.Key, g => g.MinBy(e => e.At).What == What.Untargetable);
        var acts = new List<Happening>();
        foreach (var e in events.Where(e => e.Who >= Foe).OrderBy(e => e.At)) {
            if (e.What is What.Targetable) there[e.Who] = true;
            else if (e.What is What.Untargetable or What.Death) there[e.Who] = false;
            else if (e.What == What.Hit && !there.GetValueOrDefault(e.Who, true)) acts.Add(e);
        }
        var nothing = acts.ToHashSet();
        events.RemoveAll(nothing.Contains);
        events.AddRange(TakenAway(events));
        // Somebody pulled: the first enemy was there from the beginning, also when this player's first hit came a second later.
        if (events.Where(e => e.Who >= Foe && e.What is What.Begin or What.Action).OrderBy(e => e.At).Select(e => e.Who).FirstOrDefault(w => w >= Foe) is not 0 and var pulled) events.Add(new Happening(0, What.Hit, 0, pulled));
        // What makes a spell instant ends in the same millisecond as the spell: it was still there for it.
        events = [.. events.OrderBy(e => e.At).ThenBy(e => e.What == What.Lose)];

        // What was on them at the pull is only heard of when it goes.
        var known = new HashSet<(uint, uint)>();
        var before = new List<Happening>();
        foreach (var e in events) if (e.What is What.Gain or What.Lose && known.Add((e.Id, e.Who)) && e.What == What.Lose) before.Add(e with { At = -PullRecord.Before, What = What.Gain, Seconds = 0 });

        var foes = events.Select(e => e.Who).Where(w => w >= Foe).ToHashSet();
        var pull = new PullRecord(0, (long)(Seconds * 1000), Me, JobId, Level, 0, 0, 8, Won, foes, [.. before, .. events]);
        // What was eaten before the pull isn't in there, so nothing can be said about it.
        return Judge.Report(pull, facts, territory, at - DateTime.UnixEpoch, Phases) is { } report
            ? report with { Checks = [.. report.Checks.Where(c => c.Key != "food")], Findings = [.. report.Findings.Where(f => f.Key != "food")] } : null;
    }

    /// <summary>FFLogs doesn't say it either when a boss is taken away between two phases: it is gone after the last thing it did or that was done to it, once another has come.</summary>
    private static List<Happening> TakenAway(List<Happening> events) {
        var gone = new List<Happening>();
        foreach (var next in events.Where(e => e.What == What.Targetable)) {
            foreach (var foe in events.Where(e => e.What is What.Action or What.Hit && e.Who >= Foe && e.Who != next.Who && e.At < next.At).Select(e => e.Who).Distinct()) {
                var own = events.Where(e => e.Who == foe && e.What is (What.Begin or What.Action or What.Hit or What.Targetable or What.Untargetable)).ToList();
                var last = own.FindLast(e => e.At < next.At);
                if (last.What == What.Untargetable || own.Exists(e => e.At >= next.At)) continue;
                gone.Add(new Happening(Math.Min(last.At + 500, next.At - 1), What.Untargetable, 0, foe));
            }
        }
        return gone;
    }
}
