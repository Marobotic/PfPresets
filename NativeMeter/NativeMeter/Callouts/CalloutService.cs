using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Dalamud.Game.ClientState.Conditions;
using Dalamud.Plugin.Services;
using NativeMeter.Combat;

namespace NativeMeter.Callouts;

/// <summary>
/// The trigger sets that are on, as on-screen text. The script and hooks are created on entering a zone one of them is
/// for and removed on leaving, so it costs nothing elsewhere. The plugin draws <see cref="Lines"/>; this only keeps them.
/// Framework thread only, but for <see cref="ITriggerSettings"/>.
/// </summary>
internal sealed class CalloutService(
    CombatTracker tracker, IGameInteropProvider interop, ISigScanner scanner, IObjectTable objects, IPartyList party,
    ICondition condition, IClientState clientState, IChatGui chat, IPluginLog log, IFramework framework, string configDirectory) : ITriggerSettings, IDisposable {
    private const int SampleMs = 8000;
    private const int MovingMs = 600_000;

    private readonly CalloutSettings settings = CalloutSettings.Load(configDirectory);
    private CalloutWorker? worker;
    private CalloutCapture? capture;
    private readonly CalloutLines lines = new();
    private volatile bool moving;
    private string? told;

    // What Follow has last acted on, and the sets that run because of it.
    private uint seenZone;
    private List<string>? seenSets;
    private TriggerSet[] running = [];

    // Reading the list takes a tenth of a second the first time: not in the frame that needs it.
    private readonly Task warm = Task.Run(() => TriggerList.All.Count);

    /// <summary>Checks only: this zone counts as Dancing Mad's, to compare the captured events outside the fight.</summary>
    internal uint TrialZone { get; set; }

    public void Update() {
        Follow();
        if (worker is null) return;
        capture!.Update();
        if (worker.Failure is { } failure) Tell($"stopped: {failure}");
        else if (told is null && worker.Filter is not null) Tell(capture.Problem() is { } off ? $"are running, but these are not being read: {off}" : "ready");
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
        var zone = settings.Enabled && clientState.IsLoggedIn ? clientState.TerritoryType : 0u;
        if (TrialZone != 0 && zone == TrialZone) zone = CalloutEngine.ZoneId;
        var on = settings.Sets;
        if (zone == seenZone && ReferenceEquals(on, seenSets)) return;
        var moved = zone != seenZone;
        (seenZone, seenSets) = (zone, on);
        var asked = zone == 0 ? [] : TriggerSets.For(zone, on);
        var here = asked.Where(CanRun).ToArray();
        // Only what was switched on when more could be read than now.
        if (moved && asked.Length > here.Length) chat.PrintError($"Triggers for {Names(asked.Except(here))} can't run yet: the meter doesn't read everything they need.", "PF Analysis");
        if (!moved && here.SequenceEqual(running)) return;
        Stop();
        running = here;
        if (here.Length > 0) Start(zone);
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
                return $"Triggers are {(settings.Enabled ? "on" : "off")}, for {OnCount(TriggerSets.All)} duties{(worker is null ? " (they start when you enter one)" : $". Running: {Names(running)}, {capture!.Status()}")}. "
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

    public bool CanRun(TriggerSet set) => set.Needs.All(EventLines.Types.Contains);

    public void SetOn(string id, bool on) {
        var others = settings.Sets.Where(set => set != id);
        settings.Sets = on ? [.. others, id] : [.. others]; // a new list, so a reader never sees one being changed
        OnFrame(settings.Save);
    }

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

    private void Start(uint zone) {
        told = null;
        worker = new CalloutWorker(settings.Cactbot.ToJsonString(), [.. running.Select(set => set.Id)], zone, (message, ex) => {
            if (ex is null) log.Information($"[NativeMeter.Callouts] {message}");
            else log.Error(ex, $"[NativeMeter.Callouts] {message}");
        });
        capture = new CalloutCapture(worker, tracker, interop, scanner, objects, party, condition, log);
        log.Information($"[NativeMeter.Callouts] Started: {capture.Status()}");
    }

    private void Stop() {
        if (capture is not null) log.Information($"[NativeMeter.Callouts] Stopped: {capture.Status()}");
        capture?.Dispose();
        capture = null;
        worker?.Dispose();
        worker = null;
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
