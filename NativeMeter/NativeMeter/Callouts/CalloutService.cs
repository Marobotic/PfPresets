using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Dalamud.Game.ClientState.Conditions;
using Dalamud.Plugin.Services;
using NativeMeter.Combat;
using NativeMeter.Logs;

namespace NativeMeter.Callouts;

/// <summary>
/// The trigger sets that are on, as on-screen text. The script is there from entering a zone one of them is for until
/// leaving it, and while it is, <see cref="Sink"/> wants the log's lines. The plugin draws <see cref="Lines"/>; this only
/// keeps them. Framework thread only, but for <see cref="ITriggerSettings"/>.
/// </summary>
/// <param name="prepare">Gets ready what reads the game, before it is needed.</param>
internal sealed class CalloutService(
    CombatTracker tracker, ICondition condition, IClientState clientState, IChatGui chat, IPluginLog log, IFramework framework,
    string configDirectory, Action prepare) : ITriggerSettings, IDisposable {
    private const int SampleMs = 8000;
    private const int MovingMs = 600_000;
    private const int PreviewMs = 4000;

    private readonly CalloutSettings settings = CalloutSettings.Load(configDirectory);
    private CalloutWorker? worker;
    private readonly CalloutLines lines = new();
    private volatile bool moving;
    private string? told;

    // What Follow has last acted on, and the sets that run because of it.
    private uint seenZone;
    private List<string>? seenSets;
    private TriggerSet[] running = [];
    private List<string>? workerSets; // the ones the worker knows of, whatever their zone
    private bool prepared;
    private bool optionsChanged; // of what runs here: its triggers only look at them when they are loaded

    // Reading the list takes a tenth of a second the first time: not in the frame that needs it.
    private readonly Task<Dictionary<string, CantRun>> cantRun = Task.Run(() => TriggerList.All.Select(set => (set.Id, Why: WhyNot(set, tracker)))
        .Where(set => set.Why is not null).ToDictionary(set => set.Id, set => set.Why!));

    /// <summary>Who wants the log's lines, or null while no trigger set runs here.</summary>
    public ILogLineSink? Sink => worker;

    /// <summary>Done once nothing of the last run goes on any more.</summary>
    public Task Ended { get; private set; } = Task.CompletedTask;

    /// <param name="problem">Why there are no lines, or null.</param>
    public void Update(string? problem) {
        Follow();
        if (worker is null) return;
        if (worker.Failure is { } failure) Tell($"stopped: {failure}");
        else if (problem is not null) Tell($"can't run: {problem}");
        else if (told is null && worker.Ready) Tell("ready");
        while (worker.TryTake(out var c)) {
            log.Information($"[NativeMeter.Callouts] {c.Kind} \"{c.Text}\" {c.DurationMs} ms ({c.TriggerId})");
            lines.Show(c.Kind, c.Text, c.DurationMs, Environment.TickCount64);
        }
    }

    /// <summary>In chat, once: the triggers of this zone are ready, or why they are not.</summary>
    private void Tell(string state) {
        if (state == told) return;
        told = state;
        var names = Names(running);
        if (state != "ready") chat.PrintError($"Triggers for {names} {state}. Keep cactbot open for this one.", "PF Analysis");
        else if (running.Any(set => set.ZoneIds.Length > 0)) chat.Print($"Triggers ready: {names}.", "PF Analysis"); // those for everywhere would say it at every teleport
    }

    /// <summary>Starts and stops with the zone and with what is on. A set for another zone changes nothing here.</summary>
    private void Follow() {
        if (optionsChanged && !condition[ConditionFlag.InCombat]) { // loading again would forget where the fight is
            optionsChanged = false;
            Stop();
            (seenZone, seenSets) = (0, null);
        }
        var zone = settings.Enabled && clientState.IsLoggedIn ? clientState.TerritoryType : 0u;
        var on = settings.Sets;
        if (zone == seenZone && ReferenceEquals(on, seenSets)) return;
        var (moved, before) = (zone != seenZone, seenSets);
        (seenZone, seenSets) = (zone, on);
        var asked = zone == 0 ? [] : TriggerSets.For(zone, on);
        var here = asked.Where(set => WhyNot(set) is null).ToArray();
        if (zone != 0 && on.Count > 0 && !prepared) { // somebody will want them: their first duty shouldn't wait for this
            prepared = true;
            prepare();
            if (here.Length == 0) Ended = CalloutWorker.Warm();
        }
        // Only what was switched on when more could be read than now.
        if (moved) foreach (var set in asked.Except(here)) chat.PrintError($"Triggers for {set.ZoneLabel} can't run. {WhyNot(set)!.Reason}", "PF Analysis");
        if (!moved && here.SequenceEqual(running)) return;
        // Something was switched in the middle of a fight whose duty's triggers go on: loading again would forget where the
        // fight is, so it waits for the end of combat. (A single trigger's switch never comes here: the running ones are told.)
        if (!moved && worker is not null && condition[ConditionFlag.InCombat] && here.Any(set => set.ZoneIds.Length > 0 && running.Contains(set))) {
            seenSets = before;
            return;
        }
        if (worker is not null && here.Length > 0 && ReferenceEquals(on, workerSets)) { // the ones for every duty go on
            running = here;
            told = null;
            if (!moving) lines.Clear();
            worker.Zone(zone);
            return;
        }
        Stop();
        running = here;
        if (here.Length > 0) Start(zone, on);
    }

    private static string Names(IEnumerable<TriggerSet> sets) => string.Join(", ", sets.Select(set => set.ZoneLabel));

    public void Dispose() => Stop();

    /// <summary>/nmeter callouts ...; returns the reply for chat.</summary>
    public string Command(string argument) {
        switch (argument.ToLowerInvariant()) {
            case "on" or "off":
                var on = argument.Equals("on", StringComparison.OrdinalIgnoreCase);
                Show = on;
                if (on) SetOn(CalloutEngine.DancingMad, true);
                return on ? "Triggers are on, Dancing Mad (Ultimate) too. Settings > Triggers has the other duties." : "Triggers are off.";
            case "test":
                Sample();
                return "Showing sample callouts.";
            case "move":
                Move(!moving);
                return moving ? "Drag the callouts where you want them, then /nmove again to lock." : "Callouts locked.";
            case "import":
                var found = settings.ImportFromCactbot(configDirectory);
                if (found) {
                    settings.Save();
                    Stop();
                    seenSets = null; // starts again with the new settings on the next frame
                }
                return found ? "Copied your callout settings from cactbot." : "No callout settings found in cactbot.";
            case "":
                return $"Triggers are {(settings.Enabled ? "on" : "off")}, for {OnCount(TriggerSets.All)} duties{(worker is null ? " (they start when you enter one)" : $". Running: {Names(running)}, {worker.Lines} lines read")}. "
                    + "Options: on, off, test, move, import.";
            default:
                return "Unknown option. Use /nmeter callouts on, off, test, move or import.";
        }
    }

    // ── The Triggers settings page ───────────────────────────
    // The page is drawn off the game's thread: what is saved changes at once, the file is written on the next frame.

    public bool Show {
        get => settings.Enabled;
        set {
            settings.Enabled = value;
            OnFrame(settings.Save);
        }
    }

    public bool IsOn(string id) => settings.Sets.Contains(id);

    public int OnCount(IReadOnlyList<TriggerSet> sets) => sets.Count(set => IsOn(set.Id));

    public CantRun? WhyNot(TriggerSet set) => cantRun.Result.GetValueOrDefault(set.Id);

    private static CantRun? WhyNot(TriggerSet set, CombatTracker tracker) =>
        !set.Needs.All(LineBuilder.Types.Contains) ? new CantRun("Not yet", "The meter doesn't read everything these triggers need yet: warnings would be missing.")
        : set.ZoneIds.Length > 0 && set.ZoneIds.All(zone => tracker.ZoneFor(zone).IsPvP) ? new CantRun("Not in PvP", "Triggers don't run in PvP.")
        : null;

    public void SetOn(string id, bool on) {
        settings.SwitchSet(id, on);
        OnFrame(settings.Save);
    }

    public bool IsSwitchedOff(string trigger) => settings.OffTriggers().Contains(trigger);

    public void Switch(string trigger, bool on) {
        settings.SwitchTriggers([trigger], on);
        SwitchesChanged();
    }

    public void SwitchGeneral(IReadOnlyCollection<string> triggers, bool on) {
        settings.SwitchInSet(TriggerList.General, triggers, on, TriggerList.GeneralTriggers);
        SwitchesChanged();
    }

    public string? TextOf(string trigger, string key) => settings.TextOf(trigger, key);
    public double? SecondsOf(string trigger) => settings.SecondsOf(trigger);
    public bool IsEdited(string trigger) => settings.IsEdited(trigger);

    public void SetText(string trigger, string key, string? text) {
        settings.SetText(trigger, key, text);
        SwitchesChanged();
    }

    public void SetSeconds(string trigger, double? seconds) {
        settings.SetSeconds(trigger, seconds);
        SwitchesChanged();
    }

    public void ResetEdit(string trigger) {
        settings.ResetEdit(trigger);
        SwitchesChanged();
    }

    public System.Text.Json.Nodes.JsonNode? OptionOf(string set, string option) => settings.OptionOf(set, option);

    public void SetOption(string set, string option, System.Text.Json.Nodes.JsonNode? value) {
        settings.SetOption(set, option, value);
        OnFrame(() => {
            settings.Save();
            optionsChanged |= running.Any(s => s.Id == set);
        });
    }

    public void Preview(CalloutKind kind, string text) => lines.Show(kind, kind == CalloutKind.Info ? text : text.ToUpperInvariant(), PreviewMs, Environment.TickCount64);

    private void SwitchesChanged() => OnFrame(() => {
        settings.Save();
        worker?.Switches(settings.Cactbot.ToJsonString());
    });

    public int SizePercent {
        get => (int)MathF.Round(settings.Scale * 100.0f);
        set {
            settings.Scale = value / 100.0f;
            OnFrame(settings.Save);
        }
    }

    public (float CenterX, float Top) Place => (settings.CenterX, settings.Top);

    public void MoveTo(float centerX, float top) {
        (settings.CenterX, settings.Top) = (centerX, top);
        OnFrame(settings.Save);
    }

    public void ResetPlace() {
        var fresh = new CalloutSettings();
        (settings.CenterX, settings.Top, settings.Scale) = (fresh.CenterX, fresh.Top, fresh.Scale);
        OnFrame(settings.Save);
    }

    public bool Moving => moving;

    public void Move(bool on) {
        moving = on;
        if (on) ShowSample(MovingMs);
        else lines.Clear();
    }

    public void Sample() {
        if (!moving) ShowSample(SampleMs);
    }

    public IReadOnlyList<CalloutLine> Lines => lines.At(Environment.TickCount64);

    public bool Running => worker is not null;

    public bool Cutscene => condition[ConditionFlag.OccupiedInCutSceneEvent] || condition[ConditionFlag.WatchingCutscene]
        || condition[ConditionFlag.WatchingCutscene78];

    private void OnFrame(Action action) => framework.RunOnFrameworkThread(() => {
        try {
            action();
        } catch (Exception ex) {
            log.Error(ex, "[NativeMeter.Callouts] A change on the settings page failed");
        }
    });

    private void Start(uint zone, List<string> on) {
        told = null;
        workerSets = on;
        worker = new CalloutWorker(settings.Cactbot.ToJsonString(), on, zone, (message, ex) => {
            if (ex is null) log.Information($"[NativeMeter.Callouts] {message}");
            else log.Error(ex, $"[NativeMeter.Callouts] {message}");
        });
        log.Information($"[NativeMeter.Callouts] Started: {Names(running)}");
    }

    private void Stop() {
        if (worker is not null) {
            log.Information($"[NativeMeter.Callouts] Stopped after {worker.Lines} lines");
            worker.Dispose();
            Ended = Task.WhenAll(Ended, worker.Ended);
            worker = null;
        }
        running = [];
        if (!moving) lines.Clear();
    }

    private void ShowSample(int ms) {
        var now = Environment.TickCount64;
        lines.Clear();
        lines.Show(CalloutKind.Alarm, "TANK LB!!", ms, now);
        lines.Show(CalloutKind.Alert, "TANK CLEAVE ON YOU", ms, now);
        lines.Show(CalloutKind.Info, "Spread + Safe zone", ms, now);
        lines.Show(CalloutKind.Info, "Knockback from YOU, Alex (later)", ms, now);
    }
}
