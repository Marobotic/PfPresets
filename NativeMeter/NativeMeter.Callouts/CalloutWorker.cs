using System.Collections.Concurrent;
using System.Diagnostics;
using System.Globalization;
using System.Text;

namespace NativeMeter.Callouts;

/// <summary>
/// Owns a <see cref="CalloutEngine"/> on its own thread, so neither loading it nor running a trigger
/// ever holds up a game frame. It takes the log line by line (<see cref="ILogLineSink"/>). Lines are stamped as they come in;
/// delayed callouts wake the thread on time.
/// </summary>
public sealed class CalloutWorker : ILogLineSink, IDisposable {
    private const int MostWaiting = 50_000; // minutes of a raid: the triggers don't get through any more

    private readonly record struct Item(long At, Action<CalloutEngine, long> Work);

    private readonly BlockingCollection<Item> inbox = new(new ConcurrentQueue<Item>());
    private readonly ConcurrentQueue<Callout> outbox = new();
    private readonly CancellationTokenSource stop = new();
    private readonly Action<string, Exception?> log;
    private readonly IReadOnlyCollection<string> on;
    private readonly HashSet<string> reported = []; // worker thread: the same error once, not on every line
    private readonly Func<long> clock;
    private readonly TaskCompletionSource ended = new();
    private readonly Lock zoneGate = new(); // the game's thread and the log's both say where the player is
    private volatile IReadOnlySet<int> lineTypes = CalloutEngine.LineTypesOf([]);
    private volatile uint zone;
    private volatile bool ready, tooSlow;
    private volatile string? failure;
    private long lines;

    /// <param name="on">Ids of the trigger sets the player has turned on.</param>
    /// <param name="log">Called from any thread.</param>
    /// <param name="clock">Unix ms. For a replay, whose lines come faster than they did.</param>
    public CalloutWorker(string settingsJson, IReadOnlyCollection<string> on, uint zoneId, Action<string, Exception?> log, Func<long>? clock = null) {
        this.on = [.. on];
        this.log = log;
        this.clock = clock ?? (() => StartUnixMs + (long)Clock.Elapsed.TotalMilliseconds);
        Zone(zoneId);
        new Thread(() => Run(settingsJson), 8 << 20) { IsBackground = true, Name = "NativeMeter callouts" }.Start();
    }

    /// <summary>The zone's triggers are loaded and know who is playing.</summary>
    public bool Ready => ready;

    /// <summary>How many lines the triggers were given.</summary>
    public long Lines => Interlocked.Read(ref lines);

    /// <summary>How much is still to be read. A replay, which has the whole log at once, must not get too far ahead.</summary>
    internal int Waiting => inbox.Count;

    /// <summary>Done once the thread has ended, some time after <see cref="Dispose"/>.</summary>
    public Task Ended => ended.Task;

    /// <summary>Why there are no callouts in this zone, or null while all is fine.</summary>
    public string? Failure => tooSlow ? "they can't keep up with the fight" : failure;

    /// <summary>
    /// Loads the smallest set once and lets it go. The first load after the plugin starts takes seconds, nearly all of it for
    /// compiling the script interpreter; a zone's own sets then take a fraction of that. The task ends with it.
    /// </summary>
    public static Task Warm() {
        var worker = new CalloutWorker("{}", ["CactbotGeneral"], 1, (_, _) => { });
        worker.Post((e, at) => e.Player("Nobody", 19, at));
        worker.Post((_, _) => worker.Dispose());
        return worker.Ended;
    }

    internal void Post(Action<CalloutEngine, long> work) {
        if (stop.IsCancellationRequested) return;
        if (Waiting < MostWaiting) {
            inbox.Add(new Item(clock(), work));
            return;
        }
        tooSlow = true;
        stop.Cancel();
        log($"callouts stopped: {MostWaiting} lines are waiting", null);
    }

    /// <summary>
    /// The player is in another zone: its trigger sets are loaded, the last one's are dropped. The log says so too, but only
    /// once the player is standing there; the loading screen is time enough to load them.
    /// </summary>
    public void Zone(uint id) {
        lock (zoneGate) {
            if (id == zone) return;
            zone = id;
            ready = false;
            lineTypes = CalloutEngine.LineTypesOf(TriggerSets.For(id, on));
            Post((e, at) => LoadZone(e, id, at));
        }
    }

    /// <summary>A line of the log. Its own time is the server's; the triggers wait by this PC's clock, like cactbot.</summary>
    public void Line(ReadOnlySpan<byte> utf8Line, int type, DateTime serverTimeUtc) {
        if (!lineTypes.Contains(type)) return;
        var line = Encoding.UTF8.GetString(utf8Line);
        if (type == 1 && uint.TryParse(line.Split('|')[2], NumberStyles.HexNumber, CultureInfo.InvariantCulture, out var id)) Zone(id);
        Interlocked.Increment(ref lines);
        Post((e, at) => e.Line(line, at));
    }

    /// <summary>A trigger was switched off or on: see <see cref="CalloutEngine.Switches"/>.</summary>
    public void Switches(string settingsJson) => Post((e, _) => e.Switches(settingsJson));

    public bool TryTake(out Callout callout) => outbox.TryDequeue(out callout!);

    /// <summary>Stops the thread. Doesn't wait: it only touches its own state.</summary>
    public void Dispose() => stop.Cancel();

    private void Run(string settingsJson) {
        CalloutEngine? engine = null;
        try {
            engine = new CalloutEngine(settingsJson, on) { TriggerFailed = (id, error) => log($"trigger \"{id}\" failed", new InvalidOperationException(error)) };
            var fired = new List<Callout>();
            var token = stop.Token;
            long time = 0; // never backwards: two threads post
            while (!token.IsCancellationRequested) {
                var due = engine.NextDueMs;
                var wait = due < 0 ? Timeout.Infinite : (int)Math.Clamp(due - clock(), 0, int.MaxValue);
                try {
                    if (inbox.TryTake(out var item, wait, token)) item.Work(engine, time = Math.Max(time, item.At));
                    else engine.Advance(time = Math.Max(time, clock()));
                } catch (OperationCanceledException) {
                    break;
                } catch (Exception ex) {
                    if (reported.Add(ex.Message)) log("callout event failed", ex);
                }
                if (!ready && engine.Ready && engine.CurrentZone == zone) ready = true;
                engine.Drain(fired);
                foreach (var c in fired) outbox.Enqueue(c);
                fired.Clear();
            }
        } catch (Exception ex) {
            failure = ex.Message;
            log("callouts stopped", ex);
        } finally {
            stop.Cancel(); // nobody takes anything out of the inbox any more
            engine?.Dispose();
            ended.SetResult();
        }
    }

    private void LoadZone(CalloutEngine engine, uint id, long at) {
        failure = null;
        try {
            var sw = Stopwatch.StartNew();
            engine.Zone(id, at);
            if (engine.Loaded.Count > 0) log($"callouts for {string.Join(", ", engine.Loaded.Select(s => s.Id))} loaded in {sw.ElapsedMilliseconds} ms", null);
        } catch (Exception ex) {
            failure = ex.Message;
            throw;
        }
    }

    private static readonly long StartUnixMs = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
    private static readonly Stopwatch Clock = Stopwatch.StartNew();
}
