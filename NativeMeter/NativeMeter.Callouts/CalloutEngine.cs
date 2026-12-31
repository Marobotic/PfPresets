using System.Text.Json;
using Jint;
using Jint.Native;
using Jint.Runtime;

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
public sealed class CalloutEngine : IDisposable {
    /// <summary>Dancing Mad (Ultimate): the set the callouts started with.</summary>
    public const uint ZoneId = 1363;
    public const string DancingMad = "DancingMadUltimate";

    // cactbot looks at these itself, for "/echo end" and a wipe.
    private static readonly int[] AlwaysNeeded = [0, 33];

    private readonly List<Callout> pending = [];
    private readonly Combatants combatants = new();
    private readonly LogEvents events;
    private TriggerSet[] sets = [];
    private IReadOnlySet<int> lineTypes = new HashSet<int>();
    private bool tracksCombatants;
    private Script? script;
    private double due = -1;

    // What a newly loaded zone has to be told again.
    private (string Name, uint Job, uint Hp)? player;
    private string? party;
    private bool inCombat;

    private string settingsJson;
    private readonly IReadOnlyCollection<string> on;

    /// <summary>
    /// How long one line, or one trigger that was waiting, may take. Far more than any needs: it is for a trigger that never
    /// ends. Loading a zone's sets has no limit, that can take long on a slow computer.
    /// </summary>
    internal TimeSpan Limit { get; init; } = TimeSpan.FromSeconds(10);

    /// <param name="settingsJson">cactbot's saved raidboss options (TriggerSetConfig, triggerSets, triggers), or "{}".</param>
    /// <param name="on">Ids of the sets the player has turned on.</param>
    public CalloutEngine(string settingsJson, IReadOnlyCollection<string> on) {
        (this.settingsJson, this.on) = (settingsJson, on);
        events = new LogEvents(this);
    }

    /// <summary>Ends what a trigger does as an error of that trigger, which the runner catches like any other. The rest of the line goes on, with as much time again.</summary>
    private sealed class TimeLimit(TimeSpan limit) : Constraint {
        private long until;

        public Engine? Js;
        public bool On;

        public override bool IsAmortizable => true; // it only looks at the clock

        public override void Reset() => until = Environment.TickCount64 + (long)limit.TotalMilliseconds;

        public override void Check() {
            if (!On || Environment.TickCount64 < until) return;
            Reset();
            throw new JavaScriptException(Js!.Intrinsics.Error, $"took longer than {limit.TotalSeconds} seconds");
        }
    }

    /// <summary>The script engine with one zone's sets in it.</summary>
    private sealed class Script : IDisposable {
        // Reading the runner is a third of the loading time; kept as long as there is memory for it.
        private static readonly WeakReference<object> Runner = new(new object());

        public readonly Engine Js;
        public readonly TimeLimit Limit;
        public readonly JsValue Api, Line, Take, Tick, NextDue, SetNow;

        public Script(string settingsJson, IEnumerable<TriggerSet> sets, long now, TimeSpan limit, Func<string, string> host, Action<string, string> failed) {
            Limit = new TimeLimit(limit);
            Js = Limit.Js = new Engine(o => o.LimitRecursion(2000).DisableStringCompilation().Constraint(Limit));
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

    /// <summary>A zone's sets are loaded and know who is playing: from here on there are callouts.</summary>
    public bool Ready => script is not null && player is not null;

    /// <summary>The log line types it takes to run these sets; <see cref="Line"/> ignores all others.</summary>
    public static IReadOnlySet<int> LineTypesOf(IReadOnlyCollection<TriggerSet> sets) => ForTriggers(sets).Concat(LogEvents.LineTypes).ToHashSet();

    private static IEnumerable<int> ForTriggers(IReadOnlyCollection<TriggerSet> sets) => sets.Count == 0 ? [] : sets.SelectMany(s => s.Needs).Concat(AlwaysNeeded);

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
        lineTypes = ForTriggers(sets).ToHashSet();
        tracksCombatants = sets.Any(s => s.LooksUpCombatants);
        if (sets.Length == 0) return;
        script = new Script(settingsJson, sets, now, Limit, request => request.Contains("\"getCombatants\"") ? combatants.Answer(request) : "null",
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

    /// <summary>
    /// The saved options, after a trigger was switched off or on. What is loaded is only told which are off, so nothing of a
    /// fight that is going on is lost; anything else that changed counts from the next load.
    /// </summary>
    public void Switches(string json) {
        settingsJson = json;
        if (script is not null) Call("switches", json);
    }

    public void Combat(bool fighting, long now) {
        inCombat = fighting;
        Tell(now, "combat", fighting);
    }

    public void Party(IReadOnlyList<PartyMember> members, long now) {
        party = JsonSerializer.Serialize(members, Json);
        Tell(now, "party", party);
    }

    /// <summary>One line of the log ("20|time|id|name|..."). The zone, the player, the party and the fight are read from it too.</summary>
    public void Line(string raw, long now) {
        Advance(now);
        if (!int.TryParse(raw.AsSpan(0, Math.Max(0, raw.IndexOf('|'))), out var type)) return;
        events.Line(type, raw, now);
        if (type == 1) combatants.Clear(); // everybody there is announced after it
        if (script is null || !lineTypes.Contains(type)) return;
        if (tracksCombatants) combatants.Line(type, raw);
        script.Js.Invoke(script.Line, raw, now);
        Collect(now);
    }

    /// <summary>Runs every delayed trigger due by <paramref name="now"/>, each at its own time.</summary>
    public void Advance(long now) {
        if (script is null) return;
        script.Limit.On = true;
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

    public string Info() => script is null ? "{}" : Call("info").AsString();

    /// <summary>Warnings and trigger errors printed by the script so far.</summary>
    public string Messages() => script is null ? string.Empty : script.Js.Evaluate("__log.join('\\n')").AsString();

    public void Dispose() => script?.Dispose();

    private void Tell(long now, string name, params object[] args) {
        if (script is null) return;
        Advance(now);
        script.Limit.On = false;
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
