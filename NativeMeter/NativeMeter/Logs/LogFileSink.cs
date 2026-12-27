using System;
using System.IO;
using NativeMeter.Callouts;

namespace NativeMeter.Logs;

/// <summary>
/// Puts the lines into a file, the way IINACT does: one file for the day it was started on, added to when there is one
/// already, open for others to read, and nothing held back for longer than half a second.
/// </summary>
public sealed class LogFileSink(string folder) : ILogLineSink, IDisposable {
    private static readonly TimeSpan FlushEvery = TimeSpan.FromSeconds(0.5);

    private FileStream? file; // opened with the first line, on the thread that writes
    private DateTime flushed;

    public void Line(ReadOnlySpan<byte> utf8Line, int type, DateTime serverTimeUtc) {
        file ??= Open();
        file.Write(utf8Line);
        file.Write("\r\n"u8);
    }

    /// <summary>Called often. Hands what there is to the system every half second.</summary>
    public void Flush() {
        var now = DateTime.UtcNow;
        if (now - flushed < FlushEvery) return;
        flushed = now;
        file?.Flush();
    }

    public void Dispose() => file?.Dispose();

    private FileStream Open() {
        Directory.CreateDirectory(folder);
        return new FileStream(Path.Combine(folder, NetworkLog.FileName(LogIdentity.FileVersion, DateTime.Now)),
            FileMode.Append, FileAccess.Write, FileShare.ReadWrite | FileShare.Delete, bufferSize: 1 << 16);
    }
}
