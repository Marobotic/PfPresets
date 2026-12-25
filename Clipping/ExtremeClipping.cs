using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Runtime.Loader;
using Dalamud.Game.Command;
using Dalamud.Game.Text;
using Dalamud.Plugin;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

namespace PfPresets.Clipping
{
    /// <summary>
    /// What Extreme Clipping saves, kept inside PF Analysis' own configuration. The names are the
    /// standalone plugin's, which is what lets its file be read straight into this.
    ///
    /// IT MUST NEVER IMPLEMENT IPluginConfiguration. Dalamud loads a plugin's settings into the first
    /// type in the assembly that does. With two of them it can pick this one, PF Analysis starts on an
    /// empty configuration, and the next save writes that over every preset the player has.
    /// </summary>
    public partial class ClippingSettings
    {
        public bool LogToChat = false;
        public XivChatType LogChatType = XivChatType.None;
    }

    /// <summary>
    /// Extreme Clipping, inside PF Analysis: Maro's fork of NoClippy by UnknownX
    /// (https://github.com/UnknownX7/NoClippy), which is where the modules in this folder come from.
    ///
    /// ONLY ONE PLUGIN MAY CHANGE THE ANIMATION LOCK. Two of them each correct the other's
    /// corrections. So while this is on, NoClippy and the standalone Extreme Clipping get theirs
    /// turned off, and until that has worked this one waits. While it is off it has no hooks in the
    /// game and leaves the other two alone.
    /// </summary>
    internal sealed class ExtremeClipping : IDisposable
    {
        private readonly record struct Other(string InternalName, string Command, string Name);

        /// <summary>The plugins that change the lock the same way this does, and the command whose
        /// "off" stops them.</summary>
        private static readonly Other[] Others =
        {
            new("NoClippy", "/noclippy", "NoClippy"),
            new("ExtremeClipping", "/extremeclipping", "the separate Extreme Clipping plugin"),
        };

        private static readonly string[] CommandNames = { "/extremeclipping", "/xclip" };

        /// <summary>How often to look whether one of them was turned back on by hand.</summary>
        private const long RecheckMs = 5000;

        public static ClippingSettings Config { get; private set; } = null!;

        /// <summary>The ones that were asked to stop and did not.</summary>
        private static readonly HashSet<string> stillOn = new();

        /// <summary>The plugin this one is waiting for, or null when the lock is ours to change.</summary>
        public static string? WaitingFor => stillOn.FirstOrDefault();

        private static readonly Queue<string> notices = new();
        private static Action save = null!;

        private readonly IDalamudPluginInterface pluginInterface;
        private readonly Action openSettings;
        private readonly CommandInfo command;

        /// <summary>Raised on whichever thread loaded the plugin, so it only leaves word for the next
        /// frame. Starts true: the first frame has everything to look at.</summary>
        private volatile bool pluginsChanged = true;
        private long nextCheck;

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

            // Saved before the first frame asks the standalone plugin to turn itself off: it writes that
            // into the very file this was read from.
            if (config.ExtremeClipping == null)
            {
                config.ExtremeClipping = Import();
                config.Save();
            }

            Config = config.ExtremeClipping;
            Config.AnimationLocks ??= new();

            pluginInterface.ActivePluginsChanged += OnPluginsChanged;
        }

        /// <summary>
        /// The standalone plugin's settings, learned locks and totals. Read once, and the file is left
        /// as it is.
        ///
        /// The type name inside the file is ignored, which is what reads the ones 1.0.0 saved as
        /// NoClippy.Configuration. With no file it starts off: nearly everybody who has PF Analysis
        /// never asked for a lag compensator.
        /// </summary>
        private ClippingSettings Import()
        {
            var file = SettingsFile("ExtremeClipping");
            try
            {
                if (File.Exists(file) && JsonConvert.DeserializeObject<ClippingSettings>(File.ReadAllText(file)) is { } imported)
                {
                    DalamudApi.LogInfo($"Imported the standalone plugin's settings ({(imported.EnableAnimLockComp ? "on" : "off")}).");
                    return imported;
                }
            }
            catch (Exception e)
            {
                DalamudApi.LogError($"Could not read the standalone plugin's settings, starting fresh: {e}");
            }

            return new ClippingSettings { EnableAnimLockComp = false };
        }

        private string SettingsFile(string internalName)
            => Path.Combine(pluginInterface.ConfigFile.DirectoryName!, internalName + ".json");

        private void OnPluginsChanged(IActivePluginsChangedEventArgs args) => pluginsChanged = true;

        /// <summary>Every frame, on the game's thread.</summary>
        public void Tick()
        {
            bool changed = pluginsChanged;
            if (changed)
            {
                pluginsChanged = false;
                stillOn.Clear();
                ClaimCommands();
            }

            if (!Config.EnableAnimLockComp)
            {
                stillOn.Clear();
                nextCheck = 0;
            }
            else if (changed || Environment.TickCount64 >= nextCheck)
            {
                nextCheck = Environment.TickCount64 + RecheckMs;
                Settle();
            }

            Modules.CheckModules();
            Game.Update();

            // Held until there is somebody to read it: at the title screen the chat log is not there yet.
            if (notices.Count > 0 && DalamudApi.ObjectTable.LocalPlayer != null)
                DalamudApi.ChatGui.Print($"[PF Analysis] {notices.Dequeue()}");
        }

        // ── Who changes the lock ──────────────────────────────────

        /// <summary>Turns off whoever else would change the lock, and says so in one line.</summary>
        private void Settle()
        {
            var inTheWay = LockRules.InTheWay(Config.EnableAnimLockComp, Others.Select(Look))
                .Select(r => r.Name).ToHashSet();
            stillOn.IntersectWith(inTheWay);

            var turnedOff = new List<string>();
            foreach (var other in Others)
            {
                // One that ignored us is not asked again until something changes.
                if (!inTheWay.Contains(other.Name) || stillOn.Contains(other.Name))
                    continue;

                TurnOff(other);

                if (Look(other).On)
                {
                    stillOn.Add(other.Name);
                    Notify($"Could not turn off the animation lock reduction in {other.Name}, so Extreme "
                        + "Clipping in PF Analysis is waiting. Turn it off there, or disable that plugin.");
                }
                else
                {
                    turnedOff.Add(other.Name);
                }
            }

            if (turnedOff.Count > 0)
                Notify($"Turned off the animation lock reduction in {string.Join(" and ", turnedOff)}, "
                    + "because Extreme Clipping in PF Analysis is on.");
        }

        private LockRival Look(Other other)
        {
            bool loaded = pluginInterface.InstalledPlugins.Any(p => p.InternalName == other.InternalName && p.IsLoaded);
            return new LockRival(other.Name, loaded, loaded && IsOn(other.InternalName));
        }

        /// <summary>Whether that plugin's lock reduction is on, from the settings file it writes at
        /// every change. Both come switched on, so a file that is missing or unreadable is a yes.</summary>
        private bool IsOn(string internalName)
        {
            var file = SettingsFile(internalName);
            try
            {
                return !File.Exists(file)
                    || (bool?)JObject.Parse(File.ReadAllText(file))[nameof(ClippingSettings.EnableAnimLockComp)] != false;
            }
            catch (Exception e)
            {
                DalamudApi.LogError($"Could not read {internalName}'s settings: {e.Message}");
                return true;
            }
        }

        /// <summary>
        /// Runs that plugin's own "off", which turns its lock reduction off and saves that. It covers
        /// nothing else, and nothing else needs it: their encounter stats only read the lock, and
        /// their status prediction is switched off in the code of both.
        ///
        /// THE STANDALONE PLUGIN'S COMMANDS ARE THESE SAME TWO, and a command belongs to whoever
        /// registered it first. When that was us, its own were refused, and "/extremeclipping off"
        /// would switch this one off instead. So then the same two steps are run on the settings object
        /// it keeps public. That is reflection into Maro's own plugin, and nothing of Dalamud's.
        /// </summary>
        private void TurnOff(Other other)
        {
            if (DalamudApi.CommandManager.Commands.TryGetValue(other.Command, out var info) && info != command)
            {
                DalamudApi.CommandManager.ProcessCommand($"{other.Command} off");
                return;
            }

            // A copy that was unloaded stays in memory until it is collected, and would save its old
            // settings over the live one's. GetPlugin only knows the live one.
            var config = AssemblyLoadContext.All.SelectMany(c => c.Assemblies)
                .Where(a => a.GetName().Name == other.InternalName && pluginInterface.GetPlugin(a) != null)
                .Select(a => a.GetType($"{other.InternalName}.{other.InternalName}")?.GetProperty("Config")?.GetValue(null))
                .FirstOrDefault();

            config?.GetType().GetField(nameof(ClippingSettings.EnableAnimLockComp))?.SetValue(config, false);
            config?.GetType().GetMethod("Save")?.Invoke(config, null);
        }

        // ── Commands ──────────────────────────────────────────────

        /// <summary>Registers whichever of the two commands is free. The standalone plugin has them
        /// while it is loaded, if it was first; they come here when it goes.</summary>
        private void ClaimCommands()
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
                    PrintEcho("Enabled animation lock compensation!");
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

        /// <summary>A line for the player that waits until they are logged in.</summary>
        public static void Notify(string message) => notices.Enqueue(message);

        public static void PrintEcho(string message) => DalamudApi.ChatGui.Print($"[Extreme Clipping] {message}");
        public static void PrintError(string message) => DalamudApi.ChatGui.PrintError($"[Extreme Clipping] {message}");

        public static void PrintLog(string message)
        {
            if (Config.LogToChat)
            {
                if (Config.LogChatType != XivChatType.None)
                {
                    DalamudApi.ChatGui.Print(new XivChatEntry
                    {
                        Message = $"[Extreme Clipping] {message}",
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
            {
                if (DalamudApi.CommandManager.Commands.TryGetValue(name, out var info) && info == command)
                    DalamudApi.CommandManager.RemoveHandler(name);
            }

            Modules.Dispose();
        }
    }
}
