#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Linq;
using System.Numerics;
using System.Threading.Tasks;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using NativeMeter.Analysis;
using NativeMeter.Data;
using NativeMeter.Logs;

namespace PfPresets
{
    /// <summary>A clear from the Clears page, opened in Battle History's own pages.</summary>
    public partial class PluginUI
    {
        internal ClearLogs? ClearLogs { get; set; }

        /// <summary>A clear that isn't in the player's own history, read from its FFLogs report: everybody in it, as in a run of one's own.</summary>
        /// <param name="Report">Of whoever's clear was pressed, with everybody's mark.</param>
        /// <param name="Reports">For each pull.</param>
        /// <param name="Alone">Nothing is known of the others in it: there is no party to go back to.</param>
        private sealed record ShownClear(FightRun Run, IReadOnlyList<PullReport> Reports, IReadOnlyList<PullReport> Others, MeterSnapshot? Fight, IReadOnlyList<string> Links, bool Alone = false);

        private ShownClear? fightOutside;
        /// <summary>One that is being read, and whose.</summary>
        private (AchievementPost Post, Task<ReadClear?> Load)? clearOpening;
        /// <summary>Where Back leads, when a run was opened from somewhere else.</summary>
        private MainTab? fightReturn;

        /// <summary>The player's own run of that clear, when they were in it.</summary>
        private FightRun? OwnRunOf(AchievementPost post)
        {
            if (Meter == null || Fights == null)
                return null;
            DateTime at = DateTime.SpecifyKind(post.ClearedAt, DateTimeKind.Utc);
            FightRun? run = fightRuns.Find(r => r.Cleared && Math.Abs((r.EndUtc - at).TotalMinutes) < 2.5);
            if (run == null)
                return null;
            // Somebody else's clear at the same minute is somebody else's.
            if (IsSelf(post.Identity) || post.With.Any(w => IsSelf(w.Identity)))
                return run;
            return Meter.ReportsOf(run.StartUtc, run.EndUtc).Any(r => r.Party.Any(m => m.Name == post.Name || post.With.Any(w => w.Name == m.Name))) ? run : null;
        }

        private bool CanOpenClear(AchievementPost post) => config.BattleHistory && (post.Logged && ClearLogs != null && Meter?.Running == true || OwnRunOf(post) != null);

        private void OpenClear(AchievementPost post)
        {
            if (OwnRunOf(post) is { } own)
            {
                OpenRun(own);
                fightPull = own.Pulls.Count - 1;
            }
            else if (post.Logged && ClearLogs != null)
            {
                fightOpen = null;
                fightOutside = null;
                clearOpening = (post, ClearLogs.Of(post));
            }
            else
                return;
            (fightReturn, activeTab) = (MainTab.Achievements, MainTab.Fights);
        }

        /// <summary>While a clear is on its way. False once it is there, or was given up.</summary>
        private bool DrawClearOpening()
        {
            if (clearOpening is not { } opening)
                return false;
            if (opening.Load.IsCompletedSuccessfully && opening.Load.Result is { } clear)
            {
                clearOpening = null;
                fightOutside = Show(clear, opening.Post);
                (fightPull, fightView, fightWho, fightBoss, fightAll, fightPhase, fightAtTop, rotationFitTo) = (0, 0, string.Empty, string.Empty, false, -1, null, RotationOpens(0));
                analysisOf = default;
                return false;
            }
            Vector2 min = ImGui.GetCursorScreenPos();
            float width = ImGui.GetContentRegionAvail().X;
            ImGui.SetCursorScreenPos(min + new Vector2(FightMargin, 14f));
            if (RoundButton("##clearback", FontAwesomeIcon.ChevronLeft, 38f))
            {
                clearOpening = null;
                CloseFight();
                return true;
            }
            var dl = ImGui.GetWindowDrawList();
            Vector2 middle = min + new Vector2(width * 0.5f, 190f);
            bool failed = opening.Load.IsCompleted;
            if (failed)
                DrawGlyphAtOn(dl, FontAwesomeIcon.Unlink, middle - new Vector2(15f, 62f), 30f, Faint, UiIconRow);
            else
                DrawTurning(dl, middle - new Vector2(0f, 46f), 15f, Accent);
            FightTextAt(dl, UiCardFont, failed ? "FFLogs couldn't be read right now" : "Reading the kill log from FFLogs", White, middle, centred: true);
            FightTextAt(dl, UiPlainFont, opening.Post.Title, Dim, middle + new Vector2(0f, 27f), centred: true);
            if (failed)
            {
                ImGui.SetCursorScreenPos(middle + new Vector2(-75f, 66f));
                if (BigButton("##clearagain", "Try again", null, new Vector2(150f, 42f), true) && ClearLogs != null)
                    clearOpening = (opening.Post, ClearLogs.Of(opening.Post));
            }
            return true;
        }

        private static ShownClear Show(ReadClear clear, AchievementPost post)
        {
            ClearLogResponse log = clear.Log;
            var run = new FightRun(post.Title, clear.ImageId, new[] { new RunPull(clear.Report.StartUtc, log.Seconds, "Cleared", string.Empty) });
            var fight = new MeterSnapshot
            {
                Title = post.Title, DurationSeconds = log.Seconds, PickerLabel = string.Empty,
                Players = log.Players.Select(p => new MeterPlayer
                {
                    EntityId = 0, Name = p.Name, Job = string.Empty, JobName = JobData.FindById(p.Job)?.Name ?? string.Empty, ClassJobId = p.Job, Role = RoleOf(p.Job), Level = 100,
                    Dps = p.Rdps, RDps = p.Rdps, Given = 0, Received = 0, Hps = 0, Dtps = 0, Crit = 0, DirectHit = 0, Deaths = p.Deaths, Damage = 0,
                    Actions = Array.Empty<ActionLine>(), BuffsGiven = Array.Empty<BuffLine>(), BuffsReceived = Array.Empty<BuffLine>(), Group = 1,
                }).ToList(),
            };
            return new ShownClear(run, new[] { clear.Report }, clear.Others, fight, new[] { $"https://www.fflogs.com/reports/{log.Code}#fight={log.Fight}" });
        }

        private static Role RoleOf(uint job) => job switch { 19 or 21 or 32 or 37 => Role.Tank, 24 or 28 or 33 or 40 => Role.Healer, _ => Role.Dps };

        private void CloseFight()
        {
            (fightOpen, fightOutside, analysisOf) = (null, null, default);
            if (fightReturn is { } back)
                (fightReturn, activeTab) = (null, back);
        }
    }
}
#endif
