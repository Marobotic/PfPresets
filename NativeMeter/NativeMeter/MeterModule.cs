using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Dalamud.Game.ClientState.Keys;
using Dalamud.Game.Command;
using Dalamud.IoC;
using Dalamud.Plugin;
using Dalamud.Plugin.Services;
using KamiToolKit;
using NativeMeter.Analysis;
using NativeMeter.Callouts;
using NativeMeter.Combat;
using NativeMeter.Live;
using NativeMeter.Logs;
using NativeMeter.Ui;

namespace NativeMeter;

/// <summary>
/// NativeMeter: a native "Battle Record" window, party-list numbers and a server info bar entry,
/// fed by live combat capture (CombatTracker) and the rDPS engine (NativeMeter.Rdps).
/// The window opens from /nmeter, the info bar entry and a configurable hotkey.
/// </summary>
/// <remarks>
/// Was a plugin of its own; PF Analysis runs it now (Core/MeterHost.cs). Load and dispose it off the framework
/// thread: closing the window waits for frames that thread has to draw. One object is one run.
/// </remarks>
public sealed class MeterModule(Configuration config) : IAsyncDisposable {
    /// <summary>
    /// The window's name inside the game. Not the old plugin's: closing a window waits until no window has its
    /// name, so with one name for both, closing either would wait on the other.
    /// </summary>
    public const string WindowName = "PfPresetsBattleRecord";

    private const string Command = "/nmeter";
    private const string MoveCommand = "/nmove";

    [PluginService] internal static IDalamudPluginInterface PluginInterface { get; set; } = null!;
    [PluginService] internal static ICommandManager CommandManager { get; set; } = null!;
    [PluginService] internal static IFramework Framework { get; set; } = null!;
    [PluginService] internal static IDtrBar DtrBar { get; set; } = null!;
    [PluginService] internal static IKeyState KeyState { get; set; } = null!;
    [PluginService] internal static ICondition Condition { get; set; } = null!;
    [PluginService] internal static IClientState ClientState { get; set; } = null!;
    [PluginService] internal static IChatGui ChatGui { get; set; } = null!;
    [PluginService] internal static IGameInteropProvider GameInterop { get; set; } = null!;
    [PluginService] internal static IObjectTable ObjectTable { get; set; } = null!;
    [PluginService] internal static IPartyList PartyList { get; set; } = null!;
    [PluginService] internal static IDutyState DutyState { get; set; } = null!;
    [PluginService] internal static IDataManager DataManager { get; set; } = null!;
    [PluginService] internal static ISigScanner SigScanner { get; set; } = null!;
    [PluginService] internal static IPluginLog Log { get; set; } = null!;

    private CombatTracker? tracker;
    private LiveMeter? live;
    private ActLogs? logs;
    private LineCapture? capture;
    private LogFileSink? file;
    private string? captureFailure;
    private (bool Log, object? Triggers, bool Analyse) failedFor;
    private readonly SecondChance chance = new();
    private readonly HashSet<string> said = [];
    private BattleRecordAddon? battleRecord;
    private PartyListNumbers? partyListNumbers;
    private BattleRecordDtr? dtrEntry;
    private HotkeyListener? hotkey;
    private CalloutService? callouts;
    private PullAnalyzer? analyzer;
    private readonly CancellationTokenSource warmupCancel = new();
    private Task? warmup;

    public async Task LoadAsync() {
        if (config.OnScreen) await KamiToolKitLibrary.InitializeAsync(PluginInterface, "NativeMeter");

        // Every finished battle is kept on disk (history/), across sessions. Read before the game's thread is needed.
        var history = History = new Data.HistoryStore(System.IO.Path.Combine(PluginInterface.GetPluginConfigDirectory(), "history"));

        Reports = new ReportStore(System.IO.Path.Combine(PluginInterface.GetPluginConfigDirectory(), "reports"), ex => Log.Error(ex, "[NativeMeter] A pull's report could not be saved or read"));
        OldPulls = new OldPulls(Reports, () => new SavedLog(new SheetFacts(DataManager), Reports!, ex => Failed("Grading a saved log", ex)) { Held = [] },
            System.IO.Path.Combine(PluginInterface.GetPluginConfigDirectory(), "reports", "read.txt"), ex => Failed("Reading a fight out of its log", ex));

        // Capture + rDPS first, on the framework thread (hooks and game data).
        await Framework.RunOnFrameworkThread(() => {
            var text = new GameText(DataManager);
            tracker = new CombatTracker(GameInterop, Framework, ObjectTable, PartyList, ClientState, Condition, DutyState, DataManager, Log);
            tracker.Enable();
            live = new LiveMeter(tracker, text, Log, PluginInterface.GetPluginConfigDirectory(), history,
                () => ObjectTable.LocalPlayer?.Name.TextValue ?? string.Empty);
            logs = new ActLogs(tracker, history, text, config, ObjectTable, ClientState, Condition, Log, PluginInterface.ConfigFile.DirectoryName!,
                () => new SavedLog(new SheetFacts(DataManager), Reports!, ex => Failed("Grading a saved log", ex)));
            if (config.OnScreen) Try("callouts", () => callouts = new CalloutService(tracker, Condition, ClientState, ChatGui, Log, Framework, PluginInterface.GetPluginConfigDirectory(),
                () => LineCapture.Prepare(SigScanner, Log)));
            // Subscribed after the tracker's own handler, so each frame's events are processed before the meter ticks.
            Framework.Update += OnFrameworkUpdate;
        });
        if (!config.OnScreen) return;

        battleRecord = new BattleRecordAddon {
            InternalName = WindowName,
            Title = "Battle Record",
            Subtitle = string.Empty,
            Size = BattleRecordAddon.ListSize,
            Source = live,
            OnNameMenu = config.NameMenu,
        };

        partyListNumbers = new PartyListNumbers(BarSource, Log);
        await partyListNumbers.EnableAsync();

        await Framework.RunOnFrameworkThread(() => {
            dtrEntry = new BattleRecordDtr(DtrBar, Framework, BarSource, ToggleWindow);
            hotkey = new HotkeyListener(Framework, KeyState, LoadBinding());
            hotkey.Pressed += ToggleWindow;
        });

        AddCommands();

        // Compile the window's code off the main thread now, so the first open doesn't hitch.
        var token = warmupCancel.Token;
        warmup = Task.Run(() => {
            try {
                var (methods, elapsed) = JitWarmup.Run(token, typeof(BattleRecordAddon).Assembly, typeof(KamiToolKitLibrary).Assembly);
                Log.Debug($"[NativeMeter] JIT warm-up: {methods} methods in {elapsed.TotalMilliseconds:0} ms");
            } catch (Exception ex) {
                Log.Warning(ex, "[NativeMeter] JIT warm-up failed (harmless; the first open is just slower)");
            }
        }, token);
    }

    /// <summary>Adds the chat commands nobody holds. Called again once the old plugin, which has the same ones, is gone.</summary>
    public void AddCommands() {
        if (!config.OnScreen) return;
        if (!CommandManager.Commands.ContainsKey(Command)) CommandManager.AddHandler(Command, new CommandInfo(OnCommand) {
            HelpMessage = "Open or close the Battle Record window.\n"
#if PFP_DEBUG
                + "/nmeter dump → write the shown/current/last encounter (events + rDPS) as JSON to the plugin config folder\n"
#endif
                + "/nmeter live → jump back to the live/latest encounter\n"
                + "/nmeter callouts → on-screen triggers (also in Settings → Triggers): on, off, test, move, import\n"
                + "/nmeter key → show the hotkey · /nmeter key <combo> → set it (e.g. ctrl+shift+b, alt+m) · /nmeter key off → disable it",
        });
        if (!CommandManager.Commands.ContainsKey(MoveCommand)) CommandManager.AddHandler(MoveCommand, new CommandInfo((_, _) => OnCommand(Command, "callouts move")) {
            HelpMessage = "Move the on-screen triggers; type it again to lock them.",
        });
    }

    public async ValueTask DisposeAsync() {
        if (config.OnScreen) { // else they may be the old plugin's
            CommandManager.RemoveHandler(Command);
            CommandManager.RemoveHandler(MoveCommand);
        }

        warmupCancel.Cancel();
        if (warmup is not null) {
            try {
                await warmup.WaitAsync(TimeSpan.FromSeconds(5));
            } catch (Exception) {
                // Cancelled or timed out; it only compiles code.
            }
        }
        warmupCancel.Dispose();
        logs?.Dispose();

        // Hooks off first. Each step is isolated so one failure can't leave hooks or listeners behind.
        var triggersEnded = Task.CompletedTask;
        await Framework.RunOnFrameworkThread(() => {
            Framework.Update -= OnFrameworkUpdate;
            Try("log capture", () => capture?.Dispose());
            capture = null;
            Try("callouts", () => callouts?.Dispose());
            triggersEnded = callouts?.Ended ?? triggersEnded;
            callouts = null;
            Try("combat tracker", () => tracker?.Dispose()); // ends the fight that is running, and the meter still saves it

            Try("hotkey", () => {
                if (hotkey is null) return;
                hotkey.Pressed -= ToggleWindow;
                hotkey.Dispose();
                hotkey = null;
            });

            Try("info bar", () => dtrEntry?.Dispose());
            dtrEntry = null;
        });

        try {
            await triggersEnded.WaitAsync(TimeSpan.FromSeconds(5)); // it may be in the middle of loading a duty's
        } catch (TimeoutException) {
            Log.Warning("[NativeMeter] The triggers' thread is still busy; it ends by itself");
        }

        if (live is not null) {
            try {
                await live.FinishAsync().WaitAsync(TimeSpan.FromSeconds(5));
            } catch (Exception ex) {
                Log.Error(ex, "[NativeMeter] The last fight was not saved completely");
            }
            live.Dispose();
        }

        if (partyListNumbers is not null) {
            try {
                await partyListNumbers.DisposeAsync();
            } catch (Exception ex) {
                Log.Error(ex, "[NativeMeter] Error disposing party-list numbers");
            }
            partyListNumbers = null;
        }

        if (battleRecord is not null) {
            try {
                await battleRecord.DisposeAsync();
            } catch (Exception ex) {
                Log.Error(ex, "[NativeMeter] Error disposing the Battle Record window");
            }
            battleRecord = null;
        }

        if (config.OnScreen) await KamiToolKitLibrary.DisposeAsync();
        OldPulls?.Dispose();
        if (Reports is { } reports) {
            try {
                await reports.Written.WaitAsync(TimeSpan.FromSeconds(5));
            } catch (Exception ex) {
                Log.Error(ex, "[NativeMeter] The last pull's report was not saved");
            }
        }
        logs = null;
        live = null;
        tracker = null;
    }

    private static void Try(string what, Action action) {
        try {
            action();
        } catch (Exception ex) {
            Log.Error(ex, $"[NativeMeter] Error in {what}");
        }
    }

    private void OnFrameworkUpdate(IFramework framework) {
        try {
            logs?.Update();
        } catch (Exception ex) {
            Failed("Following ACT's log", ex);
        }
        try {
            live?.Tick(tracker!.Now);
        } catch (Exception ex) {
            Failed("The meter's tick", ex);
        }
        try {
            callouts?.Update(captureFailure ?? capture?.Problem);
        } catch (Exception ex) {
            Failed("Updating the triggers", ex);
        }
        CaptureLines();
    }

    /// <summary>Once for each error, not once a frame.</summary>
    private void Failed(string what, Exception ex) {
        if (said.Add(what + ex.Message)) Log.Error(ex, $"[NativeMeter] {what} failed (said once)");
    }

    /// <summary>The log's lines are made while the log is to be written, a trigger set runs here or pulls are to be judged, and otherwise nothing of it is in the game.</summary>
    private void CaptureLines() {
        var write = config.WriteLog;
        if (!write) file = null;
        else file ??= new LogFileSink(LogFolders.OurFolder(PluginInterface.GetPluginConfigDirectory()));
        var triggers = callouts?.Sink;
        if (!config.Analyse) analyzer = null;
        else analyzer ??= Analyzer();
        if (captureFailure is not null && (write, triggers, config.Analyse) == failedFor) return; // it would be the same in the next frame
        captureFailure = null;
        var now = Environment.TickCount64;
        if (chance.Waiting(now)) return;
        try {
            if (file is null && triggers is null && analyzer is null) {
                capture?.Dispose();
                capture = null;
                return;
            }
            capture ??= new LineCapture(tracker!, GameInterop, SigScanner, Condition, ChatGui, DataManager, Log);
            capture.Update(file, triggers, analyzer);
        } catch (Exception ex) {
            var again = chance.Failed(now);
            if (!again) captureFailure = "reading the game failed";
            failedFor = (write, triggers, config.Analyse);
            Log.Error(ex, $"[NativeMeter] Reading the game for the log and the triggers failed. {(again ? "It starts again in a few seconds" : "It has ended")}");
            Try("log capture", () => capture?.Dispose());
            capture = null;
            file = null; // closed with it
            analyzer = null; // the next one begins with a log's beginning
        }
    }

    private PullAnalyzer Analyzer() {
        var said = false;
        var made = new PullAnalyzer(new SheetFacts(DataManager), () => DateTime.UtcNow, ex => {
            if (!said) Log.Error(ex, "[NativeMeter] Judging a pull failed (said once)");
            said = true;
        });
        made.Finished += Reports!.Save;
        return made;
    }

    /// <summary>Info bar and party-list numbers: live/latest snapshot, shown during a fight and after it until the next pull or a zone change.</summary>
    private (Data.MeterSnapshot Snapshot, bool Show) BarSource() =>
        live is null ? (Data.MeterSnapshot.Empty, false) : (live.BarSnapshot, live.ShowBar);

    private void OnCommand(string command, string arguments) {
        var args = arguments.Trim();
        if (args.Length == 0) {
            ToggleWindow();
            return;
        }

        var space = args.IndexOf(' ');
        var verb = space < 0 ? args : args[..space];
        var rest = space < 0 ? string.Empty : args[(space + 1)..].Trim();

        switch (verb.ToLowerInvariant()) {
            case "key":
                OnKeyCommand(rest);
                return;
#if PFP_DEBUG
            case "dump":
                OnDumpCommand();
                return;
#endif
            case "callouts":
                Framework.RunOnFrameworkThread(() => ChatGui.Print(callouts?.Command(rest) ?? "Callouts didn't start.", "PF Analysis"));
                return;
            case "live":
                Framework.RunOnFrameworkThread(() => {
                    if (live is null) return;
                    live.GoLive();
                    ChatGui.Print("Showing the live/latest encounter.", "PF Analysis");
                });
                return;
        }

        ChatGui.PrintError($"Unknown option \"{verb}\". Use /nmeter, /nmeter callouts, /nmeter live or /nmeter key.", "PF Analysis");
    }

#if PFP_DEBUG
    private void OnDumpCommand() {
        Framework.RunOnFrameworkThread<Task<string>>(() => live?.DumpAsync() ?? Task.FromException<string>(new InvalidOperationException("Meter not running.")))
            .Unwrap()
            .ContinueWith(task => Framework.RunOnFrameworkThread(() => {
                if (task.IsCompletedSuccessfully) {
                    ChatGui.Print($"Encounter written to {task.Result}", "PF Analysis");
                } else {
                    var error = task.Exception?.GetBaseException();
                    if (error is not InvalidOperationException) Log.Error(error!, "[NativeMeter] Dump failed");
                    ChatGui.PrintError($"Dump failed: {error?.Message ?? "unknown error"}", "PF Analysis");
                }
            }), TaskScheduler.Default);
    }
#endif

    private void OnKeyCommand(string combo) {
        if (combo.Length == 0) {
            var current = LoadBinding();
            ChatGui.Print(current is { } k
                ? $"Battle Record hotkey: {k}. Change it with /nmeter key <combo>, turn it off with /nmeter key off."
                : "Battle Record hotkey is off. Set one with /nmeter key <combo>, e.g. /nmeter key ctrl+shift+b.", "PF Analysis");
            return;
        }

        if (combo.Equals("off", StringComparison.OrdinalIgnoreCase) || combo.Equals("none", StringComparison.OrdinalIgnoreCase)) {
            ApplyBinding(null);
            ChatGui.Print("Battle Record hotkey turned off. /nmeter still opens the window.", "PF Analysis");
            return;
        }

        if (!Hotkey.TryParse(combo, out var parsed, out var error)) {
            ChatGui.PrintError(error, "PF Analysis");
            return;
        }

        ApplyBinding(parsed);
        ChatGui.Print($"Battle Record hotkey set to {parsed}.", "PF Analysis");
    }

    private Hotkey? LoadBinding()
        => Hotkey.TryParse(config.ToggleHotkey, out var k, out _) ? k : null;

    private void ApplyBinding(Hotkey? binding) {
        config.ToggleHotkey = binding?.ToString() ?? string.Empty;
        config.Save();
        Framework.RunOnFrameworkThread(() => {
            if (hotkey is not null) hotkey.Binding = binding;
        });
    }

    public bool IsWindowOpen => battleRecord?.IsOpen == true;

    /// <summary>The on-screen triggers, for their settings page. Null before <see cref="LoadAsync"/>, or when they didn't start.</summary>
    public ITriggerSettings? Triggers => callouts;

    /// <summary>False when a game update has moved the function every hit goes through: the meter runs, and stays empty.</summary>
    public bool ReadsDamage => tracker is { } t && (t.ActionEffectHooked || !t.Capturing);

    /// <summary>ACT's logs. Null before <see cref="LoadAsync"/>.</summary>
    public ActLogs? Logs => logs;

    /// <summary>Why our own log isn't being written although it should be, or null.</summary>
    public string? OwnLogProblem => config.WriteLog ? captureFailure ?? capture?.Problem ?? capture?.FileProblem : null;

    /// <summary>Every saved battle. Null before <see cref="LoadAsync"/>.</summary>
    public Data.HistoryStore? History { get; private set; }

    /// <summary>What the player did in each pull. Null before <see cref="LoadAsync"/>.</summary>
    public ReportStore? Reports { get; private set; }

    /// <summary>Judges what was fought before, from the logs. Null before <see cref="LoadAsync"/>.</summary>
    public OldPulls? OldPulls { get; private set; }

    /// <summary>What somebody else did in a pull of theirs, worked out like the player's own. Not on the game's thread: it takes a moment.</summary>
    public PullReport? ReportOf(OtherPull pull, uint territory, DateTime at) => pull.Report(new SheetFacts(DataManager), territory, at);

    /// <summary>The fight that goes on or was last in this place, and whether it is to be shown.</summary>
    public (Data.MeterSnapshot Snapshot, bool Show) Now => BarSource();

    /// <summary>Opens the Battle Record on a saved battle.</summary>
    public void ShowBattle(string id) {
        live?.ShowHistory(id);
        if (!IsWindowOpen) ToggleWindow();
    }

    /// <summary>
    /// For the settings page, each frame while it waits for a new hotkey: takes the keys being pressed. Escape keeps
    /// the current hotkey, Delete turns it off. True once that has happened.
    /// </summary>
    public bool CaptureHotkey() {
        if (hotkey?.Held() is not { } held) return false;
        if (held.Key == VirtualKey.DELETE) ApplyBinding(null);
        else if (held.Key != VirtualKey.ESCAPE) ApplyBinding(held);
        return true;
    }

    public void ToggleWindow() {
        // NativeAddon.Open/Close must run on the game's main thread. RunOnTick queues it for the start
        // of the next frame instead of running it inline inside the caller (the hotkey's or the info
        // bar's update handler), so building the window never stalls those handlers.
        Framework.RunOnTick(() => {
            if (battleRecord is null) return;
            // Open at the size the current data needs, so the very first frame is already right.
            if (!battleRecord.IsOpen) battleRecord.Size = BattleRecordAddon.ListSizeFor(live?.Current.Players.Count ?? 0);
            battleRecord.Toggle();
        });
    }
}
