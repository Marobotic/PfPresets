using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Threading;
using System.Threading.Tasks;
using Dalamud.Plugin.Services;
using Dalamud.Utility;

namespace NativeMeter.Logs;

/// <summary>
/// Getting a log to FFLogs, for the settings page. Their own app does the signing in and the uploading; this opens it on
/// the right thing, and reads in its log what became of it. It needs nothing of the meter and works without. All of it
/// happens in the background, and what the page reads is replaced as a whole.
/// </summary>
/// <param name="logFolder">The player's own folder with logs, or empty.</param>
/// <param name="pluginConfigs">Dalamud's folder of plugin settings, where IINACT's are.</param>
/// <param name="ownFolder">Where the files with only some duties go.</param>
public sealed class FfLogs(Func<string> logFolder, string pluginConfigs, string ownFolder, IPluginLog log) : IAsyncDisposable {
    private static readonly TimeSpan LookEvery = TimeSpan.FromSeconds(2);
    /// <summary>How often a log that is being written is read again for new fights.</summary>
    private static readonly TimeSpan ReadEvery = TimeSpan.FromSeconds(20);
    /// <summary>By then Archon has read a file it was given.</summary>
    private static readonly TimeSpan KeepFiles = TimeSpan.FromDays(1);

    private readonly OSPlatform system = Util.GetHostPlatform();
    private readonly CancellationTokenSource stop = new();
    private readonly LogList list = new();
    private readonly ArchonLog archon = new(Archon.SettingsFolder(Util.GetHostPlatform()));
    private readonly object gate = new();
    private Task look = Task.CompletedTask, work = Task.CompletedTask, reading = Task.CompletedTask;
    private DateTime nextLook, readAt;
    private bool complained;

    private LogFile? read; // the one whose fights are in duties
    private CancellationTokenSource? stopReading;
    private volatile IReadOnlyList<LogDuty>? duties;

    /// <summary>The newest logs, newest first.</summary>
    public IReadOnlyList<LogFile> Files { get; private set; } = [];

    /// <summary>Whether Archon is there. Null before the first look, and on a Mac, where it can't be told from here.</summary>
    public bool? Installed { get; private set; }
    public ArchonNews News { get; private set; } = ArchonNews.None;

    /// <summary>What came of the last button.</summary>
    public string Result { get; private set; } = string.Empty;

    /// <summary>How far reading the fights of a log is, 0 to 1.</summary>
    public double Progress { get; private set; }

    /// <summary>Every frame while the page is open: keeps all of this up to date.</summary>
    public void Look() {
        if (DateTime.UtcNow < nextLook || !look.IsCompleted || stop.IsCancellationRequested) return;
        nextLook = DateTime.UtcNow + LookEvery;
        look = Task.Run(() => {
            try {
                Files = list.Look(DateTime.UtcNow, logFolder(), pluginConfigs);
                if (system != OSPlatform.OSX) Installed = Archon.Find(system) is not null;
                News = archon.Read();
            } catch (Exception ex) {
                if (!complained) log.Warning(ex, "[FFLogs] Could not look for logs or for Archon");
                complained = true;
            }
        });
    }

    /// <summary>The duties of a log and their fights, oldest first, or null until it has been read. Ask every frame while they are shown.</summary>
    public IReadOnlyList<LogDuty>? FightsOf(LogFile file) {
        var another = file.Path != read?.Path;
        if (another || (file.Length != read!.Length && reading.IsCompleted && DateTime.UtcNow - readAt > ReadEvery)) {
            var mine = new CancellationTokenSource();
            lock (gate) {
                stopReading?.Cancel();
                stopReading = mine;
                read = file;
                if (another) (duties, Progress) = (null, 0);
            }
            reading = Task.WhenAll(reading, Task.Factory.StartNew(() => Read(file, mine), TaskCreationOptions.LongRunning));
        }
        return duties;
    }

    private void Read(LogFile file, CancellationTokenSource mine) {
        IReadOnlyList<LogDuty> found = [];
        try {
            found = LogFights.Find(file.Path, file.Growing, done => Progress = done, mine.Token);
        } catch (OperationCanceledException) {
            return;
        } catch (Exception ex) {
            Result = "This log could not be read. /xllog says why.";
            log.Error(ex, "[FFLogs] Reading a log failed");
        }
        lock (gate) {
            if (mine.IsCancellationRequested) return; // another log has been chosen meanwhile
            duties = found;
            readAt = DateTime.UtcNow;
        }
    }

    // ------------------------------------------------------------- the buttons

    /// <summary>Opens Archon for the sign-in, or the page to get it from.</summary>
    public void SignIn() => Do(() => Archon.SignIn(system, Util.OpenLink));

    /// <summary>Has Archon upload a whole log, or go on <paramref name="live"/> with the one being written.</summary>
    /// <returns>
    /// What the player has to choose there should it not do so by itself. For the clipboard. Null when the last button is
    /// still at work. The same goes for the other one.
    /// </returns>
    public string? Upload(LogFile file, bool live) {
        var path = live ? Path.GetDirectoryName(file.Path)! : file.Path;
        return Do(() => Archon.Upload(path, live, system, Util.OpenLink)) ? Outside(path) : null;
    }

    /// <summary>
    /// Has Archon upload the duties these fights are in. They go into one file, because it takes one each time it starts.
    /// If a duty has other fights as well, the player has to leave those out over there.
    /// </summary>
    /// <param name="chosen">When the fights started.</param>
    public string? Upload(LogFile file, IReadOnlySet<DateTime> chosen) {
        var all = duties ?? [];
        var picked = all.Where(d => d.Fights.Any(f => chosen.Contains(f.StartUtc))).ToList();
        var whole = picked.All(d => d.Fights.All(f => chosen.Contains(f.StartUtc)));
        if (whole && picked.Count == all.Count) return Upload(file, live: false);

        var name = $"{Path.GetFileNameWithoutExtension(file.Path)} {(picked.Count == 1 ? picked[0].Name : $"{picked.Count} duties")} {DateTime.Now:HHmmss}.log";
        var path = Path.Combine(ownFolder, string.Join('-', name.Split(Path.GetInvalidFileNameChars())));
        return Do(() => {
            Directory.CreateDirectory(ownFolder);
            foreach (var old in new DirectoryInfo(ownFolder).EnumerateFiles().Where(f => DateTime.UtcNow - f.LastWriteTimeUtc > KeepFiles)) {
                try {
                    old.Delete();
                } catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) {
                    // next time
                }
            }
            if (!LogCut.Write(file.Path, picked, path, stop.Token)) return "The checksums in this log don't add up, so no part of it can go up on its own. Choose A log file to upload all of it.";
            return whole ? Archon.Upload(path, live: false, system, Util.OpenLink) : Archon.UploadSome(system, Util.OpenLink);
        }, "Putting the fights into a file of their own.") ? Outside(path) : null;
    }

    private static string Outside(string path) => Util.IsWine() ? Archon.OutsideWine(path) : path;

    /// <summary>One thing at a time, and what came of it for the page. False when another is still at it.</summary>
    private bool Do(Func<string> button, string meanwhile = "") {
        if (!work.IsCompleted || stop.IsCancellationRequested) return false;
        Result = meanwhile;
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
        stopReading?.Cancel();
        await Task.WhenAll(look, work, reading);
        list.Dispose();
    }
}
