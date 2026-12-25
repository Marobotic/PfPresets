using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;

namespace NativeMeter.Logs;

/// <summary>A log as the settings page lists it.</summary>
public sealed record LogFile(string Path, long Length, DateTime WrittenUtc, bool Growing);

/// <summary>The logs there are, and which of them are being written. One thread at a time, and not the game's: every look touches files.</summary>
public sealed class LogList : IDisposable {
    private const int Listed = 30;
    private const int Watched = 5; // the newest; an older one isn't being written
    private readonly Dictionary<string, WatchedLog> watched = [];

    /// <summary>The ones that may be being written.</summary>
    public IEnumerable<WatchedLog> Watching => watched.Values;

    /// <param name="chosen">The player's own folder, or empty.</param>
    /// <param name="pluginConfigs">Dalamud's folder of plugin settings, where IINACT's are.</param>
    /// <returns>The newest logs, newest first.</returns>
    public IReadOnlyList<LogFile> Look(DateTime now, string chosen, string pluginConfigs) {
        foreach (var gone in watched.Values.Where(l => l.IsGone).ToList()) {
            gone.Dispose();
            watched.Remove(gone.Path);
        }
        var newest = LogFolders.All(chosen, pluginConfigs,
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
        return [.. newest.Select(f => watched.TryGetValue(f.File.FullName, out var w) && w is { IsGone: false, Length: >= 0 }
            ? new LogFile(w.Path, w.Length, w.Grew > f.File.LastWriteTimeUtc ? w.Grew : f.File.LastWriteTimeUtc, w.IsGrowing(now))
            : new LogFile(f.File.FullName, f.File.Length, f.File.LastWriteTimeUtc, false))];
    }

    public void Dispose() {
        foreach (var l in watched.Values) l.Dispose();
        watched.Clear();
    }
}
