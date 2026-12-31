#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using NativeMeter.Analysis;
using NativeMeter.Data;
using NativeMeter.Logs;

namespace PfPresets
{
    /// <summary>
    /// The bosses of a run: which one a pull ended at, a run's pulls by boss, the phases of one pull, and the card that says how
    /// much was missing when the boss's enrage ended it and who was behind.
    /// </summary>
    public partial class PluginUI
    {
        /// <summary>Only the pulls that ended at this boss. Empty for all of them.</summary>
        private string fightBoss = string.Empty;

        // ── Which boss ────────────────────────────────────────────

        /// <summary>"P3 Chaos and Exdeath", or the name alone where there is one boss. Empty when nobody knows.</summary>
        private string BossOf(FightRun run, int pull)
        {
            if (pull < analysisMine.Length && analysisMine[pull] is { Phases: { Count: > 0 } phases })
                return HasPhases ? $"P{phases.Count} {phases[^1].Name}" : phases[^1].Name;
            return run.Pulls[pull].Boss;
        }

        /// <summary>An ultimate, say: every pull begins with the same boss, and some came to the next one. In a dungeon each pull is somebody else.</summary>
        private bool HasPhases => analysisMine.Any(r => r?.Phases.Count > 1) && analysisMine.Where(r => r?.Phases.Count > 0).Select(r => r!.Phases[0].Name).Distinct().Count() == 1;

        /// <summary>For under a bar: how far it came, or who it was where they differ. Empty when there is no room for that.</summary>
        private string BarSays(FightRun run, int pull, bool same, float room)
        {
            string left = LeftOf(run, pull) is { Length: > 5 } l ? l[..^5] : string.Empty, name = BossOf(run, pull);
            if (HasPhases && pull < analysisMine.Length && analysisMine[pull] is { Phases.Count: > 0 } report)
                return $"P{report.Phases.Count} {left}".Trim();
            if (same)
                return left;
            return ImGui.CalcTextSize(name).X <= room ? name : name.Split(' ')[0] is var first && ImGui.CalcTextSize(first).X <= room ? first : string.Empty;
        }

        /// <summary>"49% left" of a pull that was lost.</summary>
        private string LeftOf(FightRun run, int pull) => run.Pulls[pull].Result is not ("Cleared" or "Killed")
            && pull < analysisMine.Length && analysisMine[pull] is { Phases: { Count: > 0 } phases } && phases[^1].Hp > 0
            ? $"{Percent(phases[^1].PercentLeft)} left" : string.Empty;

        private static string Percent(double percent) => percent is > 0 and < 10 ? $"{percent.ToString("0.0", CultureInfo.InvariantCulture)}%" : $"{percent.ToString("0", CultureInfo.InvariantCulture)}%";

        /// <summary>The pulls that are looked at, by their place in the run.</summary>
        private List<int> PullsShown(FightRun run)
        {
            var all = Enumerable.Range(0, run.Pulls.Count).ToList();
            if (fightBoss.Length == 0)
                return all;
            var of = all.Where(i => BossOf(run, i) == fightBoss).ToList();
            if (of.Count > 0)
                return of;
            fightBoss = string.Empty; // another run, or its pulls have been judged since
            return all;
        }

        private const float BossRowH = 32f;

        /// <summary>The bosses of a run with more than one, to look at the pulls of one alone.</summary>
        /// <returns>The height it took.</returns>
        private float DrawBosses(FightRun run, Vector2 min, float width)
        {
            var bosses = Enumerable.Range(0, run.Pulls.Count).Select(i => (Name: BossOf(run, i), Pull: i)).Where(b => b.Name.Length > 0).GroupBy(b => b.Name).ToList();
            // An ultimate's are picked on a player's page, and its bars say how far each pull came.
            if (bosses.Count < 2 || HasPhases)
                return 0f;
            var chips = new List<(string Name, string Label)> { (string.Empty, "All") };
            chips.AddRange(bosses.OrderBy(b => b.Min(p => p.Pull)).Select(b => (b.Key, $"{b.Key}  {b.Count()}")));

            const float padX = 12f, gap = 6f;
            float wide;
            using (UiPlainFont.Push())
                wide = chips.Sum(c => ImGui.CalcTextSize(c.Label).X + padX * 2f + gap) - gap;
            if (wide > width)
            {
                // A dungeon's packs don't fit beside each other.
                string says = fightBoss.Length == 0 ? $"All bosses and packs, {run.Pulls.Count} pulls" : chips.First(c => c.Name == fightBoss).Label;
                if (MenuPill("##bosses", null, says, min, MathF.Min(width, 380f), BossRowH))
                    ImGui.OpenPopup("##bosslist");
                if (BeginPillMenu("##bosslist", min + new Vector2(0f, BossRowH + 4f)))
                {
                    foreach (var (name, label) in chips)
                        if (IosMenuCheckItem(label, name == fightBoss))
                            PickBoss(run, name);
                    EndPillMenu();
                }
                return BossRowH + 12f;
            }

            var dl = ImGui.GetWindowDrawList();
            float x = min.X;
            foreach (var (name, label) in chips)
                using (UiPlainFont.Push())
                {
                    Vector2 ts = ImGui.CalcTextSize(label);
                    var size = new Vector2(ts.X + padX * 2f, BossRowH);
                    ImGui.SetCursorScreenPos(new Vector2(x, min.Y));
                    if (ImGui.InvisibleButton($"##boss{name}", size))
                        PickBoss(run, name);
                    bool hot = ImGui.IsItemHovered(), on = name == fightBoss;
                    if (hot)
                        ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                    dl.AddRectFilled(new Vector2(x, min.Y), new Vector2(x, min.Y) + size, ImGui.ColorConvertFloat4ToU32(on ? Accent : hot ? BorderControl : RuleStrong), 10f);
                    dl.AddText(new Vector2(x + padX, min.Y + (BossRowH - ts.Y) * 0.5f), ImGui.ColorConvertFloat4ToU32(on ? White : OnPicture), label);
                    x += size.X + gap;
                }
            return BossRowH + 12f;
        }

        private void PickBoss(FightRun run, string name)
        {
            fightBoss = name;
            var pulls = PullsShown(run);
            if (!pulls.Contains(fightPull))
                fightPull = pulls.Find(i => run.Pulls[i].Result is "Cleared" or "Killed") is > 0 and var won ? won : pulls.MaxBy(i => run.Pulls[i].Seconds);
        }

        // ── Pills with a menu ─────────────────────────────────────

        /// <summary>A button that opens a menu under it: a picture, what is chosen, and a chevron.</summary>
        private bool MenuPill(string id, uint? iconId, string label, Vector2 min, float width, float height)
        {
            var dl = ImGui.GetWindowDrawList();
            ImGui.SetCursorScreenPos(min);
            bool pressed = ImGui.InvisibleButton(id, new Vector2(width, height));
            bool hot = ImGui.IsItemHovered();
            if (hot)
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
            dl.AddRectFilled(min, min + new Vector2(width, height), ImGui.ColorConvertFloat4ToU32(hot ? Raised : Field), 12f);
            float x = min.X + 14f;
            if (iconId is { } icon && TryGetIconHandle(icon, out var picture))
            {
                dl.AddImage(picture, new Vector2(min.X + 9f, min.Y + (height - 24f) * 0.5f), new Vector2(min.X + 33f, min.Y + (height + 24f) * 0.5f));
                x = min.X + 43f;
            }
            using (UiBodyFont.Push())
                dl.AddText(new Vector2(x, min.Y + (height - ImGui.GetTextLineHeight()) * 0.5f), ImGui.ColorConvertFloat4ToU32(White), Fit(label, min.X + width - 32f - x));
            DrawGlyphAtOn(dl, FontAwesomeIcon.ChevronDown, new Vector2(min.X + width - 24f, min.Y + (height - 11f) * 0.5f), 11f, Dim, UiIconSmall);
            return pressed;
        }

        /// <summary>When it returns true, <see cref="EndPillMenu"/> has to follow.</summary>
        private bool BeginPillMenu(string id, Vector2 at)
        {
            ImGui.SetNextWindowPos(at);
            ImGui.SetNextWindowSizeConstraints(Vector2.Zero, new Vector2(float.MaxValue, 400f));
            PushIosMenuStyle();
            if (!ImGui.BeginPopup(id))
            {
                PopIosMenuStyle();
                return false;
            }
            ImGui.PushStyleVar(ImGuiStyleVar.ItemSpacing, Vector2.Zero);
            return true;
        }

        private static void EndPillMenu()
        {
            ImGui.PopStyleVar();
            ImGui.EndPopup();
            PopIosMenuStyle();
        }

        // ── The enrage ────────────────────────────────────────────

        private readonly Dictionary<uint, DateTime> ladderAgain = new();

        /// <summary>
        /// What was missing, and who was behind what their job usually does, by FFLogs' middle kill of the last days. Those kills
        /// have the whole fight in them and this pull hasn't, so it says who was furthest behind and not what anybody should have had.
        /// </summary>
        private void DrawEnrage(PullReport report, MeterSnapshot? fight, float width)
        {
            if (report.Enrage is not { } enrage || report.Phases.Count == 0)
                return;
            const float pad = 16f, rowH = 38f, icon = 26f;
            BossPhase boss = report.Phases[^1];
            var behind = new List<(MeterPlayer Player, int Usual)>();
            bool asking = false, known = false;
            foreach (MeterPlayer p in (fight?.Players ?? []).Where(p => !p.IsEnemy && p.RDps > 0 && p.Group <= 1))
            {
                if (Ladder?.ListOf(report.Territory, p.ClassJobId) is not { } asked)
                    continue;
                asking |= !asked.IsCompleted;
                // FFLogs, or our server, had no time for it: once more in a minute.
                if (asked.IsCompleted && (!asked.IsCompletedSuccessfully || asked.Result == null) && DateTime.UtcNow > ladderAgain.GetValueOrDefault(p.ClassJobId))
                {
                    if (ladderAgain.ContainsKey(p.ClassJobId))
                        Ladder.Forget(report.Territory, p.ClassJobId);
                    ladderAgain[p.ClassJobId] = DateTime.UtcNow.AddMinutes(1);
                }
                if (!asked.IsCompletedSuccessfully || asked.Result?.Rows.Find(r => r.Percentile == 50) is not { Rdps: > 0 } middle)
                    continue;
                known = true;
                if (p.RDps < middle.Rdps * 0.99f)
                    behind.Add((p, middle.Rdps));
            }
            behind = behind.OrderBy(b => (double)b.Player.RDps / b.Usual).Take(4).ToList();

            float height = 92f + (behind.Count > 0 ? 34f + behind.Count * rowH + 8f : 30f);
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            dl.AddRectFilled(min, min + new Vector2(width, height), ImGui.ColorConvertFloat4ToU32(Field), 16f);
            float right = min.X + width - pad, x = min.X + pad;
            dl.AddRectFilled(new Vector2(x, min.Y + 18f), new Vector2(x + 40f, min.Y + 58f), ImGui.ColorConvertFloat4ToU32(AccentYellow with { W = 0.2f }), 12f);
            DrawGlyphAtOn(dl, FontAwesomeIcon.HourglassEnd, new Vector2(x + 11f, min.Y + 29f), 18f, AccentYellow, UiIconRow);
            float text = x + 54f;
            double seconds = Math.Max(1, boss.To - boss.From);
            using (UiCardFont.Push())
                dl.AddText(new Vector2(text, min.Y + 15f), ImGui.ColorConvertFloat4ToU32(White), Fit($"You needed {Big(enrage.Needed)} more damage", right - text));
            using (UiPlainFont.Push())
            {
                dl.AddText(new Vector2(text, min.Y + 40f), ImGui.ColorConvertFloat4ToU32(OnPicture),
                    Fit(enrage.Mark > 0 ? $"{boss.Name} had {Percent(boss.PercentLeft)} left and had to be under {enrage.Mark}%" : $"{boss.Name} had {Percent(boss.PercentLeft)} HP left", right - text));
                dl.AddText(new Vector2(text, min.Y + 60f), ImGui.ColorConvertFloat4ToU32(Dim), Fit($"Enrage at {FightLength(enrage.At)}, {FightNumber((int)(enrage.Needed / seconds))} more party DPS", right - text));
            }

            float y = min.Y + 90f;
            if (behind.Count == 0)
            {
                using (UiPlainFont.Push())
                    dl.AddText(new Vector2(text, y), ImGui.ColorConvertFloat4ToU32(Dim), Fit(asking ? "Comparing with FFLogs..." : known ? "Nobody was behind a typical FFLogs kill on their job." : "FFLogs has nothing to compare this with.", right - text));
                ImGui.Dummy(new Vector2(width, height + 14f));
                return;
            }
            using (UiCaptionFont.Push())
                dl.AddText(new Vector2(x, y + 6f), ImGui.ColorConvertFloat4ToU32(Dim), "Furthest behind a typical FFLogs kill on their job");
            y += 34f;
            float nameW = MathF.Min(170f, width * 0.34f), deathsW = behind.Exists(b => b.Player.Deaths > 0) ? 46f : 0f;
            foreach (var (p, usual) in behind)
            {
                float cy = y + rowH * 0.5f;
                bool can = CanOpenPlayer(report, p.Name);
                ImGui.SetCursorScreenPos(new Vector2(min.X + 6f, y));
                if (ImGui.InvisibleButton($"##behind{p.Name}", new Vector2(width - 12f, rowH)) && can)
                    OpenPlayer(report, p.Name);
                NameMenu(p.Name, WorldOf(report, p.Name));
                if (ImGui.IsItemHovered())
                {
                    if (can)
                    {
                        ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                        dl.AddRectFilled(new Vector2(min.X + 6f, y), new Vector2(min.X + width - 6f, y + rowH), ImGui.ColorConvertFloat4ToU32(Raised), 12f);
                    }
                    PaddedTooltip($"{FightNumber(p.RDps)} rDPS here\n{FightNumber(usual)} in the middle one of the latest kills on this job");
                }
                if (TryGetIconHandle(p.FramedJobIcon, out var job))
                    dl.AddImage(job, new Vector2(x, cy - icon * 0.5f), new Vector2(x + icon, cy + icon * 0.5f));
                float nameX = x + icon + 12f, barL = nameX + nameW + 10f, barR = right - 74f;
                using (UiPlainFont.Push())
                    dl.AddText(new Vector2(nameX, cy - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(Ink), Fit(p.Name, nameW));
                using (UiNameFont.Push())
                {
                    string less = $"-{FightNumber(usual - p.RDps)}";
                    Vector2 ts = ImGui.CalcTextSize(less);
                    dl.AddText(new Vector2(right - ts.X, cy - ts.Y * 0.5f), ImGui.ColorConvertFloat4ToU32(AccentYellow), less);
                }
                DrawDeaths(dl, p.Deaths, new Vector2(barR, cy));
                barR -= deathsW; // for everybody, or the bars could not be compared
                if (barR - barL >= 20f)
                {
                    // The whole bar is what the job usually does.
                    dl.AddRectFilled(new Vector2(barL, cy - 3f), new Vector2(barR, cy + 3f), ImGui.ColorConvertFloat4ToU32(AccentYellow with { W = 0.55f }), 3f);
                    dl.AddRectFilled(new Vector2(barL, cy - 3f), new Vector2(barL + (barR - barL) * Math.Clamp((float)p.RDps / usual, 0.02f, 1f), cy + 3f), ImGui.ColorConvertFloat4ToU32(BorderControl), 3f);
                }
                y += rowH;
            }
            ImGui.SetCursorScreenPos(min);
            ImGui.Dummy(new Vector2(width, height + 14f));
        }

        /// <summary>"1.18M" and "46k".</summary>
        private static string Big(long number) => number >= 1_000_000 ? $"{(number / 1_000_000.0).ToString("0.00", CultureInfo.InvariantCulture)}M"
            : number >= 10_000 ? $"{(number / 1000.0).ToString("0", CultureInfo.InvariantCulture)}k" : number.ToString(CultureInfo.InvariantCulture);
    }
}
#endif
