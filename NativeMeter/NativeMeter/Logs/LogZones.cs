using System;
using System.Buffers.Text;
using System.Collections.Generic;
using System.Threading;

namespace NativeMeter.Logs;

/// <summary>Where in a log the player went to another place. Whatever a duty's lines need to be understood comes right after that: who plays, and who is there.</summary>
public static class LogZones {
    /// <returns>The byte each of those lines begins at, and its time, in the order of the file.</returns>
    /// <param name="from">Where to begin: at one of those lines.</param>
    public static List<(long At, DateTime Utc)> Find(string path, CancellationToken stop, long from = 0) {
        var places = new List<(long, DateTime)>();
        using var lines = new LogLines(path, from);
        while (lines.ReadOn((line, at) => {
            if (line.StartsWith("01|"u8) && Utf8Parser.TryParse(line[3..], out DateTimeOffset time, out _, 'O')) places.Add((at, time.UtcDateTime));
        })) stop.ThrowIfCancellationRequested();
        return places;
    }
}
