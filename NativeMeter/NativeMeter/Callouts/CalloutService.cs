using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using Dalamud.Game.ClientState.Conditions;
using Dalamud.Plugin.Services;
using NativeMeter.Combat;

namespace NativeMeter.Callouts;

/// <summary>
/// Dancing Mad (Ultimate) callouts as on-screen text. The script and hooks are created on entering the fight and
/// removed on leaving, so it costs nothing elsewhere. The plugin draws <see cref="Lines"/>; this only keeps them.
/// Framework thread only, but for <see cref="ITriggerSettings"/>.
/// </summary>
internal sealed class CalloutService(
    CombatTracker tracker, IGameInteropProvider interop, ISigScanner scanner, IObjectTable objects, IPartyList party,
    ICondition condition, IClientState clientState, IChatGui chat, IPluginLog log, IFramework framework, string configDirectory) : ITriggerSettings, IDisposable {
    private const int SampleMs = 8000;
    private const int MovingMs = 600_000;
    /// <summary>The one set the engine runs so far.</summary>
    private const string DancingMad = "DancingMadUltimate";

    private readonly CalloutSettings settings = CalloutSettings.Load(configDirectory);
    private CalloutWorker? worker;
    private CalloutCapture? capture;
    private readonly CalloutLines lines = new();
    private volatile bool moving;
    private bool announced;

    /// <summary>Checks only: also run in this zone, to compare the captured events outside the fight.</summary>
    internal uint TrialZone { get; set; }

    private bool DancingMadOn => settings.Enabled && IsOn(DancingMad);

    public void Update() {
        var wanted = DancingMadOn && clientState.IsLoggedIn && (clientState.TerritoryType == CalloutEngine.ZoneId || (TrialZone != 0 && clientState.TerritoryType == TrialZone));
        if (wanted && worker is null) Start();
        else if (!wanted && worker is not null) Stop();

        if (worker is null) return;
        capture!.Update();
        if (!announced && (worker.Filter is not null || worker.Failure is not null)) {
            announced = true;
            var problem = worker.Failure is { } failure ? $"stopped: {failure}" : capture.Problem() is { } off ? $"are running, but these are not being read: {off}" : null;
            if (problem is null) chat.Print("Dancing Mad callouts ready.", "PF Analysis");
            else chat.PrintError($"Dancing Mad callouts {problem}. Keep cactbot open for this one.", "PF Analysis");
        }
        while (worker.TryTake(out var c)) {
            log.Information($"[NativeMeter.Callouts] {c.Kind} \"{c.Text}\" {c.DurationMs} ms ({c.TriggerId})");
            lines.Show(c.Kind, c.Text, c.DurationMs, Environment.TickCount64);
        }
    }

    public void Dispose() => Stop();

    /// <summary>/nmeter callouts ...; returns the reply for chat.</summary>
    public string Command(string argument) {
        switch (argument.ToLowerInvariant()) {
            case "on" or "off":
                var on = argument.Equals("on", StringComparison.OrdinalIgnoreCase);
                Show = on;
                if (on) SetOn(DancingMad, true);
                return on ? "Dancing Mad callouts are on." : "Triggers are off.";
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
                    Stop(); // starts again with the new settings on the next frame
                }
                return found ? "Copied your Dancing Mad settings from cactbot." : "No Dancing Mad settings found in cactbot.";
            case "":
                return $"Dancing Mad callouts are {(DancingMadOn ? "on" : "off")}{(worker is null ? " (they start when you enter the fight)" : ", running: " + capture!.Status())}. "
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

    public int OnCount(IReadOnlyList<TriggerInfo> sets) => sets.Count(set => IsOn(set.Id));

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

    private void Start() {
        announced = false;
        worker = new CalloutWorker(settings.Cactbot.ToJsonString(), CalloutEngine.ZoneId, (message, ex) => {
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
