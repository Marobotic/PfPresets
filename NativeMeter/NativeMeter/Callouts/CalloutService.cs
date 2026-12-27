using System;
using System.Text.Json;
using Dalamud.Plugin.Services;
using KamiToolKit.UI.Overlays.UiOverlay;
using NativeMeter.Combat;

namespace NativeMeter.Callouts;

/// <summary>
/// Dancing Mad (Ultimate) callouts as on-screen text. Everything (script, hooks, overlay) is created on
/// entering the fight and removed on leaving, so it costs nothing elsewhere. Framework thread only.
/// </summary>
internal sealed class CalloutService(
    CombatTracker tracker, IGameInteropProvider interop, ISigScanner scanner, IObjectTable objects, IPartyList party,
    ICondition condition, IClientState clientState, IChatGui chat, IPluginLog log, string configDirectory) : IDisposable {
    private const int SampleMs = 8000;

    private readonly CalloutSettings settings = CalloutSettings.Load(configDirectory);
    private CalloutWorker? worker;
    private CalloutCapture? capture;
    private OverlayController? overlay;
    private CalloutNode? node;
    private bool moving;
    private bool announced;

    /// <summary>Checks only: also run in this zone, to compare the captured events outside the fight.</summary>
    internal uint TrialZone { get; set; }

    public void Update() {
        var wanted = settings.Enabled && settings.Sets.Contains(CalloutEngine.DancingMad) && clientState.IsLoggedIn && (clientState.TerritoryType == CalloutEngine.ZoneId || (TrialZone != 0 && clientState.TerritoryType == TrialZone));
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
            node?.Show(c.Kind, c.Text, c.DurationMs);
        }
    }

    public void Dispose() {
        Stop();
        overlay?.Dispose();
        overlay = null;
        node = null;
    }

    /// <summary>/nmeter callouts ...; returns the reply for chat.</summary>
    public string Command(string argument) {
        switch (argument.ToLowerInvariant()) {
            case "on" or "off":
                settings.Enabled = argument.Equals("on", StringComparison.OrdinalIgnoreCase);
                if (settings.Enabled && !settings.Sets.Contains(CalloutEngine.DancingMad)) settings.Sets.Add(CalloutEngine.DancingMad);
                settings.Save();
                return settings.Enabled ? "Dancing Mad callouts are on." : "Dancing Mad callouts are off.";
            case "test":
                ShowSample();
                return "Showing sample callouts.";
            case "move":
                SetMoving(!moving);
                return moving ? "Drag the callouts where you want them, then /nmove again to lock." : "Callouts locked.";
            case "import":
                var found = settings.ImportFromCactbot(configDirectory);
                if (found) {
                    settings.Save();
                    Stop(); // starts again with the new settings on the next frame
                }
                return found ? "Copied your callout settings from cactbot." : "No callout settings found in cactbot.";
            case "":
                return $"Dancing Mad callouts are {(settings.Enabled && settings.Sets.Contains(CalloutEngine.DancingMad) ? "on" : "off")}{(worker is null ? " (they start when you enter the fight)" : ", running: " + capture!.Status())}. "
                    + "Options: on, off, test, move, import.";
            default:
                return "Unknown option. Use /nmeter callouts on, off, test, move or import.";
        }
    }

    private void Start() {
        announced = false;
        EnsureOverlay();
        // Only this one for now: CalloutCapture writes just the lines Dancing Mad needs.
        worker = new CalloutWorker(settings.Cactbot.ToJsonString(), [CalloutEngine.DancingMad], CalloutEngine.ZoneId, (message, ex) => {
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
        node?.Clear();
    }

    private void EnsureOverlay() {
        if (overlay is not null) return;
        overlay = new OverlayController();
        node = new CalloutNode { OnMoveComplete = _ => SavePosition() };
        Place();
        overlay.AddNode(node);
    }

    private void Place() {
        var screen = Screen();
        node!.Scale = new System.Numerics.Vector2(settings.Scale, settings.Scale);
        node.Position = new System.Numerics.Vector2(screen.X * settings.CenterX - CalloutNode.Area.X * settings.Scale / 2.0f, screen.Y * settings.Top);
    }

    private void SavePosition() {
        var screen = Screen();
        if (node is null || screen.X <= 0 || screen.Y <= 0) return;
        settings.CenterX = (node.Position.X + CalloutNode.Area.X * settings.Scale / 2.0f) / screen.X;
        settings.Top = node.Position.Y / screen.Y;
        settings.Save();
    }

    private void SetMoving(bool on) {
        EnsureOverlay();
        moving = on;
        node!.EnableMoving = on;
        if (on) ShowSample(600_000);
        else {
            node.Clear();
            SavePosition();
        }
    }

    private void ShowSample(int ms = SampleMs) {
        EnsureOverlay();
        Place();
        node!.Clear();
        node.Show(CalloutKind.Alarm, "TANK LB!!", ms);
        node.Show(CalloutKind.Alert, "TANK CLEAVE ON YOU", ms);
        node.Show(CalloutKind.Info, "Spread + Safe zone", ms);
        node.Show(CalloutKind.Info, "Knockback from YOU, Alex (later)", ms);
    }

    private static unsafe System.Numerics.Vector2 Screen() {
        var stage = FFXIVClientStructs.FFXIV.Component.GUI.AtkStage.Instance();
        return stage is null ? default : new System.Numerics.Vector2(stage->ScreenSize.Width, stage->ScreenSize.Height);
    }
}
