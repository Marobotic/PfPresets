using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using Dalamud.Game.Command;
using Dalamud.Game.Text;
using Dalamud.Plugin;
using Newtonsoft.Json;

namespace PfPresets.Clipping
{
    /// <summary>
    /// What Extreme Clipping saves, kept inside PF Analysis' own configuration - as a plain class,
    /// because Dalamud loads a plugin's settings into the first IPluginConfiguration it finds. The
    /// names are the standalone plugin's, which is what lets its file be read straight into this.
    /// </summary>
    public partial class ClippingSettings
    {
        public bool LogToChat = false;
        public XivChatType LogChatType = XivChatType.None;

        /// <summary>These came from the standalone plugin, which may have learned more since. Until it
        /// has been turned off once, its numbers are taken over again.</summary>
        public bool FromStandalone = false;
    }

    /// <summary>
    /// Extreme Clipping, inside PF Analysis: Maro's fork of NoClippy by UnknownX
    /// (https://github.com/UnknownX7/NoClippy), which is where the modules in this folder come from.
    ///
    /// While it is on, NoClippy and the standalone Extreme Clipping are turned off, and it waits until
    /// they are gone - see <see cref="LockPriority"/>. While it is off it has no hooks in the game and
    /// leaves the other two alone.
    /// </summary>
    internal sealed class ExtremeClipping : IDisposable
    {
        /// <summary>The standalone plugin's InternalName, which is also the name of its config file.</summary>
        private const string Standalone = "ExtremeClipping";

        private static readonly string[] CommandNames = { "/xclip", "/extremeclipping" };

        /// <summary>Whether something in here failed, and it is out of the game until the next load.</summary>
        private static bool broken;

        private static readonly LockPriority priority = new();
        private static Action save = null!;

        public static ClippingSettings Config { get; private set; } = null!;

        public static bool InCharge => priority.InCharge;

        /// <summary>Why it is not running although it is switched on, for the settings page. Empty when
        /// all is well.</summary>
        public static string Problem =>
            broken ? "Extreme Clipping ran into an error and stopped. The rest of PF Analysis is not affected."
            : priority.StillHere is { } plugin ? $"Waiting for {NameOf(plugin)}, which is still running. Turn it off in the plugin installer and this one takes over."
            : string.Empty;

        private readonly IDalamudPluginInterface pluginInterface;
        private readonly Action openSettings;
        private readonly CommandInfo command;

        /// <summary>Lines for the player. Held until they are logged in: one printed at the title screen
        /// is gone before anybody can read it.</summary>
        private readonly Queue<string> notices = new();

        // Written on whichever thread Dalamud loads plugins on, and read by the next frame. The first
        // frame has everything to look at.
        private readonly ConcurrentQueue<string> left = new();
        private volatile bool pluginsChanged = true;

        private bool wasOn;
        private long nextLook;

        public ExtremeClipping(IDalamudPluginInterface pluginInterface, Configuration config, Action openSettings)
        {
            this.pluginInterface = pluginInterface;
            this.openSettings = openSettings;
            this.command = new CommandInfo(OnCommand)
            {
                HelpMessage = "Open the Extreme Clipping settings. Options: on, off, toggle, dry.",
            };

            pluginInterface.Create<DalamudApi>();
            save = config.Save;

            // Off for everybody, also for somebody with the standalone plugin: that one goes on as it is
            // until they turn this one on, which then has their settings.
            if (config.ExtremeClipping == null)
            {
                var settings = ReadStandalone() ?? new ClippingSettings();
                settings.EnableAnimLockComp = false;
                config.ExtremeClipping = settings;
                try
                {
                    config.Save();
                }
                catch (Exception e)
                {
                    // It is saved with the next setting that changes. Not being able to write the file
                    // is no reason for the whole plugin not to load.
                    DalamudApi.LogError($"Could not save the imported settings: {e}");
                }
            }

            Config = config.ExtremeClipping;
            Config.AnimationLocks ??= new();

            pluginInterface.ActivePluginsChanged += OnPluginsChanged;
        }

        /// <summary>
        /// The standalone plugin's settings, learned locks and totals, or null when there are none to
        /// read. Its file is left as it is.
        ///
        /// The type name inside the file is ignored, which is what reads the ones 1.0.0 saved as
        /// NoClippy.Configuration.
        /// </summary>
        private ClippingSettings? ReadStandalone()
        {
            var file = Path.Combine(pluginInterface.ConfigFile.DirectoryName!, Standalone + ".json");
            try
            {
                var settings = File.Exists(file) ? JsonConvert.DeserializeObject<ClippingSettings>(File.ReadAllText(file)) : null;
                if (settings != null)
                    settings.FromStandalone = true;
                return settings;
            }
            catch (Exception e)
            {
                DalamudApi.LogError($"Could not read the standalone plugin's settings: {e}");
                return null;
            }
        }

        private void OnPluginsChanged(IActivePluginsChangedEventArgs args)
        {
            if (args.Kind == PluginListInvalidationKind.Unloaded)
            {
                foreach (var plugin in args.AffectedInternalNames)
                    left.Enqueue(plugin);
            }

            pluginsChanged = true;
        }

        /// <summary>Every frame. Whatever goes wrong in here ends in the log, in one line on the settings
        /// page, and with every hook out of the game: a patch can break this, and must not break the rest.</summary>
        public void Tick()
        {
            if (notices.Count > 0 && DalamudApi.ObjectTable.LocalPlayer != null)
                PrintEcho(notices.Dequeue());

            if (broken)
                return;

            try
            {
                Settle();
                Modules.CheckModules();
                Game.Update();
            }
            catch (Exception e)
            {
                broken = true;
                DalamudApi.LogError($"Stopped: {e}");
                notices.Enqueue(Problem);
                Modules.Dispose();
            }
        }

        // ── Who changes the lock ──────────────────────────────────

        /// <summary>Follows the switch and the other plugins. Costs nothing on a frame where neither
        /// changed, except once a second while it waits for one of them to go.</summary>
        private void Settle()
        {
            bool changed = pluginsChanged;
            if (changed)
            {
                pluginsChanged = false;
                while (left.TryDequeue(out var plugin))
                    OnLeft(plugin);
            }

            bool on = Config.EnableAnimLockComp;
            // While this one is off they are the standalone plugin's, whichever of the two loads first.
            if ((changed || on != wasOn) && (on || pluginInterface.InstalledPlugins.All(p => p.InternalName != Standalone)))
                AddCommands();
            long now = Environment.TickCount64;
            if (!changed && on == wasOn && (!on || InCharge || now < nextLook))
                return;

            wasOn = on;
            nextLook = now + 1000;

            var loaded = pluginInterface.InstalledPlugins.Where(p => p.IsLoaded).Select(p => p.InternalName).ToHashSet();
            var turnOff = priority.Settle(on, loaded, now);
            if (turnOff.Count == 0)
                return;

            // Dalamud's own command, as a player would type it - see MeterHost, which does the same.
            foreach (var plugin in turnOff)
                DalamudApi.CommandManager.ProcessCommand($"/xldisableplugin {plugin}");

            notices.Enqueue($"Extreme Clipping in PF Analysis is on, so {string.Join(" and ", turnOff.Select(NameOf))} "
                + $"{(turnOff.Count == 1 ? "gets" : "get")} turned off. Only one plugin can change the animation lock.");
        }

        private void OnLeft(string plugin)
        {
            priority.Left(plugin);

            // It saves as it unloads, so only now does its file have everything it learned.
            if (plugin == Standalone && Config.FromStandalone && ReadStandalone() is { AnimationLocks: not null } last
                && last.TotalActionsReduced >= Config.TotalActionsReduced)
            {
                Config.AnimationLocks = last.AnimationLocks;
                Config.TotalActionsReduced = last.TotalActionsReduced;
                Config.TotalAnimationLockReduction = last.TotalAnimationLockReduction;
                Config.FromStandalone = false;
                Save();
            }
        }

        private static string NameOf(string plugin) => plugin == Standalone ? "the separate Extreme Clipping plugin" : plugin;

        // ── Commands ──────────────────────────────────────────────

        /// <summary>Adds the commands nobody holds. The standalone plugin has the same two, and a command
        /// belongs to whoever added it first; when that was not us, they come here once it is gone.</summary>
        private void AddCommands()
        {
            foreach (var name in CommandNames)
            {
                if (!DalamudApi.CommandManager.Commands.ContainsKey(name))
                    DalamudApi.CommandManager.AddHandler(name, command);
            }
        }

        private void OnCommand(string _, string argument)
        {
            switch (argument.Trim())
            {
                case "on":
                case "toggle" when !Config.EnableAnimLockComp:
                case "t" when !Config.EnableAnimLockComp:
                    Config.EnableAnimLockComp = true;
                    Save();
                    PrintEcho(broken ? Problem : "Enabled animation lock compensation! This is an alpha feature: unfinished, experimental, and it may or may not break. /xclip off turns it off.");
                    break;
                case "off":
                case "toggle" when Config.EnableAnimLockComp:
                case "t" when Config.EnableAnimLockComp:
                    Config.EnableAnimLockComp = false;
                    Save();
                    PrintEcho("Disabled animation lock compensation!");
                    break;
                case "dry":
                case "d":
                    PrintEcho($"Dry run is now {((Config.EnableDryRun = !Config.EnableDryRun) ? "enabled" : "disabled")}.");
                    Save();
                    break;
                case "":
                    openSettings();
                    break;
                default:
                    PrintEcho("Invalid usage: Command must be \"/xclip <option>\"." +
                        "\non / off / toggle - Enables or disables animation lock compensation." +
                        "\ndry - Toggles dry run (will not override the animation lock).");
                    break;
            }
        }

        // ── What the modules use ──────────────────────────────────

        public static void Save() => save();

        public static void PrintEcho(string message) => DalamudApi.ChatGui.Print($"[PF Analysis] {message}");
        public static void PrintError(string message) => DalamudApi.ChatGui.PrintError($"[PF Analysis] {message}");

        public static void PrintLog(string message)
        {
            if (Config.LogToChat)
            {
                if (Config.LogChatType != XivChatType.None)
                {
                    DalamudApi.ChatGui.Print(new XivChatEntry
                    {
                        Message = $"[PF Analysis] {message}",
                        Type = Config.LogChatType
                    });
                }
                else
                {
                    PrintEcho(message);
                }
            }
            else
            {
                DalamudApi.LogInfo(message);
            }
        }

        public static int F2MS(float f) => (int)Math.Round(f * 1000);

        public void Dispose()
        {
            pluginInterface.ActivePluginsChanged -= OnPluginsChanged;
            foreach (var name in CommandNames)
                DalamudApi.CommandManager.RemoveHandler(name);
            Modules.Dispose();
        }
    }
}
