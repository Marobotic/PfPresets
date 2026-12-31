#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Numerics;
using System.Threading.Tasks;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using NativeMeter.Analysis;
using NativeMeter.Logs;

namespace PfPresets
{
    /// <summary>
    /// How the player did, in Battle History: a grade for every pull and for the run, and under it what went wrong, with
    /// when it was and what to do instead. What there is to say is worked out by NativeMeter/Analysis.
    ///
    /// AND HOW THE OTHERS DID, for whoever is pressed in the party's list (Maro, 2026-12-29). All of it is worked out and kept on
    /// this computer: nothing of it is sent anywhere.
    /// </summary>
    public partial class PluginUI
    {
        /// <summary>0 for the party, 1 for one player's page: see PluginUI.FightPlayer.cs.</summary>
        private int fightView;

        /// <summary>The run whose reports these are, one for each pull. Asked for again when there are more of them.</summary>
        private (DateTime Run, int Pulls, long Version, string Who, string Boss, bool Loaded) analysisOf;
        /// <summary>The player's own, and those of whoever is looked at.</summary>
        private PullReport?[] analysisMine = Array.Empty<PullReport?>(), analysisPulls = Array.Empty<PullReport?>();

        /// <summary>Who is looked at, by name. Empty for the player.</summary>
        private string fightWho = string.Empty;
        private Task<IReadOnlyList<PullReport>[]>? analysisParty;
        private (DateTime Run, long Version) analysisPartyOf;
        private IReadOnlyList<RunFinding> analysisRun = Array.Empty<RunFinding>();
        private IReadOnlyList<Check> analysisChecks = Array.Empty<Check>();
        private double? analysisUptime;

        /// <summary>For the list, which asks for every card in every frame.</summary>
        private readonly Dictionary<(DateTime, DateTime), string> gradesOfRuns = new();
        private long gradesOfRunsVersion = -1;

        private double? RunUptime(DateTime from, DateTime to) => Grades.Run(Meter?.ReportsOf(from, to) ?? Array.Empty<PullReport>());

        private string GradeOfRun(FightRun run)
        {
            long version = Meter?.ReportsVersion ?? 0;
            if (gradesOfRunsVersion != version)
            {
                gradesOfRuns.Clear();
                gradesOfRunsVersion = version;
            }
            var key = (run.StartUtc, run.EndUtc);
            if (!gradesOfRuns.TryGetValue(key, out string? grade))
                gradesOfRuns[key] = grade = Grades.Of(RunUptime(run.StartUtc, run.EndUtc));
            return grade;
        }

        private void ReadAnalysis(FightRun run)
        {
            long version = Meter?.ReportsVersion ?? 0;
            if (fightWho.Length > 0 && analysisPartyOf != (run.StartUtc, version))
            {
                analysisPartyOf = (run.StartUtc, version);
                analysisParty = Meter?.Reports is { } store
                    ? Task.WhenAll((Meter.ReportsOf(run.StartUtc.AddSeconds(-30), run.EndUtc.AddSeconds(30))).Select(store.PartyOf)) : null;
            }
            bool loaded = fightWho.Length > 0 && analysisParty is { IsCompletedSuccessfully: true };
            if (fightWho.Length > 0 && !loaded && analysisOf.Run == run.StartUtc && analysisOf.Who == fightWho)
                return; // what there was until then
            var from = (run.StartUtc, run.Pulls.Count, version, fightWho, fightBoss, loaded);
            if (analysisOf == from)
                return;
            analysisOf = from;
            var reports = (Meter?.ReportsOf(run.StartUtc, run.EndUtc) ?? Array.Empty<PullReport>()).ToList();
            bool outside = fightOutside is { } shownNow && ReferenceEquals(shownNow.Run, run);
            if (outside)
            {
                analysisMine = fightOutside!.Reports.Cast<PullReport?>().ToArray();
                analysisPulls = fightWho.Length == 0 ? analysisMine : fightOutside.Others.Select(there => there.FirstOrDefault(r => r.Who == fightWho)).ToArray();
            }
            else analysisMine = run.Pulls.Select(pull => reports
                .Select(r => (Report: r, Shared: Math.Min(r.EndUtc.Ticks, pull.StartUtc.AddSeconds(pull.Seconds).Ticks) - Math.Max(r.StartUtc.Ticks, pull.StartUtc.Ticks)))
                .Where(r => r.Shared > 0).OrderByDescending(r => r.Shared).FirstOrDefault().Report).ToArray();
            if (!outside)
                analysisPulls = fightWho.Length == 0 ? analysisMine
                : analysisMine.Select(mine => mine == null || !loaded ? null
                    : analysisParty!.Result.SelectMany(p => p).FirstOrDefault(r => r.Who == fightWho && r.StartUtc == mine.StartUtc)).ToArray();
            // The whole raid is that of the boss that was chosen.
            var shown = PullsShown(run);
            PullReport?[] raid = analysisPulls.Select((r, i) => shown.Contains(i) ? r : null).ToArray();
            analysisRun = RunFindings.Of(raid);
            analysisChecks = RunFindings.Checks(raid);
            snippetsOf.Clear(); // they may have been judged again
            analysisUptime = Grades.Run(raid.OfType<PullReport>());
        }

        /// <summary>Opens Battle History at how the player did in the run of this time.</summary>
        private void OpenAnalysis(DateTime from, DateTime to)
        {
            if (Meter == null || Fights == null)
                return;
            (isMainWindowVisible, activeTab) = (true, MainTab.Fights);
            ReadFightRuns(Fights.FfLogs);
            if (fightRuns.Find(r => FightRuns.Overlap(r.StartUtc, r.EndUtc, from, to)) is not { } run)
                return;
            OpenRun(run);
            fightView = 1; // the question was how they did
        }

        private void OpenRun(FightRun run)
        {
            // While it goes on, the pull that has just ended is what somebody wants to see.
            (fightOpen, fightPull, fightView, fightWho, fightBoss) = (run.StartUtc, IsNow(run) ? run.Pulls.Count - 1 : run.Best, 0, string.Empty, string.Empty);
            fightPulls = (run.StartUtc, run.Pulls.Count);
            (fightAll, fightPhase, rotationFitTo, fightOutside, clearOpening, fightReturn) = (false, -1, RotationOpens(0), null, null, null);
        }

        private void DrawAnalysisNote(string text, float width)
        {
            FightTextAt(ImGui.GetWindowDrawList(), UiPlainFont, text, Dim, ImGui.GetCursorScreenPos() + new Vector2(width * 0.5f, 26f), centred: true);
            ImGui.Dummy(new Vector2(width, 72f));
        }

        private string NoReport() => fightWho.Length == 0 ? "This pull was too short to say anything about."
            : analysisParty is { IsCompleted: false } || TeamReading ? "Reading..." : TeamError is { Length: > 0 } why ? why : $"There is nothing about {fightWho} in this pull.";

        // ── Fights from before ────────────────────────────────────

        private DateTime oldFightsNext;

        /// <summary>
        /// Has runs judged that never were, or that an older version judged, out of their logs: the one that is open first, then
        /// those on the page of the list. Never in a fight, and in a duty only the one that is open.
        /// </summary>
        private void JudgeOldFights(FfLogs fflogs)
        {
            if (Meter?.OldPulls is not { Reading: null } old || Meter.Reports is not { Written.IsCompleted: true } || Meter.Logs?.Progress != null
                || Fights!.Fighting || DateTime.UtcNow < oldFightsNext)
                return;
            oldFightsNext = DateTime.UtcNow.AddSeconds(0.25);
            IEnumerable<FightRun> wanted = fightOpen is { } open ? fightRuns.Where(r => r.StartUtc == open) : Fights.Here == 0 ? RunsOnPage() : Array.Empty<FightRun>();
            foreach (FightRun run in wanted)
            {
                // The log may have been begun anew in the middle of it.
                List<LogFile> files = run.Pulls.Select(p => fflogs.LogOf(p.StartUtc, p.StartUtc.AddSeconds(p.Seconds), run.Character)).OfType<LogFile>().Distinct().ToList();
                if (!old.Needs(run, files))
                    continue;
                old.Read(run, files);
                return;
            }
        }

        private static string UptimeText(double uptime) => $"{uptime.ToString("0.0", CultureInfo.InvariantCulture)}%";

        /// <summary>Gold for an S, green for an A, and red from where it hurts.</summary>
        private static Vector4 GradeColour(string grade) => grade switch
        {
            "S+" or "S" => GradeGold,
            "A+" or "A" => Positive,
            "B" => GradeBlue,
            "C" => AccentYellow,
            "D" or "F" => DeathRed,
            _ => Dim,
        };
        private static readonly Vector4 GradeGold = ColorFromHex("#ffd60a"), GradeBlue = ColorFromHex("#64b5ff");
    }
}
#endif
