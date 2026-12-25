using System.Collections.Concurrent;
using System.Diagnostics;

namespace NativeMeter.Callouts;

/// <summary>
/// Owns a <see cref="CalloutEngine"/> on its own thread, so neither loading it nor running a trigger
/// ever holds up a game frame. Events are stamped when posted; delayed callouts wake the thread on time.
/// </summary>
public sealed class CalloutWorker : IDisposable {
    private readonly record struct Item(long At, Action<CalloutEngine, long> Work);

    private readonly BlockingCollection<Item> inbox = new(new ConcurrentQueue<Item>());
    private readonly ConcurrentQueue<Callout> outbox = new();
    private readonly CancellationTokenSource stop = new();
    private readonly Action<string, Exception?> log;
    private readonly Thread thread;
    private volatile CalloutFilter? filter;

    /// <param name="log">Called from the worker thread.</param>
    public CalloutWorker(string settingsJson, uint zoneId, Action<string, Exception?> log) {
        this.log = log;
        thread = new Thread(() => Run(settingsJson, zoneId), 8 << 20) { IsBackground = true, Name = "NativeMeter callouts" };
        thread.Start();
    }

    /// <summary>Null until a player is known and the triggers are loaded; events before that are not needed.</summary>
    public CalloutFilter? Filter => filter;

    /// <summary>Why the thread ended early, or null while it is fine.</summary>
    public string? Failure { get; private set; }

    public static long Now => StartUnixMs + (long)Clock.Elapsed.TotalMilliseconds;

    public void Post(Action<CalloutEngine, long> work) {
        if (!stop.IsCancellationRequested) inbox.Add(new Item(Now, work));
    }

    public void PostLine(string line) => Post((e, at) => e.Line(line, at));

    public bool TryTake(out Callout callout) => outbox.TryDequeue(out callout!);

    /// <summary>Stops the thread. Doesn't wait: it only touches its own state.</summary>
    public void Dispose() => stop.Cancel();

    private void Run(string settingsJson, uint zoneId) {
        CalloutEngine? engine = null;
        try {
            var sw = Stopwatch.StartNew();
            engine = new CalloutEngine(settingsJson);
            engine.Zone(zoneId, Now);
            log($"callouts loaded in {sw.ElapsedMilliseconds} ms", null);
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
                    log("callout event failed", ex);
                }
                if (filter is null && engine.Filter() is { } f) filter = f;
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

    private static readonly long StartUnixMs = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
    private static readonly Stopwatch Clock = Stopwatch.StartNew();
}
