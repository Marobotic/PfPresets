#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using Dalamud.Interface.ImGuiFileDialog;
using NativeMeter.Logs;

namespace PfPresets
{
    /// <summary>
    /// The parts of Settings &gt; Meter about the logs ACT and IINACT write. Runs themselves, and sending them to FFLogs, are
    /// in the Fights tab.
    /// </summary>
    public partial class PluginUI
    {
        private readonly FileDialogManager logFolderDialog = new();

        /// <summary>The logs in the menu, and what they are called there. A new list comes every two seconds, so the names
        /// are made that often and not every frame.</summary>
        private IReadOnlyList<LogFile> logsListed = [];
        private string[] logNames = [];

        /// <summary>The log chosen in the menu, by its path, because its place in it changes. Empty for the newest.</summary>
        private string logChosen = string.Empty;

        /// <summary>What <see cref="FfLogs.Result"/> says is about the sign-in, and not about a run.</summary>
        private bool signInSaid;

        /// <summary>Everything under the meter's own rows.</summary>
        private void DrawLogSections()
        {
            FfLogs fflogs = Meter!.FfLogs;
            fflogs.Look();
            if (!ReferenceEquals(fflogs.Files, logsListed))
            {
                logsListed = fflogs.Files;
                logNames = logsListed.Select(LogName).ToArray();
            }

            DrawFfLogsSettings(fflogs);
            DrawLogSettings();
        }

        /// <summary>
        /// THE SIGN-IN AND THE UPLOAD HAPPEN IN FFLOGS' OWN APP. Its terms allow nothing else, so no password is ever asked
        /// for here.
        /// </summary>
        private void DrawFfLogsSettings(FfLogs fflogs)
        {
            BeginSettingsSection("FFLogs");
            DrawSetting("Ask to go live", () => config.FightsAskLive, v => config.FightsAskLive = v, string.Empty);
            DrawSetting("Ask to upload after", () => config.FightsAskUpload, v => config.FightsAskUpload = v, string.Empty);

            bool missing = fflogs.Installed == false;
            string? link = fflogs.News.Link;
            bool otherGame = fflogs.News.IsAnotherGame;
            string result = signInSaid ? fflogs.Result : string.Empty;
            if (DrawButtonRow("Account", "You sign in once, in FFLogs' own Archon App. PF Analysis never sees your password.",
                    missing ? "Get Archon" : "Open Archon", missing ? FontAwesomeIcon.Download : FontAwesomeIcon.SignInAlt,
                    last: link == null && !otherGame && result.Length == 0))
            {
                signInSaid = true;
                fflogs.SignIn();
            }
            if (result.Length > 0)
                DrawStatusRow(result, last: link == null && !otherGame);
            if (otherGame)
                DrawStatusRow("Archon is set to another game.", AccentYellow, last: link == null);
            if (link != null && DrawButtonRow("Last report", string.Empty, "Open", FontAwesomeIcon.ExternalLinkAlt, last: true))
                Dalamud.Utility.Util.OpenLink(link);
            EndSettingsSection();
        }

        private void DrawLogSettings()
        {
            BeginSettingsSection("Logs");
            ActLogs? logs = Meter!.Logs;
            bool older = logs != null && logsListed.Count > 0;
            DrawLogFolderRow(last: !older);
            if (older)
            {
                LogFile chosen = DrawLogMenu();
                string result = logs!.Result;
                if (DrawButtonRow("Add its fights", "Fights you already have stay as they are.",
                        logs.Progress is { } done ? $"{(int)(done * 100)}%" : "Add", FontAwesomeIcon.Plus, last: result.Length == 0))
                    logs.Read(chosen);
                if (result.Length > 0)
                    DrawStatusRow(result, last: true);
            }
            EndSettingsSection();
        }

        private void DrawLogFolderRow(bool last)
        {
            bool hasFolder = config.MeterLogFolder.Length > 0;
            if (!DrawButtonRow("Folder", hasFolder ? config.MeterLogFolder : "ACT's and IINACT's own folders are found by themselves.",
                    hasFolder ? "Reset" : "Automatic", hasFolder ? FontAwesomeIcon.Times : FontAwesomeIcon.FolderOpen, last))
                return;

            if (hasFolder)
                SetLogFolder(string.Empty);
            else
                logFolderDialog.OpenFolderDialog("The folder with your logs", (ok, path) =>
                {
                    if (ok)
                        SetLogFolder(path);
                }, Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments));
        }

        private void SetLogFolder(string folder)
        {
            config.MeterLogFolder = folder;
            config.Save();
            Meter?.Apply();
        }

        private LogFile DrawLogMenu()
        {
            int chosen = 0;
            for (int i = 0; i < logsListed.Count; i++)
                if (logsListed[i].Path == logChosen)
                    chosen = i;
            if (DrawDropdownRow("Older log", logNames, ref chosen, string.Empty))
                logChosen = logsListed[chosen].Path;
            return logsListed[chosen];
        }

        private static string LogName(LogFile file)
        {
            string when = file.Growing ? "Now" : file.WrittenUtc.ToLocalTime().ToString("d MMM, HH:mm", CultureInfo.InvariantCulture);
            return $"{when} ({Math.Max(1, file.Length >> 20)} MB)";
        }
    }
}
#endif
