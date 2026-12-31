#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using Dalamud.Interface.ManagedFontAtlas;
using NativeMeter.Analysis;
using NativeMeter.Data;
using NativeMeter.Logs;

namespace PfPresets
{
    /// <summary>
    /// The two pages of a run in Battle History. The first is the party: everybody's mark, the player on top. Pressing a name
    /// opens the second: that player's own page, where the others, the pull and the boss are picked over one scroll with the
    /// rotation, the checklist and what to work on.
    ///
    /// NO TABS (Maro, 2026-12-29: "these tabs make 0 sense on how they're named"). What there is to pick says itself what it is:
    /// a face, a pull with its time, a boss.
    /// </summary>
    public partial class PluginUI
    {
        /// <summary>One width for both pages, so that nothing jumps when one leads to the other.</summary>
        private const float FightColumnMax = 900f;

        /// <summary>Every pull of the run as one, on a player's page.</summary>
        private bool fightAll;
        /// <summary>Which boss of the pull, by its place. -1 for the whole pull.</summary>
        private int fightPhase = -1;

        private bool rotationSeek;
        /// <summary>Near enough for the icons, as he wants to see it (Maro, 2026-12-29). All of it is one press away, and in the bar under it.</summary>
        private static (double From, double To)? RotationOpens(double at) => (at, at + 18);

        private bool OnPlayerPage => fightView == 1 && Array.Exists(analysisMine, r => r != null);

        private void OpenPlayer(PullReport report, string name)
        {
            fightWho = report.Party.Count == 0 || report.Party[0].Name == name ? string.Empty : name;
            (fightView, fightAll, fightPhase, fightAtTop) = (1, false, -1, null);
        }

        private void PickPull(int pull)
        {
            (fightAll, fightPhase) = (pull < 0, -1);
            if (pull >= 0)
                fightPull = pull;
            rotationFitTo = pull >= 0 ? RotationOpens(0) : null;
        }

        private static bool CanOpenPlayer(PullReport? report, string name) => report?.Party.Any(m => m.Name == name) == true;

        // ── The party ─────────────────────────────────────────────

        /// <summary>A mark on a ground of its own colour, the first thing in a row.</summary>
        private void DrawMark(ImDrawListPtr dl, string grade, Vector2 min, float size, IFontHandle font)
        {
            Vector4 colour = grade.Length > 0 ? GradeColour(grade) : Faint;
            dl.AddRectFilled(min, min + new Vector2(size), ImGui.ColorConvertFloat4ToU32(colour with { W = grade.Length > 0 ? 0.15f : 0.08f }), size * 0.28f);
            using (font.Push())
            {
                string says = grade.Length > 0 ? grade : "-";
                Vector2 ts = ImGui.CalcTextSize(says);
                dl.AddText(min + (new Vector2(size) - ts) * 0.5f, ImGui.ColorConvertFloat4ToU32(colour), says);
            }
        }

        /// <summary>Everybody who was there, the player over the others and lit. Whoever has an analysis can be pressed.</summary>
        private void DrawFightParty(RunPull pull, PullReport? report, float width)
        {
            const float rowH = 52f, padY = 4f;
            List<MeterPlayer> players = (ShownFight(pull)?.Players ?? []).Where(p => !p.IsEnemy).OrderByDescending(p => p.RDps).ToList();
            // Without what the meter saved there are still the marks.
            if (players.Count == 0 && report != null)
                players = report.Party.Select(m => PlayerOf(m.Name, m.JobId, 0, 0)).ToList();
            if (players.Count == 0)
                return;
            float most = MathF.Max(1f, players[0].RDps);
            bool deaths = players.Exists(p => p.Deaths > 0), marks = report?.Party.Any(m => m.Uptime != null) == true;
            string own = fightOutside != null ? fightOutside.Team?.Who.Name ?? string.Empty : report?.Party.FirstOrDefault()?.Name ?? LocalIdentity?.Invoke()?.Name ?? string.Empty;
            var dl = ImGui.GetWindowDrawList();

            if (players.Find(p => p.Name == own) is { } me)
            {
                players.Remove(me);
                Vector2 at = ImGui.GetCursorScreenPos();
                var size = new Vector2(width, rowH + 8f);
                // The accent runs out to the right, over the ground every card has.
                dl.AddRectFilled(at, at + size, ImGui.ColorConvertFloat4ToU32(Field), 16f);
                dl.AddRectFilled(at, at + size, ImGui.ColorConvertFloat4ToU32(Accent with { W = 0.14f }), 16f);
                dl.AddRect(at, at + size, ImGui.ColorConvertFloat4ToU32(Accent with { W = 0.55f }), 16f, ImDrawFlags.None, 1.4f);
                DrawPartyRow(dl, me, report, at + new Vector2(0f, 4f), width, rowH, most, marks, deaths, own: true);
                ImGui.SetCursorScreenPos(at);
                ImGui.Dummy(size + new Vector2(0f, 10f));
            }
            if (players.Count == 0)
                return;
            Vector2 min = ImGui.GetCursorScreenPos();
            float height = players.Count * rowH + padY * 2f;
            dl.AddRectFilled(min, min + new Vector2(width, height), ImGui.ColorConvertFloat4ToU32(Field), 16f);
            for (int i = 0; i < players.Count; i++)
            {
                float y = min.Y + padY + i * rowH;
                if (i > 0)
                    dl.AddLine(new Vector2(min.X + 62f, y), new Vector2(min.X + width - 14f, y), ImGui.ColorConvertFloat4ToU32(RuleHair));
                DrawPartyRow(dl, players[i], report, new Vector2(min.X, y), width, rowH, most, marks, deaths, own: false);
            }
            ImGui.SetCursorScreenPos(min);
            ImGui.Dummy(new Vector2(width, height));
        }

        private void DrawPartyRow(ImDrawListPtr dl, MeterPlayer p, PullReport? report, Vector2 min, float width, float height, float most, bool marks, bool deaths, bool own)
        {
            const float mark = 36f, icon = 28f, pad = 12f;
            float cy = min.Y + height * 0.5f, x = min.X + pad, right = min.X + width - 16f;
            PartyMark? its = report?.Party.FirstOrDefault(m => m.Name == p.Name);
            ImGui.SetCursorScreenPos(new Vector2(min.X + 4f, min.Y));
            if (ImGui.InvisibleButton($"##party{p.Name}", new Vector2(width - 8f, height)) && its != null)
                OpenPlayer(report!, p.Name);
            NameMenu(p.Name, its?.World ?? string.Empty);
            if (its != null)
            {
                if (ImGui.IsItemHovered())
                {
                    ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                    dl.AddRectFilled(new Vector2(min.X + 4f, min.Y), new Vector2(min.X + width - 4f, min.Y + height), ImGui.ColorConvertFloat4ToU32(White with { W = 0.06f }), 12f);
                }
                DrawGlyphAtOn(dl, FontAwesomeIcon.ChevronRight, new Vector2(right - 7f, cy - 5f), 10f, Faint, UiIconSmall);
                right -= 24f;
            }
            if (marks)
            {
                DrawMark(dl, Grades.Of(its?.Uptime), new Vector2(x, cy - mark * 0.5f), mark, UiCardFont);
                x += mark + 12f;
            }
            if (TryGetIconHandle(p.FramedJobIcon, out var job))
                dl.AddImage(job, new Vector2(x, cy - icon * 0.5f), new Vector2(x + icon, cy + icon * 0.5f));
            x += icon + 12f;

            string number = FightNumber(p.RDps);
            bool numbers = p.RDps > 0 || p.Deaths > 0 || most > 1f;
            float nameW = numbers ? MathF.Min(190f, width * 0.32f) : right - x, barL = x + nameW + 10f, barR = right - 58f;
            using ((own ? UiNameFont : UiPlainFont).Push())
                dl.AddText(new Vector2(x, cy - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(own ? White : Ink), Fit(p.Name, nameW));
            if (!numbers)
                return;
            using (UiNameFont.Push())
                dl.AddText(new Vector2(right - ImGui.CalcTextSize(number).X, cy - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(White), number);
            DrawDeaths(dl, p.Deaths, new Vector2(barR, cy));
            if (deaths)
                barR -= 46f; // for everybody, or the bars could not be compared
            if (barR - barL < 20f)
                return;
            dl.AddRectFilled(new Vector2(barL, cy - 3f), new Vector2(barR, cy + 3f), ImGui.ColorConvertFloat4ToU32(White with { W = 0.08f }), 3f);
            Vector4 tint = p.Role switch { Role.Tank => SplitTank, Role.Healer => SplitHealer, _ => SplitDPS };
            dl.AddRectFilled(new Vector2(barL, cy - 3f), new Vector2(barL + MathF.Max(6f, (barR - barL) * p.RDps / most), cy + 3f), ImGui.ColorConvertFloat4ToU32(tint), 3f);
        }

        // ── One player ────────────────────────────────────────────

        private void DrawPlayerPage(FightRun run, float width)
        {
            fightPull = Math.Clamp(fightPull, 0, run.Pulls.Count - 1);
            fightAll &= AllPullsRead;
            PullReport? mine = analysisMine[fightPull] ?? analysisMine.LastOrDefault(r => r != null), report = analysisPulls[fightPull];
            var shown = PullsShown(run);
            PullReport? any = fightAll ? analysisPulls.Where((r, i) => r != null && shown.Contains(i)).LastOrDefault() : report;
            BossPhase? phase = !fightAll && report != null && fightPhase >= 0 && fightPhase < report.Phases.Count ? report.Phases[fightPhase] : null;
            if (phase == null && report != null)
                fightPhase = -1; // while somebody else's is being read, the same boss stays picked
            DrawPlayerHead(run, mine, any, phase, width);
            DrawPicks(run, report, width);

            if (any == null)
            {
                DrawAnalysisNote(NoReport(), width);
                return;
            }
            if (fightAll)
            {
                var over = analysisPulls.Where((r, i) => r?.Uptime != null && shown.Contains(i)).ToList();
                DrawCastingUptime(analysisUptime, over.Sum(r => r!.ActiveSeconds), over.Sum(r => r!.PausedSeconds), width);
                DrawAnalysis(analysisChecks, analysisRun.Select(f => (f.Worst, f.Pull, shown.Count == 1 ? string.Empty : $"{f.Pulls} of {shown.Count} pulls, here pull {f.Pull + 1}")).ToList(), null, false, width);
                return;
            }
            if (phase != null)
                DrawCastingUptime(phase.Uptime, phase.To - phase.From - phase.PausedSeconds, phase.PausedSeconds, width);
            else
                DrawCastingUptime(report!.Uptime, report.ActiveSeconds, report.PausedSeconds, width);
            DrawAnalysis(phase?.Checks ?? report!.Checks, (phase?.Findings ?? report!.Findings).Select(f => (f, fightPull, string.Empty)).ToList(), report, run.Pulls[fightPull].Result is "Cleared" or "Killed", width);
            // A mistake that was pressed is looked for down here.
            if (rotationSeek)
            {
                rotationSeek = false;
                ImGui.SetScrollY(Math.Max(0f, ImGui.GetCursorScreenPos().Y - ImGui.GetWindowPos().Y + ImGui.GetScrollY() - 12f));
            }
            FightSection("Rotation", string.Empty);
            DrawRotation(run, width);
        }

        /// <summary>Somebody's uptime over all the pulls that are shown, a long one counting for more.</summary>
        private double? UptimeOf(string name)
        {
            double active = 0, sum = 0;
            foreach (PullReport? r in analysisMine)
                if (r?.Party.FirstOrDefault(m => m.Name == name)?.Uptime is { } up)
                    (active, sum) = (active + r.ActiveSeconds, sum + up * r.ActiveSeconds);
            return active > 0 ? sum / active : null;
        }

        /// <summary>
        /// Whose page it is, in one bar: their mark, their job, their name and the numbers behind it. It is the menu of the
        /// party too (Maro, 2026-12-29: "don't list all players like that, make it a drop down menu").
        /// </summary>
        private void DrawPlayerHead(FightRun run, PullReport? mine, PullReport? report, BossPhase? phase, float width)
        {
            const float height = 56f, icon = 30f, pad = 16f, round = 34f;
            double? uptime = fightAll ? analysisUptime : phase != null ? phase.Uptime : report?.Uptime;
            string name = fightWho.Length > 0 ? fightWho : analysisMine.FirstOrDefault(r => r?.Party.Count > 0)?.Party[0].Name ?? LocalIdentity?.Invoke()?.Name ?? string.Empty;
            string world = WorldOf(analysisMine.FirstOrDefault(r => r?.Party.Any(m => m.Name == name) == true), name);
            if (world.Length == 0)
                world = WorldOf(name);
            var players = fightAll ? null : ShownFight(run.Pulls[fightPull])?.Players;
            MeterPlayer? numbers = players?.FirstOrDefault(p => p.Name == name);
            uint jobId = mine?.Party.FirstOrDefault(m => m.Name == name)?.JobId ?? report?.JobId ?? 0;
            bool many = mine is { Party.Count: > 1 }, profile = world.Length > 0 && config.CommunityEnabled && !name.StartsWith("Somebody", StringComparison.Ordinal);
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            float cy = min.Y + height * 0.5f, x = min.X + pad, right = min.X + width - pad;

            // The way to their profile is a button of its own, over the bar.
            bool toProfile = false, onProfile = false;
            var at = new Vector2(right - round + 6f, cy - round * 0.5f);
            if (profile)
            {
                ImGui.SetCursorScreenPos(at);
                toProfile = ImGui.InvisibleButton("##playerprofile", new Vector2(round));
                onProfile = ImGui.IsItemHovered();
                right = at.X - 14f;
            }
            ImGui.SetCursorScreenPos(min);
            bool pressed = ImGui.InvisibleButton("##player", new Vector2(MathF.Max(1f, right - min.X), height)) && many, hot = many && ImGui.IsItemHovered();
            NameMenu(name, world);
            if (hot || onProfile)
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
            dl.AddRectFilled(min, min + new Vector2(width, height), ImGui.ColorConvertFloat4ToU32(hot ? Raised : Field), 16f);
            if (profile)
            {
                dl.AddCircleFilled(at + new Vector2(round * 0.5f), round * 0.5f, ImGui.ColorConvertFloat4ToU32(onProfile ? BorderControl : RuleStrong), 40);
                DrawGlyphAtOn(dl, FontAwesomeIcon.User, at + new Vector2(round * 0.3f), round * 0.4f, OnPicture, UiIconSmall);
                if (onProfile)
                    PaddedTooltip("Open their profile");
            }

            if (numbers is { RDps: > 0 } && phase == null)
            {
                using (UiPlainFont.Push())
                {
                    Vector2 unit = ImGui.CalcTextSize("rDPS");
                    dl.AddText(new Vector2(right - unit.X, cy - unit.Y * 0.5f + 1f), ImGui.ColorConvertFloat4ToU32(Dim), "rDPS");
                    right -= unit.X + 6f;
                }
                using (UiCardFont.Push())
                {
                    string says = FightNumber(numbers.RDps);
                    Vector2 ts = ImGui.CalcTextSize(says);
                    dl.AddText(new Vector2(right - ts.X, cy - ts.Y * 0.5f), ImGui.ColorConvertFloat4ToU32(White), says);
                    right -= ts.X + 16f;
                }
                right -= DrawDeaths(dl, numbers.Deaths, new Vector2(right, cy));
            }
            using (UiHeroFont.Push())
            {
                string grade = Grades.Of(uptime), says = grade.Length > 0 ? grade : "-";
                Vector2 ts = ImGui.CalcTextSize(says);
                dl.AddText(new Vector2(x, cy - ts.Y * 0.5f), ImGui.ColorConvertFloat4ToU32(grade.Length > 0 ? GradeColour(grade) : Faint), says);
                x += MathF.Max(ts.X, 30f) + 12f; // one place for the rest, whether it is an A or an A+
            }
            if (TryGetIconHandle(62100 + jobId, out var job))
                dl.AddImage(job, new Vector2(x, cy - icon * 0.5f), new Vector2(x + icon, cy + icon * 0.5f));
            x += icon + 12f;
            using (UiCardFont.Push())
            {
                string says = Fit(name, right - x - (many ? 26f : 0f));
                Vector2 ts = ImGui.CalcTextSize(says);
                dl.AddText(new Vector2(x, cy - ts.Y * 0.5f), ImGui.ColorConvertFloat4ToU32(White), says);
                x += ts.X + 12f;
            }
            if (many)
            {
                DrawGlyphAtOn(dl, FontAwesomeIcon.ChevronDown, new Vector2(x, cy - 5f), 11f, hot ? White : Dim, UiIconSmall);
                x += 24f;
            }
            if (uptime == null && report != null)
                using (UiPlainFont.Push())
                    if (ImGui.CalcTextSize("Too short for a mark").X < right - x)
                        dl.AddText(new Vector2(x, cy - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(Dim), "Too short for a mark");

            if (pressed)
                ImGui.OpenPopup("##playerlist");
            if (many && BeginPillMenu("##playerlist", min + new Vector2(0f, height + 4f)))
            {
                float row = MathF.Min(width - 16f, 360f);
                for (int i = 0; i < mine!.Party.Count; i++)
                    if (PlayerItem(mine.Party[i], players?.FirstOrDefault(p => p.Name == mine.Party[i].Name)?.RDps ?? 0f, mine.Party[i].Name == name, row))
                        fightWho = i == 0 ? string.Empty : mine.Party[i].Name;
                EndIosMenu();
            }
            if (toProfile)
                OpenProfile(new CharacterIdentity(name, world));
            ImGui.SetCursorScreenPos(min);
            ImGui.Dummy(new Vector2(width, height + 10f));
        }

        /// <summary>One of the party in the menu: mark, job, name, and what they did.</summary>
        private bool PlayerItem(PartyMark member, float rdps, bool on, float width)
        {
            const float rowH = 38f, icon = 24f;
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            bool pressed = ImGui.InvisibleButton($"##player{member.Name}", new Vector2(width, rowH)), hot = ImGui.IsItemHovered();
            if (hot)
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
            if (on || hot)
                dl.AddRectFilled(min, min + new Vector2(width, rowH), ImGui.ColorConvertFloat4ToU32(on ? Accent : White with { W = 0.08f }), Radius.Small);
            float cy = min.Y + rowH * 0.5f, x = min.X + 12f, right = min.X + width - 12f;
            string grade = Grades.Of(fightAll ? UptimeOf(member.Name) : member.Uptime);
            using (UiNameFont.Push())
            {
                float line = ImGui.GetTextLineHeight();
                dl.AddText(new Vector2(x, cy - line * 0.5f), ImGui.ColorConvertFloat4ToU32(on ? White : grade.Length > 0 ? GradeColour(grade) : Faint), grade.Length > 0 ? grade : "-");
                if (rdps > 0)
                {
                    string says = FightNumber((int)rdps);
                    right -= ImGui.CalcTextSize(says).X;
                    dl.AddText(new Vector2(right, cy - line * 0.5f), ImGui.ColorConvertFloat4ToU32(on ? White : OnPicture), says);
                    right -= 12f;
                }
            }
            x += 32f;
            if (TryGetIconHandle(62100 + member.JobId, out var job))
                dl.AddImage(job, new Vector2(x, cy - icon * 0.5f), new Vector2(x + icon, cy + icon * 0.5f));
            x += icon + 10f;
            using (UiBodyFont.Push())
                dl.AddText(new Vector2(x, cy - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(White), Fit(member.Name, right - x));
            if (pressed)
                ImGui.CloseCurrentPopup();
            return pressed;
        }

        /// <summary>The pull, by its number and time, and the bosses in it.</summary>
        private void DrawPicks(FightRun run, PullReport? report, float width)
        {
            const float height = 38f;
            Vector2 min = ImGui.GetCursorScreenPos();
            var shown = PullsShown(run);
            double all = shown.Sum(i => run.Pulls[i].Seconds);
            // "Pull (time)", in his words (Maro, 2026-12-29), with its number when there are more.
            bool many = run.Pulls.Count > 1;
            string says = fightAll ? $"All pulls ({FightLength(all)})" : $"Pull {(many ? $"{fightPull + 1} " : string.Empty)}({FightLength(run.Pulls[fightPull].Seconds)})";
            if (!fightAll && report is { Phases.Count: > 1 })
            {
                float took = DrawPhases(report, says, many, min, width, height);
                PullList(min);
                ImGui.SetCursorScreenPos(min);
                ImGui.Dummy(new Vector2(width, took + 22f));
                return;
            }
            float pill;
            using (UiBodyFont.Push())
                pill = MathF.Min(width, ImGui.CalcTextSize(says).X + 60f);
            if (many)
            {
                if (MenuPill("##pick", null, says, min, pill, height))
                    ImGui.OpenPopup("##picklist");
                PullList(min);
            }
            else
            {
                // Nothing else to pick: it is said and not offered.
                var dl = ImGui.GetWindowDrawList();
                pill -= 26f;
                dl.AddRectFilled(min, min + new Vector2(pill, height), ImGui.ColorConvertFloat4ToU32(Field), 12f);
                using (UiBodyFont.Push())
                    dl.AddText(min + new Vector2(14f, (height - ImGui.GetTextLineHeight()) * 0.5f), ImGui.ColorConvertFloat4ToU32(White), says);
            }
            ImGui.SetCursorScreenPos(min);
            ImGui.Dummy(new Vector2(width, height + 22f));

            void PullList(Vector2 min)
            {
                if (BeginPillMenu("##picklist", min + new Vector2(0f, height + 4f)))
                {
                    if (AllPullsRead)
                    {
                        if (IosMenuCheckItem($"All pulls ({FightLength(all)})", fightAll))
                            PickPull(-1);
                        IosMenuSeparator();
                    }
                    foreach (int i in shown)
                    {
                        string left = LeftOf(run, i), grade = analysisPulls[i]?.Grade ?? string.Empty, boss = BossOf(run, i);
                        string line = $"Pull {i + 1} ({FightLength(run.Pulls[i].Seconds)})" + (boss.Length > 0 ? $"  {boss}" : string.Empty) + (left.Length > 0 ? $", {left}" : string.Empty) + (grade.Length > 0 ? $"  {grade}" : string.Empty);
                        if (IosMenuCheckItem(line, !fightAll && i == fightPull))
                            PickPull(i);
                    }
                    EndIosMenu();
                }
            }
        }

        /// <summary>
        /// The pull and its phases in one bar, each phase with its mark: what everything under it is about. The pull is the
        /// first of them, and its arrow opens the other pulls.
        /// </summary>
        /// <returns>The height it took: on a phone the phases are in a second line.</returns>
        private float DrawPhases(PullReport report, string pull, bool many, Vector2 min, float width, float height)
        {
            const float arrow = 30f;
            var dl = ImGui.GetWindowDrawList();
            int n = report.Phases.Count;
            float first;
            using (UiNameFont.Push())
                first = ImGui.CalcTextSize(pull).X + 32f + (many ? arrow : 0f);
            bool under = width - first < n * 62f;
            if (under)
                first = width;
            float each = (under ? width : width - first) / n, took = under ? height * 2f : height;
            dl.AddRectFilled(min, min + new Vector2(width, took), ImGui.ColorConvertFloat4ToU32(Field), 12f);
            for (int phase = -1; phase < n; phase++)
            {
                BossPhase? its = phase < 0 ? null : report.Phases[phase];
                string label = its == null ? pull : $"P{phase + 1}", grade = its == null ? string.Empty : Grades.Of(its.Uptime);
                bool on = phase == fightPhase;
                float x = min.X + (its == null ? 0f : (under ? 0f : first) + phase * each), top = min.Y + (under && its != null ? height : 0f);
                Vector2 a = new Vector2(x + 3f, top + 3f), b = new Vector2(x + (its == null ? first : each) - 3f, top + height - 3f);
                bool opens = its == null && many;
                ImGui.SetCursorScreenPos(a);
                if (ImGui.InvisibleButton($"##phase{phase}", b - a))
                {
                    // The pull that is shown already has only its list left to open.
                    if (opens && (on || ImGui.GetMousePos().X >= b.X - arrow))
                        ImGui.OpenPopup("##picklist");
                    else
                        (fightPhase, rotationFitTo) = (phase, RotationOpens(its?.From ?? 0));
                }
                if (ImGui.IsItemHovered())
                {
                    ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                    if (its != null)
                        PaddedTooltip($"{its.Name}\n{(its.Uptime is { } up ? $"{UptimeText(up)} casting uptime, " : string.Empty)}{FightLength(its.From)} to {FightLength(its.To)}");
                    if (!on)
                        dl.AddRectFilled(a, b, ImGui.ColorConvertFloat4ToU32(White with { W = 0.06f }), 9f);
                }
                if (on)
                    dl.AddRectFilled(a, b, ImGui.ColorConvertFloat4ToU32(Accent), 9f);
                if (opens)
                {
                    DrawGlyphAtOn(dl, FontAwesomeIcon.ChevronDown, new Vector2(b.X - 23f, (a.Y + b.Y) * 0.5f - 5.5f), 11f, on ? White : Dim, UiIconSmall);
                    b.X -= arrow - 12f;
                }
                using (UiNameFont.Push())
                {
                    float text = ImGui.CalcTextSize(label).X, mark = grade.Length > 0 ? ImGui.CalcTextSize(grade).X + 7f : 0f;
                    var at = new Vector2((a.X + b.X - text - mark) * 0.5f, (a.Y + b.Y - ImGui.GetTextLineHeight()) * 0.5f);
                    dl.AddText(at, ImGui.ColorConvertFloat4ToU32(on ? White : OnPicture), label);
                    if (grade.Length > 0)
                        dl.AddText(at + new Vector2(text + 7f, 0f), ImGui.ColorConvertFloat4ToU32(on ? White : GradeColour(grade)), grade);
                }
            }
            return took;
        }
    }
}
#endif
