using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using NativeMeter.Logs;

namespace NativeMeter.Analysis;

/// <summary>
/// Judges the pulls of runs the meter has saved and nobody has judged yet, or that were judged by an older version, from the
/// log they are in. Only the part of the log with that duty is read, one run at a time and on a thread of its own.
/// </summary>
/// <param name="grades">Makes a reader that holds its reports.</param>
/// <param name="done">A file that remembers which runs have been read. What isn't in the log now won't be later either.</param>
/// <param name="failed">Told, on any thread, when a log could not be read.</param>
public sealed class OldPulls(ReportStore store, Func<SavedLog> grades, string done, Action<Exception> failed) : IDisposable {
    /// <summary>The shortest that gets a report has 15 s, and the meter and the log don't quite agree on where one ends.</summary>
    private const double WorthALook = 20;

    private readonly CancellationTokenSource stop = new();
    private readonly HashSet<string> tried = Known(done, failed);
    private readonly Dictionary<string, (long Length, List<(long At, DateTime Utc)> Places)> zones = []; // of the logs that have been read
    private Task work = Task.CompletedTask;

    /// <summary>When the run began that is being read. Null while none is.</summary>
    public DateTime? Reading => work.IsCompleted ? null : reading;
    private DateTime reading;

    /// <summary>Whether something of this run could still be found out.</summary>
    /// <param name="logs">The logs with it. Mostly there is one.</param>
    public bool Needs(FightRun run, IReadOnlyList<LogFile> logs) {
        if (logs.Count == 0 || tried.Contains(Id(run))) return false;
        if (logs.Any(l => l.Growing) && DateTime.UtcNow - run.EndUtc < TimeSpan.FromMinutes(2)) return false; // it may still go on, and is judged as it happens
        var known = store.For(run.StartUtc.AddSeconds(-30), run.EndUtc.AddSeconds(30));
        return run.Pulls.Any(p => p.Seconds >= WorthALook && !known.Any(r => r.Version >= PullReport.Current && Shared(r, p) * 2 > Math.Min(p.Seconds, (r.EndUtc - r.StartUtc).TotalSeconds)));
    }

    private static double Shared(PullReport r, RunPull p) {
        var (from, to) = (r.StartUtc > p.StartUtc ? r.StartUtc : p.StartUtc, p.StartUtc.AddSeconds(p.Seconds) is var end && end < r.EndUtc ? end : r.EndUtc);
        return (to - from).TotalSeconds;
    }

    /// <summary>Reads it. Does nothing while another one is being read.</summary>
    public void Read(FightRun run, IReadOnlyList<LogFile> logs) {
        if (!work.IsCompleted || stop.IsCancellationRequested || logs.Any(l => !File.Exists(l.Path))) return; // the list of logs is a moment old
        tried.Add(Id(run));
        reading = run.StartUtc;
        work = Task.Factory.StartNew(() => {
            try {
                foreach (var log in logs) Read(log, run);
                Directory.CreateDirectory(Path.GetDirectoryName(done)!);
                File.AppendAllLines(done, [Id(run)]);
            } catch (OperationCanceledException) {
                // The meter is stopping. The run is found again the next time.
            } catch (Exception ex) {
                failed(ex);
            }
        }, TaskCreationOptions.LongRunning);
    }

    /// <summary>With the version: when pulls are judged differently, it is worth another look.</summary>
    private static string Id(FightRun run) => $"{run.StartUtc:yyyyMMdd-HHmmss-fffffff} {PullReport.Current}";

    private static HashSet<string> Known(string done, Action<Exception> failed) {
        try {
            return File.Exists(done) ? [.. File.ReadAllLines(done)] : [];
        } catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) {
            failed(ex);
            return [];
        }
    }

    /// <summary>A log is a few hundred megabytes and has a whole evening of runs in it, so it is only gone through once.</summary>
    private List<(long At, DateTime Utc)> PlacesOf(LogFile log) {
        var length = new FileInfo(log.Path).Length;
        if (zones.TryGetValue(log.Path, out var known) && known.Length == length) return known.Places;
        // One that has grown since goes on from the last place in it.
        var places = known.Places is { Count: > 0 } before && known.Length < length
            ? [.. before.SkipLast(1), .. LogZones.Find(log.Path, stop.Token, before[^1].At)]
            : LogZones.Find(log.Path, stop.Token);
        zones[log.Path] = (length, places);
        return places;
    }

    /// <summary>
    /// How far the meter's clock was from the log's: the meter goes by this computer's and the log by the server's. It is the
    /// difference that most of the run's pulls agree on.
    /// </summary>
    internal static TimeSpan Apart(IReadOnlyList<RunPull> pulls, IReadOnlyList<PullReport> reports) {
        var all = pulls.SelectMany(p => reports.Select(r => p.StartUtc - r.StartUtc)).Where(d => d.Duration() < TimeSpan.FromMinutes(1)).ToList();
        if (all.Count == 0) return TimeSpan.Zero;
        var best = all.OrderByDescending(d => all.Count(o => (o - d).Duration() < TimeSpan.FromSeconds(2))).ThenBy(d => d.Duration()).First();
        var same = all.Where(o => (o - best).Duration() < TimeSpan.FromSeconds(2)).Order().ToList();
        return same[same.Count / 2];
    }

    private void Read(LogFile log, FightRun run) {
        var (path, growing, from, to) = (log.Path, log.Growing, run.StartUtc, run.EndUtc);
        var places = PlacesOf(log);
        var saved = grades();
        for (var i = 0; i < places.Count; i++) {
            var last = i == places.Count - 1;
            if (places[i].Utc >= to || (!last && places[i + 1].Utc <= from)) continue;
            var end = last ? long.MaxValue : places[i + 1].At;
            using var lines = new LogLines(path, places[i].At);
            var over = false;
            while (!over && lines.ReadOn((line, at) => {
                over |= at >= end;
                if (!over) saved.Line(line);
            })) stop.Token.ThrowIfCancellationRequested();
            if (!last || !growing) saved.End();
        }
        if (saved.Held is not { Count: > 0 } reports) return;
        var apart = Apart(run.Pulls, reports);
        foreach (var r in reports) saved.Keep(r with { StartUtc = r.StartUtc + apart, EndUtc = r.EndUtc + apart });
    }

    /// <summary>For the tests and for the end: what is under way is over.</summary>
    internal Task Done => work;

    public void Dispose() => stop.Cancel();
}
