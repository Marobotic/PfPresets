using System;
using System.IO;

namespace NativeMeter.Logs;

/// <summary>
/// The lines of a log, one stretch after the other, whether it is finished or still being written. Holds one buffer,
/// however big the file is, and never keeps its writer from it.
/// </summary>
/// <param name="from">The byte to start at: the beginning of a line.</param>
public sealed class LogLines(string path, long from = 0) : IDisposable {
    /// <param name="line">One line, without its line break.</param>
    /// <param name="at">The byte it starts at.</param>
    public delegate void Reader(ReadOnlySpan<byte> line, long at);

    private readonly FileStream file = new(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete, bufferSize: 0) { Position = from };
    private readonly byte[] buffer = new byte[1 << 20];
    private int kept; // the start of a line whose end isn't there yet
    private bool noLine; // in the middle of something longer than any line

    public long Position => file.Position;
    public long Length => file.Length;

    /// <summary>Gives the next whole lines to <paramref name="reader"/>. False when there is nothing new in the file.</summary>
    public bool ReadOn(Reader reader) {
        var at = file.Position - kept;
        var read = file.Read(buffer.AsSpan(kept));
        if (read == 0) return false;

        ReadOnlySpan<byte> rest = buffer.AsSpan(0, kept + read);
        for (int end; (end = rest.IndexOf((byte)'\n')) >= 0; rest = rest[(end + 1)..], at += end + 1) {
            if (!noLine) reader(rest[..end], at);
            noLine = false;
        }
        if (rest.Length == buffer.Length) {
            noLine = true;
            rest = default;
        }
        rest.CopyTo(buffer);
        kept = rest.Length;
        return true;
    }

    public void Dispose() => file.Dispose();
}
