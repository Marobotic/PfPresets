#if PFP_RATINGS
using System;
using System.Linq;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using NativeMeter.Analysis;
using NativeMeter.Logs;

namespace PfPresets
{
    /// <summary>
    /// How a pull went, as soon as it is over (Maro, 2026-12-29: "can analysis build up as soon as pull has ended?"): the mark,
    /// the uptime and the one thing that cost the most, on a small card that opens the pull's page. Gone with the next pull.
    /// The page itself, when it is open at the latest pull, goes on to the new one.
    /// </summary>
    public partial class PluginUI
    {
        private static readonly TimeSpan PullCardStays = TimeSpan.FromSeconds(15);
        private const float PullCardH = 96f;

        private PullReport? pullCard;
        private DateTime pullCardSince;
        /// <summary>The reports as they were when somebody last looked for a new one.</summary>
        private long pullCardVersion = -1;
        /// <summary>The pull that was shown last. One that is read again doesn't come back.</summary>
        private DateTime pullCardLast;
        /// <summary>The run that is open, and how many pulls it had when it was last drawn.</summary>
        private (DateTime Run, int Count) fightPulls;

        /// <summary>The run that the player is still in.</summary>
        private bool IsNow(FightRun run) => Fights is { Here: not 0 } fights && FightRuns.Overlap(run.StartUtc, run.EndUtc, fights.HereSince, DateTime.UtcNow);

        /// <summary>Whoever looks at the latest pull goes on to the next one when it has ended. Whoever looks at an older one stays there.</summary>
        private void FollowPulls(FightRun run)
        {
            if (fightPulls.Run == run.StartUtc && run.Pulls.Count > fightPulls.Count && fightPull == fightPulls.Count - 1 && !fightAll && fightOutside == null)
                PickPull(run.Pulls.Count - 1);
            fightPulls = (run.StartUtc, run.Pulls.Count);
        }

        /// <summary>Whether there is a pull to say something about. Looks for a new one whenever the reports have changed.</summary>
        private bool PullCardShows(FightWatch fights)
        {
            long version = Meter?.ReportsVersion ?? 0;
            if (version != pullCardVersion)
            {
                pullCardVersion = version;
                if (config.BattleHistory && config.FightsShowPull && fights.Here != 0 && fights.DutyOf(fights.Here) is { Asks: true } or { HighEnd: true }
                    && Meter?.Reports?.Entries.LastOrDefault() is { Uptime: not null } last && last.StartUtc > pullCardLast && DateTime.UtcNow - last.EndUtc < TimeSpan.FromSeconds(30))
                    (pullCard, pullCardSince, pullCardLast) = (last, DateTime.UtcNow, last.StartUtc);
            }
            if (pullCard != null && (fights.Here == 0 || fights.Fighting || DateTime.UtcNow - pullCardSince > PullCardStays))
                pullCard = null;
            return pullCard != null;
        }

        private void DrawPullCard(FightWatch fights)
        {
            PullReport pull = pullCard!;
            ReadFightRuns(fights.FfLogs);
            FightRun? run = fightRuns.Find(r => FightRuns.Overlap(r.StartUtc, r.EndUtc, pull.StartUtc, pull.EndUtc));
            int place = run == null ? -1 : run.Pulls.ToList().FindLastIndex(p => p.StartUtc < pull.EndUtc && p.StartUtc.AddSeconds(p.Seconds) > pull.StartUtc);
            // It is on the page already.
            if (run != null && isMainWindowVisible && activeTab == MainTab.Fights && fightOpen == run.StartUtc)
            {
                pullCard = null;
                return;
            }

            const float radius = 24f, cross = 30f;
            if (!BeginPrompt("##PfPresetsPullCard", new Vector2(PromptW, PullCardH)))
                return;
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetWindowPos(), max = min + new Vector2(PromptW, PullCardH);
            var away = new Vector2(max.X - 12f - cross, min.Y + 12f);
            // Its cross and its bell are over it, and are asked first.
            ImGui.SetCursorScreenPos(away);
            bool gone = ImGui.InvisibleButton("##pullaway", new Vector2(cross)), onCross = ImGui.IsItemHovered();
            ImGui.SetCursorScreenPos(away + new Vector2(0f, cross + 8f));
            bool never = ImGui.InvisibleButton("##pullnever", new Vector2(cross)), onBell = ImGui.IsItemHovered();
            ImGui.SetCursorScreenPos(min);
            bool open = ImGui.InvisibleButton("##pullopen", new Vector2(PromptW - cross - 24f, PullCardH)) && place >= 0, hot = ImGui.IsItemHovered();
            if (hot || onCross || onBell)
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);

            dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(hot ? Raised : Field), radius);
            dl.AddRect(min, max, ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.15f)), radius);
            float x = min.X + PromptPad, middle = min.Y + PullCardH * 0.5f;
            using (UiGradeFont.Push())
            {
                string grade = Grades.Of(pull.Uptime);
                Vector2 ts = ImGui.CalcTextSize(grade);
                dl.AddText(new Vector2(x, middle - ts.Y * 0.5f), ImGui.ColorConvertFloat4ToU32(GradeColour(grade)), grade);
                x += MathF.Max(ts.X, 58f) + 14f;
            }
            float room = away.X - 10f - x;
            string number = place >= 0 && run!.Pulls.Count > 1 ? $"{place + 1} " : string.Empty;
            FightTextAt(dl, UiPersonFont, $"Pull {number}({FightLength((pull.EndUtc - pull.StartUtc).TotalSeconds)})", White, new Vector2(x, min.Y + 14f));
            // Having been down when it wiped is the last thing worth saying, and still said when there is nothing else: the page lists it too.
            Finding? worst = pull.Findings.Where(f => f.Weight != Weight.Good).OrderBy(f => f.Key == "wiped").ThenByDescending(f => f.Weight).FirstOrDefault();
            using (UiPlainFont.Push())
            {
                dl.AddText(new Vector2(x, min.Y + 41f), ImGui.ColorConvertFloat4ToU32(OnPicture), Fit($"{UptimeText(pull.Uptime!.Value)} casting uptime", room));
                string says = worst == null ? "No mistakes" : worst.Short.Length > 0 ? $"{worst.Title}, {worst.Short}" : worst.Title;
                dl.AddText(new Vector2(x, min.Y + 62f), ImGui.ColorConvertFloat4ToU32(worst == null ? Positive : FaultTint(worst.Key, worst.Weight)), Fit(says, room));
            }
            foreach (var (at, icon, on) in new[] { (away, FontAwesomeIcon.Times, onCross), (away + new Vector2(0f, cross + 8f), FontAwesomeIcon.BellSlash, onBell) })
            {
                dl.AddCircleFilled(at + new Vector2(cross * 0.5f), cross * 0.5f, ImGui.ColorConvertFloat4ToU32(on ? BorderControl : RuleStrong), 40);
                DrawGlyphAtOn(dl, icon, at + new Vector2(cross * 0.3f), cross * 0.4f, OnPicture, UiIconSmall);
            }
            if (onBell)
                PaddedTooltip("Don't show this after a pull");
            float left = (float)Math.Clamp(1 - (DateTime.UtcNow - pullCardSince) / PullCardStays, 0, 1);
            dl.AddRectFilled(new Vector2(min.X + radius, max.Y - 5f), new Vector2(min.X + radius + (PromptW - radius * 2f) * left, max.Y - 3f),
                ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.22f)), 1f);
            ImGui.End();

            if (never)
            {
                config.FightsShowPull = false;
                config.Save();
            }
            if (open)
            {
                (isMainWindowVisible, activeTab) = (true, MainTab.Fights);
                OpenRun(run!);
                (fightPull, fightView) = (place, 1);
            }
            if (gone || never || open)
                pullCard = null;
        }
    }
}
#endif
