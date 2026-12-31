using System;
using System.Buffers.Text;
using System.Collections.Generic;
using System.Linq;

namespace NativeMeter.Analysis;

/// <summary>Judges the pulls of a log that is being read from a file, and keeps the reports there aren't any of yet.</summary>
// shortcut: its reports go by the server's clock and the meter's battles by this computer's. One that is off by more than a
// short pull's length may put such a pull's grade on its neighbour.
public sealed class SavedLog {
    private readonly PullAnalyzer analyzer;
    private DateTime now = DateTime.UnixEpoch;

    /// <param name="failed">Told about an error, which doesn't end the reading.</param>
    public SavedLog(IGameFacts facts, ReportStore store, Action<Exception>? failed = null) {
        analyzer = new PullAnalyzer(facts, () => now, failed);
        this.store = store;
        analyzer.Finished += report => {
            if (Held is { } held) held.Add(report);
            else Keep(report);
        };
    }

    private readonly ReportStore store;

    /// <summary>The reports, for somebody who wants to do something with them before they are kept. Null keeps each at once.</summary>
    public List<PullReport>? Held { get; init; }

    public void Keep(PullReport report) {
        if (Known(store, report) is { } known) {
            if (known.Version >= report.Version && (report.Rotation is null || store.HasRotation(known))) return;
            store.Renew(known, report);
            Filled++;
            return;
        }
        store.Save(report);
        Added++;
    }

    /// <summary>How many pulls have been graded that weren't before.</summary>
    public int Added { get; private set; }

    /// <summary>How many had a grade from an earlier version, or not yet what was used in them.</summary>
    public int Filled { get; private set; }

    public void Line(ReadOnlySpan<byte> line) {
        if (!Utf8Parser.TryParse(line, out int type, out var used) || line.Length < used + 34
            || !Utf8Parser.TryParse(line[(used + 1)..], out DateTimeOffset at, out _, 'O')) return;
        now = at.UtcDateTime;
        analyzer.Line(line, type, now);
    }

    public void End() => analyzer.End();

    /// <summary>The meter was there itself, by its own clock: the same place, and the same time for at least half of the shorter one.</summary>
    private static PullReport? Known(ReportStore store, PullReport report) => store.For(report.StartUtc, report.EndUtc).FirstOrDefault(r => {
        var from = r.StartUtc > report.StartUtc ? r.StartUtc : report.StartUtc;
        var to = r.EndUtc < report.EndUtc ? r.EndUtc : report.EndUtc;
        var shorter = Math.Min((r.EndUtc - r.StartUtc).TotalSeconds, (report.EndUtc - report.StartUtc).TotalSeconds);
        return r.Territory == report.Territory && r.JobId == report.JobId && 2 * (to - from).TotalSeconds >= shorter;
    });
}
