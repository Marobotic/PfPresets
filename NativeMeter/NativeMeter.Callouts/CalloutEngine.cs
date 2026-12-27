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
/// Runs cactbot's own trigger sets: those the player has turned on, and of these only the current zone's are loaded.
/// Not thread-safe: one thread owns it (see <see cref="CalloutWorker"/>).
/// Time is whatever the caller passes in, so a log replay and a live fight take the same path.
/// </summary>
/// <param name="settingsJson">cactbot's saved raidboss options (TriggerSetConfig, triggerSets, triggers), or "{}".</param>
/// <param name="on">Ids of the sets the player has turned on.</param>
public sealed class CalloutEngine(string settingsJson, IReadOnlyCollection<string> on) : IDisposable {
    /// <summary>Dancing Mad (Ultimate): the set the callouts started with.</summary>
    public const uint ZoneId = 1363;
    public const string DancingMad = "DancingMadUltimate";

    // cactbot looks at these itself, for "/echo end" and a wipe.
    private static readonly int[] AlwaysNeeded = [0, 33];

    private readonly List<Callout> pending = [];
    private readonly Combatants combatants = new();
    private TriggerSet[] sets = [];
    private IReadOnlySet<int> lineTypes = new HashSet<int>();
    private bool tracksCombatants;
    private Script? script;
    private double due = -1;

    // What a newly loaded zone has to be told again.
    private (string Name, uint Job, uint Hp)? player;
    private string? party;
    private bool inCombat;

    /// <summary>The script engine with one zone's sets in it.</summary>
    private sealed class Script : IDisposable {
        // Reading the runner is a third of the loading time; kept as long as there is memory for it.
        private static readonly WeakReference<object> Runner = new(new object());

        public readonly Engine Js;
        public readonly JsValue Api, Line, Take, Tick, NextDue, SetNow;

        public Script(string settingsJson, IEnumerable<TriggerSet> sets, long now, Func<string, string> host, Action<string, string> failed) {
            Js = new Engine(o => o.LimitRecursion(2000).DisableStringCompilation());
            if (!Runner.TryGetTarget(out var known) || known is not Prepared<Acornima.Ast.Script> runner) Runner.SetTarget(runner = Engine.PrepareScript(TriggerSets.Script("engine.js"), "engine.js"));
            Js.Execute(runner);
            Js.SetValue("__host", host);
            Js.SetValue("__failed", failed);
            foreach (var set in sets) Js.Execute(TriggerSets.Script(set.File), set.File);
            Api = Js.GetValue("CALLOUTS");
            Line = Api.Get("line");
            Take = Api.Get("take");
            Tick = Js.GetValue("__tick");
            NextDue = Js.GetValue("__nextDue");
            SetNow = Js.GetValue("__setNow");
            Js.Invoke(SetNow, now);
            Js.Invoke(Api.Get("init"), settingsJson);
        }

        public void Dispose() => Js.Dispose();
    }

    public uint CurrentZone { get; private set; }

    /// <summary>A trigger threw (its id, the error): at most once a minute for each. The others carry on.</summary>
    public Action<string, string>? TriggerFailed { get; set; }

    /// <summary>The sets loaded for the current zone.</summary>
    public IReadOnlyList<TriggerSet> Loaded => sets;

    /// <summary>The log line types these sets need; <see cref="Line"/> ignores all others.</summary>
    public static IReadOnlySet<int> LineTypesOf(IReadOnlyCollection<TriggerSet> sets) => sets.Count == 0
        ? new HashSet<int>()
        : sets.SelectMany(s => s.Needs).Concat(AlwaysNeeded).ToHashSet();

    /// <summary>When the next delayed trigger is due (unix ms), or -1.</summary>
    public long NextDueMs => (long)Math.Ceiling(due);

    /// <summary>Loads this zone's sets and lets go of the last zone's.</summary>
    public void Zone(uint id, long now) {
        if (id == CurrentZone) return;
        Advance(now); // what was due in the last zone still comes
        CurrentZone = id;
        combatants.Clear();
        var wanted = TriggerSets.For(id, on);
        if (script is not null && wanted.SequenceEqual(sets)) { // only sets for every zone: they stay
            Tell(now, "zone", id);
            return;
        }
        script?.Dispose();
        script = null;
        due = -1;
        sets = wanted;
        lineTypes = LineTypesOf(sets);
        tracksCombatants = sets.Any(s => s.LooksUpCombatants);
        if (sets.Length == 0) return;
        script = new Script(settingsJson, sets, now, request => request.Contains("\"getCombatants\"") ? combatants.Answer(request) : "null",
            (id, error) => TriggerFailed?.Invoke(id, error));
        Tell(now, "zone", id);
        if (party is not null) Tell(now, "party", party);
        if (inCombat) Tell(now, "combat", true);
        if (player is { } p) Tell(now, "player", p.Name, p.Job, p.Hp);
    }

    /// <param name="hp">Only a few old raids read it; the rest is fine with "alive".</param>
    public void Player(string name, uint job, long now, uint hp = 1) {
        player = (name, job, hp);
        Tell(now, "player", name, job, hp);
    }

    public void Combat(bool fighting, long now) {
        inCombat = fighting;
        Tell(now, "combat", fighting);
    }

    public void Party(IReadOnlyList<PartyMember> members, long now) {
        party = JsonSerializer.Serialize(members, Json);
        Tell(now, "party", party);
    }

    /// <summary>One event in network-log form ("20|time|id|name|...").</summary>
    public void Line(string raw, long now) {
        Advance(now);
        if (script is null || !int.TryParse(raw.AsSpan(0, Math.Max(0, raw.IndexOf('|'))), out var type) || !lineTypes.Contains(type)) return;
        if (tracksCombatants) combatants.Line(type, raw);
        script.Js.Invoke(script.Line, raw, now);
        Collect(now);
    }

    /// <summary>Runs every delayed trigger due by <paramref name="now"/>, each at its own time.</summary>
    public void Advance(long now) {
        if (script is null) return;
        while (due >= 0 && due <= now) {
            var at = due;
            script.Js.Invoke(script.Tick, at);
            Collect((long)at);
        }
        script.Js.Invoke(script.SetNow, now);
    }

    /// <summary>Moves what fired since the last call into <paramref name="into"/>.</summary>
    public void Drain(List<Callout> into) {
        into.AddRange(pending);
        pending.Clear();
    }

    /// <summary>The ids the loaded triggers listen for, or null while none are loaded (needs a player and the zone).</summary>
    public CalloutFilter? Filter() {
        var json = script is null ? "{}" : Call("wants").AsString();
        return json == "{}" ? null : new CalloutFilter(json);
    }

    public string Info() => script is null ? "{}" : Call("info").AsString();

    /// <summary>Warnings and trigger errors printed by the script so far.</summary>
    public string Messages() => script is null ? string.Empty : script.Js.Evaluate("__log.join('\\n')").AsString();

    public void Dispose() => script?.Dispose();

    private void Tell(long now, string name, params object[] args) {
        if (script is null) return;
        Advance(now);
        Call(name, args);
        Collect(now);
    }

    private JsValue Call(string name, params object[] args) => script!.Js.Invoke(script.Api.Get(name), args);

    private void Collect(long at) {
        script!.Js.Advanced.ProcessTasks(); // promise callbacks: delayed triggers finish here
        due = script.Js.Invoke(script.NextDue).AsNumber();
        var json = script.Js.Invoke(script.Take).AsString();
        if (json.Length == 0) return;
        using var doc = JsonDocument.Parse(json);
        foreach (var c in doc.RootElement.EnumerateArray()) {
            var kind = c.GetProperty("type").GetString() switch { "alarm" => CalloutKind.Alarm, "alert" => CalloutKind.Alert, _ => CalloutKind.Info };
            pending.Add(new Callout(kind, c.GetProperty("text").GetString()!, c.GetProperty("ms").GetInt32(), c.GetProperty("id").GetString()!, at));
        }
    }

    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);
}
