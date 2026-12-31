using System;
using System.Collections.Generic;
using System.Linq;
using NativeMeter.Data;

namespace NativeMeter.Logs;

/// <summary>One pull of a run.</summary>
/// <param name="Record">Its id in the history, or empty when only a log has it.</param>
/// <param name="Boss">Who was hit the most, or empty when the duty's name says it.</param>
public sealed record RunPull(DateTime StartUtc, double Seconds, string Result, string Record, string Boss = "");

/// <summary>One stay in a duty, with every pull in it, first to last.</summary>
public sealed record FightRun(string Name, uint ImageId, IReadOnlyList<RunPull> Pulls) {
    /// <summary>Who played. Null when that wasn't written down.</summary>
    public string? Character { get; init; }
    public DateTime StartUtc => Pulls[0].StartUtc;
    public DateTime EndUtc => Pulls[^1].StartUtc.AddSeconds(Pulls[^1].Seconds);
    public bool Cleared => Pulls[^1].Result == "Cleared";

    /// <summary>The pull to look at first: the clear, or the one that went on for the longest.</summary>
    public int Best => Cleared ? Pulls.Count - 1 : Enumerable.Range(0, Pulls.Count).MaxBy(i => Pulls[i].Seconds);
}

/// <summary>Makes runs of the battles that were saved, or that are in a log.</summary>
public static class FightRuns {
    /// <summary>Longer than this without a pull is another run, also in the same duty.</summary>
    private static readonly TimeSpan Pause = TimeSpan.FromMinutes(30);

    /// <param name="entries">Oldest first, as <see cref="HistoryStore.Entries"/> has them.</param>
    /// <returns>Newest first. Only duties: neither the open world nor PvP, which FFLogs has no place for.</returns>
    public static List<FightRun> From(IReadOnlyList<HistoryEntry> entries) {
        var runs = new List<FightRun>();
        var pulls = new List<HistoryEntry>();
        foreach (var e in entries.Where(e => e.ContentId != 0 && e.EffectiveCategory != DutyCategory.Pvp).OrderBy(e => e.StartUtc)) {
            if (pulls.Count > 0 && !IsSameRun(pulls[^1], e)) Close();
            pulls.Add(e);
        }
        if (pulls.Count > 0) Close();
        runs.Reverse();
        return runs;

        void Close() {
            runs.Add(new FightRun(pulls[0].Title, pulls[0].ImageId, [.. pulls.Select(p => new RunPull(p.StartUtc, p.DurationSeconds, p.Result, p.Id, p.Subtitle))]) { Character = pulls[0].Character is { Length: > 0 } who ? who : null });
            pulls.Clear();
        }
    }

    private static bool IsSameRun(HistoryEntry last, HistoryEntry next) =>
        next.ContentId == last.ContentId && next.Character == last.Character && last.Result != "Cleared"
        && next.StartUtc - last.StartUtc.AddSeconds(last.DurationSeconds) < Pause;

    /// <param name="pictureOf">Territory id to the duty's picture; 0 for a place that is no duty.</param>
    /// <returns>Newest first.</returns>
    public static List<FightRun> From(IEnumerable<LogDuty> duties, Func<uint, uint> pictureOf) =>
        [.. duties.Select(d => (Duty: d, Picture: pictureOf(d.Territory))).Where(d => d.Picture != 0)
            .Select(d => new FightRun(d.Duty.Name, d.Picture, [.. d.Duty.Fights.Select(f => new RunPull(f.StartUtc, f.Seconds, f.Result, string.Empty, f.Boss))]))
            .OrderByDescending(r => r.StartUtc)];

    /// <summary>Whether two times are about the same thing. A log goes by the server's clock and the meter by this computer's.</summary>
    public static bool Overlap(DateTime from, DateTime to, DateTime otherFrom, DateTime otherTo) {
        var apart = TimeSpan.FromSeconds(30);
        return from - apart < otherTo && otherFrom < to + apart;
    }
}
