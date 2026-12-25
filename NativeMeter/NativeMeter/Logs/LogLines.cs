using System;
using System.IO;

namespace NativeMeter.Logs;

/// <summary>
/// The lines of a log, one stretch after the other, whether it is finished or still being written. Holds one buffer,
/// however big the file is, and never keeps its writer from it.
/// </summary>
public sealed class LogLines(string path) : IDisposable {
    private readonly FileStream file = new(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete, bufferSize: 0);
    private readonly byte[] buffer = new byte[1 << 20];
    private int kept; // the start of a line whose end isn't there yet
    private bool noLine; // in the middle of something longer than any line

    public long Position => file.Position;
    public long Length => file.Length;

    /// <summary>Gives the next whole lines to <paramref name="reader"/>. False when there is nothing new in the file.</summary>
    public bool ReadOn(ActLogReader reader) {
        if (file.Length < file.Position) (file.Position, kept, noLine) = (0, 0, false); // somebody started it again
        var read = file.Read(buffer.AsSpan(kept));
        if (read == 0) return false;

        ReadOnlySpan<byte> rest = buffer.AsSpan(0, kept + read);
        for (int end; (end = rest.IndexOf((byte)'\n')) >= 0; rest = rest[(end + 1)..]) {
            if (!noLine) reader.Read(rest[..end]);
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
