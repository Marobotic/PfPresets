#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using NativeMeter.Analysis;

namespace PfPresets
{
    /// <summary>
    /// How a pull went, to be seen and not read (Maro, 2026-12-28: "some people respond to visual layout than bulky text"): a
    /// checklist with how many of how many, and a line for each mistake, with a piece of the time line behind it.
    /// </summary>
    public partial class PluginUI
    {
        /// <summary>Which of a mistake's times is looked at, by its key and the pull.</summary>
        private readonly Dictionary<(string Key, DateTime Pull, string Who), int> findingShown = new();
        /// <summary>The rotations behind the small pictures. A run's page shows one for each mistake.</summary>
        private readonly Dictionary<(DateTime Pull, string Who), ShownRotation> snippetsOf = new();

        private (Rotation Pull, IReadOnlyList<CooldownLane> Cooldowns)? SnippetRotation(PullReport report)
        {
            if (!snippetsOf.TryGetValue((report.StartUtc, report.Who), out ShownRotation? shown))
            {
                shown = LoadRotation(null, report);
                if (shown == null)
                    return null;
                if (snippetsOf.Count >= 16)
                    snippetsOf.Clear();
                snippetsOf[(report.StartUtc, report.Who)] = shown;
            }
            return shown.Ready;
        }

        /// <summary>The heading of a part of a player's page.</summary>
        private void FightSection(string title, string about)
        {
            Vector2 at = ImGui.GetCursorScreenPos();
            var dl = ImGui.GetWindowDrawList();
            float w;
            using (UiCardFont.Push())
            {
                dl.AddText(at + new Vector2(2f, 0f), ImGui.ColorConvertFloat4ToU32(White), title);
                w = ImGui.CalcTextSize(title).X;
            }
            if (about.Length > 0)
                FightTextAt(dl, UiPlainFont, about, Dim, at + new Vector2(w + 12f, 3f));
            ImGui.Dummy(new Vector2(0f, 32f));
        }

        // ── The checklist ─────────────────────────────────────────

        /// <summary>The first thing in it (Maro, 2026-12-29): how much of the time something was being cast, and how long nothing was.</summary>
        private void DrawCastingUptime(double? uptime, double active, double paused, float width)
        {
            if (uptime is not { } up)
                return;
            const float height = 46f, pad = 14f, goal = 95f;
            double idle = active * (1 - up / 100);
            FightSection("Casting uptime", (idle >= 1 ? $"{FightLength(idle)} not casting" : "never stopped") + (paused >= 1 ? $", {FightLength(paused)} downtime" : string.Empty));
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            float cy = min.Y + height * 0.5f, right = min.X + width - pad;
            Vector4 ink = GradeColour(Grades.Of(up));
            dl.AddRectFilled(min, min + new Vector2(width, height), ImGui.ColorConvertFloat4ToU32(Field), 16f);
            using (UiNameFont.Push())
            {
                string says = UptimeText(up);
                Vector2 ts = ImGui.CalcTextSize(says);
                dl.AddText(new Vector2(right - ts.X, cy - ts.Y * 0.5f), ImGui.ColorConvertFloat4ToU32(White), says);
                right -= MathF.Max(ts.X, 54f) + 14f;
            }
            float l = min.X + pad, bar = right - l, mark = l + bar * goal / 100f;
            dl.AddRectFilled(new Vector2(l, cy - 5f), new Vector2(right, cy + 5f), ImGui.ColorConvertFloat4ToU32(RuleStrong), 5f);
            dl.AddRectFilled(new Vector2(l, cy - 5f), new Vector2(l + MathF.Max(10f, bar * (float)Math.Clamp(up / 100, 0, 1)), cy + 5f), ImGui.ColorConvertFloat4ToU32(ink), 5f);
            dl.AddRectFilled(new Vector2(mark - 1f, cy - 9f), new Vector2(mark + 1f, cy + 9f), ImGui.ColorConvertFloat4ToU32(White with { W = 0.8f }));
            if (ImGui.IsWindowHovered() && ImGui.IsMouseHoveringRect(min, min + new Vector2(width, height)))
                PaddedTooltip($"Casting for {UptimeText(up)} of the time there was something to hit\nThe line is the goal, 95%");
            ImGui.Dummy(new Vector2(width, height + 20f));
        }

        /// <summary>
        /// How it went, in the order it is asked (Maro, 2026-12-29): the cooldowns, the mistakes, then potions and clipping. The
        /// rotation comes after it, for whoever wants to see where.
        /// </summary>
        /// <param name="found">Each with its pull, from 0 on, and what is said beside it: in how many pulls it was.</param>
        /// <param name="one">The pull it is about, or null for all of them.</param>
        /// <param name="won">At the end of a wipe everybody is dead, and that doesn't count.</param>
        private void DrawAnalysis(IReadOnlyList<Check> checks, IReadOnlyList<(Finding Finding, int Pull, string Where)> found, PullReport? one, bool won, float width)
        {
            var pressed = checks.Where(c => IsCooldown(c.Key)).OrderBy(c => c.Good).ToList();
            if (pressed.Count > 0)
            {
                int lost = pressed.Where(c => c.Kind == CheckKind.Uses).Sum(c => (int)Math.Max(0, c.Could - c.Did));
                FightSection("Cooldowns", lost == 0 ? pressed.TrueForAll(c => c.Good) ? "all used" : string.Empty : lost == 1 ? "1 use lost" : $"{lost} uses lost");
                DrawChecks(pressed, width);
            }

            var faults = found.Where(f => f.Finding.Weight != Weight.Good).ToList();
            var wrong = faults.Where(f => !IsCooldown(f.Finding.Key) && !IsExtra(f.Finding.Key)).ToList();
            // Lost cooldowns are counted above. Where in the pull is one press away, with the rest of the mistakes.
            wrong.AddRange(faults.Where(f => IsCooldown(f.Finding.Key) && f.Finding.Moments.Count > 0));
            string fine = string.Join(", ", checks.Where(c => c.Good && c.Did == 0).Select(c => c.Key switch
            {
                "death" => won ? "no deaths" : one != null ? "no death before the wipe" : "no deaths before a wipe", "gap" => "never stopped casting", "combo" => "no broken combos", "dropped" => "no cancelled casts", _ => string.Empty,
            }).Where(s => s.Length > 0));
            FightSection("Mistakes", wrong.Count == 0 ? "none" : string.Empty);
            DrawFaults(wrong, fine.Length > 0 ? char.ToUpperInvariant(fine[0]) + fine[1..] : wrong.Count == 0 ? "Nothing that shows in the log" : string.Empty, width);

            DrawExtras(checks, faults, one, width);
        }

        private static bool IsCooldown(string key) => key == "burst" || key.StartsWith("cooldown.", StringComparison.Ordinal) || key.StartsWith("dot.", StringComparison.Ordinal) || key.StartsWith("buff.", StringComparison.Ordinal);
        private static bool IsExtra(string key) => key is "potion" or "food" or "weave";

        private void DrawChecks(List<Check> checks, float width)
        {
            const float rowH = 40f, pad = 14f;
            int columns = width >= 560f ? 2 : 1, rows = (checks.Count + columns - 1) / columns;
            float each = width / columns;
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            dl.AddRectFilled(min, min + new Vector2(width, rows * rowH + 8f), ImGui.ColorConvertFloat4ToU32(Field), 16f);
            for (int i = 0; i < checks.Count; i++)
                DrawCheck(dl, checks[i], new Vector2(min.X + i % columns * each + pad, min.Y + 4f + i / columns * rowH), each - pad * 2f, rowH);
            ImGui.Dummy(new Vector2(width, rows * rowH + 8f + 20f));
        }

        private void DrawCheck(ImDrawListPtr dl, Check check, Vector2 min, float width, float height)
        {
            // No marks for good and bad: what wasn't good is lit in the colour of lost time, and the rest is quiet.
            const float icon = 24f;
            float cy = min.Y + height * 0.5f, x = min.X, right = min.X + width;
            Vector4 tint = check.Good ? Positive : FaultTint(check.Key, Weight.Big);
            if (!check.Good)
                dl.AddRectFilled(new Vector2(min.X - 8f, min.Y + 2f), new Vector2(right + 8f, min.Y + height - 2f), ImGui.ColorConvertFloat4ToU32(tint with { W = 0.11f }), 10f);
            if (check.IconId != 0 && TryGetIconHandle(check.IconId, out var picture))
                dl.AddImageRounded(picture, new Vector2(x, cy - icon * 0.5f), new Vector2(x + icon, cy + icon * 0.5f), Vector2.Zero, Vector2.One, 0xFFFFFFFF, 5f);
            else
                DrawGlyphAtOn(dl, CheckGlyph(check.Key), new Vector2(x + 3f, cy - 8f), 16f, OnPicture, UiIconRow);
            x += icon + 10f;

            string says = check.Kind switch
            {
                CheckKind.Uses => $"{check.Did:0} of {check.Could:0}",
                CheckKind.Percent => UptimeText(check.Did),
                _ => check.Did == 0 ? "none" : $"{check.Did:0}",
            };
            using (UiNameFont.Push())
            {
                Vector2 ts = ImGui.CalcTextSize(says);
                dl.AddText(new Vector2(right - ts.X, cy - ts.Y * 0.5f), ImGui.ColorConvertFloat4ToU32(check.Good ? White : tint), says);
                right -= MathF.Max(ts.X, 54f) + 10f;
            }
            float bar = width < 330f ? 44f : 62f;
            if (check.Kind == CheckKind.Percent)
            {
                float l = right - bar, goal = l + bar * (float)Math.Clamp(check.Could / 100, 0, 1);
                dl.AddRectFilled(new Vector2(l, cy - 3f), new Vector2(right, cy + 3f), ImGui.ColorConvertFloat4ToU32(RuleStrong), 3f);
                dl.AddRectFilled(new Vector2(l, cy - 3f), new Vector2(l + bar * (float)Math.Clamp(check.Did / 100, 0, 1), cy + 3f), ImGui.ColorConvertFloat4ToU32(tint), 3f);
                dl.AddRectFilled(new Vector2(goal - 1f, cy - 6f), new Vector2(goal + 1f, cy + 6f), ImGui.ColorConvertFloat4ToU32(White with { W = 0.8f }));
                right = l - 10f;
            }
            else if (check.Kind == CheckKind.Uses && check.Could >= 1)
            {
                // One for each use there was time for. Too many for that, as over a whole raid, are a bar.
                int could = (int)check.Could, did = (int)check.Did;
                if (could <= 10)
                {
                    float one = MathF.Min(9f, bar / could), l = right - one * could;
                    for (int i = 0; i < could; i++)
                        dl.AddRectFilled(new Vector2(l + i * one, cy - 5f), new Vector2(l + (i + 1) * one - 2f, cy + 5f), ImGui.ColorConvertFloat4ToU32(i < did ? Positive : AccentYellow with { W = 0.55f }), 2f);
                }
                else
                {
                    dl.AddRectFilled(new Vector2(right - bar, cy - 3f), new Vector2(right, cy + 3f), ImGui.ColorConvertFloat4ToU32(AccentYellow with { W = 0.55f }), 3f);
                    dl.AddRectFilled(new Vector2(right - bar, cy - 3f), new Vector2(right - bar + bar * did / could, cy + 3f), ImGui.ColorConvertFloat4ToU32(Positive), 3f);
                }
                right -= bar + 10f;
            }
            using (UiPlainFont.Push())
                dl.AddText(new Vector2(x, cy - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(Ink), Fit(check.Name, right - x));
            if (ImGui.IsWindowHovered() && ImGui.IsMouseHoveringRect(min, min + new Vector2(width, height)))
                PaddedTooltip(check.Kind switch
                {
                    CheckKind.Uses => $"{check.Name}\nUsed {check.Did:0}, there was time for {check.Could:0}",
                    CheckKind.Percent => $"{check.Name}\n{UptimeText(check.Did)}, the goal is {check.Could:0}%",
                    _ => $"{check.Name}\n{(check.Did == 0 ? "Never" : check.Did == 1 ? "Once" : $"{check.Did:0} times")}{(check.Did > 0 && check.Good ? ", too little to matter" : string.Empty)}",
                });
        }

        /// <summary>Red is for deaths and nothing else (Maro, 2026-12-29). What was lost is orange.</summary>
        private static Vector4 FaultTint(string key, Weight weight) => key is "death" or "wiped" ? DeathRed
            : weight switch { Weight.Good => Positive, Weight.Big or Weight.Medium => AccentYellow, _ => Dim };

        private static FontAwesomeIcon CheckGlyph(string key) => key switch
        {
            "uptime" => FontAwesomeIcon.Clock,
            "weave" => FontAwesomeIcon.Cut,
            "gap" => FontAwesomeIcon.Pause,
            "dropped" => FontAwesomeIcon.Ban,
            "combo" => FontAwesomeIcon.Link,
            "burst" => FontAwesomeIcon.Users,
            "death" or "wiped" => FontAwesomeIcon.Skull,
            _ => FontAwesomeIcon.Star,
        };

        // ── What went wrong ───────────────────────────────────────

        private const float FaultRowH = 46f, FaultPad = 14f;
        /// <summary>The mistakes that are open, with their picture and what to do about them.</summary>
        private readonly HashSet<(string Key, int Pull, DateTime Run)> faultsOpen = new();

        /// <summary>A line for each mistake. What went well is one quiet line under them.</summary>
        private void DrawFaults(List<(Finding Finding, int Pull, string Where)> rows, string fine, float width)
        {
            Vector2 min = ImGui.GetCursorScreenPos();
            float height = rows.Sum(r => FaultRowH + OpenHeight(r.Finding, r.Pull, width)) + (fine.Length > 0 ? 42f : 0f);
            var dl = ImGui.GetWindowDrawList();
            dl.AddRectFilled(min, min + new Vector2(width, height), ImGui.ColorConvertFloat4ToU32(Field), 16f);
            float y = min.Y;
            for (int i = 0; i < rows.Count; i++)
            {
                if (i > 0)
                    dl.AddLine(new Vector2(min.X + FaultPad + 36f, y), new Vector2(min.X + width - FaultPad, y), ImGui.ColorConvertFloat4ToU32(RuleHair));
                y += DrawFault(rows[i].Finding, rows[i].Pull, rows[i].Finding.Title, rows[i].Finding.Short, rows[i].Where, new Vector2(min.X, y), width);
            }
            if (fine.Length > 0)
            {
                if (rows.Count > 0)
                    dl.AddLine(new Vector2(min.X + FaultPad + 36f, y), new Vector2(min.X + width - FaultPad, y), ImGui.ColorConvertFloat4ToU32(RuleHair));
                using (UiPlainFont.Push())
                    dl.AddText(new Vector2(min.X + FaultPad + (rows.Count > 0 ? 36f : 2f), y + 21f - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(Dim), Fit(fine, width - FaultPad * 2f - 36f));
            }
            ImGui.SetCursorScreenPos(min);
            ImGui.Dummy(new Vector2(width, height + 20f));
        }

        /// <summary>The potions and when they were drunk, the food, and what was lost by clipping.</summary>
        private void DrawExtras(IReadOnlyList<Check> checks, List<(Finding Finding, int Pull, string Where)> faults, PullReport? one, float width)
        {
            Check? potion = checks.FirstOrDefault(c => c.Key == "potion"), food = checks.FirstOrDefault(c => c.Key == "food"), weave = checks.FirstOrDefault(c => c.Key == "weave");
            if (potion == null && food == null && weave == null)
                return;
            var clip = faults.FirstOrDefault(f => f.Finding.Key == "weave");
            FightSection(potion != null ? "Potions and clipping" : "Clipping", string.Empty);
            Vector2 min = ImGui.GetCursorScreenPos();
            var dl = ImGui.GetWindowDrawList();
            float height = (potion != null ? FaultRowH : 0f) + (food != null ? FaultRowH : 0f) + (weave != null ? FaultRowH + (clip.Finding != null ? OpenHeight(clip.Finding, clip.Pull, width) : 0f) : 0f);
            dl.AddRectFilled(min, min + new Vector2(width, height), ImGui.ColorConvertFloat4ToU32(Field), 16f);
            float y = min.Y;
            if (potion != null)
            {
                float right = Row(potion.IconId, "potion", "Potion", $"{potion.Did:0} of {potion.Could:0}", potion.Good);
                // When, and whether the party's buffs were up for it.
                if (one != null && SnippetRotation(one) is { } its && its.Pull.Lanes.FirstOrDefault(l => l.Name == "Potion") is { } drunk)
                {
                    var buffs = its.Pull.Lanes.FirstOrDefault(l => l.Name == "Party buffs")?.Up ?? Array.Empty<RotationStretch>();
                    foreach (RotationStretch up in drunk.Up.Reverse())
                    {
                        bool burst = buffs.Sum(b => Math.Max(0, Math.Min(b.To, up.To) - Math.Max(b.From, up.From))) >= 8;
                        string says = FightLength(Math.Max(0, up.From)) + (buffs.Count == 0 || width < 560f ? string.Empty : burst ? " in the burst" : " outside the burst");
                        using (UiPlainFont.Push())
                        {
                            float w = ImGui.CalcTextSize(says).X + 18f;
                            Vector4 ink = buffs.Count == 0 ? OnPicture : burst ? Positive : AccentYellow;
                            var at = new Vector2(right - w, y - FaultRowH * 0.5f - 13f);
                            if (at.X < min.X + 130f)
                                break;
                            dl.AddRectFilled(at, at + new Vector2(w, 26f), ImGui.ColorConvertFloat4ToU32(ink with { W = 0.14f }), 8f);
                            dl.AddText(new Vector2(at.X + 9f, at.Y + 13f - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(ink), says);
                            right -= w + 6f;
                        }
                    }
                }
            }
            if (food != null)
                Row(food.IconId, "food", "Food", food.Good ? "eaten" : food.Could > 1 ? $"{food.Did:0} of {food.Could:0}" : "none", food.Good);
            if (weave != null)
            {
                if (clip.Finding != null)
                {
                    Line();
                    y += DrawFault(clip.Finding, clip.Pull, "GCD clipping", $"{(weave.Did == 1 ? "once" : $"{weave.Did:0} times")}, {clip.Finding.Short}", clip.Where, new Vector2(min.X, y), width);
                }
                else
                    Row(0, "weave", "GCD clipping", weave.Did == 0 ? "none" : "too little to matter", true);
            }
            ImGui.SetCursorScreenPos(min);
            ImGui.Dummy(new Vector2(width, height + 20f));

            void Line()
            {
                if (y > min.Y)
                    dl.AddLine(new Vector2(min.X + FaultPad + 36f, y), new Vector2(min.X + width - FaultPad, y), ImGui.ColorConvertFloat4ToU32(RuleHair));
            }

            float Row(uint iconId, string key, string label, string says, bool good)
            {
                Line();
                float left = FaultLine(dl, iconId, key, good ? OnPicture : AccentYellow, label, string.Empty, says, good ? White : AccentYellow, new Vector2(min.X, y), width, 0f);
                y += FaultRowH;
                return left;
            }
        }

        /// <summary>One line of a card: its picture, its name, and at the right end what it comes to.</summary>
        /// <returns>Where the text at the right begins.</returns>
        private float FaultLine(ImDrawListPtr dl, uint iconId, string key, Vector4 tint, string title, string where, string says, Vector4 ink, Vector2 min, float width, float end)
        {
            const float icon = 26f;
            float x = min.X + FaultPad, cy = min.Y + FaultRowH * 0.5f, right = min.X + width - FaultPad - end;
            if (iconId != 0 && TryGetIconHandle(iconId, out var picture))
                dl.AddImageRounded(picture, new Vector2(x, cy - icon * 0.5f), new Vector2(x + icon, cy + icon * 0.5f), Vector2.Zero, Vector2.One, 0xFFFFFFFF, 6f);
            else
            {
                dl.AddRectFilled(new Vector2(x, cy - icon * 0.5f), new Vector2(x + icon, cy + icon * 0.5f), ImGui.ColorConvertFloat4ToU32(tint with { W = 0.16f }), 7f);
                DrawGlyphAtOn(dl, CheckGlyph(key), new Vector2(x + 6f, cy - 7f), 14f, tint, UiIconSmall);
            }
            x += icon + 10f;
            using (UiNameFont.Push())
            {
                Vector2 ts = ImGui.CalcTextSize(says);
                dl.AddText(new Vector2(right - ts.X, cy - ts.Y * 0.5f), ImGui.ColorConvertFloat4ToU32(ink), says);
                right -= ts.X + 12f;
            }
            using (UiPlainFont.Push())
            {
                float line = cy - ImGui.GetTextLineHeight() * 0.5f;
                string shown = Fit(title, right - x);
                dl.AddText(new Vector2(x, line), ImGui.ColorConvertFloat4ToU32(White), shown);
                x += ImGui.CalcTextSize(shown).X + 10f;
                if (where.Length > 0 && ImGui.CalcTextSize(where).X < right - x)
                    dl.AddText(new Vector2(x, line), ImGui.ColorConvertFloat4ToU32(Dim), where);
            }
            return right;
        }

        private (string Key, int Pull, DateTime Run) FaultKey(Finding finding, int pull) => (finding.Key, pull, analysisOf.Run);

        /// <summary>What an open one takes beside its line. 0 while it is closed.</summary>
        private float OpenHeight(Finding finding, int pull, float width)
        {
            if (!faultsOpen.Contains(FaultKey(finding, pull)))
                return 0f;
            bool picture = RotationOfFault(finding, pull) != null;
            using (UiPlainFont.Push())
                return (picture ? SnippetHeight(finding) + 10f : 0f) + (picture && finding.AtSeconds.Count > 1 ? 36f : 0f)
                    + WrapToWidth(FaultText(finding), width - FaultPad * 2f).Count * (ImGui.GetTextLineHeight() + 3f) + 10f;
        }

        // One that was judged by an earlier version has its sentence and no more.
        private static string FaultText(Finding finding) => finding.Tip.Length > 0 ? finding.Tip : finding.Detail;

        private (Rotation Pull, IReadOnlyList<CooldownLane> Cooldowns)? RotationOfFault(Finding finding, int pull) =>
            pull >= 0 && pull < analysisPulls.Length && analysisPulls[pull] is { } report && finding.Moments.Count > 0 ? SnippetRotation(report) : null;

        /// <summary>One mistake, and under it, when it was pressed, the piece of the time line and what to do instead.</summary>
        /// <returns>The height it took.</returns>
        private float DrawFault(Finding finding, int pull, string title, string says, string where, Vector2 min, float width)
        {
            const float pad = FaultPad, chipH = 26f;
            var id = FaultKey(finding, pull);
            var dl = ImGui.GetWindowDrawList();
            ImGui.SetCursorScreenPos(min + new Vector2(4f, 3f));
            if (ImGui.InvisibleButton($"##fault{finding.Key}{pull}", new Vector2(width - 8f, FaultRowH - 6f)) && !faultsOpen.Remove(id))
                faultsOpen.Add(id);
            bool isOpen = faultsOpen.Contains(id), aimed = ImGui.IsItemHovered();
            if (aimed)
            {
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                dl.AddRectFilled(min + new Vector2(4f, 3f), min + new Vector2(width - 4f, FaultRowH - 3f), ImGui.ColorConvertFloat4ToU32(White with { W = 0.05f }), 12f);
            }
            Vector4 tint = FaultTint(finding.Key, finding.Weight);
            FaultLine(dl, finding.IconId, finding.Key, tint == Dim ? OnPicture : tint, title, where, says, tint == Dim ? OnPicture : tint, min, width, 22f);
            DrawGlyphAtOn(dl, isOpen ? FontAwesomeIcon.ChevronUp : FontAwesomeIcon.ChevronDown, new Vector2(min.X + width - pad - 10f, min.Y + FaultRowH * 0.5f - 5f), 10f, Faint, UiIconSmall);
            if (!isOpen)
                return FaultRowH;

            PullReport? report = pull >= 0 && pull < analysisPulls.Length ? analysisPulls[pull] : null;
            var rotation = RotationOfFault(finding, pull);
            float inner = width - pad * 2f, x = min.X + pad, y = min.Y + FaultRowH, lineH;
            bool chips = finding.AtSeconds.Count > 1 && rotation != null;
            List<string> lines;
            using (UiPlainFont.Push())
            {
                lines = WrapToWidth(FaultText(finding), inner);
                lineH = ImGui.GetTextLineHeight() + 3f;
            }

            ImGui.PushID($"{finding.Key}{pull}");
            if (rotation is { } its)
            {
                var key = (finding.Key, report!.StartUtc, report.Who);
                int shown = Math.Clamp(findingShown.GetValueOrDefault(key), 0, finding.Moments.Count - 1);
                RotationStretch moment = finding.Moments[shown];
                float tall = SnippetHeight(finding);
                ImGui.SetCursorScreenPos(new Vector2(x, y));
                bool open = ImGui.InvisibleButton("##snippet", new Vector2(inner, tall));
                bool hot = ImGui.IsItemHovered();
                if (hot)
                    ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                DrawSnippet(its.Pull, its.Cooldowns, finding, moment, new Vector2(x, y), inner, hot);
                if (open)
                {
                    // Up to the time line of that pull, at that moment.
                    if (pull != fightPull || fightAll)
                        PickPull(pull);
                    (rotationFitTo, rotationSeek) = ((moment.From - 8, moment.To + 12), true);
                }
                y += tall + 10f;
                if (chips)
                {
                    for (int i = 0; i < finding.Moments.Count; i++)
                    {
                        string at = FightLength(finding.AtSeconds[i]);
                        float w;
                        using (UiPlainFont.Push())
                            w = ImGui.CalcTextSize(at).X + 20f;
                        if (x + w > min.X + width - pad)
                            break;
                        ImGui.SetCursorScreenPos(new Vector2(x, y));
                        if (ImGui.InvisibleButton($"##at{i}", new Vector2(w, chipH)))
                            findingShown[key] = i;
                        bool over = ImGui.IsItemHovered(), on = i == shown;
                        if (over)
                            ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                        dl.AddRectFilled(new Vector2(x, y), new Vector2(x + w, y + chipH), ImGui.ColorConvertFloat4ToU32(on ? Accent : over ? BorderControl : RuleStrong), 8f);
                        using (UiPlainFont.Push())
                            dl.AddText(new Vector2(x + 10f, y + (chipH - ImGui.GetTextLineHeight()) * 0.5f), ImGui.ColorConvertFloat4ToU32(on ? White : OnPicture), at);
                        x += w + 6f;
                    }
                    y += chipH + 10f;
                    x = min.X + pad;
                }
            }
            ImGui.PopID();
            using (UiPlainFont.Push())
                foreach (string line in lines)
                {
                    dl.AddText(new Vector2(x, y), ImGui.ColorConvertFloat4ToU32(Dim), line);
                    y += lineH;
                }
            return FaultRowH + OpenHeight(finding, pull, width);
        }
    }
}
#endif
