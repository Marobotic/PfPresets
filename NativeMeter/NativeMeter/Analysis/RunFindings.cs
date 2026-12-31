using System;
using System.Collections.Generic;
using System.Linq;

namespace NativeMeter.Analysis;

/// <summary>One mistake, or one thing done well, over a whole run.</summary>
/// <param name="Worst">How it was where it was worst, or for something good the last time.</param>
/// <param name="Pull">Which pull that was, from 0 on.</param>
/// <param name="Pulls">In how many pulls it was.</param>
public sealed record RunFinding(Finding Worst, int Pull, int Pulls);

/// <summary>Adds up what was found in the pulls of a run.</summary>
public static class RunFindings {
    /// <summary>The checklists of a run's pulls as one: uses and times added up, percents by how long each pull was.</summary>
    public static IReadOnlyList<Check> Checks(IEnumerable<PullReport?> pulls) =>
        [.. pulls.SelectMany(p => (p?.Checks ?? []).Select((check, place) => (check, place, seconds: Math.Max(p!.ActiveSeconds, 1))))
            .GroupBy(c => c.check.Key).OrderBy(g => g.Average(c => c.place)).Select(g => {
                var one = g.Last().check;
                if (one.Kind != CheckKind.Percent) return one with { Did = g.Sum(c => c.check.Did), Could = g.Sum(c => c.check.Could), Good = g.All(c => c.check.Good) };
                var did = g.Sum(c => c.check.Did * c.seconds) / g.Sum(c => c.seconds);
                return one with { Did = did, Good = did >= one.Could - 0.5 };
            })];

    /// <param name="pulls">First to last; null where there is no report.</param>
    /// <returns>What matters most first: by its weight, and then by how often it was.</returns>
    public static IReadOnlyList<RunFinding> Of(IReadOnlyList<PullReport?> pulls) =>
        [.. pulls.SelectMany((report, pull) => (report?.Findings ?? []).Select(finding => (finding, pull)))
            .GroupBy(f => (f.finding.Key, Good: f.finding.Weight == Weight.Good))
            .Select(g => {
                // Of two that weigh the same, the later: by then the player knew the fight better.
                var (finding, pull) = g.OrderByDescending(f => f.finding.Weight).ThenByDescending(f => f.pull).First();
                return new RunFinding(finding, pull, g.Select(f => f.pull).Distinct().Count());
            })
            .OrderByDescending(f => f.Worst.Weight).ThenByDescending(f => f.Pulls)];
}
