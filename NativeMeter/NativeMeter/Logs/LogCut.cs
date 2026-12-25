using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
using System.Threading;

namespace NativeMeter.Logs;

/// <summary>
/// Writes some duties of a log into a file of their own, for FFLogs. Every line is the log's own, byte for byte; the
/// others are left out.
///
/// ONLY WHOLE DUTIES. Each line ends in a checksum over itself and its number, and the numbers start again with every
/// session (253) and every zone (01) and nowhere else. So a zone's lines still fit when they stand alone, and a single
/// pull's would not: they would need new checksums, and that is editing a log. Every one is checked on the way.
/// </summary>
public static class LogCut {
    /// <returns>False when the log's checksums are not what they should be. Then there is no file.</returns>
    public static bool Write(string log, IEnumerable<LogDuty> duties, string file, CancellationToken stop) {
        var unfinished = file + ".tmp";
        var fits = true;
        using (var to = File.Create(unfinished)) {
            (long, long) session = default;
            foreach (var duty in duties.OrderBy(d => d.Lines.From)) {
                if (duty.Header != session) fits = fits && Copy(log, duty.Header, to, stop);
                session = duty.Header;
                fits = fits && Copy(log, duty.Lines, to, stop);
            }
        }
        if (fits) File.Move(unfinished, file, overwrite: true);
        else File.Delete(unfinished);
        return fits;
    }

    internal static bool Copy(string log, (long From, long To) part, Stream to, CancellationToken stop) {
        if (part.From < 0 || part.To <= part.From) return false; // no header: FFLogs wants to know what wrote the log
        using var lines = new LogLines(log, part.From);
        using var sha = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
        int number = 0;
        bool torn = false, fits = true, done = false;
        while (fits && !done && lines.ReadOn(OnLine)) stop.ThrowIfCancellationRequested();
        return fits && number > 0;

        void OnLine(ReadOnlySpan<byte> line, long at) {
            done |= at >= part.To;
            if (done || !fits) return;
            if (torn) {
                fits = false;
            } else if (!Fits(line, ++number, sha)) {
                torn = true; // fine for the very last one, cut off when the game or ACT went down
            } else {
                Put(line, to);
            }
        }
    }

    internal static void Put(ReadOnlySpan<byte> line, Stream to) {
        to.Write(line);
        to.WriteByte((byte)'\n');
    }

    /// <summary>The checksum is the beginning of a SHA-256 over the line, with its number where the checksum is.</summary>
    internal static bool Fits(ReadOnlySpan<byte> line, int number, IncrementalHash sha) {
        line = line.TrimEnd((byte)'\r');
        var text = line[..(line.LastIndexOf((byte)'|') + 1)];
        Span<byte> digits = stackalloc byte[11], digest = stackalloc byte[SHA256.HashSizeInBytes], hex = stackalloc byte[16];
        number.TryFormat(digits, out var length, default, CultureInfo.InvariantCulture);
        sha.AppendData(text);
        sha.AppendData(digits[..length]);
        sha.TryGetHashAndReset(digest, out _);
        Convert.TryToHexStringLower(digest[..8], hex, out _);
        return line[text.Length..].SequenceEqual(hex);
    }
}
