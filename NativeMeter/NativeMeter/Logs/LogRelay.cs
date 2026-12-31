using System;
using System.Buffers.Text;
using System.IO;
using System.Security.Cryptography;
using System.Threading;

namespace NativeMeter.Logs;

/// <summary>
/// Copies one stay in one duty out of a log while it is being written, into a file of its own, and stops by itself when
/// the player goes somewhere else. Archon follows that file and not the log, so nothing before the duty and nothing after
/// it goes up, whether Archon is still open or not.
///
/// As in <see cref="LogCut"/> every line is the log's own, byte for byte, and its checksum is looked at on the way.
/// </summary>
public sealed class LogRelay : IDisposable {
    private readonly LogLines lines;
    private readonly FileStream to;
    private readonly IncrementalHash sha = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
    private readonly uint territory;
    private int number;
    private bool inside;

    /// <summary>The player has left, or the log went wrong. Nothing is copied any more.</summary>
    public bool IsOver { get; private set; }

    /// <summary>The player is in the duty, and there is something of it in the file.</summary>
    public bool HasBegun { get; private set; }

    /// <summary>The duty has been cleared: the game has said so in the log. The player may stay for a while yet.</summary>
    public bool IsCleared { get; private set; }

    /// <summary>The file it writes.</summary>
    public string File { get; }

    /// <summary>Starts with the duty the player is in: from its first line on if the log has that already, else as soon as it does.</summary>
    /// <param name="territory">The duty's territory.</param>
    /// <returns>Null when the log has no start that says what wrote it.</returns>
    public static LogRelay? Start(string log, uint territory, string file, CancellationToken stop) {
        var session = new LogSession();
        long entered = -1, end = 0;
        using (var all = new LogLines(log)) {
            while (all.ReadOn(OnLine)) stop.ThrowIfCancellationRequested();
        }
        if (session.Header is not (>= 0, >= 0)) return null;

        var relay = new LogRelay(log, entered >= 0 ? entered : end, territory, file);
        if (LogCut.Copy(log, session.Header, relay.to, stop)) return relay;
        relay.Dispose();
        System.IO.File.Delete(file);
        return null;

        void OnLine(ReadOnlySpan<byte> line, long at) {
            var type = TypeOf(line);
            session.See(type, at);
            if (type == 1) entered = ZoneOf(line) == territory ? at : -1;
            else if (type == 253) entered = -1;
            end = at + line.Length + 1;
        }
    }

    private LogRelay(string log, long from, uint territory, string file) {
        lines = new LogLines(log, from);
        to = new FileStream(file, FileMode.Create, FileAccess.Write, FileShare.ReadWrite | FileShare.Delete);
        this.territory = territory;
        File = file;
    }

    /// <summary>Copies what is new.</summary>
    public void Pump() {
        while (!IsOver && lines.ReadOn(OnLine)) { }
        to.Flush();
    }

    private void OnLine(ReadOnlySpan<byte> line, long at) {
        if (IsOver) return;
        var type = TypeOf(line);
        var here = type != 1 ? inside : ZoneOf(line) == territory;
        if (type == 253 || (inside && !here)) {
            IsOver = true; // ACT was started again, or somebody has left
            return;
        }
        if (type == 1) number = 0; // also when it is the same duty once more, straight out of the last one: that goes up too
        inside = here;
        if (!inside) return;
        if (type == 33 && IsClear(line)) IsCleared = true;
        if (LogCut.Fits(line, ++number, sha)) {
            LogCut.Put(line, to);
            HasBegun = true;
        } else IsOver = true;
    }

    internal static uint TypeOf(ReadOnlySpan<byte> line) => Utf8Parser.TryParse(line, out uint type, out _) ? type : 0;

    /// <summary>
    /// A line of type 33 is 33|time|instance|command|... The game sends 40000003 when a duty is completed, and 40000002 as
    /// it shows that on screen; a wipe is 40000005.
    /// </summary>
    private static bool IsClear(ReadOnlySpan<byte> line) {
        for (var i = 0; i < 3; i++) line = line[(line.IndexOf((byte)'|') + 1)..];
        return line.StartsWith("40000003|"u8) || line.StartsWith("40000002|"u8);
    }

    /// <summary>A line of type 01 is 01|time|territory in hex|name|checksum.</summary>
    private static uint ZoneOf(ReadOnlySpan<byte> line) {
        for (var i = 0; i < 2; i++) line = line[(line.IndexOf((byte)'|') + 1)..];
        return Utf8Parser.TryParse(line, out uint zone, out _, 'X') ? zone : 0;
    }

    public void Dispose() {
        lines.Dispose();
        to.Dispose();
        sha.Dispose();
    }
}
