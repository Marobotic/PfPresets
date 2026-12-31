using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json.Serialization;

namespace NativeMeter.Analysis;

/// <summary>How much a finding matters. <see cref="Good"/> is something that went well.</summary>
public enum Weight { Good, Small, Medium, Big }

/// <summary>One thing that was done well or badly in a pull.</summary>
/// <param name="Key">The same for the same mistake in every pull, so that a run can add them up: "dot.1881", "gap", "death".</param>
/// <param name="Title">A few words: "Demolish fell off".</param>
/// <param name="Detail">One plain sentence with the number in it and what to do instead.</param>
/// <param name="IconId">The game's icon of the action or status it is about, or 0.</param>
/// <param name="AtSeconds">When in the pull, for each time it happened. May be empty.</param>
public sealed record Finding(string Key, Weight Weight, string Title, string Detail, uint IconId, IReadOnlyList<double> AtSeconds) {
    /// <summary>The number of it in a few signs: "6.2 s lost", "5 of 7".</summary>
    public string Short { get; init; } = string.Empty;
    /// <summary>What to do instead, and nothing else.</summary>
    public string Tip { get; init; } = string.Empty;
    /// <summary>The stretch of the pull each of <see cref="AtSeconds"/> is about, in the same order: what was lost, from when to when.</summary>
    public IReadOnlyList<RotationStretch> Moments { get; init; } = [];
}

public enum CheckKind : byte {
    /// <summary>Did it so many times of so many.</summary>
    Uses,
    /// <summary>So many percent, and what they should be.</summary>
    Percent,
    /// <summary>So many times, and none is best.</summary>
    Times,
}

/// <summary>One line of a pull's checklist.</summary>
/// <param name="IconId">The game's icon, or 0.</param>
/// <param name="Did">The uses, the percent or the times.</param>
/// <param name="Could">The uses there was time for, or the percent that is the goal.</param>
public sealed record Check(string Key, string Name, uint IconId, CheckKind Kind, double Did, double Could, bool Good);

/// <summary>Somebody of the party in one pull, for a list of them.</summary>
public sealed record PartyMark(string Name, uint JobId, double? Uptime, string World = "");

/// <summary>What somebody else of the party did in a pull. Never leaves this computer.</summary>
public sealed record PartyPull(string Name, PullReport Report, string World = "");

/// <summary>What the player did in one pull. Times are this computer's clock, like the meter's battles.</summary>
/// <param name="Uptime">Casting uptime in percent, 0 to 100, with the time nothing could be hit left out. Null when there was too little to tell.</param>
/// <param name="ActiveSeconds">How long there was something to hit: what <paramref name="Uptime"/> is a share of.</param>
public sealed record PullReport(
    DateTime StartUtc, DateTime EndUtc, uint Territory, uint JobId, double? Uptime, double ActiveSeconds, IReadOnlyList<Finding> Findings) {
    public string Grade => Grades.Of(Uptime);

    /// <summary>What there was to do, in the order it is read.</summary>
    public IReadOnlyList<Check> Checks { get; init; } = [];

    /// <summary>Goes up when pulls are judged differently. Reading a log again then judges its pulls anew.</summary>
    public const int Current = 6;
    public int Version { get; init; }

    /// <summary>The bosses of the pull, one after the other. Mostly there is one.</summary>
    public IReadOnlyList<BossPhase> Phases { get; init; } = [];

    /// <summary>The boss's enrage ended the pull, or null.</summary>
    public Enrage? Enrage { get; init; }

    /// <summary>Everybody of the player's party and their uptime, the player first.</summary>
    public IReadOnlyList<PartyMark> Party { get; init; } = [];

    /// <summary>What the others did. Only there until the report is saved: see <see cref="ReportStore.PartyOf"/>.</summary>
    [JsonIgnore] public IReadOnlyList<PartyPull> Others { get; init; } = [];

    /// <summary>Whose it is, when it isn't the player's own.</summary>
    [JsonIgnore] public string Who { get; init; } = string.Empty;

    /// <summary>What doesn't count for the uptime: there was nothing to hit, or the player could do nothing.</summary>
    [JsonIgnore] public double PausedSeconds => Math.Max(0, (EndUtc - StartUtc).TotalSeconds - ActiveSeconds);

    /// <summary>Only there until the report is saved. It has a file of its own: see <see cref="ReportStore.RotationOf"/>.</summary>
    [JsonIgnore] public Rotation? Rotation { get; init; }
}

/// <summary>The letters, as Maro set them (2026-12-28): 100 is S+, 99 S, 95 A+, 90 A, 80 B, and on down in tens.</summary>
public static class Grades {
    /// <summary>By what the player reads: 99.96 says "100.0%" and is an S+, 94.96 says "95.0%" and is an A+.</summary>
    public static string Of(double? uptime) => uptime is not { } u ? string.Empty : Math.Round(u, 1) switch {
        >= 100 => "S+", >= 99 => "S", >= 95 => "A+", >= 90 => "A", >= 80 => "B", >= 70 => "C", >= 60 => "D", _ => "F",
    };

    /// <summary>One uptime for a whole run: a long pull counts for more than a short one. Null when no pull could tell.</summary>
    public static double? Run(IEnumerable<PullReport> pulls) {
        var told = pulls.Where(p => p.Uptime is not null).ToList();
        var active = told.Sum(p => p.ActiveSeconds);
        return active > 0 ? told.Sum(p => p.Uptime!.Value * p.ActiveSeconds) / active : null;
    }
}
