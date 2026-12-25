#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using Dalamud.Interface.ImGuiFileDialog;
using NativeMeter.Logs;

namespace PfPresets
{
    /// <summary>
    /// The parts of Settings &gt; Meter about the logs ACT and IINACT write: what the meter does with them, and getting
    /// them to FFLogs, which works without the meter.
    /// </summary>
    public partial class PluginUI
    {
        private readonly FileDialogManager logFolderDialog = new();

        /// <summary>The logs in the menus, and what they are called there. A new list comes every two seconds, so the names
        /// are made that often and not every frame.</summary>
        private IReadOnlyList<LogFile> logsListed = [];
        private string[] logNames = [];

        /// <summary>The log chosen in either menu, by its path, because its place in it changes. Empty for the newest.</summary>
        private string logChosen = string.Empty;

        private static readonly string[] UploadLabels = { "Live log", "A log file", "Separate fights" };
        private int uploadKind;

        /// <summary>The fights ticked for the upload, by when they started, and the log they are in.</summary>
        private readonly HashSet<DateTime> fightsTicked = new();
        private string fightsLog = string.Empty;

        private LogFile? GrowingLog => logsListed.FirstOrDefault(f => f.Growing);

        /// <summary>Everything under the meter's own rows.</summary>
        private void DrawLogSections()
        {
            Meter!.FfLogs.Look();
            if (!ReferenceEquals(Meter.FfLogs.Files, logsListed))
            {
                logsListed = Meter.FfLogs.Files;
                logNames = logsListed.Select(LogName).ToArray();
            }

            if (Meter.Logs is { } logs)
                DrawLogSettings(logs);
            DrawFfLogsSettings(Meter.FfLogs);
        }

        // ── What the meter does with a log ────────────────────────

        private void DrawLogSettings(ActLogs logs)
        {
            BeginSettingsSection("ACT logs");

            DrawSetting("Use ACT's log while ACT is running", () => config.MeterUseLog,
                v =>
                {
                    config.MeterUseLog = v;
                    Meter!.Apply();
                },
                "ACT and IINACT write a log of everything that happens while you play. With this on, the meter takes its "
                + "numbers from that log and stops reading the game itself, so your computer works them out only once. "
                + "When the log stops, the meter reads the game again.");

            DrawStatusRow(logs.InUse is { } used
                ? $"The numbers come from the log being written now: {Path.GetFileName(used)}."
                : "The meter reads the game itself. " + (GrowingLog is { } growing
                    ? $"A log is being written too: {Path.GetFileName(growing.Path)}."
                    : "No log is being written right now."));

            DrawLogFolderRow();

            if (DrawLogMenu("Log", "The newest logs of ACT and IINACT. The button under this is for the one chosen here.") is { } chosen)
            {
                string result = logs.Result;
                if (DrawButtonRow("Add its battles to the meter",
                        "Puts the battles of this log under History in the Battle Record, each of them once. What is there "
                        + "already stays as it is, and what you have erased does not come back.",
                        logs.Progress is { } done ? $"{(int)(done * 100)}%" : "Add", FontAwesomeIcon.Plus, last: result.Length == 0))
                    logs.Read(chosen);
                if (result.Length > 0)
                    DrawStatusRow(result, last: true);
            }

            EndSettingsSection();
        }

        private void DrawLogFolderRow()
        {
            bool hasFolder = config.MeterLogFolder.Length > 0;
            if (!DrawButtonRow("Another log folder",
                    "The folders of ACT and IINACT are found by themselves. If your logs are somewhere else, choose the "
                    + "folder here. On Linux that is the case when ACT has a Wine prefix of its own."
                    + (hasFolder ? $"\n\nChosen: {config.MeterLogFolder}" : string.Empty),
                    hasFolder ? "Remove" : "Choose", hasFolder ? FontAwesomeIcon.Times : FontAwesomeIcon.FolderOpen))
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

        /// <summary>The menu of logs, or that there are none, which is then the last row. The chosen one, or null.</summary>
        private LogFile? DrawLogMenu(string label, string help)
        {
            if (logsListed.Count == 0)
            {
                DrawStatusRow("There are no logs yet. ACT and IINACT write one while you play.", last: true);
                return null;
            }

            int chosen = 0;
            for (int i = 0; i < logsListed.Count; i++)
                if (logsListed[i].Path == logChosen)
                    chosen = i;
            if (DrawDropdownRow(label, logNames, ref chosen, help))
                logChosen = logsListed[chosen].Path;
            return logsListed[chosen];
        }

        private static string LogName(LogFile file)
        {
            string when = file.Growing ? "Being written now" : file.WrittenUtc.ToLocalTime().ToString("d MMM yyyy, HH:mm", CultureInfo.InvariantCulture);
            return $"{when} ({Math.Max(1, file.Length >> 20)} MB)";
        }

        // ── FFLogs ────────────────────────────────────────────────

        /// <summary>
        /// In the order a player does it: sign in, say what is to go up, look at the report.
        ///
        /// THE FIRST AND THE ACTUAL UPLOAD HAPPEN IN FFLOGS' OWN APP. Its terms allow nothing else, so no password is ever
        /// asked for here, and what its app has not said is not claimed: a sign-in shows only once it has uploaded something.
        /// </summary>
        private void DrawFfLogsSettings(FfLogs fflogs)
        {
            ArchonNews news = fflogs.News;
            BeginSettingsSection("FFLogs");

            bool missing = fflogs.Installed == false;
            if (DrawButtonRow("Sign in",
                    "The Archon App is FFLogs' own app. It does the sign-in and the upload, and PF Analysis only opens it on "
                    + "the right log. You need a free account on fflogs.com.",
                    missing ? "Install first" : "Open Archon", missing ? FontAwesomeIcon.Download : FontAwesomeIcon.SignInAlt))
                fflogs.SignIn();
            DrawStatusRow((missing
                    ? "Get FFLogs' own app, the Archon App, and sign in there once. "
                    : "You do this once, in FFLogs' own app. ")
                + "PF Analysis never sees your password."
                + (news.BeganUtc is { } began ? $" You were signed in when it last uploaded, on {LocalTime(began, "d MMM yyyy")}." : string.Empty));
            if (news.IsAnotherGame)
                DrawStatusRow("Archon is set to another game. Choose Final Fantasy XIV at the top of it.", AccentYellow);

            string result = fflogs.Result;
            bool more = result.Length > 0 || news.Link != null;
            DrawUploadPicker();
            switch (uploadKind)
            {
                case 0: DrawLiveUpload(fflogs, last: !more); break;
                case 1: DrawFileUpload(fflogs, last: !more); break;
                default: DrawFightsUpload(fflogs, last: !more); break;
            }

            if (result.Length > 0)
                DrawStatusRow(result, last: news.Link == null);
            if (news.Link is { } link)
                switch (DrawTwoButtonRow("Report", $"The last one Archon made, on {LocalTime(news.ReportUtc!.Value, "d MMM yyyy, HH:mm")}.",
                            "Open on FFLogs", FontAwesomeIcon.ExternalLinkAlt, "Copy link", FontAwesomeIcon.Copy, last: true))
                {
                    case 1: Dalamud.Utility.Util.OpenLink(link); break;
                    case 2: ImGui.SetClipboardText(link); break;
                }

            EndSettingsSection();
        }

        /// <summary>What is to go up. Over the whole width: the three names don't fit beside a label.</summary>
        private void DrawUploadPicker()
        {
            const float gap = 12f, height = 34f;
            Vector2 min = ImGui.GetCursorScreenPos();
            ImGui.SetCursorScreenPos(min + new Vector2(0f, gap));
            DrawIosSegmented("uploadkind", UploadLabels, ref uploadKind, SettingsContentWidth());
            ImGui.SetCursorScreenPos(min + new Vector2(0f, gap + height));
        }

        private void DrawLiveUpload(FfLogs fflogs, bool last)
        {
            if (GrowingLog is not { } growing)
            {
                DrawStatusRow("Your fights go up while you play. No log is being written right now, so start ACT or IINACT first.", last: last);
                return;
            }

            DrawStatusRow($"Your fights go up while you play. The log being written now is {Path.GetFileName(growing.Path)}.");
            if (DrawButtonRow("Live log to FFLogs", "Opens the Archon App on the folder of that log. Leave it open while you play.",
                    "Start", FontAwesomeIcon.Play, last))
                CopyPath(fflogs.Upload(growing, live: true));
        }

        private const string UploadMenuHelp = "The newest logs of ACT and IINACT.";

        private void DrawFileUpload(FfLogs fflogs, bool last)
        {
            if (!Meter!.Running)
                DrawLogFolderRow();
            if (DrawLogMenu("Log file", UploadMenuHelp) is { } chosen
                && DrawButtonRow("Upload the whole log", "Opens it in the Archon App, with every fight in it.", "Upload", FontAwesomeIcon.Upload, last))
                CopyPath(fflogs.Upload(chosen, live: false));
        }

        private void DrawFightsUpload(FfLogs fflogs, bool last)
        {
            if (!Meter!.Running)
                DrawLogFolderRow();
            if (DrawLogMenu("Log file", UploadMenuHelp) is not { } chosen)
                return;

            if (fightsLog != chosen.Path)
            {
                fightsLog = chosen.Path;
                fightsTicked.Clear();
            }

            if (fflogs.FightsOf(chosen) is not { } duties)
            {
                DrawStatusRow($"Looking for fights: {(int)(fflogs.Progress * 100)}%", last: last);
                return;
            }
            if (duties.Count == 0)
            {
                DrawStatusRow("There are no fights in this log.", last: last);
                return;
            }

            switch (DrawTwoButtonRow("Fights",
                        "Tick the ones that are to go up. Whole duties go by themselves. If you tick only some fights of a "
                        + "duty, Archon asks once more which ones: FFLogs does not take a log with single fights cut out of it.",
                        "All", FontAwesomeIcon.CheckDouble, "None", FontAwesomeIcon.Times))
            {
                case 1: fightsTicked.UnionWith(duties.SelectMany(d => d.Fights).Select(f => f.StartUtc)); break;
                case 2: fightsTicked.Clear(); break;
            }
            DrawFightList(duties);

            if (fightsTicked.Count == 0)
                DrawStatusRow("Tick the fights that are to go up.", last: last);
            else if (DrawButtonRow(fightsTicked.Count == 1 ? "1 fight" : $"{fightsTicked.Count} fights",
                         "Opens them in the Archon App.", "Upload", FontAwesomeIcon.Upload, last))
                CopyPath(fflogs.Upload(chosen, fightsTicked));
        }

        private static void CopyPath(string? path)
        {
            if (path != null)
                ImGui.SetClipboardText(path);
        }

        /// <summary>The duties of a log with their fights under them, the newest first. A duty's box is for all of its fights.</summary>
        private void DrawFightList(IReadOnlyList<LogDuty> duties)
        {
            const float rowH = 32f;
            int rows = duties.Sum(d => d.Fights.Count + 1);
            var size = new Vector2(SettingsContentWidth(), MathF.Min(rows, 8.5f) * rowH);
            ImGui.PushStyleVar(ImGuiStyleVar.ItemSpacing, Vector2.Zero);
            if (ImGui.BeginChild("##fightlist", size, false))
            {
                // Only the rows in view: a log can have hundreds.
                float top = ImGui.GetScrollY() - rowH, bottom = ImGui.GetScrollY() + size.Y;
                int row = 0;
                for (int d = duties.Count - 1; d >= 0; d--)
                {
                    IReadOnlyList<LogFight> fights = duties[d].Fights;
                    float y = row++ * rowH;
                    if (y > top && y < bottom)
                    {
                        int ticked = fights.Count(f => fightsTicked.Contains(f.StartUtc));
                        ImGui.SetCursorPosY(y);
                        if (DrawTickRow($"##duty{d}", rowH, 0f, ticked == 0 ? false : ticked == fights.Count ? true : null,
                                duties[d].Name, LocalTime(fights[0].StartUtc, "d MMM")))
                        {
                            if (ticked == fights.Count)
                                fightsTicked.ExceptWith(fights.Select(f => f.StartUtc));
                            else
                                fightsTicked.UnionWith(fights.Select(f => f.StartUtc));
                        }
                    }
                    for (int i = fights.Count - 1; i >= 0; i--)
                    {
                        y = row++ * rowH;
                        if (y <= top || y >= bottom)
                            continue;
                        LogFight fight = fights[i];
                        ImGui.SetCursorPosY(y);
                        if (DrawTickRow($"##fight{fight.StartUtc.Ticks}", rowH, 26f, fightsTicked.Contains(fight.StartUtc),
                                fight.Boss.Length > 0 ? fight.Boss : "Fight", LocalTime(fight.StartUtc, "HH:mm"),
                                $"{(int)fight.Seconds / 60}:{(int)fight.Seconds % 60:00}", fight.Result)
                            && !fightsTicked.Remove(fight.StartUtc))
                            fightsTicked.Add(fight.StartUtc);
                    }
                }
                ImGui.SetCursorPosY(rows * rowH);
                ImGui.Dummy(Vector2.Zero);
            }
            ImGui.EndChild();
            ImGui.PopStyleVar();
        }

        /// <summary>A line with a box to tick, a name, and when, how long and how it went at the right, each in its own
        /// column. Null is a box that is ticked in part.</summary>
        private bool DrawTickRow(string id, float height, float indent, bool? ticked, string name, string when, string length = "", string result = "")
        {
            const float box = 18f;
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            float width = ImGui.GetContentRegionAvail().X, cy = min.Y + height * 0.5f;

            bool clicked = ImGui.InvisibleButton(id, new Vector2(width, height));
            if (ImGui.IsItemHovered())
            {
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                dl.AddRectFilled(min, min + new Vector2(width, height), ImGui.ColorConvertFloat4ToU32(new Vector4(1, 1, 1, 0.05f)), Radius.Small);
            }

            var at = new Vector2(min.X + 4f + indent, cy - box * 0.5f);
            if (ticked == false)
                dl.AddRect(at, at + new Vector2(box), ImGui.ColorConvertFloat4ToU32(new Vector4(1, 1, 1, 0.3f)), 5f, ImDrawFlags.None, 1.4f);
            else
            {
                dl.AddRectFilled(at, at + new Vector2(box), ImGui.ColorConvertFloat4ToU32(Accent), 5f);
                DrawGlyphAtOn(dl, ticked == true ? FontAwesomeIcon.Check : FontAwesomeIcon.Minus, at + new Vector2(3f), box - 6f, new Vector4(1, 1, 1, 1), UiIconSmall);
            }

            float right = min.X + width - 6f;
            using (UiHelpFont.Push())
            {
                float top = cy - ImGui.GetTextLineHeight() * 0.5f;
                if (result.Length > 0)
                {
                    right -= ImGui.CalcTextSize("Cleared").X;
                    dl.AddText(new Vector2(right, top), ImGui.ColorConvertFloat4ToU32(result == "Cleared" ? Positive : FbSlate400), result);
                    dl.AddText(new Vector2(right - 12f - ImGui.CalcTextSize(length).X, top), ImGui.ColorConvertFloat4ToU32(FbSlate400), length);
                    right -= 24f + ImGui.CalcTextSize("00:00").X;
                }
                right -= ImGui.CalcTextSize(when).X;
                dl.AddText(new Vector2(right, top), ImGui.ColorConvertFloat4ToU32(FbSlate400), when);
            }
            using (UiBodyFont.Push())
            {
                float x = at.X + box + 9f;
                string shown = Truncate(name, right - 10f - x);
                dl.AddText(new Vector2(x, cy - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(new Vector4(1, 1, 1, 1)), shown);
            }
            return clicked;
        }

        /// <summary>A row with two buttons at the right: 1 or 2 for the one that was pressed, else 0.</summary>
        private int DrawTwoButtonRow(string label, string help, string first, FontAwesomeIcon firstIcon, string second, FontAwesomeIcon secondIcon, bool last = false)
        {
            const float gap = 8f;
            float firstW = ImGui.CalcTextSize(first).X + 44f, secondW = ImGui.CalcTextSize(second).X + 44f;
            var row = BeginSettingsRow(label, help, firstW + gap + secondW);
            float x = row.Min.X + row.Width - secondW;
            ImGui.SetCursorScreenPos(new Vector2(x - gap - firstW, row.CentreY - 15f));
            int pressed = DrawIosButton(first, $"##rowbtn{label}1", firstIcon, new Vector2(firstW, 30f), primary: true) ? 1 : 0;
            ImGui.SetCursorScreenPos(new Vector2(x, row.CentreY - 15f));
            if (DrawIosButton(second, $"##rowbtn{label}2", secondIcon, new Vector2(secondW, 30f), primary: false))
                pressed = 2;
            EndSettingsRow(row, last);
            return pressed;
        }

        private static string LocalTime(DateTime utc, string format) => utc.ToLocalTime().ToString(format, CultureInfo.InvariantCulture);
    }
}
#endif
