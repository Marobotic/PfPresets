// The plugin's side of the check in README.md.
//   replay log <log> <settings.json> <out>           a log, line by line, into what the game capture feeds, with every trigger set on
//   replay <events> <settings.json> <out> <player>   the same for made-up events (synth.mjs), straight into the engine
//   replay sets <part> <parts>                       loads every set once: errors, time and memory
using System.Diagnostics;
using System.Text;
using System.Text.Json;
using NativeMeter.Callouts;

var everything = TriggerSets.All.Select(s => s.Id).ToArray();
if (args[0] == "sets") {
    // Each set on its own: nothing but the player's job makes cactbot build the triggers.
    var (part, parts) = (int.Parse(args[1]), int.Parse(args[2]));
    var mine = TriggerSets.All.Where((_, i) => i % parts == part).ToArray();
    var rows = new List<(string Id, double Ms, double Mb, string Messages)>();
    for (var i = -1; i < mine.Length; i++) { // the first round only warms up
        var set = mine[Math.Max(i, 0)];
        var before = GC.GetTotalMemory(true);
        var sw = Stopwatch.StartNew();
        using var engine = new CalloutEngine("{}", [set.Id]);
        engine.Zone(set.ZoneIds.FirstOrDefault(1u), 1000);
        engine.Player("Test Player", 19, 1000);
        var ms = sw.Elapsed.TotalMilliseconds;
        var mb = (GC.GetTotalMemory(true) - before) / 1048576.0;
        var loaded = JsonDocument.Parse(engine.Info()).RootElement.GetProperty("triggers").GetInt32();
        var said = engine.Messages();
        if (loaded != set.Triggers) said += $" {loaded} of {set.Triggers} triggers";
        if (i >= 0) rows.Add((set.Id, ms, mb, said));
    }
    foreach (var r in rows.Where(r => r.Messages.Length > 0)) Console.WriteLine($"{r.Id}: {r.Messages}");
    Console.WriteLine($"{rows.Count} sets loaded, {rows.Count(r => r.Messages.Length > 0)} with something to say");
    foreach (var (what, pick) in new (string, Func<(string Id, double Ms, double Mb, string), double>)[] { ("ms", r => r.Ms), ("MB", r => r.Mb) }) {
        var sorted = rows.OrderBy(pick).ToArray();
        Console.WriteLine($"{what}: median {pick(sorted[sorted.Length / 2]):0.0}, most {string.Join(", ", sorted.TakeLast(3).Reverse().Select(r => $"{pick(r):0.0} {r.Id}"))}");
    }
    return;
}

var fired = new List<Callout>();
string Text() => string.Join("\n", fired.Select(c => $"{c.AtMs}\t{c.Kind.ToString().ToLowerInvariant()}\t{c.DurationMs}\t{c.TriggerId}\t{c.Text}"));
if (args[0] == "log") {
    long now = 0, count = 0;
    var said = new List<string>();
    var watch = Stopwatch.StartNew();
    using (var worker = new CalloutWorker(File.ReadAllText(args[2]), everything, 0, (message, ex) => said.Add($"{message} {ex?.Message}"), () => Volatile.Read(ref now))) {
        ILogLineSink sink = worker;
        foreach (var l in File.ReadLines(args[1])) {
            var f = l.Split('|', 3);
            if (f.Length < 3 || !DateTimeOffset.TryParse(f[1], out var stamp)) continue;
            while (worker.Waiting > 10_000) Thread.Sleep(1);
            Volatile.Write(ref now, Math.Max(now, stamp.ToUnixTimeMilliseconds())); // as in events.js
            sink.Line(Encoding.UTF8.GetBytes(l), int.Parse(f[0]), stamp.UtcDateTime);
            count++;
        }
        using var done = new ManualResetEventSlim();
        worker.Post((_, _) => { });
        worker.Post((_, _) => done.Set()); // what the one before it fired is out by now
        done.Wait();
        while (worker.TryTake(out var c)) fired.Add(c);
        File.WriteAllText(args[3], Text());
        Console.WriteLine($"{count} lines, {worker.Lines} of them read, in {watch.ElapsedMilliseconds} ms, {fired.Count} callouts; said: {string.Join(" ; ", said)}");
    }
    return;
}

var (events, settings, output, me) = (args[0], args[1], args[2], args[3]);
using var e = new CalloutEngine(File.ReadAllText(settings), everything);
var web = new JsonSerializerOptions(JsonSerializerDefaults.Web);
long lines = 0;
double total = 0, worst = 0, load = 0;
foreach (var l in File.ReadLines(events)) {
    var a = l.IndexOf('\t');
    var b = l.IndexOf('\t', a + 1);
    var (at, kind, rest) = (long.Parse(l.AsSpan(0, a)), l[(a + 1)..b], l[(b + 1)..]);
    var start = Stopwatch.GetTimestamp();
    switch (kind) {
        case "zone": e.Zone(uint.Parse(rest), at); break;
        case "combat": e.Combat(rest == "1", at); break;
        case "party": e.Party(JsonSerializer.Deserialize<List<PartyMember>>(rest, web)!, at); break;
        case "player": var p = rest.Split('|'); e.Player(me, uint.Parse(p[0]), at, uint.Parse(p[1])); break;
        default: e.Line(rest, at); break;
    }
    var ms = Stopwatch.GetElapsedTime(start).TotalMilliseconds;
    if (kind != "line") { load += ms; continue; }
    lines++;
    total += ms;
    if (lines > 2000) worst = Math.Max(worst, ms);
}
e.Drain(fired);
File.WriteAllText(output, Text());
Console.WriteLine($"{string.Join('+', e.Loaded.Select(s => s.Id))}: {lines} lines, {total / Math.Max(1, lines):0.000} ms each, worst {worst:0}, zone and player {load:0} ms, {fired.Count} callouts; said: {(e.Messages() is { Length: > 0 } m ? m[..Math.Min(300, m.Length)] : "nothing")}");
