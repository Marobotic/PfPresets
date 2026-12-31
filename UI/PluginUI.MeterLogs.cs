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

        /// <summary>After how many days old logs go. 0 is never.</summary>
        private static readonly (string Label, int Days)[] LogAges =
            { ("After 1 week", 7), ("After 2 weeks", 14), ("After 1 month", 30), ("After 3 months", 91), ("After 6 months", 182), ("After 1 year", 365), ("Keep all", 0) };
        private static readonly string[] LogAgeLabels = LogAges.Select(a => a.Label).ToArray();

        /// <summary>In the order of <see cref="LiveLogs"/>.</summary>
        private static readonly string[] LiveLogChoices = { "Ask me", "Always for high-end duties", "Never" };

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

            if (config.BattleHistory)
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
            int live = (int)config.FightsLive;
            if (DrawDropdownRow("Live log (Alpha)", LiveLogChoices, ref live, "High-end duties are the ones FFLogs ranks: savage, extreme, unreal, ultimate, chaotic and criterion. All others are left alone."))
            {
                if (config.FightsLive == LiveLogs.Never)
                    AskAlpha("live logs", () => config.FightsLive = (LiveLogs)live);
                else
                {
                    config.FightsLive = (LiveLogs)live;
                    config.Save();
                }
            }
            DrawAlphaSetting("Show how each pull went", () => config.FightsShowPull, v => config.FightsShowPull = v, "A small card with your mark, as soon as the pull is over.");
            DrawAlphaSetting("Ask to read my analysis after", () => config.FightsAskAnalysis, v => config.FightsAskAnalysis = v, string.Empty);
            DrawAlphaSetting("Ask to upload after", () => config.FightsAskUpload, v => config.FightsAskUpload = v, string.Empty);

            bool missing = fflogs.Installed == false && fflogs.CanInstall;
            string? link = fflogs.News.Link;
            bool otherGame = fflogs.News.IsAnotherGame;
            // A run's upload has its card to say how it goes; this row is for the app.
            UploadJob? job = fflogs.Job is { } j && j.FromUtc == default ? j : null;
            bool failed = job is { Step: UploadStep.Failed };
            if (DrawButtonRow("Account", "You log in once, in Archon, FFLogs' own uploader. PF Analysis never sees your password.",
                    job is { Busy: true } ? job.Says : missing ? "Install Archon" : fflogs.Setup == ArchonSetup.LogIn ? "Log in" : "Open", missing ? FontAwesomeIcon.ArrowDown : FontAwesomeIcon.SignInAlt,
                    last: link == null && !otherGame && !failed) && fflogs.Job is not { Busy: true })
            {
                if (missing)
                    fflogs.Install();
                else if (fflogs.Setup == ArchonSetup.LogIn)
                    fflogs.LogIn();
                else
                    fflogs.OpenApp();
            }
            if (failed)
                DrawStatusRow(job!.Error, Negative, last: link == null && !otherGame);
            if (otherGame)
                DrawStatusRow("The uploader is set to another game.", AccentYellow, last: link == null);
            if (link != null && DrawButtonRow("Last report", string.Empty, "Open", FontAwesomeIcon.ExternalLinkAlt, last: true))
                NativeMeter.Logs.Links.Go(link);
            EndSettingsSection();
        }

        private void DrawLogSettings()
        {
            BeginSettingsSection("Logs");
            if (Meter!.Running)
                DrawOwnLogRow();
            ActLogs? logs = Meter.Logs;
            bool older = logs != null && logsListed.Count > 0;
            DrawLogFolderRow(last: false);
            DrawOldLogsRows(last: !older);
            if (older)
            {
                LogFile chosen = DrawLogMenu();
                string result = logs!.Result;
                if (DrawButtonRow("Add its fights", "And grades their pulls. Fights you already have stay as they are.",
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
            DrawAlphaSetting("Write a combat log", () => config.MeterWriteLog,
                v =>
                {
                    config.MeterWriteLog = v;
                    Meter!.Apply();
                },
                "Writes the file ACT would write, without needing ACT. Nothing is written in PvP. A run that goes live is written even while this is off.");
            // Not behind the info button: whoever turns this on should have read it.
            DrawStatusRow($"The file holds every fight and the chat you see, private messages too. It stays on this computer, in {ownLogFolder}");
            if (Meter!.OwnLogProblem is { } problem)
                DrawStatusRow($"No log is being written: {problem}.", Negative);
        }

        /// <summary>
        /// A log is a few hundred megabytes an evening. Ours go by themselves; ACT's and IINACT's belong to those programs and
        /// only go when the player says so. The reports of the pulls stay.
        /// </summary>
        private void DrawOldLogsRows(bool last)
        {
            int chosen = Math.Max(0, Array.FindIndex(LogAges, a => a.Days == config.MeterKeepLogDays));
            if (DrawDropdownRow("Delete old logs", LogAgeLabels, ref chosen, "Your fights and their analysis stay. Fights whose log is deleted can't be uploaded to FFLogs any more."))
            {
                config.MeterKeepLogDays = LogAges[chosen].Days;
                config.Save();
            }
            if (config.MeterKeepLogDays == 0)
                return;

            FfLogs fflogs = Meter!.FfLogs;
            DrawAlphaSetting("Also ACT's and IINACT's logs", () => config.MeterDeleteOtherLogs, v => config.MeterDeleteOtherLogs = v,
                "Off, only the logs PF Analysis has written are deleted by themselves.");
            TimeSpan age = TimeSpan.FromDays(config.MeterKeepLogDays);
            (int count, long bytes) = fflogs.OlderThan(age);
            string size = bytes >= 1L << 30 ? $"{(bytes / (double)(1L << 30)).ToString("0.0", CultureInfo.InvariantCulture)} GB" : $"{Math.Max(1, bytes >> 20)} MB";
            string logs = count == 1 ? "1 log" : $"{count} logs", older = LogAges[chosen].Label["After ".Length..];
            if (DrawButtonRow(count == 0 ? $"No log is older than {older}" : $"{logs} older than {older}, {size}", string.Empty, "Clear", FontAwesomeIcon.TrashAlt, last) && count > 0)
                AskConfirm("Clear old logs", $"Delete {logs} older than {older}?", "Delete", () => fflogs.DeleteOlderThan(age),
                    detail: "ACT's and IINACT's too. Your fights stay. The ones in these logs can't be uploaded any more.");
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
