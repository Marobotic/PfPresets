#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using Dalamud.Interface.ImGuiFileDialog;
using NativeMeter.Logs;

namespace PfPresets
{
    /// <summary>The part of Settings &gt; Meter about the logs ACT and IINACT write.</summary>
    public partial class PluginUI
    {
        private readonly FileDialogManager logFolderDialog = new();

        /// <summary>The logs in the menu, and what it calls them. The meter looks every two seconds and gives a new list
        /// each time, so the names are made that often and not every frame.</summary>
        private IReadOnlyList<LogFile> logsListed = [];
        private string[] logNames = [];

        /// <summary>The log chosen in the menu, by its path, because its place in it changes. Empty for the newest.</summary>
        private string logChosen = string.Empty;

        /// <summary>
        /// Who the numbers come from, and what there is to do with a log. Only while the meter is up: it reads them.
        /// </summary>
        private void DrawLogSettings()
        {
            if (Meter?.Logs is not { } logs)
                return;

            if (!ReferenceEquals(logs.Files, logsListed))
            {
                logsListed = logs.Files;
                logNames = logsListed.Select(LogName).ToArray();
            }
            LogFile? growing = logsListed.FirstOrDefault(f => f.Growing);

            BeginSettingsSection("ACT logs");

            DrawSetting("Use ACT's log while ACT is running", () => config.MeterUseLog,
                v =>
                {
                    config.MeterUseLog = v;
                    Meter.Apply();
                },
                "ACT and IINACT write a log of everything that happens while you play. With this on, the meter takes its "
                + "numbers from that log and stops reading the game itself, so your computer works them out only once. "
                + "When the log stops, the meter reads the game again.");

            DrawStatusRow(logs.InUse is { } used
                ? $"The numbers come from the log being written now: {Path.GetFileName(used)}."
                : "The meter reads the game itself. " + (growing != null
                    ? $"A log is being written too: {Path.GetFileName(growing.Path)}."
                    : "No log is being written right now."));

            bool hasFolder = config.MeterLogFolder.Length > 0;
            if (DrawButtonRow("Another log folder",
                    "The folders of ACT and IINACT are found by themselves. If your logs are somewhere else, choose the "
                    + "folder here. On Linux that is the case when ACT has a Wine prefix of its own."
                    + (hasFolder ? $"\n\nChosen: {config.MeterLogFolder}" : string.Empty),
                    hasFolder ? "Remove" : "Choose", hasFolder ? FontAwesomeIcon.Times : FontAwesomeIcon.FolderOpen))
            {
                if (hasFolder)
                    SetLogFolder(string.Empty);
                else
                    logFolderDialog.OpenFolderDialog("The folder with your logs", (ok, path) =>
                    {
                        if (ok)
                            SetLogFolder(path);
                    }, Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments));
            }

            if (logsListed.Count == 0)
                DrawStatusRow("There are no logs yet. ACT and IINACT write one while you play.", last: true);
            else
                DrawChosenLog(logs, growing);

            EndSettingsSection();
        }

        private void DrawChosenLog(ActLogs logs, LogFile? growing)
        {
            int chosen = 0;
            for (int i = 0; i < logsListed.Count; i++)
                if (logsListed[i].Path == logChosen)
                    chosen = i;
            if (DrawDropdownRow("Log", logNames, ref chosen,
                    "The newest logs of ACT and IINACT. The buttons under this are for the one chosen here."))
                logChosen = logsListed[chosen].Path;

            if (DrawButtonRow("Add its battles to the meter",
                    "Puts the battles of this log under History in the Battle Record, each of them once. What is there "
                    + "already stays as it is, and what you have erased does not come back.",
                    logs.Progress is { } done ? $"{(int)(done * 100)}%" : "Add", FontAwesomeIcon.Plus))
                logs.Read(logsListed[chosen]);

            string result = logs.Result;
            if (DrawButtonRow("Upload to FFLogs",
                    "Opens this log in the Archon App, which is FFLogs' own uploader. You sign in there and not here. "
                    + "If you don't have it yet, its download page opens.",
                    "Upload", FontAwesomeIcon.Upload, last: growing == null && result.Length == 0))
                ImGui.SetClipboardText(logs.Upload(logsListed[chosen], live: false));

            if (growing != null && DrawButtonRow("Live log to FFLogs",
                    "Opens the Archon App on the log being written now, so your fights go to FFLogs while you play.",
                    "Start", FontAwesomeIcon.Play, last: result.Length == 0))
                ImGui.SetClipboardText(logs.Upload(growing, live: true));

            if (result.Length > 0)
                DrawStatusRow(result, last: true);
        }

        private void SetLogFolder(string folder)
        {
            config.MeterLogFolder = folder;
            config.Save();
            Meter?.Apply();
        }

        private static string LogName(LogFile file)
        {
            string when = file.Growing ? "Being written now" : file.WrittenUtc.ToLocalTime().ToString("d MMM yyyy, HH:mm", CultureInfo.InvariantCulture);
            return $"{when} ({Math.Max(1, file.Length >> 20)} MB)";
        }
    }
}
#endif
