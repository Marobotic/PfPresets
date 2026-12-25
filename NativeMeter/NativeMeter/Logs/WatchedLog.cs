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
    private DateTime looked;
    private LogLines? lines;
    private LogLines.Reader? toReader;

    public string Path => path;
    public long Length { get; private set; } = -1;

    /// <summary>When it was last seen to grow, and when an action was last read from it, by this computer's clock.</summary>
    public DateTime Grew { get; private set; }
    public DateTime Acted { get; private set; }

    /// <summary>What it says so far. Null until it is followed.</summary>
    public ActLogReader? Reader { get; private set; }

    /// <summary>Whether everything that was there already has been read.</summary>
    public bool CaughtUp { get; private set; }

    /// <summary>
    /// How long after its own time the newest line was read: the two clocks' difference, its way through the file, and in
    /// a quiet place the time since there was a line that says anything. Never less than the first of these.
    /// </summary>
    public TimeSpan Behind { get; private set; }

    /// <summary>Somebody has deleted it, or begun another one under its name.</summary>
    public bool IsGone { get; private set; }

    public bool IsGrowing(DateTime now) => !IsGone && (held == true || now - Grew < Pause);

    /// <summary>Sees whether the file has grown.</summary>
    public void Look(DateTime now) {
        // Asked by its path. What its folder lists is as old as the last time somebody closed it, and a file that is
        // being read stays there for its reader when it is deleted.
        var file = new FileInfo(path);
        if (!file.Exists || file.Length < (lines?.Position ?? 0)) {
            IsGone = true;
            return;
        }
        if (file.Length > Length && Length >= 0) {
            if (now - looked < Pause) Grew = now; // when nobody has looked for a while, what was added may be old itself
            if (held == false) held = null; // somebody has opened it again
        }
        (Length, looked) = (file.Length, now);

        if (!keptOpen || held == false || now - Grew < TimeSpan.FromSeconds(2)) return;
        var before = held;
        held = IsHeld(path);
        if (before == true && held == false) Grew = default; // closed: no need to wait and see
    }

    /// <summary>Reads the next stretch, up to a megabyte. False once there is nothing new.</summary>
    public bool Follow(Func<ActLogReader> newReader) {
        lines ??= new LogLines(path);
        Reader ??= newReader();
        toReader ??= (line, _) => Reader.Read(line);
        var actions = Reader.Actions;
        if (!lines.ReadOn(toReader)) {
            CaughtUp = true;
            return false;
        }
        var now = DateTime.UtcNow;
        if (Reader.Actions > actions) Acted = now;
        Behind = now - Reader.Time;
        return true;
    }

    public void Dispose() => lines?.Dispose();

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
