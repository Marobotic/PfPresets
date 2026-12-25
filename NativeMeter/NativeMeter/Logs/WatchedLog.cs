using System;
using System.IO;

namespace NativeMeter.Logs;

/// <summary>One log, and whether somebody is writing it right now. Not thread-safe.</summary>
/// <param name="keptOpen">
/// Its writer keeps it open all the time, as IINACT does. Then it shows that nobody is writing it any more, and a log
/// that only has nothing to say isn't taken for a finished one.
/// </param>
public sealed class WatchedLog(string path, bool keptOpen) : IDisposable {
    /// <summary>The longest a log can go without a line and still count as being written.</summary>
    private static readonly TimeSpan Pause = TimeSpan.FromSeconds(10);

    private bool? held;
    private LogLines? lines;

    public string Path => path;
    public long Length { get; private set; } = -1;

    /// <summary>When it was last seen to grow, and when an action was last read from it, by this computer's clock.</summary>
    public DateTime Grew { get; private set; }
    public DateTime Acted { get; private set; }

    /// <summary>What it says so far. Null until it is followed.</summary>
    public ActLogReader? Reader { get; private set; }

    /// <summary>Whether everything that was there already has been read.</summary>
    public bool CaughtUp { get; private set; }

    /// <summary>How long after its own time the newest line was read: the two clocks' difference, and its way through the file.</summary>
    public TimeSpan Behind { get; private set; }

    public bool IsGrowing(DateTime now) => held == true || now - Grew < Pause;

    /// <summary>Sees whether the file has grown.</summary>
    public void Look(DateTime now) {
        // The file itself is asked: what its folder says is as old as the last time somebody closed it.
        var length = lines?.Length ?? LengthOf(path);
        if (length > Length && Length >= 0) {
            Grew = now;
            if (held == false) held = null; // somebody has opened it again
        }
        Length = length;

        if (!keptOpen || held == false || now - Grew < TimeSpan.FromSeconds(2)) return;
        var before = held;
        held = IsHeld(path);
        if (before == true && held == false) Grew = default; // closed: no need to wait and see
    }

    /// <summary>Reads the next stretch, up to a megabyte. False once there is nothing new.</summary>
    public bool Follow(Func<ActLogReader> newReader) {
        lines ??= new LogLines(path);
        Reader ??= newReader();
        var actions = Reader.Actions;
        if (!lines.ReadOn(Reader)) {
            CaughtUp = true;
            return false;
        }
        var now = DateTime.UtcNow;
        if (Reader.Actions > actions) Acted = now;
        if (CaughtUp) Behind = now - Reader.Time;
        return true;
    }

    public void Dispose() => lines?.Dispose();

    private static long LengthOf(string path) {
        using var file = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete, bufferSize: 0);
        return file.Length;
    }

    /// <summary>Whether a program has the file open to write: Windows, and Wine, then refuse to open it for somebody who wouldn't have that.</summary>
    private static bool IsHeld(string path) {
        try {
            using var file = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read | FileShare.Delete, bufferSize: 0);
            return false;
        } catch (IOException ex) when ((ex.HResult & 0xFFFF) == 32) { // ERROR_SHARING_VIOLATION
            return true;
        }
    }
}
