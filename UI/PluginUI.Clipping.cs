#if PFP_RATINGS
using System;
using System.Linq;
using Dalamud.Bindings.ImGui;
using Dalamud.Game.Text;
using Dalamud.Interface;
using PfPresets.Clipping;

namespace PfPresets
{
    /// <summary>
    /// The Extreme Clipping page: what the standalone plugin had on its Overview and Settings tabs,
    /// as rows of this plugin's own.
    /// </summary>
    public partial class PluginUI
    {
        private const string ClippingPageLabel = "Extreme Clipping";

        private static readonly XivChatType[] ClippingChatTypes = Enum.GetValues<XivChatType>();
        private static readonly string[] ClippingChatLabels = ClippingChatTypes.Select(t => t.ToString()).ToArray();

        /// <summary>Set while the ping is being dragged, so the file is written once when the mouse
        /// is let go rather than once per frame of it.</summary>
        private bool clippingPingDirty;

        /// <summary>What /xclip does: opens Settings on this page, or closes the window when that is
        /// what it is already showing.</summary>
        internal void ToggleClippingSettings()
        {
            int page = SettingsPages().FindIndex(p => p.Label == ClippingPageLabel);
            bool showing = isMainWindowVisible && activeTab == MainTab.Settings && settingsPage == page;

            isMainWindowVisible = !showing;
            activeTab = MainTab.Settings;
            settingsPage = page;
        }

        private void DrawClippingSettings()
        {
            if (config.ExtremeClipping is not { } clip)
                return;

            BeginSettingsSection("Extreme Clipping");

            string problem = clip.EnableAnimLockComp ? ExtremeClipping.Problem : string.Empty;
            DrawAlphaSetting("Use Extreme Clipping", () => clip.EnableAnimLockComp,
                v => clip.EnableAnimLockComp = v,
                "Takes the lag out of the lock after each action, so weaving works as if your ping "
                + $"were {clip.SimulatedPingMs} ms. Off turns all of it off: nothing of it runs in the "
                + "game. Only one plugin can change that lock, so switching this on turns NoClippy and "
                + "the separate Extreme Clipping plugin off. To go back to one of them, switch this off "
                + "and turn it on again in the plugin installer.",
                last: problem.Length == 0, feature: "Extreme Clipping");

            if (problem.Length > 0)
                DrawStatusRow(problem, last: true);

            EndSettingsSection();

            // Nothing below does anything while it is off.
            if (!clip.EnableAnimLockComp)
                return;

            BeginSettingsSection("Animation lock");

            int ping = clip.SimulatedPingMs;
            if (DrawDragRow("Simulated ping", ref ping, AnimationLock.MinSimulatedPingMs,
                    AnimationLock.MaxSimulatedPingMs, "ms",
                    "How much latency to simulate for animation lock. Default is "
                    + $"{AnimationLock.DefaultSimulatedPingMs} ms. Drag across the number, or "
                    + "double-click to type one."))
            {
                clip.SimulatedPingMs = ping;
                clippingPingDirty = true;
            }

            if (clippingPingDirty && !ImGui.IsMouseDown(ImGuiMouseButton.Left))
            {
                clippingPingDirty = false;
                config.Save();
            }

            if (DrawButtonRow("Reset simulated ping",
                    $"Set back to the default of {AnimationLock.DefaultSimulatedPingMs} ms.",
                    "Reset", FontAwesomeIcon.Undo))
            {
                clip.SimulatedPingMs = AnimationLock.DefaultSimulatedPingMs;
                config.Save();
            }

            DrawSetting("Log adjustments", () => clip.EnableLogging, v => clip.EnableLogging = v,
                "Logs every animation lock adjustment.");

            DrawSetting("Dry run", () => Modules.AnimationLock.IsDryRunEnabled,
                v => Modules.AnimationLock.IsDryRunEnabled = v,
                "Still logs and performs the calculations, but overwrites nothing in the game. Turns "
                + "itself on for the session when XivAlexander seems to be changing the lock too.");

            DrawStatusRow($"Reduced a total of {TimeSpan.FromSeconds(clip.TotalAnimationLockReduction):d\\:hh\\:mm\\:ss} "
                + $"from {clip.TotalActionsReduced} actions. Based on NoClippy by UnknownX.", last: true);

            EndSettingsSection();

            BeginSettingsSection("Encounter stats");

            DrawSetting("Encounter stats", () => clip.EnableEncounterStats, v => clip.EnableEncounterStats = v,
                "Tracks clips and wasted GCD time while in combat, and logs the total afterwards.",
                last: !clip.EnableEncounterStats);

            if (clip.EnableEncounterStats)
                DrawSetting("Log each clip", () => clip.EnableEncounterStatsLogging,
                    v => clip.EnableEncounterStatsLogging = v,
                    "Logs individual encounter clips and wasted GCD time.", last: true);

            EndSettingsSection();

            BeginSettingsSection("Logging");

            DrawSetting("Output to chat log", () => clip.LogToChat, v => clip.LogToChat = v,
                "Sends logging to the chat log. Off keeps it out of your chat.",
                last: !clip.LogToChat);

            if (clip.LogToChat)
                DrawChoiceSetting("Log chat type", ClippingChatLabels,
                    () => Array.IndexOf(ClippingChatTypes, clip.LogChatType),
                    v => clip.LogChatType = ClippingChatTypes[v],
                    "Overrides the default Dalamud chat channel.", last: true);

            EndSettingsSection();
        }
    }
}
#endif
