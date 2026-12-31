using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading;

namespace NativeMeter.Logs;

/// <summary>
/// Whose game a log was written in. Two games on one computer have the same Documents folder, so the other character's
/// IINACT log lies beside one's own (Maro, 2026-12-29: a live log followed that one, and FFLogs got a report with nothing
/// in it). A line of type 02 says who plays: 02|time|id in hex|name|checksum.
/// </summary>
public sealed class LogOwners {
    /// <param name="Read">Up to which byte.</param>
    /// <param name="Players">Who came to play when, first to last. Replaced as a whole, so that nobody who asks waits for a file.</param>
    private sealed record Known(long Read, (DateTime At, string Name)[] Players);

    private readonly ConcurrentDictionary<string, Known> logs = new();
    private readonly Lock reading = new();

    /// <summary>Reads what has come to a log since the last time. Not on the game's thread.</summary>
    public void Read(string path, CancellationToken stop) {
        lock (reading) {
            if (!logs.TryGetValue(path, out var known) || new FileInfo(path).Length < known.Read) known = new Known(0, []); // or another one under its name
            var read = known.Read;
            List<(DateTime At, string Name)> players = [.. known.Players];
            using (var lines = new LogLines(path, read)) while (lines.ReadOn(OnLine)) stop.ThrowIfCancellationRequested();
            logs[path] = new Known(read, [.. players]);

            void OnLine(ReadOnlySpan<byte> line, long at) {
                read = at + line.Length + 1;
                if (!line.StartsWith("02|"u8)) return;
                var parts = Encoding.UTF8.GetString(line).Split('|');
                if (parts.Length < 5 || !DateTimeOffset.TryParse(parts[1], System.Globalization.CultureInfo.InvariantCulture, out var time)) return;
                if (players.Count == 0 || players[^1].Name != parts[3]) players.Add((time.UtcDateTime, parts[3]));
            }
        }
    }

    /// <summary>
    /// The log a run is in. One in which somebody else played then never is, however well its times fit: that is another
    /// run, and it would go up in place of this one. One that says nothing about it is taken.
    /// </summary>
    /// <param name="who">Who the run is of, or empty when nobody knows.</param>
    public LogFile? Pick(IEnumerable<LogFile> files, string who, DateTime from, DateTime to) =>
        // One that has all of it before one that was begun in the middle, and then ACT's or IINACT's before ours.
        files.Where(f => f.BeganUtc < to && (f.Growing || f.WrittenUtc > from) && f.BeganUtc != default && (f.Ours || IsOf(f.Path, who, from, to) != false))
            .OrderBy(f => f.BeganUtc > from).ThenBy(f => f.Ours).FirstOrDefault();

    /// <summary>The log that is being written in this game. ACT's or IINACT's counts only once it says that it is of this game.</summary>
    public LogFile? PickLive(IEnumerable<LogFile> files, string who, DateTime now) =>
        files.Where(f => f.Growing && (f.Ours || who.Length == 0 || IsOf(f.Path, who, now, now) == true)).OrderBy(f => f.Ours).FirstOrDefault();

    /// <summary>Whether somebody was who played in that log at some time between these two. Null when the log doesn't say, or hasn't been read.</summary>
    public bool? IsOf(string path, string name, DateTime from, DateTime to) {
        if (name.Length == 0 || !logs.TryGetValue(path, out var known) || known.Players is not { Length: > 0 } players) return null;
        for (var i = players.Length - 1; i >= 0; i--) {
            if (players[i].At > to && i > 0) continue;
            if (players[i].Name == name) return true;
            if (players[i].At <= from) break;
        }
        return false;
    }
}
