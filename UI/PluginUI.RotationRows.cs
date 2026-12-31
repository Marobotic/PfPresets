#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using NativeMeter.Analysis;

namespace PfPresets
{
    /// <summary>One player's GCDs and abilities on a stretch of time: the same on the time line and in the small picture of a mistake.</summary>
    public partial class PluginUI
    {
        /// <summary>A stretch of a pull on the screen. <paramref name="Scale"/> is pixels a second, <paramref name="From"/> the second at the left edge.</summary>
        private readonly record struct TimeView(float Left, float Right, double From, float Scale)
        {
            public float X(double seconds) => Left + (float)((seconds - From) * Scale);
            public double At(float x) => From + (x - Left) / Scale;
        }

        private const float RotationRowsH = RotationGcd + 8f + RotationAbility;
        /// <summary>How long nothing else can be pressed after an ability, more or less: the game's animation lock.</summary>
        private const double AbilityLock = 0.65;
        /// <summary>The log's times are off by some hundredths. From here on a GCD is late.</summary>
        private const double LateFrom = 0.1;

        /// <summary>
        /// Every GCD is a block from the moment it was pressed to the moment the next one could have been, with a line at its end
        /// that goes through the abilities. What is between that line and the next GCD was lost, and is blank.
        /// Red is for being dead and nothing else, and the abilities' icons go on last: nothing lies over them.
        /// </summary>
        /// <param name="mouse">Where the pointer is, or null when it is somewhere else.</param>
        /// <param name="ground">What the rows lie on. The ruler's lines don't show through a GCD, where they would look like its end.</param>
        /// <returns>What the pointer is on, or nothing.</returns>
        private string DrawRotationRows(ImDrawListPtr dl, TimeView view, Rotation of, float y, Vector4 colour, Vector4 ground, Vector2? mouse)
        {
            string tip = string.Empty;
            float left = view.Left, right = view.Right, foot = y + RotationRowsH;
            dl.PushClipRect(new Vector2(left, y - 2f), new Vector2(right, foot + 2f), true);
            List<RotationStretch> pauses = Downtime(of);
            foreach (RotationStretch pause in pauses)
            {
                float a = MathF.Max(left, view.X(pause.From)), b = MathF.Min(right, view.X(pause.To));
                if (b <= a)
                    continue;
                dl.AddRectFilled(new Vector2(a, y - 1f), new Vector2(b, foot), ImGui.ColorConvertFloat4ToU32(Mix(ground, White, 0.07f)));
                if (On(a, b, y, foot))
                    tip = $"Downtime\n{RotationTime(Math.Max(0, pause.From))} to {RotationTime(pause.To)}";
            }
            foreach (RotationStretch dead in of.Dead)
            {
                float a = MathF.Max(left, view.X(dead.From)), b = MathF.Min(right, view.X(dead.To));
                if (b <= a)
                    continue;
                dl.AddRectFilled(new Vector2(a, y), new Vector2(b, foot), ImGui.ColorConvertFloat4ToU32(DeathRed with { W = 0.6f }));
                Name(a, b, "Dead");
                if (On(a, b, y, foot))
                    tip = $"Dead\n{FightLength(dead.From)} to {FightLength(dead.To)}";
            }

            bool icons = view.Scale >= RotationIconScale;
            float size = Math.Clamp(view.Scale * 1.45f, 9f, RotationGcd), small = Math.Clamp(view.Scale * 0.8f, 7f, RotationAbility);
            float taken = float.MinValue, top = y + RotationGcd + 8f;
            RotationStep? before = null;
            var abilities = new List<(RotationStep Step, float X)>();
            foreach (RotationStep step in of.Steps)
            {
                float x = view.X(step.At);
                if (step.Gcd)
                {
                    if (before != null)
                        Late(before.Ready, step.At);
                    before = step;
                    if (x > right)
                        break;
                    float to = view.X(step.Ready);
                    if (to < left)
                        continue;
                    if (icons)
                        Block(step, x, to);
                    else
                        dl.AddRectFilled(new Vector2(x, y + 4f), new Vector2(MathF.Max(x + 1f, to - (view.Scale > 2f ? 1f : 0f)), y + RotationGcd + 2f), ImGui.ColorConvertFloat4ToU32(colour with { W = 0.8f }));
                    if (On(x, to, y, y + RotationGcd + 5f))
                        tip = StepTip(of, step);
                    continue;
                }
                if (x > right || x < left - 40f)
                    continue;
                float end = view.X(step.At + AbilityLock);
                // Two between the same GCDs stand side by side. One that would be pushed away too far is a mark at its own time.
                float at = MathF.Max(x, taken);
                bool fits = icons && at - x <= small * 1.2f;
                if (fits)
                {
                    dl.AddRectFilled(new Vector2(x, top + 1f), new Vector2(end - 1f, foot - 1f), ImGui.ColorConvertFloat4ToU32(White with { W = 0.13f }), 2f);
                    dl.AddRectFilled(new Vector2(x, top + 1f), new Vector2(x + 1.5f, foot - 1f), ImGui.ColorConvertFloat4ToU32(OnPicture with { W = 0.8f }));
                    abilities.Add((step, at));
                    taken = at + small + 1f;
                }
                else // where there is an icon already, only the strip above it is free
                    dl.AddRectFilled(new Vector2(x, x < taken ? top - 3f : top + 3f), new Vector2(x + 2f, x < taken ? top : foot - 4f), ImGui.ColorConvertFloat4ToU32(OnPicture with { W = icons ? 1f : 0.45f }));
                if (On(fits ? at : x - 2f, fits ? at + small : x + 4f, top, foot))
                    tip = StepTip(of, step);
            }
            foreach (var (step, x) in abilities)
                RotationIcon(dl, of, step, new Vector2(x, top + (RotationAbility - small) * 0.5f), small);
            dl.PopClipRect();
            return tip;

            bool On(float a, float b, float top, float bottom) => mouse is { } m && m.X >= a && m.X < MathF.Max(b, a + 2f) && m.Y >= top && m.Y <= bottom;

            void Block(RotationStep step, float x, float to)
            {
                float bottom = y + RotationGcd + 5f;
                dl.AddRectFilled(new Vector2(x, y - 1f), new Vector2(MathF.Max(x + 2f, to - 1f), bottom), ImGui.ColorConvertFloat4ToU32(Mix(ground, colour, 0.22f)), 3f);
                if (step.Cast > 0)
                    dl.AddRectFilled(new Vector2(x, bottom - 4f), new Vector2(view.X(step.At + step.Cast), bottom), ImGui.ColorConvertFloat4ToU32(colour with { W = 0.85f }));
                dl.AddRectFilled(new Vector2(x, y - 1f), new Vector2(x + 2f, bottom), ImGui.ColorConvertFloat4ToU32(colour));
                // Where it ends, down through the abilities: one that reaches over this line has pushed the next GCD away.
                dl.AddRectFilled(new Vector2(to - 1f, y - 1f), new Vector2(to, foot), ImGui.ColorConvertFloat4ToU32(colour with { W = 0.75f }));
                float its = MathF.Min(size, MathF.Max(9f, to - x - 4f)); // a short one doesn't lie under the next
                RotationIcon(dl, of, step, new Vector2(x + 2f, y + (RotationGcd - its) * 0.5f), its);
            }

            void Late(double from, double to)
            {
                double late = to - from;
                if (late < LateFrom || view.X(to) < left || view.X(from) > right
                    || pauses.Concat(of.Dead).Any(p => p.From < to && p.To > from - 0.5))
                    return;
                float a = view.X(from), b = MathF.Max(a + 1f, view.X(to));
                if (icons) // blank, without the ruler's lines either
                    dl.AddRectFilled(new Vector2(a, y - 1f), new Vector2(b, y + RotationGcd + 5f), ImGui.ColorConvertFloat4ToU32(ground));
                if (On(a, b, y, y + RotationGcd + 5f))
                    tip = $"{Seconds(late)} late\nThe GCD was ready at {RotationTime(from)}";
            }

            // In the middle, if nothing was pressed where it would stand.
            void Name(float a, float b, string name)
            {
                using (UiPlainFont.Push())
                {
                    Vector2 ts = ImGui.CalcTextSize(name);
                    float x = (a + b - ts.X) * 0.5f;
                    double from = view.At(x - RotationGcd - 4f), to = view.At(x + ts.X + 4f);
                    if (b - a > ts.X + 12f && !of.Steps.Any(s => s.At > from && s.At < to))
                        dl.AddText(new Vector2(x, y + (RotationRowsH - ts.Y) * 0.5f), ImGui.ColorConvertFloat4ToU32(White), name);
                }
            }
        }

        /// <summary>When the uptime stands still: nothing to hit or unable to act, which often lie over each other.</summary>
        private static List<RotationStretch> Downtime(Rotation of)
        {
            var all = new List<RotationStretch>();
            foreach (RotationStretch next in of.Away.Concat(of.Held).OrderBy(p => p.From))
                if (all.Count > 0 && next.From <= all[^1].To + 0.1)
                    all[^1] = all[^1] with { To = Math.Max(all[^1].To, next.To) };
                else
                    all.Add(next);
            return all;
        }

        private static Vector4 Mix(Vector4 under, Vector4 over, float much) => Vector4.Lerp(under, over, much) with { W = 1f };

        private static string Seconds(double seconds) => $"{seconds.ToString(seconds < 1 ? "0.00" : "0.0", CultureInfo.InvariantCulture)} s";

        private static string StepTip(Rotation of, RotationStep step) => of.Actions[step.Action].Name + "\n" + RotationTime(step.At)
            + (step.Cast > 0 ? $", {step.Cast.ToString("0.00", CultureInfo.InvariantCulture)} s cast" : string.Empty)
            + (step.Gcd ? $", GCD {(step.Ready - step.At).ToString("0.00", CultureInfo.InvariantCulture)} s, ends {RotationTime(step.Ready)}" : string.Empty);

        private void RotationIcon(ImDrawListPtr dl, Rotation of, RotationStep step, Vector2 at, float size)
        {
            if (TryGetIconHandle(of.Actions[step.Action].IconId, out var picture))
                dl.AddImageRounded(picture, at, at + new Vector2(size), Vector2.Zero, Vector2.One, 0xFFFFFFFF, size * 0.16f);
            else
                dl.AddRectFilled(at, at + new Vector2(size), ImGui.ColorConvertFloat4ToU32(BorderControl), size * 0.16f);
        }

        // ── A mistake, as it was ──────────────────────────────────

        private const float SnippetHead = 20f, SnippetLane = 24f;

        /// <summary>The seconds around a mistake, with a bracket above what was lost.</summary>
        /// <param name="lane">A cooldown's or a status's own row under it, when it is about one.</param>
        private void DrawSnippet(Rotation of, IReadOnlyList<CooldownLane> cooldowns, Finding finding, RotationStretch moment, Vector2 min, float width, bool hot)
        {
            CooldownLane? cooldown = finding.Key.StartsWith("cooldown.", StringComparison.Ordinal) ? cooldowns.FirstOrDefault(c => finding.Key == $"cooldown.{c.Action}") : null;
            RotationLane? kept = finding.Key == "burst" ? of.Lanes.FirstOrDefault(l => l.Name == "Party buffs")
                : finding.Key.StartsWith("dot.", StringComparison.Ordinal) || finding.Key.StartsWith("buff.", StringComparison.Ordinal) ? of.Lanes.FirstOrDefault(l => l.IconId == finding.IconId) : null;
            float height = SnippetHeight(finding);
            var dl = ImGui.GetWindowDrawList();
            var max = min + new Vector2(width, height);
            dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(Ground), 10f);

            // A long one is shown as it begins: what matters is how it came to it.
            double end = Math.Min(moment.To, moment.From + 26), span = Math.Max(end - moment.From, 0) + 9;
            float scale = MathF.Min(width / (float)span, 40f);
            var view = new TimeView(min.X, max.X, (moment.From + end) * 0.5 - width / scale * 0.5, scale);
            Vector2 mouse = ImGui.GetMousePos();
            float y = min.Y + SnippetHead + 5f;

            dl.PushClipRect(min, max, true);
            using (UiPlainFont.Push())
            {
                double step = RotationTicks.First(t => t * scale >= 54);
                for (double at = Math.Max(0, Math.Ceiling(view.From / step) * step); view.X(at) < max.X; at += step)
                {
                    float x = view.X(at);
                    dl.AddLine(new Vector2(x, min.Y + SnippetHead), new Vector2(x, max.Y), ImGui.ColorConvertFloat4ToU32(RuleHair));
                    if (x + 3f + ImGui.CalcTextSize(FightLength(at)).X < max.X)
                        dl.AddText(new Vector2(x + 3f, min.Y + 2f), ImGui.ColorConvertFloat4ToU32(Dim), FightLength(at));
                }
            }
            float a = MathF.Max(min.X + 1f, view.X(moment.From)), b = MathF.Min(max.X - 1f, MathF.Max(view.X(moment.To), a + 3f));
            uint mark = ImGui.ColorConvertFloat4ToU32(finding.Key is "death" or "wiped" ? DeathRed : AccentYellow);
            if (finding.Key is not ("weave" or "gap" or "death" or "wiped")) // those have their own colour in the rows
                dl.AddRectFilled(new Vector2(a, y - 1f), new Vector2(b, y + RotationRowsH), ImGui.ColorConvertFloat4ToU32(AccentYellow with { W = 0.18f }));
            dl.AddRectFilled(new Vector2(a, y - 6f), new Vector2(b, y - 4f), mark);
            dl.AddRectFilled(new Vector2(a, y - 6f), new Vector2(a + 2f, y - 1f), mark);
            dl.AddRectFilled(new Vector2(b - 2f, y - 6f), new Vector2(b, y - 1f), mark);
            string tip = DrawRotationRows(dl, view, of, y, Accent, Ground, hot ? mouse : null);

            if (cooldown != null || kept != null)
            {
                y += RotationRowsH + 5f;
                foreach (RotationStretch up in cooldown?.Cooling ?? kept!.Up)
                    Bar(up, cooldown != null ? BorderControl : Positive with { W = 0.62f });
                foreach (RotationStretch waits in cooldown?.Waiting ?? Array.Empty<RotationStretch>())
                    Bar(waits, RotationWaits with { W = 0.8f });
                foreach (double use in cooldown?.Uses ?? Array.Empty<double>())
                    dl.AddRectFilled(new Vector2(view.X(use), y), new Vector2(view.X(use) + 3f, y + 16f), ImGui.ColorConvertFloat4ToU32(White), 1f);
                if (TryGetIconHandle(cooldown?.IconId ?? kept!.IconId, out var picture))
                    dl.AddImageRounded(picture, new Vector2(min.X + 4f, y - 1f), new Vector2(min.X + 22f, y + 17f), Vector2.Zero, Vector2.One, 0xFFFFFFFF, 4f);
            }
            dl.PopClipRect();
            if (hot)
            {
                dl.AddRect(min, max, ImGui.ColorConvertFloat4ToU32(BorderControl), 10f);
                PaddedTooltip(tip.Length > 0 ? tip : "Open it in the rotation");
            }

            void Bar(RotationStretch s, Vector4 colour)
            {
                float l = MathF.Max(min.X, view.X(s.From)), r = MathF.Min(max.X, view.X(s.To));
                if (r > l)
                    dl.AddRectFilled(new Vector2(l, y), new Vector2(r, y + 16f), ImGui.ColorConvertFloat4ToU32(colour), 3f);
            }
        }

        private static float SnippetHeight(Finding finding) => SnippetHead + RotationRowsH + 11f
            + (finding.Key == "burst" || finding.Key.StartsWith("cooldown.", StringComparison.Ordinal) || finding.Key.StartsWith("dot.", StringComparison.Ordinal) || finding.Key.StartsWith("buff.", StringComparison.Ordinal) ? SnippetLane : 0f);
    }
}
#endif
