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
        private IReadOnlyList<LogFile>? logsFrom;
        private string[] logNames = [];

        /// <summary>The log chosen in the menu, by its path, because its place in it changes. Empty for the newest.</summary>
        private string logChosen = string.Empty;

        private static readonly (string Label, TimeSpan Age)[] LogAges =
            { ("1 day", TimeSpan.FromDays(1)), ("1 week", TimeSpan.FromDays(7)), ("1 month", TimeSpan.FromDays(30)), ("3 months", TimeSpan.FromDays(91)) };
        private static readonly string[] LogAgeLabels = LogAges.Select(a => a.Label).ToArray();
        private int logAge = 1;

        /// <summary>Everything under the meter's own rows.</summary>
        private void DrawLogSections()
        {
            FfLogs fflogs = Meter!.FfLogs;
            fflogs.Look();
            if (!ReferenceEquals(fflogs.Files, logsFrom))
            {
                logsFrom = fflogs.Files;
                logsListed = fflogs.Files.Take(30).ToList();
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

            bool missing = fflogs.Installed == false && fflogs.CanInstall;
            string? link = fflogs.News.Link;
            bool otherGame = fflogs.News.IsAnotherGame;
            // A run's upload has its card to say how it goes; this row is for the app.
            UploadJob? job = fflogs.Job is { } j && j.FromUtc == default ? j : null;
            bool failed = job is { Step: UploadStep.Failed };
            if (DrawButtonRow("Account", "You sign in once, in FFLogs' own uploader. PF Analysis never sees your password.",
                    job is { Busy: true } ? job.Says : missing ? "Set up" : "Open", missing ? FontAwesomeIcon.ArrowDown : FontAwesomeIcon.SignInAlt,
                    last: link == null && !otherGame && !failed) && fflogs.Job is not { Busy: true })
            {
                if (missing)
                    fflogs.Install();
                else
                    fflogs.OpenApp();
            }
            if (failed)
                DrawStatusRow(job!.Error, Negative, last: link == null && !otherGame);
            if (otherGame)
                DrawStatusRow("The uploader is set to another game.", AccentYellow, last: link == null);
            if (link != null && DrawButtonRow("Last report", string.Empty, "Open", FontAwesomeIcon.ExternalLinkAlt, last: true))
                Dalamud.Utility.Util.OpenLink(link);
            EndSettingsSection();
        }

        private void DrawLogSettings()
        {
            BeginSettingsSection("Logs");
            if (Meter!.Running)
                DrawOwnLogRow();
            ActLogs? logs = Meter.Logs;
            bool older = logs != null && logsListed.Count > 0;
            DrawLogFolderRow(last: !older && logsListed.Count == 0);
            if (logsListed.Count > 0)
                DrawClearLogsRows(last: !older);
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

        private string? ownLogFolder;

        private void DrawOwnLogRow()
        {
            ownLogFolder ??= LogFolders.OurFolder(pluginInterface.GetPluginConfigDirectory());
            DrawSetting("Write a combat log", () => config.MeterWriteLog,
                v =>
                {
                    config.MeterWriteLog = v;
                    Meter!.Apply();
                },
                "Writes the file ACT would write, without needing ACT. Nothing is written in PvP. These logs aren't for FFLogs.");
            // Not behind the info button: whoever turns this on should have read it.
            DrawStatusRow($"The file holds every fight and the chat you see, private messages too. It stays on this computer, in {ownLogFolder}");
            if (Meter!.OwnLogProblem is { } problem)
                DrawStatusRow($"No log is being written: {problem}.", Negative);
        }

        /// <summary>ACT and IINACT keep every log, and an evening is a few hundred megabytes.</summary>
        private void DrawClearLogsRows(bool last)
        {
            FfLogs fflogs = Meter!.FfLogs;
            DrawDropdownRow("Clear logs older than", LogAgeLabels, ref logAge, string.Empty);
            (string label, TimeSpan age) = LogAges[logAge];
            (int count, long bytes) = fflogs.OlderThan(age);
            string size = bytes >= 1L << 30 ? $"{(bytes / (double)(1L << 30)).ToString("0.0", CultureInfo.InvariantCulture)} GB" : $"{Math.Max(1, bytes >> 20)} MB";
            string logs = count == 1 ? "1 log" : $"{count} logs";
            if (DrawButtonRow(count == 0 ? "Nothing to clear" : $"{logs}, {size}", string.Empty, "Clear", FontAwesomeIcon.TrashAlt, last) && count > 0)
                AskConfirm("Clear old logs", $"Delete {logs} older than {label}?", "Delete", () => fflogs.DeleteOlderThan(age),
                    detail: "Your fights stay. The ones in these logs can't be uploaded any more.");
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
