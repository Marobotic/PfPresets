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

/// <summary>What is still missing before a run can go up, in the order it is dealt with.</summary>
public enum ArchonSetup {
    /// <summary>Nothing. Also while that isn't known yet, and on a Mac, where it can't be.</summary>
    Ready,
    /// <summary>Linux: what the app is kept out of sight with.</summary>
    Tools,
    Install, Installing, LogIn, LoggingIn,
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
    /// <summary>After that a window that isn't there has been closed by the player.</summary>
    private static readonly TimeSpan ShowsIn = TimeSpan.FromSeconds(10);
    /// <summary>How long the log may take to say that the player is in the duty.</summary>
    private static readonly TimeSpan EntersIn = TimeSpan.FromMinutes(2);
    /// <summary>How long the meter's own log may take to begin.</summary>
    private static readonly TimeSpan LogComesIn = TimeSpan.FromSeconds(40);
    private const int LogsRead = 3; // the newest, for a page without the meter

    private readonly OSPlatform system = Util.GetHostPlatform();
    private readonly CancellationTokenSource stop = new();
    private readonly LogList list = new();
    private readonly LogOwners owners = new();
    private readonly ArchonHelper app = new(Util.GetHostPlatform(), Path.Combine(ownFolder, "app"));
    private readonly ArchonLog archon = new(Archon.SettingsFolder(Util.GetHostPlatform()), () => Archon.Find(Util.GetHostPlatform()));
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

    /// <summary>A log of this game is being written right now, by ACT, by IINACT or by us.</summary>
    public bool IsLogging => Files.Any(f => f.Growing && !IsOthers(f));

    /// <summary>Who plays in this game. Another game's log can lie in the same folder, see <see cref="LogOwners"/>.</summary>
    public string Character { get; set; } = string.Empty;

    /// <summary>A log in which somebody else plays now.</summary>
    private bool IsOthers(LogFile file) => !file.Ours && owners.IsOf(file.Path, Character, DateTime.UtcNow, DateTime.UtcNow) == false;

    /// <summary>Reads who plays in the logs that are being written, and in those that were asked for.</summary>
    private void ReadOwners() {
        foreach (var file in Files.Where(f => !f.Ours && (f.Growing || wanted.ContainsKey(f.Path)))) {
            owners.Read(file.Path, stop.Token);
        }
        wanted.Clear();
    }
    private readonly System.Collections.Concurrent.ConcurrentDictionary<string, byte> wanted = new();

    /// <summary>Whether the meter writes one itself. Asked on any thread.</summary>
    public Func<bool> CanWriteLog { get; set; } = () => false;

    /// <summary>A run could go live now: there is a log, or there will be one.</summary>
    public bool CanGoLive => IsLogging || CanWriteLog();

    /// <summary>Whether the app is there. Null before the first look, and on a Mac, where it can't be told from here.</summary>
    public bool? Installed { get; private set; }
    public bool CanInstall => app.CanInstall;
    private volatile bool worksAlone = true;

    /// <summary>What the player has to do before the first upload. Found out by itself, all the time.</summary>
    public ArchonSetup Setup => Installed is null ? ArchonSetup.Ready
        : job is { Step: UploadStep.Installing } ? ArchonSetup.Installing
        : !worksAlone ? ArchonSetup.Tools
        : Installed == false ? ArchonSetup.Install
        : job is { Step: UploadStep.SignIn } ? ArchonSetup.LoggingIn
        : News.SignedInUtc is null ? ArchonSetup.LogIn : ArchonSetup.Ready;
    public ArchonNews News { get; private set; } = ArchonNews.None;

    private volatile bool appOpen;
    /// <summary>How the app is doing now, for the line over Battle History.</summary>
    public ArchonState State => ArchonStates.Of(system != OSPlatform.OSX, worksAlone, Installed, News.SignedInUtc is not null, appOpen, job);
    /// <summary>It is installed, logged in to and running. Before that there is no upload button anywhere (Maro, 2026-12-31).</summary>
    public bool CanUpload => State == ArchonState.Active;

    /// <summary>The upload that is going on, or how the last one went. Null when there was none, or it has been put away.</summary>
    public UploadJob? Job => job;

    /// <summary>
    /// The runs that wait for the one before them, in their order. The app takes one at a time, and the player shouldn't
    /// have to wait for that (Maro, 2026-12-27: "queue up uploads by spamming the upload button").
    /// </summary>
    private volatile IReadOnlyList<(UploadJob Job, Func<CancellationToken, Task> Button)> line = [];
    /// <summary>What didn't go up, until it is tried again: the next one has taken its place in <see cref="Job"/>.</summary>
    private volatile IReadOnlyList<UploadJob> failures = [];
    private readonly object lineGate = new();

    /// <summary>How many wait.</summary>
    public int InLine => line.Count;

    /// <summary>What is going on with a run: going up, waiting for that, or failed. Null for nothing.</summary>
    public UploadJob? JobOf(DateTime from, DateTime to) {
        bool Is(UploadJob of) => FightRuns.Overlap(of.FromUtc, of.ToUtc, from, to);
        if (job is { } now && Is(now)) return now;
        foreach (var (waits, _) in line)
            if (Is(waits)) return waits;
        return failures.LastOrDefault(Is);
    }

    /// <summary>Has this run go up when it is its turn, which is at once when nothing else does.</summary>
    private void Queue(UploadJob run, Func<CancellationToken, Task> button) {
        lock (lineGate) {
            if (JobOf(run.FromUtc, run.ToUtc) is { Step: not (UploadStep.Done or UploadStep.Failed) }) return;
            Forget(run);
            if (job is { Step: UploadStep.Failed }) waiting = null; // pressed again: it is asked for again
            var waits = (run with { Step = UploadStep.Waiting }, button);
            line = run.Live ? [waits, .. line] : [.. line, waits]; // what is going on now can't wait for what is over
        }
        Next();
    }

    /// <summary>The first one waits for the app to be installed or logged in to, or that has just failed.</summary>
    private bool Held => job is { Step: UploadStep.NeedsApp or UploadStep.NeedsLogin } || (job is { Step: UploadStep.Failed } && waiting is not null);

    private void Next() {
        lock (lineGate) {
            if (line.Count == 0 || Held) return;
            var (run, button) = line[0];
            if (Do(run with { Step = UploadStep.Preparing }, button)) line = [.. line.Skip(1)];
        }
    }

    private void Forget(UploadJob run) {
        lock (lineGate) failures = [.. failures.Where(f => !FightRuns.Overlap(f.FromUtc, f.ToUtc, run.FromUtc, run.ToUtc))];
    }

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
                News = ReadArchon();
                worksAlone = app.CanWorkAlone;
                if (system != OSPlatform.OSX) Installed = app.Find() is not null;
                appOpen = app.IsOpen || app.IsOthers;
                // What an upload waited for has been done some other way: it goes on by itself.
                if (job is { Step: UploadStep.NeedsApp or UploadStep.NeedsLogin } asks && Setup == ArchonSetup.Ready && waiting is { } next) Do(asks, ending => GoOn(next, ending));
                ReadOwners();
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
        if (Files.FirstOrDefault() is not { } newest || !reading.IsCompleted || DateTime.UtcNow < nextRead || stop.IsCancellationRequested) return;
        if (Duties is not null && !IsLogging && newest.WrittenUtc < nextRead - ReadEvery) return;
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

    /// <summary>
    /// Once the plugin is up: has the app ready where nobody sees it, if that works here and somebody is signed in. From
    /// then on it stays, and goes when the plugin does.
    /// </summary>
    public void Start() => Task.Run(async () => {
        try {
            if (app.CanWorkAlone && app.Find() is not null && ReadArchon().SignedInUtc is not null) await app.Open(atBoot: true);
        } catch (Exception ex) {
            log.Warning(ex, "[FFLogs] The uploader could not be made ready");
        }
    });

    /// <summary>Gets and installs the app, and then goes on with the upload that needed it.</summary>
    public void Install() {
        var next = waiting;
        Do(job is { Step: UploadStep.NeedsApp or UploadStep.Failed } known ? known : Blank, async ending => {
            if (!app.CanInstall) {
                Links.Go(ArchonHelper.Page);
                throw new ArchonException("The plugin can't install Archon on a Mac. Use the download page that opened.");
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
            if (next is null) job = null;
            else if (!NeedsSetup(next)) await GoOn(next, ending);
        });
    }

    /// <summary>Opens the app for the player to log in, hides it after that, and goes on with the upload that waits for it.</summary>
    public void LogIn() {
        var next = waiting;
        Do(next is not null && job is { Step: UploadStep.NeedsLogin or UploadStep.Failed } known ? known : Blank, async ending => {
            if (await SignIn(ending)) {
                if (next is null) job = null;
                else await GoOn(next, ending);
            } else if (next is null) job = null; // closed without that: the button is there again
            else Step(UploadStep.NeedsLogin);
        });
    }

    private Task GoOn(Func<CancellationToken, Task> next, CancellationToken stopping) {
        waiting = null;
        return next(stopping);
    }

    /// <summary>Brings the app to the front while somebody is to log in there.</summary>
    public void FocusApp() => app.Focus();

    /// <summary>Shows the app, for the sign-in and its own settings. Closing its window puts it out of sight again.</summary>
    public void OpenApp() => Do(Blank, async stopping => {
        await app.Show(stopping);
        job = null;
    });

    /// <summary>Nobody wants to go on with it, or everybody has seen how it went.</summary>
    public void PutAway(UploadJob away) {
        Forget(away);
        if (job is not { Busy: false } now || now != away) return;
        // Not now: that goes for the ones behind it as well.
        lock (lineGate) {
            if (Held) line = [];
            (job, waiting) = (null, null);
        }
    }

    private static readonly UploadJob Blank = new(default, default, false, UploadStep.Opening);

    // ------------------------------------------------------------- uploading

    /// <summary>The log that has this time in it, or null.</summary>
    /// <param name="who">Whose run it is. The one who plays now, when it isn't said.</param>
    public LogFile? LogOf(DateTime from, DateTime to, string? who = null) {
        who ??= Character;
        foreach (var file in Files)
            if (!file.Ours && file.BeganUtc < to && file.WrittenUtc > from && !wanted.ContainsKey(file.Path) && owners.IsOf(file.Path, who, from, to) is null) wanted.TryAdd(file.Path, 0);
        return owners.Pick(Files, who, from, to);
    }

    /// <summary>Uploads one run, after those that were asked for before it. Every other duty of that log stays here. <see cref="JobOf"/> says how it goes.</summary>
    public void Upload(DateTime from, DateTime to, string? who = null) {
        var file = LogOf(from, to, who);
        var path = Path.Combine(ownFolder, $"{Path.GetFileNameWithoutExtension(file?.Path)}_{from.ToLocalTime():HHmmss}.log");
        Queue(new UploadJob(from, to, false, UploadStep.Preparing, Path: ForApp(path)), async ending => {
            if (file is null) throw new ArchonException($"No combat log on this PC covers this run, {from.ToLocalTime():HH:mm} to {to.ToLocalTime():HH:mm}.");
            if (NeedsSetup(e => Send(e))) return;
            await Send(ending);

            async Task Send(CancellationToken stopping) {
                Step(UploadStep.Preparing);
                Clean(ownFolder);
                foreach (var log in Files.Where(f => !f.Ours && f.BeganUtc < to && (f.Growing || f.WrittenUtc > from))) owners.Read(log.Path, stopping);
                file = LogOf(from, to, who) ?? throw new ArchonException($"No combat log on this PC covers this run, {from.ToLocalTime():HH:mm} to {to.ToLocalTime():HH:mm}.");
                var duties = LogFights.Find(file.Path, file.Growing, done => job = job! with { Progress = done }, stopping)
                    .Where(d => d.Fights.Any(f => FightRuns.Overlap(f.StartUtc, f.StartUtc.AddSeconds(f.Seconds), from, to))).ToList();
                if (duties.Count == 0) throw new ArchonException($"No pull from {from.ToLocalTime():HH:mm} to {to.ToLocalTime():HH:mm} in the combat log {Path.GetFileName(file.Path)}.");
                if (!LogCut.Write(file.Path, duties, path, stopping)) throw new ArchonException($"Damaged combat log: a line checksum or the start of {Path.GetFileName(file.Path)} is wrong.");
                size = new FileInfo(path).Length;
                pulls = duties.Sum(d => d.Fights.Count(f => FightRuns.Overlap(f.StartUtc, f.StartUtc.AddSeconds(f.Seconds), from, to)));
                pace = new Pace(over: 9); // it goes by whole pulls
                try {
                    await Hand("upload", stopping);
                    while (job is { Busy: true }) {
                        await Task.Delay(StepEvery, stopping);
                        await Advance("upload", stopping);
                        if (DateTime.UtcNow - handedUtc > GiveUp) throw new ArchonException($"The upload was not finished after {GiveUp.TotalMinutes:0} minutes.");
                    }
                } finally {
                    LogList.TryDelete(new FileInfo(path)); // the app sends its own, much smaller version of it
                }
            }
        });
    }

    /// <summary>
    /// Sends the run that is going on up as it happens. It ends by itself: when the duty is cleared, or when the player
    /// leaves, see <see cref="LogRelay"/>. It goes before every run that waits.
    /// </summary>
    /// <param name="territory">The duty's territory.</param>
    /// <param name="since">When the player went in.</param>
    public void GoLive(uint territory, DateTime since) {
        if (!CanGoLive) return;
        Queue(new UploadJob(since, DateTime.UtcNow, true, UploadStep.Preparing, Path: ForApp(LiveFolder)), async ending => {
            if (NeedsSetup(e => Send(e))) return;
            await Send(ending);

            async Task Send(CancellationToken stopping) {
                using var end = stopLive = CancellationTokenSource.CreateLinkedTokenSource(stopping);
                Step(UploadStep.Preparing);
                Clean(LiveFolder);
                try {
                    var file = await BeingWritten(end.Token);
                    using var relay = LogRelay.Start(file.Path, territory, Path.Combine(LiveFolder, $"Network_{DateTime.Now:yyyyMMdd_HHmmss}.log"), stopping)
                        ?? throw new ArchonException($"Damaged combat log: a line checksum or the start of {Path.GetFileName(file.Path)} is wrong.");
                    LiveSince = since;
                    relay.Pump();
                    // Nothing goes up before the log is in the duty: a report with nothing in it has no place on FFLogs.
                    for (var until = DateTime.UtcNow + EntersIn; !relay.HasBegun; await Wait(PumpEvery, end.Token)) {
                        end.Token.ThrowIfCancellationRequested();
                        if (DateTime.UtcNow > until) throw new ArchonException($"The combat log shows no entry into this duty after {EntersIn.TotalMinutes:0} minutes.");
                        relay.Pump();
                    }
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
                        KeepLive();
                        next = DateTime.UtcNow + StepEvery;
                    }
                } catch (OperationCanceledException) when (!stopping.IsCancellationRequested) {
                    // the player has ended it
                } finally {
                    LiveSince = null;
                    if (job is { } run) job = run with { ToUtc = DateTime.UtcNow };
                    KeepLive(last: true);
                }
                // The last pull goes up once the app has seen its end. Then the report is closed, and the app is free again.
                await Wait(end.IsCancellationRequested ? EndedLines : LastLines, stopping);
                // Never begun in all that time: the run is in its log, and can go up from its card.
                if (job is not { Step: UploadStep.Uploading }) throw new ArchonException("Archon started no live log before the end of this run. Use the upload button on this run's card.");
                // Not with the job's own end: "Stop" now only means that nobody wants to wait for the last lines.
                await app.Tell("stop", string.Empty, stop.Token);
                Finish(ReadArchon());
            }
        });
    }

    /// <summary>The log that is being written, ACT's or IINACT's first, and else the meter's own. <see cref="Look"/> finds it.</summary>
    private async Task<LogFile> BeingWritten(CancellationToken stopping) {
        for (var until = DateTime.UtcNow + LogComesIn; ; await Task.Delay(StepEvery, stopping)) {
            foreach (var log in Files.Where(f => f.Growing && !f.Ours)) owners.Read(log.Path, stopping);
            if (owners.PickLive(Files, Character, DateTime.UtcNow) is { } file) return file;
            if (DateTime.UtcNow > until) throw new ArchonException($"No program wrote a combat log in the last {LogComesIn.TotalSeconds:0} seconds.");
        }
    }

    /// <summary>
    /// True when the app has to be installed or logged in to first. Then the player is asked, and <paramref name="next"/>
    /// comes after that.
    /// </summary>
    private bool NeedsSetup(Func<CancellationToken, Task> next) {
        if (system == OSPlatform.OSX || !app.CanWorkAlone) return false; // Hand says what is wrong there
        var there = app.Find() is not null;
        if (there && (News = ReadArchon()).SignedInUtc is not null) return false;
        waiting = next;
        Step(there ? UploadStep.NeedsLogin : UploadStep.NeedsApp);
        return true;
    }

    private bool handed;       // the app has been given it, or is being given it
    private int hands;         // how often this job was given to it
    private DateTime handedUtc;
    private long size;
    private int pulls;
    private Pace pace = new();

    /// <summary>
    /// Has the app begin with the job's file or folder. The player sees none of it, unless nobody is signed in: then its
    /// window comes for that, and goes again. There is nothing else for them to do in it (Maro, 2026-12-27: "we press upload
    /// within the plugin, that's the only option"), so what doesn't work is said, with a button to try again.
    /// </summary>
    /// <param name="what">"upload" or "live".</param>
    private async Task Hand(string what, CancellationToken stopping) {
        Step(UploadStep.Opening);
        hands++;
        if (!app.CanWorkAlone) throw new ArchonException(system == OSPlatform.OSX ? "The plugin can't control Archon on a Mac." : "xvfb-run or xdotool is missing in /usr/bin. Install both packages.");
        KeepOthers();
        await app.Open();
        if (!await app.WaitOpen(OpensIn, stopping)) throw new ArchonException($"Archon was not running {OpensIn.TotalSeconds:0} seconds after the start.");
        if (app.IsShown) await app.Tell("hidden", string.Empty, stopping);
        var why = string.Empty;
        for (var turn = 0; turn < 3; turn++) {
            handed = true;
            handedUtc = DateTime.UtcNow.AddSeconds(-1);
            var answer = await app.Tell(what, job!.Path, stopping);
            if (answer == "ok") return;
            handed = false;
            why = app.WhyOf(answer);
            log.Warning($"[FFLogs] Try {turn + 1} of 3 with {Path.GetFileName(app.Find())}: {answer}. {why}");
            if (answer == "busy") throw new ArchonException(why);
            // It only counts as signed out when it hasn't signed anybody in since it was opened: it may just be slow. On Linux
            // nobody can tell a page that wants a sign-in from one that has changed.
            if (answer == "login" || (answer == "signin" && !(ReadArchon().SignedInUtc >= app.OpenedUtc)) || (turn == 1 && system == OSPlatform.Linux)) {
                if (!await SignIn(stopping)) throw new ArchonException(app.IsShown ? $"No FFLogs login in Archon after {GiveUp.TotalMinutes:0} minutes." : $"No FFLogs login in Archon. {app.Ended}");
            } else await app.Tell("again", string.Empty, stopping); // its window wasn't what it should be: from the beginning
        }
        throw new ArchonException(why);
    }

    /// <summary>What the player has going up in an Archon of their own is not cut off.</summary>
    private void KeepOthers() {
        if (app.IsOthers && ReadArchon().Working) throw new ArchonException("Archon is already uploading a log that was started in Archon's own window.");
    }

    /// <summary>Shows the app until somebody has signed in, and puts it out of sight again. With a sign-in it still knows, that is at once.</summary>
    /// <returns>False when its window was closed without that, or nobody came.</returns>
    private async Task<bool> SignIn(CancellationToken stopping) {
        var since = DateTime.UtcNow;
        KeepOthers();
        Step(UploadStep.SignIn);
        // Its own questions first, so that the player only sees the login. With a login it still knows there is nothing to see.
        if (await app.Prepare(stopping) == "ok") {
            News = ReadArchon();
            Step(UploadStep.Opening);
            return true;
        }
        await app.Show(stopping);
        var there = DateTime.UtcNow;
        // Its page says it best. Where that can't be read, its log does.
        for (; app.Shows is var page && page != ArchonPage.Ready && !(page != ArchonPage.Login && ReadArchon().SignedInUtc >= since); await Task.Delay(StepEvery, stopping)) {
            var waited = DateTime.UtcNow - there;
            if (waited > GiveUp || (waited > ShowsIn && !app.IsShown)) return false;
        }
        await Task.Delay(SignedInFor, stopping);
        await app.Tell("hidden", string.Empty, stopping);
        News = ReadArchon();
        Step(UploadStep.Opening);
        return true;
    }

    /// <summary>Reads in the app's log how far the job is.</summary>
    private async Task Advance(string what, CancellationToken stopping) {
        var news = ReadArchon();
        var now = DateTime.UtcNow;
        var next = job!.Next(news, handedUtc);
        if (next.Step == UploadStep.Failed) throw new ArchonException(next.Error);
        if (next.Step == UploadStep.Done) {
            Finish(news);
            return;
        }

        // The app has gone, or doesn't begin. It is given the job once more.
        var gone = !app.IsOpen;
        if (gone || (next.Step == UploadStep.Opening && now - handedUtc > BeginsIn)) {
            if (hands > 1) throw new ArchonException(gone ? $"The upload stopped. {app.Ended}" : $"Archon's log shows no start of the upload {BeginsIn.TotalSeconds:0} seconds after the click on \"Go!\".");
            if (!gone) await app.Tell("again", string.Empty, stopping);
            await Hand(what, stopping);
            return;
        }

        if (next.Step == UploadStep.Uploading && !next.Live) next = (next with { Total = size, Pulls = pulls }).Reach(news, now, pace);
        job = next;
    }

    /// <summary>
    /// A live run is up from its first pull on. So its report is written down while it goes on: whatever ends it, the player's
    /// "Stop", a crash or a new version of the plugin, the run has its link and nobody is asked to upload it a second time.
    /// </summary>
    private void KeepLive(bool last = false) {
        if (job is not { Live: true, Step: UploadStep.Uploading } run || (!last && DateTime.UtcNow - keptUtc < KeepEvery)) return;
        var news = ReadArchon();
        if (news.Report.Length == 0 || news.ReportUtc < handedUtc) return;
        keptUtc = DateTime.UtcNow;
        Remember(all => SentRun.With(all, new SentRun(run.FromUtc, last ? run.ToUtc : DateTime.UtcNow, DateTime.UtcNow, news.Report)));
    }
    private DateTime keptUtc;
    private static readonly TimeSpan KeepEvery = TimeSpan.FromSeconds(15);

    /// <summary>It is up: from now on its card opens the report.</summary>
    private void Finish(ArchonNews news) {
        var now = job!;
        var report = news.ReportUtc >= now.FromUtc ? news.Report : string.Empty;
        News = news;
        Remember(all => SentRun.With(all, new SentRun(now.FromUtc, now.ToUtc, DateTime.UtcNow, report)));
        Forget(now);
        job = now with { Step = UploadStep.Done };
    }

    private void Step(UploadStep step) => job = job! with { Step = step, Error = string.Empty, Progress = 0, Bytes = 0, Total = 0, Speed = 0 };

    private static Task Wait(TimeSpan time, CancellationToken stopping) => Task.Delay(time, stopping).ContinueWith(_ => { }, TaskScheduler.Default);

    /// <summary>What comes after this doesn't go up any more.</summary>
    public void EndLive() => stopLive?.Cancel();

    /// <summary>Drops this one, and nothing of it goes up any more. The next in line goes on.</summary>
    public void Cancel(UploadJob of) {
        if (of.Step != UploadStep.Waiting) {
            stopJob?.Cancel();
            return;
        }
        lock (lineGate) line = [.. line.Where(w => w.Job != of)];
    }

    /// <summary>Files of earlier runs: they are only for the app, and it is done with them.</summary>
    private static void Clean(string folder) {
        Directory.CreateDirectory(folder);
        foreach (var old in new DirectoryInfo(folder).EnumerateFiles("Network_*")) LogList.TryDelete(old);
    }

    private string ForApp(string path) => system == OSPlatform.Windows ? path : Archon.OutsideWine(path);

    /// <summary>One thing at a time, and how it goes in <see cref="Job"/>. False when another is still at it.</summary>
    private bool Do(UploadJob begin, Func<CancellationToken, Task> button) {
        lock (lineGate) {
            if (!work.IsCompleted || stop.IsCancellationRequested) return false;
            job = begin;
            (handed, hands) = (false, 0);
            var mine = stopJob = CancellationTokenSource.CreateLinkedTokenSource(stop.Token);
            work = Run(button, mine);
            work.ContinueWith(_ => Next(), TaskScheduler.Default);
            return true;
        }
    }

    private void Fail(UploadJob run, string error) {
        job = run = run with { Step = UploadStep.Failed, Error = error };
        if (run.FromUtc == default) return; // no run: the app itself
        lock (lineGate) failures = [.. failures, run];
    }

    private Task Run(Func<CancellationToken, Task> button, CancellationTokenSource mine) => Task.Run(async () => {
        try {
            await button(mine.Token);
        } catch (OperationCanceledException) {
            var busy = handed && job is { Busy: true };
            (job, waiting) = (null, null);
            // The player has stopped it. The app only lets go of what it is doing when it is opened anew.
            if (busy && !stop.IsCancellationRequested) await app.Tell("again", string.Empty, CancellationToken.None, 20);
        } catch (ArchonException ex) {
            if (job is { } failed) Fail(failed, ex.Message);
            log.Warning($"[FFLogs] Not uploaded: {ex.Message}");
        } catch (Exception ex) {
            if (job is { } failed) Fail(failed, UploadErrors.Of(ex));
            log.Error(ex, "[FFLogs] An upload failed");
        }
    });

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

    private DateTime nextClean;

    /// <summary>Every frame: a few times a day what is older than that goes, for good. Never a log that is being written.</summary>
    /// <param name="others">Also what ACT and IINACT have written. Else only what this plugin has.</param>
    public void KeepOnly(TimeSpan age, bool others) {
        if (DateTime.UtcNow < nextClean) return;
        Look();
        if (Files.Count == 0) { // nothing there, or not looked yet
            nextClean = DateTime.UtcNow.AddMinutes(1);
            return;
        }
        nextClean = DateTime.UtcNow.AddHours(6);
        var old = Files.Where(f => IsOld(f, age) && (f.Ours || others)).ToList();
        if (old.Count == 0) return;
        Task.Run(() => {
            var gone = old.Count(file => LogList.TryDelete(new FileInfo(file.Path)));
            log.Information($"[FFLogs] {gone} of {old.Count} logs older than {age.TotalDays:0} days deleted");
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
