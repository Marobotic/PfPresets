using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading;
using System.Threading.Tasks;
using Dalamud.Plugin.Services;
using Dalamud.Utility;

namespace NativeMeter.Logs;

/// <summary>Something that was handed to Archon: the time it covers, when that was, and the report it became once Archon has said so.</summary>
public sealed record SentRun(DateTime FromUtc, DateTime ToUtc, DateTime AtUtc, string Report = "") {
    [JsonIgnore] public string? Link => Report.Length > 0 ? $"https://www.fflogs.com/reports/{Report}" : null;
}

/// <summary>
/// Getting runs to FFLogs. Their own app does the signing in and the uploading; this gives it exactly the run that is to
/// go up, and reads in its log what became of it. It needs nothing of the meter and works without. All of it happens in
/// the background, and what the pages read is replaced as a whole.
/// </summary>
/// <param name="logFolder">The player's own folder with logs, or empty.</param>
/// <param name="pluginConfigs">Dalamud's folder of plugin settings, where IINACT's are.</param>
/// <param name="ownFolder">Where the files with only one run go.</param>
public sealed class FfLogs(Func<string> logFolder, string pluginConfigs, string ownFolder, IPluginLog log) : IAsyncDisposable {
    private static readonly TimeSpan LookEvery = TimeSpan.FromSeconds(2);
    /// <summary>How often a log that is being written is read again for new fights.</summary>
    private static readonly TimeSpan ReadEvery = TimeSpan.FromSeconds(20);
    /// <summary>By then Archon has read a file it was given.</summary>
    private static readonly TimeSpan KeepFiles = TimeSpan.FromDays(1);
    private static readonly TimeSpan PumpEvery = TimeSpan.FromMilliseconds(400);
    private const int LogsRead = 3; // the newest, for a page without the meter

    private readonly OSPlatform system = Util.GetHostPlatform();
    private readonly CancellationTokenSource stop = new();
    private readonly LogList list = new();
    private readonly ArchonLog archon = new(Archon.SettingsFolder(Util.GetHostPlatform()));
    private Task look = Task.CompletedTask, work = Task.CompletedTask, reading = Task.CompletedTask, live = Task.CompletedTask;
    private DateTime nextLook, nextRead;
    private bool complained;
    private CancellationTokenSource? stopLive;
    private bool archonFollows; // it was started on the folder for live runs, and goes on following that
    private volatile IReadOnlyList<SentRun>? sent;
    private readonly object sentGate = new();

    private string SentFile => Path.Combine(ownFolder, "sent.json");
    private string LiveFolder => Path.Combine(ownFolder, "live");

    /// <summary>The newest logs, newest first.</summary>
    public IReadOnlyList<LogFile> Files { get; private set; } = [];

    /// <summary>ACT or IINACT is writing a log right now.</summary>
    public bool IsLogging => Files.Any(f => f.Growing);

    /// <summary>Whether Archon is there. Null before the first look, and on a Mac, where it can't be told from here.</summary>
    public bool? Installed { get; private set; }
    public ArchonNews News { get; private set; } = ArchonNews.None;

    /// <summary>What there is to say about the last button. Empty when all is said by what the page shows.</summary>
    public string Result { get; private set; } = string.Empty;

    /// <summary>A run is being taken out of its log.</summary>
    public bool Working => !work.IsCompleted;

    /// <summary>Since when a run goes up live. Null while none does.</summary>
    public DateTime? LiveSince { get; private set; }

    /// <summary>The duties in the newest logs. Null until they have been read, see <see cref="ReadDuties"/>.</summary>
    public IReadOnlyList<LogDuty>? Duties { get; private set; }

    /// <summary>Every frame while something wants to know: keeps all of this up to date.</summary>
    public void Look() {
        if (DateTime.UtcNow < nextLook || !look.IsCompleted || stop.IsCancellationRequested) return;
        nextLook = DateTime.UtcNow + LookEvery;
        look = Task.Run(() => {
            try {
                Files = list.Look(DateTime.UtcNow, logFolder(), pluginConfigs);
                if (system != OSPlatform.OSX) Installed = Archon.Find(system) is not null;
                News = archon.Read();
                FindReport();
            } catch (Exception ex) {
                if (!complained) log.Warning(ex, "[FFLogs] Could not look for logs or for Archon");
                complained = true;
            }
        });
    }

    /// <summary>Every frame while a page shows <see cref="Duties"/>.</summary>
    public void ReadDuties() {
        if (Files.Count == 0 || !reading.IsCompleted || DateTime.UtcNow < nextRead || stop.IsCancellationRequested) return;
        if (Duties is not null && !IsLogging && Files[0].WrittenUtc < nextRead - ReadEvery) return;
        nextRead = DateTime.UtcNow + ReadEvery;
        reading = Task.Factory.StartNew(() => {
            var found = new List<LogDuty>();
            foreach (var file in Files.Take(LogsRead)) {
                try {
                    found.AddRange(LogFights.Find(file.Path, file.Growing, _ => { }, stop.Token));
                } catch (OperationCanceledException) {
                    return;
                } catch (Exception ex) {
                    log.Warning(ex, "[FFLogs] A log could not be read");
                }
            }
            Duties = found;
        }, TaskCreationOptions.LongRunning);
    }

    // ------------------------------------------------------------- what has gone up

    /// <summary>What went up of this time, the newest if it did more than once. Null for nothing.</summary>
    public SentRun? SentOf(DateTime from, DateTime to) => Sent.LastOrDefault(s => FightRuns.Overlap(s.FromUtc, s.ToUtc, from, to));

    private IReadOnlyList<SentRun> Sent {
        get {
            if (sent is { } known) return known;
            lock (sentGate) {
                if (sent is null) {
                    try {
                        sent = File.Exists(SentFile) ? JsonSerializer.Deserialize<List<SentRun>>(File.ReadAllText(SentFile)) ?? [] : [];
                    } catch (Exception ex) when (ex is IOException or JsonException or UnauthorizedAccessException) {
                        sent = [];
                    }
                }
                return sent;
            }
        }
    }

    private void Remember(Func<IReadOnlyList<SentRun>, List<SentRun>> change) {
        lock (sentGate) {
            var now = change(Sent);
            sent = now;
            Directory.CreateDirectory(ownFolder);
            File.WriteAllText(SentFile + ".tmp", JsonSerializer.Serialize(now));
            File.Move(SentFile + ".tmp", SentFile, overwrite: true);
        }
    }

    /// <summary>The report Archon made last belongs to what it was given last, unless it is older than that.</summary>
    private void FindReport() {
        if (Sent is not [.., { Report: "" } last] || News is not { Report.Length: > 0, ReportUtc: { } at } || at < last.AtUtc) return;
        Remember(all => [.. all.SkipLast(1), last with { Report = News.Report }]);
    }

    // ------------------------------------------------------------- the buttons

    /// <summary>Opens Archon for the sign-in, or the page to get it from.</summary>
    public void SignIn() => Do(() => Archon.SignIn(system, Util.OpenLink));

    /// <summary>The log that has this time in it, or null.</summary>
    public LogFile? LogOf(DateTime from, DateTime to) =>
        Files.FirstOrDefault(f => f.BeganUtc < to && (f.Growing || f.WrittenUtc > from) && f.BeganUtc != default);

    /// <summary>Has Archon upload one run. Every other duty of that log stays here.</summary>
    /// <param name="onlySome">Not all of its pulls: then the player ticks them over there, because a log can't be cut that finely.</param>
    /// <returns>The path, for the clipboard, should Archon be open already. Null when this can't be done now.</returns>
    public string? Upload(DateTime from, DateTime to, bool onlySome = false) {
        if (LogOf(from, to) is not { } file) {
            Result = "There is no log of this run.";
            return null;
        }
        var path = Path.Combine(ownFolder, $"{Path.GetFileNameWithoutExtension(file.Path)}_{from.ToLocalTime():HHmmss}.log");
        return Do(() => {
            Clean(ownFolder);
            var duties = LogFights.Find(file.Path, file.Growing, _ => { }, stop.Token)
                .Where(d => d.Fights.Any(f => FightRuns.Overlap(f.StartUtc, f.StartUtc.AddSeconds(f.Seconds), from, to))).ToList();
            if (duties.Count == 0) return "There is no log of this run.";
            if (!LogCut.Write(file.Path, duties, path, stop.Token)) return "This log is damaged, so the run can't be taken out of it.";
            var said = onlySome ? Archon.UploadSome(system, Util.OpenLink) : Archon.Upload(path, live: false, system, Util.OpenLink);
            if (Archon.Find(system) is not null || system == OSPlatform.OSX) Remember(all => [.. all, new SentRun(from, to, DateTime.UtcNow)]);
            return said;
        }) ? Outside(path) : null;
    }

    /// <summary>Sends the run that is going on up as it happens. It ends with the run, see <see cref="LogRelay"/>.</summary>
    /// <param name="territory">The duty's territory.</param>
    /// <param name="since">When the player went in.</param>
    /// <returns>As <see cref="Upload"/>.</returns>
    public string? GoLive(uint territory, DateTime since) {
        if (!live.IsCompleted || stop.IsCancellationRequested || Files.FirstOrDefault(f => f.Growing) is not { } file) return null;
        var ending = stopLive = CancellationTokenSource.CreateLinkedTokenSource(stop.Token);
        (LiveSince, Result) = (since, string.Empty);
        live = Task.Run(async () => {
            try {
                Clean(LiveFolder);
                using var relay = LogRelay.Start(file.Path, territory, Path.Combine(LiveFolder, $"Network_{DateTime.Now:yyyyMMdd_HHmmss}.log"), ending.Token);
                if (relay is null) {
                    Result = "This log is damaged, so it can't go up.";
                    return;
                }
                relay.Pump();
                // Still open from an earlier run, it takes up the new file by itself.
                if (!archonFollows || !Archon.IsRunning(system)) {
                    Result = Archon.Upload(LiveFolder, live: true, system, Util.OpenLink);
                    archonFollows = Archon.Find(system) is not null;
                }
                Remember(all => [.. all, new SentRun(since, DateTime.UtcNow, DateTime.UtcNow)]);
                while (!relay.IsOver && !ending.IsCancellationRequested) {
                    relay.Pump();
                    await Task.Delay(PumpEvery, ending.Token).ContinueWith(_ => { }, TaskScheduler.Default);
                }
                Remember(all => [.. all.Select(s => s.FromUtc == since ? s with { ToUtc = DateTime.UtcNow } : s)]);
            } catch (OperationCanceledException) {
                // ended before it had begun
            } catch (Exception ex) {
                Result = "Going live did not work. /xllog says why.";
                log.Error(ex, "[FFLogs] Going live failed");
            } finally {
                LiveSince = null;
            }
        });
        return Outside(LiveFolder);
    }

    /// <summary>What comes after this doesn't go up any more.</summary>
    public void EndLive() => stopLive?.Cancel();

    public void ClearResult() => Result = string.Empty;

    /// <summary>Files of earlier runs, once Archon is done with them.</summary>
    private static void Clean(string folder) {
        Directory.CreateDirectory(folder);
        foreach (var old in new DirectoryInfo(folder).EnumerateFiles("Network_*").Where(f => DateTime.UtcNow - f.LastWriteTimeUtc > KeepFiles)) {
            try {
                old.Delete();
            } catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) {
                // next time
            }
        }
    }

    private static string Outside(string path) => Util.IsWine() ? Archon.OutsideWine(path) : path;

    /// <summary>One thing at a time, and what came of it for the page. False when another is still at it.</summary>
    private bool Do(Func<string> button) {
        if (Working || stop.IsCancellationRequested) return false;
        Result = string.Empty;
        work = Task.Run(() => {
            try {
                Result = button();
            } catch (OperationCanceledException) {
                // the plugin is stopping
            } catch (Exception ex) {
                Result = "That did not work. /xllog says why.";
                log.Error(ex, "[FFLogs] A button failed");
            }
        });
        return true;
    }

    public async ValueTask DisposeAsync() {
        stop.Cancel();
        await Task.WhenAll(look, work, reading, live);
        list.Dispose();
    }
}
