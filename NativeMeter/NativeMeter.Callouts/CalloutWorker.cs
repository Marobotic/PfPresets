using System.Collections.Concurrent;
using System.Diagnostics;
using System.Diagnostics.CodeAnalysis;
using System.Text;

namespace NativeMeter.Callouts;

/// <summary>
/// Owns a <see cref="CalloutEngine"/> on its own thread, so neither loading it nor running a trigger
/// ever holds up a game frame. Events are stamped when posted; delayed callouts wake the thread on time.
/// It takes the log line by line (<see cref="ILogLineSink"/>) or as single events (<see cref="PostLine"/>).
/// </summary>
public sealed class CalloutWorker : ILogLineSink, IDisposable {
    private readonly record struct Item(long At, Action<CalloutEngine, long> Work);

    private readonly BlockingCollection<Item> inbox = new(new ConcurrentQueue<Item>());
    private readonly ConcurrentQueue<Callout> outbox = new();
    private readonly CancellationTokenSource stop = new();
    private readonly Action<string, Exception?> log;
    private readonly IReadOnlyCollection<string> on;
    private readonly HashSet<string> reported = []; // worker thread: the same error once, not on every line
    private volatile CalloutFilter? filter;
    private volatile IReadOnlySet<int> lineTypes;
    private volatile uint zone;

    /// <param name="on">Ids of the trigger sets the player has turned on.</param>
    /// <param name="log">Called from the worker thread.</param>
    public CalloutWorker(string settingsJson, IReadOnlyCollection<string> on, uint zoneId, Action<string, Exception?> log) {
        this.on = [.. on];
        this.log = log;
        Zone(zoneId);
        new Thread(() => Run(settingsJson), 8 << 20) { IsBackground = true, Name = "NativeMeter callouts" }.Start();
    }

    /// <summary>Null until a player is known and the triggers are loaded; events before that are not needed.</summary>
    public CalloutFilter? Filter => filter;

    /// <summary>Why there are no callouts in this zone, or null while all is fine.</summary>
    public string? Failure { get; private set; }

    public static long Now => StartUnixMs + (long)Clock.Elapsed.TotalMilliseconds;

    public void Post(Action<CalloutEngine, long> work) {
        if (!stop.IsCancellationRequested) inbox.Add(new Item(Now, work));
    }

    public void PostLine(string line) => Post((e, at) => e.Line(line, at));

    /// <summary>The player is in another zone: its trigger sets are loaded, the last one's are dropped.</summary>
    [MemberNotNull(nameof(lineTypes))]
    public void Zone(uint id) {
        zone = id;
        filter = null;
        lineTypes = CalloutEngine.LineTypesOf(TriggerSets.For(id, on));
        Post((e, at) => LoadZone(e, id, at));
    }

    /// <summary>A line of the log. Its own time is the server's; the triggers wait by this PC's clock, like cactbot.</summary>
    public void Line(ReadOnlySpan<byte> utf8Line, int type, DateTime serverTimeUtc) {
        if (lineTypes.Contains(type)) PostLine(Encoding.UTF8.GetString(utf8Line));
    }

    public bool TryTake(out Callout callout) => outbox.TryDequeue(out callout!);

    /// <summary>Stops the thread. Doesn't wait: it only touches its own state.</summary>
    public void Dispose() => stop.Cancel();

    private void Run(string settingsJson) {
        CalloutEngine? engine = null;
        try {
            engine = new CalloutEngine(settingsJson, on) { TriggerFailed = (id, error) => log($"trigger \"{id}\" failed", new InvalidOperationException(error)) };
            var fired = new List<Callout>();
            var token = stop.Token;
            while (!token.IsCancellationRequested) {
                var due = engine.NextDueMs;
                var wait = due < 0 ? Timeout.Infinite : (int)Math.Clamp(due - Now, 0, int.MaxValue);
                try {
                    if (inbox.TryTake(out var item, wait, token)) item.Work(engine, item.At);
                    else engine.Advance(Now);
                } catch (OperationCanceledException) {
                    break;
                } catch (Exception ex) {
                    if (reported.Add(ex.Message)) log("callout event failed", ex);
                }
                if (filter is null && engine.CurrentZone == zone && engine.Filter() is { } f) filter = f;
                engine.Drain(fired);
                foreach (var c in fired) outbox.Enqueue(c);
                fired.Clear();
            }
        } catch (Exception ex) {
            Failure = ex.Message;
            log("callouts stopped", ex);
        } finally {
            engine?.Dispose();
        }
    }

    private void LoadZone(CalloutEngine engine, uint id, long at) {
        Failure = null;
        try {
            var sw = Stopwatch.StartNew();
            engine.Zone(id, at);
            if (engine.Loaded.Count > 0) log($"callouts for {string.Join(", ", engine.Loaded.Select(s => s.Id))} loaded in {sw.ElapsedMilliseconds} ms", null);
        } catch (Exception ex) {
            Failure = ex.Message;
            throw;
        }
    }

    private static readonly long StartUnixMs = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
    private static readonly Stopwatch Clock = Stopwatch.StartNew();
}
