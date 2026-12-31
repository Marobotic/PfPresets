using System;
using System.Collections.Generic;
using System.Linq;

namespace NativeMeter.Analysis;

/// <summary>One action of the player's. Seconds from the pull's beginning; what came before it is below zero.</summary>
/// <param name="At">When its cast began, or when it was used if it has none.</param>
/// <param name="Recast">The global cooldown it started, 0 for an ability.</param>
public sealed record RotationStep(uint Action, double At, double Cast, double Recast, bool Gcd) {
    /// <summary>When the next one could have begun.</summary>
    public double Ready => At + Math.Max(Cast, Recast);
}

public sealed record RotationStretch(double From, double To);

/// <summary>Something that is to stay up, and when it was.</summary>
public sealed record RotationLane(string Name, uint IconId, IReadOnlyList<RotationStretch> Up);

public sealed record RotationLabel(string Name, uint IconId);

/// <summary>A pull as the time line draws it.</summary>
/// <param name="Earlier">What was used in the minutes before: it may not have been back at the pull.</param>
/// <param name="Away">There was nothing to hit.</param>
/// <param name="Actions">Everything in <paramref name="Steps"/>, in the game's language.</param>
public sealed record Rotation(
    uint JobId, int Level, double Seconds, IReadOnlyList<RotationStep> Steps, IReadOnlyList<RotationStep> Earlier, IReadOnlyList<RotationLane> Lanes,
    IReadOnlyList<RotationStretch> Away, IReadOnlyList<RotationStretch> Dead, IReadOnlyDictionary<uint, RotationLabel> Actions) {
    /// <summary>The player could do nothing: a stun, or a cutscene that is part of the fight.</summary>
    public IReadOnlyList<RotationStretch> Held { get; init; } = [];

    /// <summary>A file can be whole and still say nothing.</summary>
    internal bool IsWhole => Steps is not null && Earlier is not null && Away is not null && Held is not null && Dead is not null && Lanes?.All(l => l?.Up is not null) == true
        && Actions is not null && Steps.All(s => s is not null && Actions.ContainsKey(s.Action));
}

/// <summary>One of the job's damage cooldowns over a pull.</summary>
/// <param name="Cooling">Until all its charges are back.</param>
/// <param name="Waiting">It was ready, with all its charges, there was something to hit, and it was longer than anybody is blamed for.</param>
public sealed record CooldownLane(uint Action, string Name, uint IconId, IReadOnlyList<double> Uses, IReadOnlyList<RotationStretch> Cooling, IReadOnlyList<RotationStretch> Waiting);

/// <summary>How often each of two pulls used something.</summary>
public sealed record UseCount(uint Action, RotationLabel Label, bool Gcd, int Mine, int Theirs);

/// <summary>What the time line says about one rotation, and about two of them.</summary>
public static class Rotations {
    public static IReadOnlyList<CooldownLane> Cooldowns(Rotation pull) {
        if (JobBook.Of(pull.JobId) is not { } job) return [];
        var all = job.Cooldowns.Concat(job.IfUsed?.Cooldowns ?? []).ToList();
        if (job.RaidBuff is { } raid && all.TrueForAll(c => c.Action != raid.Action)) all.Add(new Cooldown(raid.Action, raid.Name, raid.Recast, 1, true, 10, raid.MinLevel));
        var idle = Merge(pull.Away.Concat(pull.Held).Concat(pull.Dead));
        var lanes = new List<CooldownLane>();
        foreach (var cd in all.Where(c => c.Recast > 0 && (pull.Level >= 100 || pull.Level >= c.MinLevel))) {
            uint[] ids = [cd.Action, .. cd.Shares];
            var uses = pull.Earlier.Concat(pull.Steps).Where(s => ids.Contains(s.Action)).ToList();
            // One that wasn't used at all has no icon either; the findings speak of it.
            if (uses.FindLast(s => pull.Actions.ContainsKey(s.Action)) is not { } known) continue;
            var label = pull.Actions[known.Action];
            var (cooling, waiting) = Charges([.. uses.Select(s => s.At)], cd.Recast, Math.Max(3, cd.Slack), pull.Seconds, idle);
            lanes.Add(new CooldownLane(cd.Action, label.Name, label.IconId, [.. pull.Steps.Where(s => ids.Contains(s.Action)).Select(s => s.At)], cooling, waiting));
        }
        return lanes;
    }

    private static (List<RotationStretch> Cooling, List<RotationStretch> Waiting) Charges(List<double> uses, double recast, double slack, double end, List<RotationStretch> idle) {
        var (cooling, waiting) = (new List<RotationStretch>(), new List<RotationStretch>());
        double full = double.MinValue, since = 0;
        foreach (var use in uses.Order().Append(end)) {
            if (use >= full) {
                if (full > double.MinValue && full > 0) cooling.Add(new RotationStretch(since, full));
                var free = Without(Math.Max(full, 0), Math.Min(use, end), idle).ToList();
                if (free.Sum(f => f.To - f.From) > slack) waiting.AddRange(free);
                since = use;
            }
            if (use >= end) break;
            full = Math.Max(full, use) + recast;
        }
        if (full > end) cooling.Add(new RotationStretch(since, end));
        return (cooling, waiting);
    }

    /// <summary>How often each action was used, as far as both pulls went. The biggest differences first.</summary>
    public static IReadOnlyList<UseCount> Compare(Rotation mine, Rotation theirs) {
        var until = Math.Min(mine.Seconds, theirs.Seconds);
        var (a, b) = (Count(mine), Count(theirs));
        return [.. a.Keys.Union(b.Keys)
            .Select(id => new UseCount(id, mine.Actions.GetValueOrDefault(id) ?? theirs.Actions[id], (mine.Steps.FirstOrDefault(s => s.Action == id) ?? theirs.Steps.First(s => s.Action == id)).Gcd, a.GetValueOrDefault(id), b.GetValueOrDefault(id)))
            .OrderByDescending(u => Math.Abs(u.Mine - u.Theirs)).ThenByDescending(u => u.Mine + u.Theirs).ThenBy(u => u.Label.Name, StringComparer.Ordinal)];

        Dictionary<uint, int> Count(Rotation pull) => pull.Steps.Where(s => s.At <= until).GroupBy(s => s.Action).ToDictionary(g => g.Key, g => g.Count());
    }

    private static List<RotationStretch> Merge(IEnumerable<RotationStretch> stretches) {
        var merged = new List<RotationStretch>();
        foreach (var s in stretches.OrderBy(s => s.From)) {
            if (merged.Count > 0 && s.From <= merged[^1].To) merged[^1] = merged[^1] with { To = Math.Max(merged[^1].To, s.To) };
            else merged.Add(s);
        }
        return merged;
    }

    private static IEnumerable<RotationStretch> Without(double from, double to, List<RotationStretch> gone) {
        foreach (var g in gone.Where(g => g.To > from && g.From < to)) {
            if (g.From > from) yield return new RotationStretch(from, g.From);
            from = g.To;
        }
        if (to > from) yield return new RotationStretch(from, to);
    }
}
