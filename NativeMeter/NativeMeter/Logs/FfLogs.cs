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
/// go up, and reads in its log what became of it. The app is opened once and stays for as long as the plugin does, see
/// <see cref="ArchonHelper"/>. It needs nothing of the meter and works without. All of it happens in the background, and
/// what the pages read is replaced as a whole.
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
    /// <summary>What the last pull of a live run gets to go up, before the report is closed; and what it gets when the player ends it.</summary>
    private static readonly TimeSpan LastLines = TimeSpan.FromSeconds(45), EndedLines = TimeSpan.FromSeconds(8);
    /// <summary>How long a live log goes on after the duty has been cleared: until the app has sent the pull that did it.</summary>
    private static readonly TimeSpan ClearedLines = TimeSpan.FromSeconds(20);
    /// <summary>How long the app may take to be there, to begin once it has been told, and to save who has signed in.</summary>
    private static readonly TimeSpan OpensIn = TimeSpan.FromSeconds(40), BeginsIn = TimeSpan.FromSeconds(45), SignedInFor = TimeSpan.FromSeconds(4);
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

    /// <summary>The ones FFLogs takes: not our own.</summary>
    private IEnumerable<LogFile> Accepted => Files.Where(f => !f.Ours);

    /// <summary>ACT or IINACT is writing a log right now.</summary>
    public bool IsLogging => Accepted.Any(f => f.Growing);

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
        if (Accepted.FirstOrDefault() is not { } newest || !reading.IsCompleted || DateTime.UtcNow < nextRead || stop.IsCancellationRequested) return;
        if (Duties is not null && !IsLogging && newest.WrittenUtc < nextRead - ReadEvery) return;
        nextRead = DateTime.UtcNow + ReadEvery;
        reading = Task.Factory.StartNew(() => {
            var found = new List<LogDuty>();
            foreach (var file in Accepted.Take(LogsRead)) {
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

    /// <summary>
    /// Once the plugin is up: has the app ready where nobody sees it, if that works here and somebody is signed in. From
    /// then on it stays, and goes when the plugin does.
    /// </summary>
    public void Start() => Task.Run(() => {
        try {
            if (app.CanWorkAlone && app.Find() is not null && ReadArchon().SignedInUtc is not null) app.Open();
        } catch (Exception ex) {
            log.Warning(ex, "[FFLogs] The uploader could not be made ready");
        }
    });

    /// <summary>Gets and installs the app, and then goes on with the upload that needed it.</summary>
    public void Install() {
        var next = waiting;
        Do(job is { Step: UploadStep.NeedsApp or UploadStep.Failed } known ? known : Blank, async ending => {
            if (!app.CanInstall) {
                Util.OpenLink(ArchonHelper.Page);
                throw new ArchonException("Install the FFLogs uploader from the page that opened.");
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

    /// <summary>Shows the app, for the sign-in and its own settings. Closing its window puts it out of sight again.</summary>
    public void OpenApp() => Do(Blank, async stopping => {
        app.Open();
        await app.WaitOpen(OpensIn, stopping);
        await app.Tell("shown", string.Empty, stopping);
        job = null;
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
        Accepted.FirstOrDefault(f => f.BeganUtc < to && (f.Growing || f.WrittenUtc > from) && f.BeganUtc != default);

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
                Clean(ownFolder);
                var duties = LogFights.Find(file.Path, file.Growing, done => job = job! with { Progress = done }, stopping)
                    .Where(d => d.Fights.Any(f => FightRuns.Overlap(f.StartUtc, f.StartUtc.AddSeconds(f.Seconds), from, to))).ToList();
                if (duties.Count == 0) throw new ArchonException("There is no log of this run.");
                if (!LogCut.Write(file.Path, duties, path, stopping)) throw new ArchonException("This log is damaged.");
                size = new FileInfo(path).Length;
                pulls = duties.Sum(d => d.Fights.Count(f => FightRuns.Overlap(f.StartUtc, f.StartUtc.AddSeconds(f.Seconds), from, to)));
                pace = new Pace(over: 9); // it goes by whole pulls
                try {
                    await Hand("upload", stopping);
                    while (job is { Busy: true }) {
                        await Task.Delay(StepEvery, stopping);
                        await Advance("upload", stopping);
                        if (DateTime.UtcNow - handedUtc > GiveUp) throw new ArchonException("FFLogs took too long.");
                    }
                } finally {
                    LogList.TryDelete(new FileInfo(path)); // the app sends its own, much smaller version of it
                }
            }
        });
    }

    /// <summary>
    /// Sends the run that is going on up as it happens. It ends by itself: when the duty is cleared, or when the player
    /// leaves, see <see cref="LogRelay"/>.
    /// </summary>
    /// <param name="territory">The duty's territory.</param>
    /// <param name="since">When the player went in.</param>
    public void GoLive(uint territory, DateTime since) {
        if (Accepted.FirstOrDefault(f => f.Growing) is not { } file) return;
        Do(new UploadJob(since, DateTime.UtcNow, true, false, UploadStep.Preparing, Path: ForApp(LiveFolder)), async ending => {
            if (NeedsApp(e => Send(e))) return;
            await Send(ending);

            async Task Send(CancellationToken stopping) {
                using var end = stopLive = CancellationTokenSource.CreateLinkedTokenSource(stopping);
                Step(UploadStep.Preparing);
                Clean(LiveFolder);
                using var relay = LogRelay.Start(file.Path, territory, Path.Combine(LiveFolder, $"Network_{DateTime.Now:yyyyMMdd_HHmmss}.log"), stopping)
                    ?? throw new ArchonException("This log is damaged.");
                LiveSince = since;
                try {
                    relay.Pump();
                    await Hand("live", end.Token);
                    // Whatever the app does meanwhile, the file gets the whole run: it catches up on it.
                    var cleared = false;
                    for (var next = DateTime.UtcNow; !relay.IsOver && !end.IsCancellationRequested; await Wait(PumpEvery, end.Token)) {
                        relay.Pump();
                        // The boss is dead: there is nothing more to send, however long the party stays to chat.
                        if (relay.IsCleared && !cleared) {
                            cleared = true;
                            end.CancelAfter(ClearedLines);
                        }
                        if (DateTime.UtcNow < next) continue;
                        await Advance("live", end.Token);
                        next = DateTime.UtcNow + StepEvery;
                    }
                } catch (OperationCanceledException) when (!stopping.IsCancellationRequested) {
                    // the player has ended it
                } finally {
                    LiveSince = null;
                    if (job is { } run) job = run with { ToUtc = DateTime.UtcNow };
                }
                // The last pull goes up once the app has seen its end. Then the report is closed, and the app is free again.
                await Wait(end.IsCancellationRequested ? EndedLines : LastLines, stopping);
                // Never begun in all that time: the run is in its log, and can go up from its card.
                if (job is not { Step: UploadStep.Uploading }) throw new ArchonException("This run didn't go live. You can upload it.");
                if (handed) await app.Tell("stop", string.Empty, stopping);
                Finish(ReadArchon());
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

    private bool handed;       // the app was given it here; else the player does that in its window
    private int hands;         // how often this job was given to it
    private DateTime handedUtc;
    private long size;
    private int pulls;
    private Pace pace = new();

    /// <summary>
    /// Has the app begin with the job's file or folder. By itself where its buttons can be pressed and somebody is signed
    /// in; else its window is shown, the path is copied, and the card says what to press.
    /// </summary>
    /// <param name="what">"upload" or "live".</param>
    private async Task Hand(string what, CancellationToken stopping) {
        Step(UploadStep.Opening);
        hands++;
        app.Open();
        var open = await app.WaitOpen(OpensIn, stopping);
        if (open && app.CanWorkAlone && !job!.OnlySome) {
            if (ReadArchon().SignedInUtc is null) await SignIn(stopping);
            for (var again = false; ; again = true) {
                handedUtc = DateTime.UtcNow.AddSeconds(-1);
                var answer = await app.Tell(what, job!.Path, stopping);
                if (answer == "ok") {
                    handed = true;
                    return;
                }
                if (answer == "busy") throw new ArchonException("FFLogs is busy with another run.");
                if (again || answer == "manual") break;
                await app.Tell("again", string.Empty, stopping); // its window wasn't what it should be: from the beginning
            }
        }
        handed = false;
        handedUtc = DateTime.UtcNow.AddSeconds(-1);
        if (open) await app.Tell("shown", string.Empty, stopping);
    }

    /// <summary>Shows the app until somebody has signed in, and puts it out of sight again.</summary>
    private async Task SignIn(CancellationToken stopping) {
        await app.Tell("shown", string.Empty, stopping);
        Step(UploadStep.SignIn);
        for (var since = DateTime.UtcNow; ReadArchon().SignedInUtc is null; await Task.Delay(StepEvery, stopping)) {
            var waited = DateTime.UtcNow - since;
            // Its window was closed without that, or nobody came.
            if (waited > GiveUp || (waited > OpensIn && !app.IsShown)) throw new ArchonException("Sign in to FFLogs, then try again.");
        }
        await Task.Delay(SignedInFor, stopping);
        await app.Tell("hidden", string.Empty, stopping);
        Step(UploadStep.Opening);
    }

    /// <summary>Reads in the app's log how far the job is.</summary>
    private async Task Advance(string what, CancellationToken stopping) {
        var news = ReadArchon();
        var now = DateTime.UtcNow;
        var next = job!.Next(news, handedUtc, byHand: !handed);
        if (next.Step == UploadStep.Failed) throw new ArchonException(next.Error);
        if (next.Step == UploadStep.Done) {
            Finish(news);
            return;
        }

        // The app has gone, or doesn't begin. It is given the job once more, and after that the player gets its window.
        var gone = !app.IsOpen;
        if (gone || (handed && next.Step == UploadStep.Opening && now - handedUtc > BeginsIn)) {
            if (!handed) {
                (job, waiting) = (null, null); // the player has closed its window: nothing to say about that
            } else if (hands < 2) {
                if (!gone) await app.Tell("again", string.Empty, stopping);
                await Hand(what, stopping);
            } else {
                handed = false;
                handedUtc = now;
                app.Open();
                await app.WaitOpen(OpensIn, stopping);
                await app.Tell("shown", string.Empty, stopping);
            }
            return;
        }

        if (next.Step == UploadStep.Uploading && !next.Live) next = (next with { Total = size, Pulls = pulls }).Reach(news, now, pace);
        job = next;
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
        (handed, hands) = (false, 0);
        var mine = stopJob = CancellationTokenSource.CreateLinkedTokenSource(stop.Token);
        work = Task.Run(async () => {
            try {
                await button(mine.Token);
            } catch (OperationCanceledException) {
                var busy = handed && job is { Busy: true };
                (job, waiting) = (null, null);
                // The player has stopped it. The app only lets go of what it is doing when it is opened anew.
                if (busy && !stop.IsCancellationRequested) await app.Tell("again", string.Empty, CancellationToken.None, 20);
            } catch (ArchonException ex) {
                if (job is { } failed) job = failed with { Step = UploadStep.Failed, Error = ex.Message };
                log.Warning($"[FFLogs] Not uploaded: {ex.Message}");
            } catch (Exception ex) {
                if (job is { } failed) job = failed with { Step = UploadStep.Failed, Error = "Something went wrong. /xllog says what." };
                log.Error(ex, "[FFLogs] An upload failed");
            }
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
        await app.Leave();
        list.Dispose();
        app.Dispose();
    }
}
