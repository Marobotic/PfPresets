using System;
using System.Threading;
using System.Threading.Tasks;
using Dalamud.Plugin.Services;
using NativeMeter.Callouts;
using NativeMeter.Combat;

namespace NativeMeter.Logs;

/// <summary>
/// Makes ACT's log lines out of what the game receives and hands each one, in the order of the log, to
/// <paramref name="sinks"/>. The game's thread only copies; names, text, hashes and files are done on a thread of its own.
/// Nothing of a PvP match is passed on. Create and dispose it on the framework thread.
/// </summary>
/// <remarks>The sinks are called on that other thread, one line at a time.</remarks>
internal sealed class LineCapture(CombatTracker tracker, IGameInteropProvider interop, ISigScanner scanner, ICondition condition, IChatGui chat, IDataManager data, IPluginLog log,
    params ILogLineSink[] sinks) : IDisposable {
    private static readonly TimeSpan Wait = TimeSpan.FromMilliseconds(200);

    private readonly Feed feed = new();
    private readonly Task<PacketPlaces> places = Task.Run(() => PacketPlaces.Find(scanner, log));
    private PacketFeed? packets;
    private Thread? thread;
    private volatile bool stop;
    private volatile string? failure;
    private bool lineFailed;

    /// <summary>Why there are no lines, or null while all is well.</summary>
    public string? Problem => packets?.Problem ?? failure;

    /// <summary>Every frame. It starts by itself, once it is known where the game has its packets.</summary>
    public void Update() {
        if (packets is null) {
            if (places.IsCompleted) Start();
            return;
        }
        packets.Paused = tracker.InPvP || Problem is not null;
        packets.Update();
        feed.Wake();
    }

    private void Start() {
        packets = new PacketFeed(feed, places.Result, interop, condition, chat, log) { Paused = tracker.InPvP };
        if (packets.Problem is not null) {
            log.Error($"[NativeMeter.Log] Nothing is written: {packets.Problem}");
            return;
        }
        tracker.ControlReceived += packets.Control;
        thread = new Thread(Run) { IsBackground = true, Name = "PF Analysis: writing the log" };
        thread.Start();
    }

    /// <summary>Waits for what has been received to be written, and disposes the sinks that can be.</summary>
    public void Dispose() {
        if (packets is not null) {
            tracker.ControlReceived -= packets.Control;
            packets.Dispose();
        }
        stop = true;
        feed.Wake();
        // Not for long: this is the game's thread. The other one finishes by itself.
        thread?.Join(TimeSpan.FromSeconds(1));
        if (thread is null) DisposeSinks();
    }

    private void Run() {
        try {
            var lines = new NetworkLog(new All(sinks));
            var now = DateTimeOffset.Now;
            lines.Header(now, 253, LogIdentity.Version);
            lines.Header(now, 249, LogIdentity.Settings(data.Language.ToString()));
            lines.Header(now, 249, LogIdentity.Source(Environment.ProcessId));
            lines.Header(now, 250, LogIdentity.Process(Environment.ProcessId, data.GameData.Repositories["ffxiv"].Version));
            var builder = new LineBuilder(lines, new LogNames(data));
            for (var last = false; !last;) {
                last = stop; // read before the queue, so that what came until then is still written
                var rest = feed.Take(last ? TimeSpan.Zero : Wait);
                while (Feed.Next(ref rest, out var header, out var record)) Take(builder, header, record);
                foreach (var s in sinks) (s as LogFileSink)?.Flush();
                if (feed.Overflowed) throw new InvalidOperationException("the lines could not be written as fast as they came");
            }
        } catch (Exception ex) { // a full disk, most likely. Said once: nothing more is taken after it
            failure = "the file can't be written. /xllog says why";
            log.Error(ex, "[NativeMeter.Log] The log has ended");
        } finally {
            DisposeSinks();
        }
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

    private void DisposeSinks() {
        foreach (var s in sinks) {
            try {
                (s as IDisposable)?.Dispose();
            } catch (Exception ex) {
                log.Error(ex, "[NativeMeter.Log] Closing the log failed");
            }
        }
    }

    private sealed class All(ILogLineSink[] sinks) : ILogLineSink {
        public void Line(ReadOnlySpan<byte> utf8Line, int type, DateTime serverTimeUtc) {
            foreach (var s in sinks) s.Line(utf8Line, type, serverTimeUtc);
        }
    }
}
