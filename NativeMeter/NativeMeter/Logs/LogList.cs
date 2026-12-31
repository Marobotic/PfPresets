using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;

namespace NativeMeter.Logs;

/// <summary>One log. When it was begun is its first line's time, or nothing if that says none.</summary>
/// <param name="Ours">This plugin has written it. Where ACT or IINACT has the same run, theirs goes up: FFLogs has known those for years.</param>
public sealed record LogFile(string Path, long Length, DateTime WrittenUtc, bool Growing, DateTime BeganUtc = default, bool Ours = false);

/// <summary>The logs there are, and which of them are being written. One thread at a time, and not the game's: every look touches files.</summary>
public sealed class LogList : IDisposable {
    private const int Watched = 5; // the newest; an older one isn't being written
    private readonly Dictionary<string, WatchedLog> watched = [];
    private readonly Dictionary<string, DateTime> began = [];

    /// <summary>The ones that may be being written.</summary>
    public IEnumerable<WatchedLog> Watching => watched.Values;

    /// <param name="chosen">The player's own folder, or empty.</param>
    /// <param name="pluginConfigs">Dalamud's folder of plugin settings, where IINACT's are.</param>
    /// <param name="ours">Whether the ones this plugin has written count too.</param>
    /// <returns>The newest logs, newest first.</returns>
    public IReadOnlyList<LogFile> Look(DateTime now, string chosen, string pluginConfigs, bool ours = true) {
        foreach (var gone in watched.Values.Where(l => l.IsGone).ToList()) {
            gone.Dispose();
            watched.Remove(gone.Path);
        }
        var newest = LogFolders.All(chosen, pluginConfigs,
                Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments))
            .Where(f => ours || !f.Ours)
            .SelectMany(f => new DirectoryInfo(f.Folder).EnumerateFiles("Network_*.log").Select(file => (File: file, f.KeptOpen, f.Ours)))
            .OrderByDescending(f => f.File.LastWriteTimeUtc)
            .ToList();
        foreach (var (file, keptOpen, _) in newest.Take(Watched)) {
            if (!watched.TryGetValue(file.FullName, out var known)) watched[file.FullName] = known = new WatchedLog(file.FullName, keptOpen);
            try {
                known.Look(now);
            } catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) {
                // One that can't be opened must not hide the others.
            }
        }
        return [.. newest.Select(f => watched.TryGetValue(f.File.FullName, out var w) && w is { IsGone: false, Length: >= 0 }
            ? new LogFile(w.Path, w.Length, w.Grew > f.File.LastWriteTimeUtc ? w.Grew : f.File.LastWriteTimeUtc, w.IsGrowing(now), BeganAt(w.Path), f.Ours)
            : new LogFile(f.File.FullName, f.File.Length, f.File.LastWriteTimeUtc, false, BeganAt(f.File.FullName), f.Ours))];
    }

    /// <summary>The time in a log's first line, which is 253|2026-12-25T08:10:00.0000000-05:00|...</summary>
    private DateTime BeganAt(string path) {
        if (began.TryGetValue(path, out var known)) return known;
        try {
            using var file = new StreamReader(new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete));
            if (file.ReadLine()?.Split('|') is not [_, var time, ..]) return default; // nothing in it yet
            return began[path] = DateTimeOffset.TryParse(time, CultureInfo.InvariantCulture, out var at) ? at.UtcDateTime : default;
        } catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) {
            return default;
        }
    }

    /// <summary>Deletes a file, unless somebody has it open.</summary>
    public static bool TryDelete(FileInfo file) {
        try {
            using (new FileStream(file.FullName, FileMode.Open, FileAccess.Read, FileShare.Delete)) { } // Windows would delete it under its reader
            file.Delete();
            return true;
        } catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) {
            return false;
        }
    }

    public void Dispose() {
        foreach (var l in watched.Values) l.Dispose();
        watched.Clear();
    }
}
