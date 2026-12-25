using System.Text.Json;
using Jint;
using Jint.Native;

namespace NativeMeter.Callouts;

public enum CalloutKind { Info, Alert, Alarm }

/// <param name="TriggerId">cactbot's trigger id, e.g. "DMU P1 Wave Cannon".</param>
/// <param name="DurationMs">How long the text stays up.</param>
/// <param name="AtMs">Clock value (unix ms) when it fired.</param>
public sealed record Callout(CalloutKind Kind, string Text, int DurationMs, string TriggerId, long AtMs);

public sealed record PartyMember(string Id, string Name, uint WorldId, uint Job, bool InParty);

/// <summary>
/// Runs cactbot's own Dancing Mad triggers. Not thread-safe: one thread owns it (see <see cref="CalloutWorker"/>).
/// Time is whatever the caller passes in, so a log replay and a live fight take the same path.
/// </summary>
public sealed class CalloutEngine : IDisposable {
    public const uint ZoneId = 1363;

    private readonly Engine js;
    private readonly JsValue api, line, take, tick, nextDue, setNow;
    private readonly List<Callout> pending = [];
    private double due = -1;

    /// <param name="settingsJson">cactbot's saved raidboss options (TriggerSetConfig + triggers), or "{}".</param>
    public CalloutEngine(string settingsJson) {
        js = new Engine(o => o.LimitRecursion(2000).DisableStringCompilation());
        js.Execute(Source(), "dmu-engine.js");
        api = js.GetValue("DMU");
        line = api.Get("line");
        take = api.Get("take");
        tick = js.GetValue("__tick");
        nextDue = js.GetValue("__nextDue");
        setNow = js.GetValue("__setNow");
        Call("init", settingsJson);
    }

    /// <summary>When the next delayed trigger is due (unix ms), or -1.</summary>
    public long NextDueMs => (long)Math.Ceiling(due);

    public void Zone(uint id, long now) { Advance(now); Call("zone", id); Collect(now); }
    public void Player(string name, uint job, long now) { Advance(now); Call("player", name, job); Collect(now); }
    public void Combat(bool inCombat, long now) { Advance(now); Call("combat", inCombat); Collect(now); }
    public void Party(IReadOnlyList<PartyMember> members, long now) { Advance(now); Call("party", JsonSerializer.Serialize(members, Json)); Collect(now); }

    /// <summary>One event in network-log form ("20|time|id|name|...").</summary>
    public void Line(string raw, long now) {
        Advance(now);
        js.Invoke(line, raw, now);
        Collect(now);
    }

    /// <summary>Runs every delayed trigger due by <paramref name="now"/>, each at its own time.</summary>
    public void Advance(long now) {
        while (due >= 0 && due <= now) {
            var at = due;
            js.Invoke(tick, at);
            Collect((long)at);
        }
        js.Invoke(setNow, now);
    }

    /// <summary>Moves what fired since the last call into <paramref name="into"/>.</summary>
    public void Drain(List<Callout> into) {
        into.AddRange(pending);
        pending.Clear();
    }

    /// <summary>The ids the loaded triggers listen for, or null while none are loaded (needs a player and the zone).</summary>
    public CalloutFilter? Filter() {
        var json = Call("wants").AsString();
        return json == "{}" ? null : new CalloutFilter(json);
    }

    public string Info() => Call("info").AsString();

    /// <summary>Warnings and trigger errors printed by the script so far.</summary>
    public string Messages() => js.Evaluate("__log.join('\\n')").AsString();

    public void Dispose() => js.Dispose();

    private JsValue Call(string name, params object[] args) => js.Invoke(api.Get(name), args);

    private void Collect(long at) {
        js.Advanced.ProcessTasks(); // promise callbacks: delayed triggers finish here
        due = js.Invoke(nextDue).AsNumber();
        var json = js.Invoke(take).AsString();
        if (json.Length == 0) return;
        using var doc = JsonDocument.Parse(json);
        foreach (var c in doc.RootElement.EnumerateArray()) {
            var kind = c.GetProperty("type").GetString() switch { "alarm" => CalloutKind.Alarm, "alert" => CalloutKind.Alert, _ => CalloutKind.Info };
            pending.Add(new Callout(kind, c.GetProperty("text").GetString()!, c.GetProperty("ms").GetInt32(), c.GetProperty("id").GetString()!, at));
        }
    }

    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    private static string Source() {
        using var stream = typeof(CalloutEngine).Assembly.GetManifestResourceStream("dmu-engine.js")
            ?? throw new InvalidOperationException("dmu-engine.js is missing from the build.");
        using var reader = new StreamReader(stream);
        return reader.ReadToEnd();
    }
}
