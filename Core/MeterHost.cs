#if PFP_RATINGS
using System;
using System.IO;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Dalamud.Plugin;
using Dalamud.Plugin.Services;
using NativeMeter;
using NativeMeter.Data;
using NativeMeter.Logs;

namespace PfPresets
{
    /// <summary>
    /// Runs the meter (the NativeMeter folder) inside PF Analysis: starts and stops it with its setting, brings over
    /// what the separate NativeMeter plugin had saved, and turns that plugin off where both are running.
    ///
    /// NOTHING HERE MAKES THE GAME'S THREAD WAIT. The meter's window belongs to the game and takes a few frames to
    /// close, so waiting for it on the thread that draws those frames would be waiting for ever. Every change runs on
    /// a worker, one after the other, and each reads the setting as it is by then - so a switch flicked twice ends up
    /// where it was left.
    ///
    /// AND NOTHING HERE CAN STOP THE REST OF THE PLUGIN. The meter hooks the game and builds on KamiToolKit, so a
    /// game patch can break it. It lives in its own DLL - PfPresets.csproj says why - and whatever it throws ends in
    /// the log and in one line on the settings page.
    /// </summary>
    internal sealed class MeterHost : IAsyncDisposable
    {
        /// <summary>The separate plugin's InternalName, which is also the name of its config file and folder.</summary>
        private const string OldPlugin = "NativeMeter";

        /// <summary>How long the old plugin gets to go away. It takes about a second; Dalamud may first have to finish
        /// loading everything else.</summary>
        private static readonly TimeSpan OldPluginPatience = TimeSpan.FromSeconds(15);

        private readonly IDalamudPluginInterface pluginInterface;
        private readonly Configuration config;
        private readonly IFramework framework;
        private readonly ICommandManager commandManager;
        private readonly IChatGui chatGui;
        private readonly IPluginLog log;
        private readonly Func<bool> loggedIn;

        private readonly SemaphoreSlim gate = new(1, 1);
        private MeterModule? meter;
        private NativeMeter.Configuration? settings;
        private volatile bool disposed;

        /// <summary>The last start ended in an error.</summary>
        private volatile bool failed;

        /// <summary>Set while the old plugin has been asked to go and has not gone yet.</summary>
        private volatile TaskCompletionSource? oldPluginLeaving;

        public MeterHost(IDalamudPluginInterface pluginInterface, Configuration config, IFramework framework,
            ICommandManager commandManager, IChatGui chatGui, IPluginLog log, Func<bool> loggedIn)
        {
            this.pluginInterface = pluginInterface;
            this.config = config;
            this.framework = framework;
            this.commandManager = commandManager;
            this.chatGui = chatGui;
            this.log = log;
            this.loggedIn = loggedIn;
        }

        private MeterPlan Plan => MeterPlan.Of(config.MeterChoice, config.BattleHistory, config.MeterUseLog);

        /// <summary>Whether the meter is up. Not the same as switched on: starting takes a moment, and can fail.</summary>
        public bool Running { get; private set; }

        /// <summary>Whether it has its window and the rest on screen, and not only the grades.</summary>
        public bool OnScreen => Running && settings?.OnScreen == true;

        /// <summary>A right-click on somebody in the meter's window.</summary>
        public Action<string>? NameMenu { get; set; }

        /// <summary>What is wrong with a meter that is switched on, for the settings page. Empty when all is well.</summary>
        public string Problem { get; private set; } = string.Empty;

        public bool IsWindowOpen => meter?.IsWindowOpen == true;

        public void ToggleWindow() => meter?.ToggleWindow();

        /// <summary>What the meter does with ACT's logs, for the settings page. Null while the meter is not up.</summary>
        public ActLogs? Logs => meter?.Logs;

        /// <summary>The on-screen triggers, for their settings page. Null while the meter is not up.</summary>
        public NativeMeter.Callouts.ITriggerSettings? Triggers => meter?.Triggers;

        /// <summary>Why the meter's own log isn't being written although it should be, or null.</summary>
        public string? OwnLogProblem => meter?.OwnLogProblem;

        /// <summary>Every saved battle. Null while the meter is not up.</summary>
        public HistoryStore? History => meter?.History;

        /// <summary>What the player did in the pulls between these two times. Empty while the meter is not up.</summary>
        public System.Collections.Generic.IReadOnlyList<NativeMeter.Analysis.PullReport> ReportsOf(DateTime from, DateTime to) => meter?.Reports?.For(from, to) ?? [];

        /// <summary>Another one whenever there is another report.</summary>
        public long ReportsVersion => meter?.Reports?.Version ?? 0;

        /// <summary>The same for a pull out of somebody else's report. Not on the game's thread.</summary>
        public NativeMeter.Analysis.PullReport? ReportOf(NativeMeter.Analysis.OtherPull pull, uint territory, DateTime at) => meter?.ReportOf(pull, territory, at);

        /// <summary>All reports, and what was used in the pull of each. Null while the meter is not up.</summary>
        public NativeMeter.Analysis.ReportStore? Reports => meter?.Reports;

        /// <summary>Judges what was fought before, from the logs. Null while the meter is not up.</summary>
        public NativeMeter.Analysis.OldPulls? OldPulls => meter?.OldPulls;

        /// <summary>The fight that goes on or was last in this place. Null when there is none to show.</summary>
        public MeterSnapshot? Now => meter?.Now is { Show: true } now ? now.Snapshot : null;

        /// <summary>Opens the Battle Record on a saved battle.</summary>
        public void ShowBattle(string id) => meter?.ShowBattle(id);

        /// <summary>Getting a run to FFLogs. Has nothing to do with the meter, on or off: only its page does.</summary>
        public FfLogs FfLogs => ffLogs ??= new FfLogs(() => config.MeterLogFolder, ConfigRoot,
            Path.Combine(pluginInterface.GetPluginConfigDirectory(), "fflogs"), log) { CanWriteLog = () => Running && Plan.WriteLog && OwnLogProblem is null };
        private FfLogs? ffLogs;

        /// <summary>Every frame while the settings page waits for a new hotkey. True once it has been dealt with.</summary>
        public bool CaptureHotkey() => meter?.CaptureHotkey() != false;

        /// <summary>Called once the rest of the plugin is up.</summary>
        public void Start()
        {
            pluginInterface.ActivePluginsChanged += OnPluginsChanged;
            Task.Run(() => ApplyAsync(retry: false));
        }

        /// <summary>Brings the meter in line with its setting and with the old plugin. Returns at once.</summary>
        public void Apply() => Task.Run(() => ApplyAsync(retry: true));

        /// <summary>Stops the meter and waits until nothing of it is left on screen. Never blocks a thread.</summary>
        public async ValueTask DisposeAsync()
        {
            disposed = true;
            pluginInterface.ActivePluginsChanged -= OnPluginsChanged;
            framework.Update -= SayWhenLoggedIn;
            oldPluginLeaving?.TrySetResult();
            await Task.Run(() => ApplyAsync(retry: true));
            if (ffLogs != null)
                await ffLogs.DisposeAsync();
        }

        /// <summary>
        /// Every change, not only the old plugin's: this one having finished loading is among them, and that is the
        /// moment to look again for an old plugin that finished at the same time.
        /// </summary>
        private void OnPluginsChanged(IActivePluginsChangedEventArgs args)
        {
            // Unloaded arrives once the old plugin has cleared away everything it drew. Its IsLoaded goes false when it
            // has only started to.
            bool oldPluginLeft = args.Kind == PluginListInvalidationKind.Unloaded
                && args.AffectedInternalNames.Contains(OldPlugin);

            // Only a start that failed before this gets another try. One that is waiting for the old plugin to go has not
            // failed yet, so this is read before that one goes on.
            bool retry = oldPluginLeft && failed;
            if (oldPluginLeft)
            {
                oldPluginLeaving?.TrySetResult();
                oldPluginLeaving = null;
            }

            Task.Run(() => ApplyAsync(retry));
        }

        /// <param name="retry">Try again after a start that failed. Only for the switch, and for the old plugin leaving:
        /// after a game patch that breaks the meter, every other plugin that loads would be one more failed start.</param>
        private async Task ApplyAsync(bool retry)
        {
            await gate.WaitAsync();
            try
            {
                if (failed && !retry)
                    return;

                failed = false;
                MeterPlan plan = Plan;
                bool wanted = plan.Runs, first = wanted && !config.MeterImported;

                // The old one may stay beside the grades alone: only two meters on screen are one too many.
                if (!disposed && plan.OnScreen && OldPluginLoaded() && !await TurnOffOldPluginAsync())
                {
                    // Two meters at once is worse than the old one alone. This runs again when it goes.
                    Problem = "The separate NativeMeter plugin is still running. Turn it off in the plugin installer "
                        + "and this one takes over.";
                    wanted = false;
                }
                else if (!disposed)
                {
                    Problem = string.Empty;
                    if (first)
                        await FirstStartAsync();
                }

                if (wanted && !disposed)
                    await StartMeterAsync(plan);
                else if (Running)
                    await StopMeterAsync();
            }
            catch (Exception ex)
            {
                failed = true;
                Problem = "The meter could not start. The rest of PF Analysis is not affected.";
                log.Error(ex, "[Meter] Could not start or stop the meter");
            }
            finally
            {
                gate.Release();
            }
        }

        private async Task StartMeterAsync(MeterPlan plan)
        {
            // What it has on screen is made when it starts.
            if (meter != null && settings!.OnScreen != plan.OnScreen)
                await StopMeterAsync();

            if (meter == null)
            {
                var starting = new MeterModule(settings = new NativeMeter.Configuration(config.MeterHotkey, SaveHotkey) { OnScreen = plan.OnScreen, NameMenu = name => NameMenu?.Invoke(name) });
                try
                {
                    await pluginInterface.InjectAsync(starting);
                    await starting.LoadAsync();
                }
                catch
                {
                    // Half a meter is still hooks and nodes in the game's own windows.
                    await DisposeMeterAsync(starting);
                    throw;
                }

                meter = starting;
                Running = true;
            }

            settings!.UseLog = plan.UseLog;
            settings.LogFolder = config.MeterLogFolder;
            settings.WriteLog = plan.WriteLog;
            settings.Analyse = plan.Grades;
            meter.AddCommands();
            if (!meter.ReadsDamage)
                Problem = "The meter can't read any damage since the last game update, so it is empty. It needs an "
                    + "update of PF Analysis.";
        }

        private async Task StopMeterAsync()
        {
            var stopping = meter!;
            meter = null;
            Running = false;
            await DisposeMeterAsync(stopping);
        }

        private async Task DisposeMeterAsync(MeterModule stopping)
        {
            try
            {
                await stopping.DisposeAsync();
            }
            catch (Exception ex)
            {
                log.Error(ex, "[Meter] Error while stopping the meter");
            }
        }

        // ── The separate NativeMeter plugin ───────────────────────

        private string ConfigRoot => pluginInterface.ConfigFile.DirectoryName!;
        private string OldConfigFile => Path.Combine(ConfigRoot, OldPlugin + ".json");
        private string OldFolder => Path.Combine(ConfigRoot, OldPlugin);

        /// <summary>
        /// The first time it is turned on, it takes over everything the separate plugin had saved.
        ///
        /// The folder counts as much as the file: the old plugin wrote the file only once its hotkey was changed.
        /// </summary>
        private async Task FirstStartAsync()
        {
            string? hotkey = File.Exists(OldConfigFile) || Directory.Exists(OldFolder) ? CopyOldData() : null;

            // On the frame, which is where the config file is written from.
            await framework.RunOnFrameworkThread(() =>
            {
                config.MeterImported = true;
                config.MeterHotkey = hotkey ?? config.MeterHotkey;
                config.Save();
            });
        }

        private string? CopyOldData()
        {
            OldPluginData.Copy(OldFolder, pluginInterface.GetPluginConfigDirectory(), MeterModule.WindowName,
                (file, ex) => log.Warning(ex, $"[Meter] Left out {file}"));
            log.Information("[Meter] Brought over the settings and history of the separate NativeMeter plugin.");
            return OldPluginData.Hotkey(OldConfigFile);
        }

        private bool OldPluginLoaded()
            => pluginInterface.InstalledPlugins.Any(p => p.InternalName == OldPlugin && p.IsLoaded);

        /// <summary>
        /// Has Dalamud turn the separate plugin off, with the command a player would type.
        ///
        /// That is the whole of what a plugin may do about another one, and it is the right amount: the old plugin runs
        /// its own clean-up, stays off next time, and can be turned back on in the installer. False when it is still
        /// there afterwards - Dalamud refuses for a plugin that is in more than one collection.
        /// </summary>
        private async Task<bool> TurnOffOldPluginAsync()
        {
            if (oldPluginLeaving == null)
            {
                var leaving = oldPluginLeaving = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
                await framework.RunOnFrameworkThread(() =>
                {
                    framework.Update -= SayWhenLoggedIn;
                    framework.Update += SayWhenLoggedIn;
                    commandManager.ProcessCommand($"/xldisableplugin {OldPlugin}");
                });
                await Task.WhenAny(leaving.Task, Task.Delay(OldPluginPatience));
            }

            return !OldPluginLoaded();
        }

        /// <summary>Held until the player is logged in, as Extreme Clipping holds its own line: one printed at the title
        /// screen is gone before anybody can read it.</summary>
        private void SayWhenLoggedIn(IFramework _)
        {
            if (!loggedIn())
                return;

            framework.Update -= SayWhenLoggedIn;
            chatGui.Print("[PF Analysis] The meter is part of PF Analysis now, so the separate NativeMeter plugin gets "
                + "turned off.");
        }

        private void SaveHotkey(string hotkey)
        {
            config.MeterHotkey = hotkey;
            config.Save();
        }
    }
}
#endif
