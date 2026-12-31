using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Dalamud.Plugin.Services;
using NativeMeter.Callouts;
using NativeMeter.Combat;

namespace NativeMeter.Logs;

/// <summary>
/// Makes ACT's log lines out of what the game receives and hands each one, in the order of the log, to whoever wants them:
/// the file, the triggers and the analysis. The game's thread only copies; names, text, hashes and files are done on a thread of its own.
/// Nothing of a PvP match is passed on. Create, update and dispose it on the framework thread, and only while somebody
/// wants the lines: its hooks are in the game as long as it is there.
/// </summary>
/// <remarks>The sinks are called on that other thread, one line at a time.</remarks>
internal sealed class LineCapture(CombatTracker tracker, IGameInteropProvider interop, ISigScanner scanner, ICondition condition, IChatGui chat, IDataManager data, IPluginLog log) : IDisposable {
    private static readonly TimeSpan Wait = TimeSpan.FromMilliseconds(200);
    private static Task<PacketPlaces>? places; // the same until the game is closed

    /// <summary>
    /// Everybody has a builder of their own. So a file that is begun in the middle of a fight begins as a log does, with the
    /// zone and who is there, and the triggers don't see any of that a second time.
    /// </summary>
    private sealed class Reader(ILogLineSink sink, NetworkLog lines, ILogNames names) {
        public readonly ILogLineSink Sink = sink;
        public readonly NetworkLog Lines = lines;
        public readonly LineBuilder Builder = new(lines, names);
        public bool Begun, Failed;
    }

    private readonly Feed feed = new();
    private volatile ILogLineSink[] sinks = [];
    private PacketFeed? packets;
    private Thread? thread;
    private volatile bool stop;
    private volatile string? problem, fileProblem;
    private bool lineFailed, unhooked;

    /// <summary>Why nobody gets any lines, or null while all is well.</summary>
    public string? Problem => packets?.Problem ?? problem;

    /// <summary>Why the file gets none, or null.</summary>
    public string? FileProblem => fileProblem;

    /// <summary>Looks up where the game has its packets, which takes a while, before it is needed.</summary>
    public static Task<PacketPlaces> Prepare(ISigScanner scanner, IPluginLog log) => places ??= Task.Run(() => PacketPlaces.Find(scanner, log));

    /// <summary>Every frame, with who wants the lines now. It starts by itself, once it is known where the game has its packets.</summary>
    public void Update(params ReadOnlySpan<ILogLineSink?> wanted) {
        if (!Same(wanted)) sinks = [.. wanted.ToArray().OfType<ILogLineSink>()];
        if (packets is null) {
            if (Prepare(scanner, log) is { IsCompleted: true } found) Start(found.Result);
            return;
        }
        if (Problem is not null) {
            Unhook();
            return;
        }
        packets.Update();
        feed.Wake();
    }

    private bool Same(ReadOnlySpan<ILogLineSink?> wanted) {
        var now = sinks;
        var count = 0;
        foreach (var sink in wanted) {
            if (sink is null) continue;
            if (count >= now.Length || now[count] != sink) return false;
            count++;
        }
        return count == now.Length;
    }

    private void Start(PacketPlaces found) {
        packets = new PacketFeed(feed, tracker, found, interop, condition, chat, log);
        if (packets.Problem is not null) {
            log.Error($"[NativeMeter.Log] The game can't be read: {packets.Problem}");
            return;
        }
        tracker.ControlReceived += packets.Control;
        thread = new Thread(Run) { IsBackground = true, Name = "PF Analysis: writing the log" };
        thread.Start();
    }

    /// <summary>Takes everything of it out of the game. Nothing comes any more.</summary>
    private void Unhook() {
        if (packets is null || unhooked) return;
        unhooked = true;
        tracker.ControlReceived -= packets.Control;
        packets.Dispose();
    }

    /// <summary>Waits for what has been received to be written, and closes the file.</summary>
    public void Dispose() {
        Unhook();
        stop = true;
        feed.Wake();
        // Not for long: this is the game's thread. The other one finishes by itself.
        thread?.Join(TimeSpan.FromSeconds(1));
    }

    private void Run() {
        var readers = new List<Reader>();
        try {
            var names = new LogNames(data);
            for (var last = false; !last;) {
                last = stop; // both read before the queue, so that what came until then is still written
                var now = sinks;
                foreach (var sink in now) if (readers.All(r => r.Sink != sink)) readers.Add(new Reader(sink, new NetworkLog(sink), names));
                var batch = feed.Take(last ? TimeSpan.Zero : Wait);
                foreach (var reader in readers) Read(reader, batch);
                foreach (var gone in readers.Where(r => !now.Contains(r.Sink)).ToArray()) {
                    readers.Remove(gone);
                    Close(gone);
                }
            }
        } catch (Exception ex) {
            problem = "reading the game has stopped";
            log.Error(ex, "[NativeMeter.Log] No more lines");
        } finally {
            foreach (var reader in readers) Close(reader);
        }
    }

    /// <summary>One of them failing, the file on a full disk, say, doesn't stop the other.</summary>
    private void Read(Reader reader, ReadOnlySpan<byte> batch) {
        if (reader.Failed) return;
        var file = reader.Sink as LogFileSink;
        try {
            if (!reader.Begun) Begin(reader);
            while (Feed.Next(ref batch, out var header, out var record)) Take(reader.Builder, header, record);
            file?.Flush();
            if (feed.Overflowed && file is not null) throw new InvalidOperationException("the lines could not be written as fast as they came");
        } catch (Exception ex) { // said once: this one gets nothing more
            reader.Failed = true;
            if (file is null) problem = "reading the game has stopped";
            else fileProblem = "the file can't be written";
            log.Error(ex, $"[NativeMeter.Log] {(file is null ? $"{reader.Sink.GetType().Name} gets no more lines" : "The log has ended")}");
        }
    }

    private void Begin(Reader reader) {
        reader.Begun = true;
        if (reader.Sink is LogFileSink) fileProblem = null;
        var now = DateTimeOffset.Now;
        reader.Lines.Header(now, 253, LogIdentity.Version);
        reader.Lines.Header(now, 249, LogIdentity.Settings(data.Language.ToString()));
        reader.Lines.Header(now, 249, LogIdentity.Source(Environment.ProcessId));
        reader.Lines.Header(now, 250, LogIdentity.Process(Environment.ProcessId, data.GameData.Repositories["ffxiv"].Version));
    }

    private void Take(LineBuilder builder, in FeedHeader header, ReadOnlySpan<byte> record) {
        try {
            builder.Take(header, record);
        } catch (Exception ex) when (ex is not System.IO.IOException) {
            // One record the game meant differently. It is left out, and the rest goes on.
            if (!lineFailed) log.Error(ex, $"[NativeMeter.Log] A {header.Kind} {header.Packet} made no line (said once)");
            lineFailed = true;
        }
    }

    /// <summary>The file is ours to close; the triggers' own thread is not.</summary>
    private void Close(Reader reader) {
        try {
            (reader.Sink as LogFileSink)?.Dispose();
        } catch (Exception ex) {
            log.Error(ex, "[NativeMeter.Log] Closing the log failed");
        }
    }
}
