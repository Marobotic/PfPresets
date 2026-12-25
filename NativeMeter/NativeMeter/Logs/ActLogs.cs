using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading;
using Dalamud.Game.ClientState.Conditions;
using Dalamud.Plugin.Services;
using Dalamud.Utility;
using NativeMeter.Combat;
using NativeMeter.Data;
using NativeMeter.Live;

namespace NativeMeter.Logs;

/// <summary>A log as the settings page lists it.</summary>
public sealed record LogFile(string Path, long Length, DateTime WrittenUtc, bool Growing);

/// <summary>
/// ACT's and IINACT's logs: finds them, puts the battles of one into the history, and lets the one being written stand
/// in for the meter's own capture. Files are only touched on threads of its own; the game's thread gets the events and
/// a list that is replaced as a whole.
/// </summary>
public sealed class ActLogs : IDisposable {
    private const int Listed = 30;
    private const int Watched = 5; // the newest; an older one isn't being written
    private static readonly TimeSpan FollowEvery = TimeSpan.FromMilliseconds(250);
    private static readonly TimeSpan LookEvery = TimeSpan.FromSeconds(2);

    private readonly CombatTracker tracker;
    private readonly HistoryStore store;
    private readonly IGameText text;
    private readonly Configuration config;
    private readonly IObjectTable objects;
    private readonly IClientState clientState;
    private readonly ICondition condition;
    private readonly IPluginLog log;
    private readonly string pluginConfigs;

    private readonly CancellationTokenSource stop = new();
    private Thread? watcher, importer;
    private volatile ActLogImport? import;
    private DateTime pageSeen;

    private readonly Dictionary<string, WatchedLog> watched = []; // the watcher's
    private volatile IReadOnlyList<LogFile> files = [];
    private volatile WatchedLog[] followed = []; // the ones read up to now, for the game's thread to choose from
    private readonly object reading = new(); // held while a followed log is read, and to change who hears of it

    private readonly LogOrGame choice = new();
    private WatchedLog? source;
    private uint me;

    internal ActLogs(CombatTracker tracker, HistoryStore store, IGameText text, Configuration config,
        IObjectTable objects, IClientState clientState, ICondition condition, IPluginLog log, string pluginConfigs) {
        this.tracker = tracker;
        this.store = store;
        this.text = text;
        this.config = config;
        this.objects = objects;
        this.clientState = clientState;
        this.condition = condition;
        this.log = log;
        this.pluginConfigs = pluginConfigs;
    }

    // ------------------------------------------------------------- the settings page

    /// <summary>The newest logs, newest first. Asking for them keeps the list up to date; a moment after the last time, nobody looks any more.</summary>
    public IReadOnlyList<LogFile> Files {
        get {
            pageSeen = DateTime.UtcNow;
            KeepWatching();
            return files;
        }
    }

    /// <summary>The log the numbers come from right now, or null while the meter reads the game itself.</summary>
    public string? InUse => source?.Path;

    /// <summary>How far reading a log into the history is, 0 to 1. Null while none is read.</summary>
    public double? Progress => importer is { IsAlive: true } ? import?.Progress ?? 0 : null;

    /// <summary>What came of the last thing that was asked for here.</summary>
    public string Result { get; private set; } = string.Empty;

    /// <summary>Puts a log's battles into the history. Does nothing while another is being read.</summary>
    public void Read(LogFile file) {
        if (importer is { IsAlive: true }) return;
        Result = string.Empty;
        import = new ActLogImport(store, text, tracker.ZoneFor, tracker.CategoryOf);
        importer = Background("reading a log", () => {
            try {
                import.Run(file.Path, file.Growing, stop.Token);
                Result = ResultOf(import.Added, import.Known);
            } catch (OperationCanceledException) {
                // The meter is stopping. What was read so far is in the history, and the rest is found the next time.
            } catch (Exception ex) {
                Result = "This log could not be read. /xllog says why.";
                log.Error(ex, "[NativeMeter] Reading a log failed");
            }
        });
    }

    /// <summary>Has FFLogs' own uploader open a log or, if it is to go on <paramref name="live"/>, the folder of the one being written.</summary>
    /// <returns>What the player has to choose there should it not do so by itself. For the clipboard.</returns>
    public string Upload(LogFile file, bool live) {
        var path = live ? Path.GetDirectoryName(file.Path)! : file.Path;
        Result = string.Empty;
        Background("starting Archon", () => {
            try {
                Result = Archon.Start(path, live, Util.GetHostPlatform(), Util.OpenLink);
            } catch (Exception ex) {
                Result = "Archon could not be started. /xllog says why.";
                log.Error(ex, "[NativeMeter] Starting Archon failed");
            }
        });
        return Util.IsWine() ? Archon.OutsideWine(path) : path;
    }

    private static string ResultOf(int added, int known) => (added, known) switch {
        (0, 0) => "There are no battles in this log.",
        (0, _) => $"Nothing new: the meter already had {(known == 1 ? "the one battle" : $"all {known} battles")} in this log.",
        (_, 0) => $"Added {Battles(added)}.",
        _ => $"Added {Battles(added)}. The meter already had {known} more.",
    };

    private static string Battles(int count) => count == 1 ? "1 battle" : $"{count} battles";

    // ------------------------------------------------------------- the game's thread

    /// <summary>Every frame: whether the numbers come from the log or from the game.</summary>
    internal void Update() {
        if (config.UseLog) KeepWatching();
        else if (tracker.Capturing) return;

        var now = DateTime.UtcNow;
        // The player is gone for a moment in every loading screen.
        if (objects.LocalPlayer is { } player) me = player.EntityId;
        else if (!clientState.IsLoggedIn) me = 0;

        var mine = Mine(now);
        // ACT leaves matches out, or can: there is nothing to upload them to.
        var usesLog = choice.Decide(now, config.UseLog && !tracker.InPvP, condition[ConditionFlag.InCombat] || tracker.Encounters.IsActive,
            mine is null ? null : (mine.Grew, mine.Acted));

        if (usesLog && source is null) {
            lock (reading) {
                source = mine!;
                tracker.StandDown(source.Reader!.Zone);
                foreach (var e in source.Reader.Present()) tracker.Feed(e);
                source.Reader.Emit = tracker.Feed;
            }
            log.Information($"[NativeMeter] The numbers come from {Path.GetFileName(source.Path)} now");
        } else if (!usesLog && source is not null) {
            lock (reading) source.Reader!.Emit = null;
            source = null;
            tracker.TakeOver();
            log.Information("[NativeMeter] The meter reads the game itself again");
        }
        // Between fights the newest line may be old. In one, the clock goes by the line that was read soonest after its time.
        if (source is not null && (!tracker.Encounters.IsActive || source.Behind < tracker.ClockAhead)) tracker.ClockAhead = source.Behind;
    }

    /// <summary>The log of this character's game that is being written, if there is one. The one in use stays in use as long as it is.</summary>
    private WatchedLog? Mine(DateTime now) {
        if (source is not null) return IsMine(source) ? source : null;
        foreach (var l in followed) if (IsMine(l)) return l;
        return null;

        bool IsMine(WatchedLog l) => me != 0 && l.Reader?.PlayerId == me && l.IsGrowing(now);
    }

    // ------------------------------------------------------------- the watcher's thread

    private void KeepWatching() {
        if (watcher is not { IsAlive: true } && !stop.IsCancellationRequested) watcher = Background("watching for logs", Watch);
    }

    private void Watch() {
        DateTime nextLook = default, nextErrorLog = default;
        while (!stop.IsCancellationRequested && (config.UseLog || source is not null || DateTime.UtcNow - pageSeen < LookEvery * 2)) {
            var now = DateTime.UtcNow;
            try {
                if (now >= nextLook) {
                    nextLook = now + LookEvery;
                    Find(now);
                }
                if (config.UseLog || source is not null) Follow();
                else followed = []; // not read any more: what they say until somebody follows them again is in the past by then
            } catch (Exception ex) { // whatever it is: uncaught on a thread of its own, it would take the game down
                if (now >= nextErrorLog) log.Warning(ex, "[NativeMeter] A log could not be looked at");
                nextErrorLog = now.AddMinutes(1);
            }
            stop.Token.WaitHandle.WaitOne(FollowEvery);
        }
        followed = [];
        foreach (var l in watched.Values) l.Dispose();
        watched.Clear();
    }

    private void Find(DateTime now) {
        foreach (var gone in watched.Values.Where(l => l.IsGone).ToList()) {
            gone.Dispose();
            watched.Remove(gone.Path);
        }
        var newest = LogFolders.All(config.LogFolder, pluginConfigs,
                Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments))
            .SelectMany(f => new DirectoryInfo(f.Folder).EnumerateFiles("Network_*.log").Select(file => (File: file, f.KeptOpen)))
            .OrderByDescending(f => f.File.LastWriteTimeUtc)
            .Take(Listed)
            .ToList();
        foreach (var (file, keptOpen) in newest.Take(Watched)) {
            if (!watched.TryGetValue(file.FullName, out var known)) watched[file.FullName] = known = new WatchedLog(file.FullName, keptOpen);
            try {
                known.Look(now);
            } catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) {
                // One that can't be opened must not hide the others.
            }
        }
        files = [.. newest.Select(f => watched.TryGetValue(f.File.FullName, out var w) && w is { IsGone: false, Length: >= 0 }
            ? new LogFile(w.Path, w.Length, w.Grew > f.File.LastWriteTimeUtc ? w.Grew : f.File.LastWriteTimeUtc, w.IsGrowing(now))
            : new LogFile(f.File.FullName, f.File.Length, f.File.LastWriteTimeUtc, false))];
    }

    private void Follow() {
        var now = DateTime.UtcNow;
        foreach (var growing in watched.Values.Where(l => l.IsGrowing(now))) {
            growing.Look(now);
            bool more;
            do {
                lock (reading) more = growing.Follow(() => new ActLogReader(tracker.ZoneFor, tracker.CategoryOf, tracker.NextSequence));
            } while (more && !stop.IsCancellationRequested);
        }
        followed = [.. watched.Values.Where(l => l.CaughtUp)];
    }

    // Not with a lower priority: .NET collects garbage on the thread that asks for memory, and the game waits for that.
    private static Thread Background(string name, Action work) {
        var thread = new Thread(() => work()) { IsBackground = true, Name = $"PF Analysis: {name}" };
        thread.Start();
        return thread;
    }

    /// <summary>Waits for its threads, so not on the game's. A fight that comes from the log ends with the tracker, which saves it.</summary>
    public void Dispose() {
        stop.Cancel();
        watcher?.Join(TimeSpan.FromSeconds(5));
        importer?.Join(TimeSpan.FromSeconds(5));
    }
}
