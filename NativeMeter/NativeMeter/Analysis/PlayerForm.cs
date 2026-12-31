using System;
using System.Collections.Generic;
using System.Linq;

namespace NativeMeter.Analysis;

/// <summary>One side of how somebody plays.</summary>
/// <param name="Value">0 to 100.</param>
/// <param name="Says">The number behind it: "312 of 330".</param>
public sealed record Skill(string Name, double Value, string Says, string About);

/// <summary>What somebody's checklists say when they are laid over each other.</summary>
public static class PlayerForm {
    /// <returns>In the order they are drawn. One nothing is known about isn't there.</returns>
    public static IReadOnlyList<Skill> Skills(IReadOnlyList<PullReport> pulls) {
        var skills = new List<Skill>();
        if (Grades.Run(pulls) is { } uptime) skills.Add(new Skill("Uptime", uptime, $"{uptime:0.0}%", "How much of the time something was being cast"));
        Uses("Cooldowns", k => k.StartsWith("cooldown.", StringComparison.Ordinal), "Damage cooldowns used, of the times there was room for");
        Uses("Burst", k => k == "burst", "Strong hits under the party's buffs");
        Clean("Weaving", "weave", "Pulls without clipped GCDs");
        Clean("Flow", "gap", "Pulls without a pause in casting");
        Clean("Survival", "death", "Pulls without dying");
        return skills;

        void Uses(string name, Func<string, bool> key, string about) {
            var checks = pulls.SelectMany(p => p.Checks).Where(c => c.Kind == CheckKind.Uses && key(c.Key)).ToList();
            double did = checks.Sum(c => c.Did), could = checks.Sum(c => c.Could);
            if (could > 0) skills.Add(new Skill(name, 100 * did / could, $"{100 * did / could:0}%", $"{about}: {did:0} of {could:0}"));
        }

        void Clean(string name, string key, string about) {
            var checks = pulls.SelectMany(p => p.Checks).Where(c => c.Key == key).ToList();
            var good = checks.Count(c => c.Good);
            if (checks.Count > 0) skills.Add(new Skill(name, 100.0 * good / checks.Count, $"{good} of {checks.Count}", about));
        }
    }

    /// <summary>How the last few compare with the ones before them, in points. Null with too few to tell.</summary>
    /// <param name="uptimes">Oldest first.</param>
    public static double? Trend(IReadOnlyList<double> uptimes) {
        if (uptimes.Count < 4) return null;
        var last = Math.Clamp(uptimes.Count / 3, 2, 5);
        return uptimes.Skip(uptimes.Count - last).Average() - uptimes.SkipLast(last).TakeLast(2 * last).Average();
    }
}
