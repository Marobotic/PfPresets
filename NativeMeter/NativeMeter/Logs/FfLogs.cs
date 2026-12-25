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
    private static readonly TimeSpan PumpEvery = TimeSpan.FromMilliseconds(400), StepEvery = TimeSpan.FromMilliseconds(700), ProgressEvery = TimeSpan.FromMilliseconds(100);
    /// <summary>For signing in and for a big log. After that nobody is waiting any more.</summary>
    private static readonly TimeSpan GiveUp = TimeSpan.FromMinutes(45);
    /// <summary>What the last lines of a live run get to go up, before the app is closed.</summary>
    private static readonly TimeSpan LastLines = TimeSpan.FromSeconds(45);
    private const int LogsRead = 3; // the newest, for a page without the meter

    private readonly OSPlatform system = Util.GetHostPlatform();
    private readonly CancellationTokenSource stop = new();
    private readonly LogList list = new();
    private readonly ArchonHelper app = new(Util.GetHostPlatform(), Path.Combine(ownFolder, "app"));
    private readonly ArchonLog archon = new(Archon.SettingsFolder(Util.GetHostPlatform()));
    private readonly object archonGate = new();
    private Task look = Task.CompletedTask, work = Task.CompletedTask, reading = Task.CompletedTask;
    private DateTime nextLook, nextRead;
    private bool complained;
    private CancellationTokenSource? stopLive, stopJob;
    private Func<CancellationToken, Task>? waiting; // for the app to be installed
    private volatile UploadJob? job;
    private volatile IReadOnlyList<SentRun>? sent;
    private readonly object sentGate = new();

    private string SentFile => Path.Combine(ownFolder, "sent.json");
    private string LiveFolder => Path.Combine(ownFolder, "live");

    /// <summary>The newest logs, newest first.</summary>
    public IReadOnlyList<LogFile> Files { get; private set; } = [];

    /// <summary>ACT or IINACT is writing a log right now.</summary>
    public bool IsLogging => Files.Any(f => f.Growing);

    /// <summary>Whether the app is there. Null before the first look, and on a Mac, where it can't be told from here.</summary>
    public bool? Installed { get; private set; }
    public bool CanInstall => app.CanInstall;
    public ArchonNews News { get; private set; } = ArchonNews.None;

    /// <summary>The upload that is going on, or how the last one went. Null when there was none, or it has been put away.</summary>
    public UploadJob? Job => job;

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
                if (system != OSPlatform.OSX) Installed = app.Find() is not null;
                News = ReadArchon();
            } catch (Exception ex) {
                if (!complained) log.Warning(ex, "[FFLogs] Could not look for logs or for Archon");
                complained = true;
            }
        });
    }

    private ArchonNews ReadArchon() {
        lock (archonGate) return archon.Read();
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

    // ------------------------------------------------------------- the app

    /// <summary>Gets and installs the app, and then goes on with the upload that needed it.</summary>
    public void Install() {
        var next = waiting;
        Do(job is { Step: UploadStep.NeedsApp or UploadStep.Failed } known ? known : Blank, async ending => {
            if (!app.CanInstall) {
                Util.OpenLink(ArchonHelper.Page);
                throw new ArchonException("Install the Archon App from the page that opened.");
            }
            Step(UploadStep.Installing);
            try {
                var pace = new Pace();
                var shown = default(DateTime);
                await app.Install((bytes, total) => {
                    var now = DateTime.UtcNow;
                    if (bytes < total && now - shown < ProgressEvery) return;
                    shown = now;
                    job = job! with { Progress = (double)bytes / total, Bytes = bytes, Total = total, Speed = pace.Add(now, bytes) };
                }, ending);
            } finally {
                Installed = app.Find() is not null;
            }
            waiting = null;
            if (next is not null) await next(ending);
            else job = null;
        });
    }

    /// <summary>Opens the app, for the sign-in.</summary>
    public void OpenApp() => Do(Blank, _ => {
        if (!app.IsOurs && !app.IsSomebodyElses) app.Start();
        job = null;
        return Task.CompletedTask;
    });

    /// <summary>The page to install it from by hand.</summary>
    public static void OpenPage() => Util.OpenLink(ArchonHelper.Page);

    /// <summary>Nobody wants to go on with it, or everybody has seen how it went.</summary>
    public void PutAway() {
        if (job is not { Busy: false }) return;
        (job, waiting) = (null, null);
    }

    private static readonly UploadJob Blank = new(default, default, false, false, UploadStep.Opening);

    // ------------------------------------------------------------- uploading

    /// <summary>The log that has this time in it, or null.</summary>
    public LogFile? LogOf(DateTime from, DateTime to) =>
        Files.FirstOrDefault(f => f.BeganUtc < to && (f.Growing || f.WrittenUtc > from) && f.BeganUtc != default);

    /// <summary>Uploads one run. Every other duty of that log stays here. <see cref="Job"/> says how it goes.</summary>
    /// <param name="onlySome">Not all of its pulls: then the player ticks them in the app, because a log can't be cut that finely.</param>
    public void Upload(DateTime from, DateTime to, bool onlySome = false) {
        var file = LogOf(from, to);
        var path = Path.Combine(ownFolder, $"{Path.GetFileNameWithoutExtension(file?.Path)}_{from.ToLocalTime():HHmmss}.log");
        Do(new UploadJob(from, to, false, onlySome, UploadStep.Preparing, Path: ForApp(path)), async ending => {
            if (file is null) throw new ArchonException("There is no log of this run.");
            if (NeedsApp(e => Send(e))) return;
            await Send(ending);

            async Task Send(CancellationToken stopping) {
                Step(UploadStep.Preparing);
                await MakeRoom();
                Clean(ownFolder);
                var duties = LogFights.Find(file.Path, file.Growing, done => job = job! with { Progress = done }, stopping)
                    .Where(d => d.Fights.Any(f => FightRuns.Overlap(f.StartUtc, f.StartUtc.AddSeconds(f.Seconds), from, to))).ToList();
                if (duties.Count == 0) throw new ArchonException("There is no log of this run.");
                if (!LogCut.Write(file.Path, duties, path, stopping)) throw new ArchonException("This log is damaged.");
                size = new FileInfo(path).Length;
                pulls = duties.Sum(d => d.Fights.Count(f => FightRuns.Overlap(f.StartUtc, f.StartUtc.AddSeconds(f.Seconds), from, to)));
                pace = new Pace(over: 9); // it goes by whole pulls
                try {
                    Open();
                    await Follow(stopping);
                    // Done with it, and it is not a small program. After a failure it stays, because it may show why.
                    await app.Close();
                } finally {
                    LogList.TryDelete(new FileInfo(path)); // the app sends its own, much smaller version of it
                }
            }
        });
    }

    /// <summary>Sends the run that is going on up as it happens. It ends with the run, see <see cref="LogRelay"/>.</summary>
    /// <param name="territory">The duty's territory.</param>
    /// <param name="since">When the player went in.</param>
    public void GoLive(uint territory, DateTime since) {
        if (Files.FirstOrDefault(f => f.Growing) is not { } file) return;
        Do(new UploadJob(since, DateTime.UtcNow, true, false, UploadStep.Preparing, Path: ForApp(LiveFolder)), async ending => {
            if (NeedsApp(e => Send(e))) return;
            await Send(ending);

            async Task Send(CancellationToken stopping) {
                using var end = stopLive = CancellationTokenSource.CreateLinkedTokenSource(stopping);
                Step(UploadStep.Preparing);
                await MakeRoom();
                Clean(LiveFolder);
                using var relay = LogRelay.Start(file.Path, territory, Path.Combine(LiveFolder, $"Network_{DateTime.Now:yyyyMMdd_HHmmss}.log"), stopping)
                    ?? throw new ArchonException("This log is damaged.");
                LiveSince = since;
                try {
                    relay.Pump();
                    Open();
                    var nextStep = DateTime.UtcNow;
                    while (!relay.IsOver && !end.IsCancellationRequested) {
                        relay.Pump();
                        if (DateTime.UtcNow >= nextStep) {
                            await Advance();
                            nextStep = DateTime.UtcNow + StepEvery;
                        }
                        await Wait(PumpEvery, end.Token);
                    }
                } finally {
                    LiveSince = null;
                    job = job! with { ToUtc = DateTime.UtcNow };
                }
                await Wait(LastLines, stopping);
                // Not signed in all that time: the run is in its file, and can go up from its card.
                if (job is not { Step: UploadStep.Uploading }) throw new ArchonException("This run didn't go live. You can upload it.");
                Finish(ReadArchon());
                await app.Close();
            }
        });
    }

    /// <summary>True when the app has to be installed first. Then the player is asked, and <paramref name="next"/> comes after that.</summary>
    private bool NeedsApp(Func<CancellationToken, Task> next) {
        if (app.Find() is not null || system == OSPlatform.OSX) return false;
        waiting = next;
        Step(UploadStep.NeedsApp);
        return true;
    }

    /// <summary>It does one thing at a time.</summary>
    private async Task MakeRoom() {
        if (app.IsOurs) await app.Close();
        else if (app.IsSomebodyElses) throw new ArchonException("Close the Archon App, then try again.");
    }

    private DateTime openedUtc;

    private bool alone;
    private long size;
    private int pulls;
    private Pace pace = new();

    /// <summary>By then its buttons have been pressed, or they are not where they were.</summary>
    private static readonly TimeSpan AloneFor = TimeSpan.FromSeconds(45);

    /// <param name="outOfSight">If that works here, somebody is signed in, and there is nothing to pick.</param>
    private void Open(bool outOfSight = true) {
        Step(UploadStep.Opening);
        openedUtc = DateTime.UtcNow.AddSeconds(-1);
        alone = outOfSight && !job!.OnlySome && app.CanWorkAlone && ReadArchon().SignedInUtc is not null;
        if (alone) app.StartAlone(job!.Path, job.Live);
        else app.Start();
    }

    /// <summary>Until it is up or has failed.</summary>
    private async Task Follow(CancellationToken stopping) {
        while (job is { Busy: true }) {
            await Task.Delay(StepEvery, stopping);
            await Advance();
            if (DateTime.UtcNow - openedUtc > GiveUp) throw new ArchonException("FFLogs took too long.");
        }
    }

    private async Task Advance() {
        var news = ReadArchon();
        var next = job!.Next(news, openedUtc, app.IsOurs, DateTime.UtcNow);
        if (next.Step == UploadStep.Failed) throw new ArchonException(next.Error);
        if (next.Step == UploadStep.Done) {
            Finish(news);
        } else if (alone && next.Step is (UploadStep.SignIn or UploadStep.Pick)) {
            // Nobody sees what it asks for. Pressing its buttons takes a moment; after that the player has to.
            if (next.Step == UploadStep.Pick && DateTime.UtcNow - openedUtc < AloneFor) return;
            await app.Close();
            Open(outOfSight: false);
        } else {
            if (next.Step == UploadStep.Uploading && !next.Live) next = (next with { Total = size, Pulls = pulls }).Reach(news, DateTime.UtcNow, pace);
            job = next;
        }
    }

    /// <summary>It is up: from now on its card opens the report.</summary>
    private void Finish(ArchonNews news) {
        var now = job!;
        var report = news.ReportUtc >= now.FromUtc ? news.Report : string.Empty;
        News = news;
        Remember(all => [.. all, new SentRun(now.FromUtc, now.ToUtc, DateTime.UtcNow, report)]);
        job = now with { Step = UploadStep.Done };
    }

    private void Step(UploadStep step) => job = job! with { Step = step, Error = string.Empty, Progress = 0, Bytes = 0, Total = 0, Speed = 0 };

    private static Task Wait(TimeSpan time, CancellationToken stopping) => Task.Delay(time, stopping).ContinueWith(_ => { }, TaskScheduler.Default);

    /// <summary>What comes after this doesn't go up any more.</summary>
    public void EndLive() => stopLive?.Cancel();

    /// <summary>Drops what is going on, and nothing of it goes up any more.</summary>
    public void Cancel() => stopJob?.Cancel();

    /// <summary>Files of earlier runs: they are only for the app, and it is done with them.</summary>
    private static void Clean(string folder) {
        Directory.CreateDirectory(folder);
        foreach (var old in new DirectoryInfo(folder).EnumerateFiles("Network_*")) LogList.TryDelete(old);
    }

    private string ForApp(string path) => system == OSPlatform.Windows ? path : Archon.OutsideWine(path);

    /// <summary>One thing at a time, and how it goes in <see cref="Job"/>. False when another is still at it.</summary>
    private bool Do(UploadJob begin, Func<CancellationToken, Task> button) {
        if (!work.IsCompleted || stop.IsCancellationRequested) return false;
        job = begin;
        var mine = stopJob = CancellationTokenSource.CreateLinkedTokenSource(stop.Token);
        work = Task.Run(async () => {
            try {
                await button(mine.Token);
            } catch (OperationCanceledException) {
                (job, waiting) = (null, null);
                await app.Close();
            } catch (ArchonException ex) {
                job = job! with { Step = UploadStep.Failed, Error = ex.Message };
                log.Warning($"[FFLogs] Not uploaded: {ex.Message}");
            } catch (Exception ex) {
                job = job! with { Step = UploadStep.Failed, Error = "Something went wrong. /xllog says what." };
                log.Error(ex, "[FFLogs] An upload failed");
            }
            // One nobody sees must never be left running.
            if (alone && job is not { Busy: true }) await app.Close();
        });
        return true;
    }

    // ------------------------------------------------------------- old logs

    /// <summary>How many logs are older than that, and how big they are. Of the ones in <see cref="Files"/>.</summary>
    public (int Count, long Bytes) OlderThan(TimeSpan age) {
        var old = Files.Where(f => IsOld(f, age)).ToList();
        return (old.Count, old.Sum(f => f.Length));
    }

    /// <summary>Deletes them for good. Never one that is being written.</summary>
    public void DeleteOlderThan(TimeSpan age) {
        var old = Files.Where(f => IsOld(f, age)).ToList();
        Task.Run(() => {
            foreach (var file in old) LogList.TryDelete(new FileInfo(file.Path));
            nextLook = default;
        });
    }

    private static bool IsOld(LogFile file, TimeSpan age) => !file.Growing && DateTime.UtcNow - file.WrittenUtc > age;

    public async ValueTask DisposeAsync() {
        stop.Cancel();
        await Task.WhenAll(look, work, reading);
        if (alone) await app.Close();
        list.Dispose();
        app.Dispose();
    }
}
