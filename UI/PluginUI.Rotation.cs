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
    /// A pull's rotation on a time line, in Battle History: every action when it was used, the cooldowns and what has to
    /// stay up under it, and another of the player's pulls beside it to compare. The wheel zooms, dragging moves.
    /// What is drawn is worked out by NativeMeter/Analysis/Rotation.cs.
    /// </summary>
    public partial class PluginUI
    {
        /// <summary>One rotation that is shown, and everything about it that doesn't change from frame to frame.</summary>
        private sealed record ShownRotation(PullReport Report, Task<(Rotation Pull, IReadOnlyList<CooldownLane> Cooldowns)?> Load)
        {
            public (Rotation Pull, IReadOnlyList<CooldownLane> Cooldowns)? Ready => Load.IsCompletedSuccessfully ? Load.Result : null;
        }

        private const float RotationRuler = 30f, RotationGcd = 32f, RotationAbility = 22f, RotationMostScale = 90f;
        /// <summary>From here on down the icons would be on top of each other, so a GCD is a block.</summary>
        private const float RotationIconScale = 6.5f;
        private const double RotationBefore = 4;

        private ShownRotation? rotationMine, rotationOther;
        /// <summary>The pull it is compared with, by when it began.</summary>
        private DateTime? rotationWith;
        /// <summary>Or the percentile on FFLogs it is compared with.</summary>
        private int? rotationLadder;
        private (DateTime Mine, string Who, DateTime Other) rotationCounted;
        private IReadOnlyList<UseCount> rotationCounts = Array.Empty<UseCount>();
        /// <summary>Pixels a second, and the second at the left edge. They stay when another pull is looked at.</summary>
        private float rotationScale = 16f;
        private double rotationFrom = -RotationBefore;
        /// <summary>The pointer was on the time line in the last frame: the wheel is for that, and not for the page.</summary>
        private bool rotationHovered;
        /// <summary>When the wheel last moved the page, and whether it is the time line's now.</summary>
        private DateTime pageWheelAt;
        private bool rotationWheel;

        /// <summary>
        /// Over the time line the wheel goes left and right, and never moves the page (Maro, 2026-12-29). A page that is being
        /// scrolled goes on until the wheel rests: the time line coming in under the pointer doesn't stop it.
        /// </summary>
        private bool RotationTakesWheel()
        {
            if (!rotationWheel && ImGui.GetIO().MouseWheel != 0f)
                pageWheelAt = DateTime.UtcNow;
            return rotationWheel = rotationHovered && (ImGui.GetIO().KeyCtrl || DateTime.UtcNow - pageWheelAt > TimeSpan.FromSeconds(0.35));
        }

        /// <summary>The stretch to show next, once it is known how wide it is drawn.</summary>
        private (double From, double To)? rotationFitTo;

        private static readonly Vector4 RotationTheirs = ColorFromHex("#8e8e93"), RotationWaits = ColorFromHex("#ff9f0a");

        private ShownRotation? LoadRotation(ShownRotation? shown, PullReport report)
        {
            if (shown?.Report.StartUtc == report.StartUtc && shown.Report.Who == report.Who)
                return shown;
            // Somebody else's came with their report.
            if (report.Rotation is { } theirs)
                return new ShownRotation(report, Task.Run(() => ((Rotation, IReadOnlyList<CooldownLane>)?)(theirs, Rotations.Cooldowns(theirs))));
            if (report.Who.Length > 0)
                return null;
            if (Meter?.Reports is not { } store || !store.HasRotation(report))
                return null;
            return new ShownRotation(report, Task.Run(async () =>
                await store.RotationOf(report).ConfigureAwait(false) is { } pull ? (pull, Rotations.Cooldowns(pull)) : ((Rotation, IReadOnlyList<CooldownLane>)?)null));
        }

        // ── The page ──────────────────────────────────────────────

        private void DrawRotation(FightRun run, float width)
        {
            PullReport? report = analysisPulls[fightPull];
            if (report == null)
            {
                DrawAnalysisNote(NoReport(), width);
                return;
            }
            rotationMine = LoadRotation(rotationMine, report);
            if (rotationMine == null || rotationMine is { Load.IsCompleted: true, Ready: null })
            {
                DrawRotationMissing(run, width);
                return;
            }
            if (rotationMine.Ready is not { } mine)
            {
                DrawAnalysisNote("Reading the rotation...", width);
                return;
            }

            var others = RotationsToCompare(report);
            var (name, detail) = RotationRival(report, others);
            DrawRotationBar(report, name, detail, others, width);
            ImGui.Dummy(new Vector2(0f, 12f));
            PullReport? with = rotationOther?.Report;
            DrawRotationLines(report, mine, with, name, rotationOther?.Ready, width);
            if (with != null && rotationOther?.Ready is { } other)
                DrawRotationCounts(report, mine.Pull, with, name, other.Pull, width);
        }

        /// <summary>Finds what was chosen in the menu, and says it: "Pull 4" and how long, or "FFLogs 75th" and how hard it hit.</summary>
        private (string Name, string Detail) RotationRival(PullReport report, List<PullReport> others)
        {
            if (rotationLadder is { } percentile && Ladder is { } ladder)
            {
                string name = $"FFLogs {Ordinal(percentile)}";
                var pull = ladder.PullOf(report.Territory, report.JobId, percentile);
                if (!pull.IsCompleted)
                {
                    rotationOther = null;
                    return (name, "reading it...");
                }
                if (!pull.IsCompletedSuccessfully || pull.Result is not { Rotation: { } rotation } theirs)
                {
                    rotationOther = null;
                    return (name, "couldn't be read");
                }
                if (rotationOther?.Report != theirs)
                    rotationOther = new ShownRotation(theirs, Task.Run(() => ((Rotation, IReadOnlyList<CooldownLane>)?)(rotation, Rotations.Cooldowns(rotation))));
                LadderRow? row = ladder.Known(report.Territory, report.JobId)?.Rows.Find(r => r.Percentile == percentile);
                return (name, row != null ? $"{FightNumber(row.Rdps)} rDPS" : string.Empty);
            }
            PullReport? with = rotationWith is { } chosen ? others.Find(r => r.StartUtc == chosen) : null;
            rotationOther = with == null ? null : LoadRotation(rotationOther, with);
            return with == null ? (string.Empty, string.Empty) : (RotationName(with), FightLength((with.EndUtc - with.StartUtc).TotalSeconds));
        }

        private static string Ordinal(int n) => (n % 100) is 11 or 12 or 13 ? $"{n}th" : (n % 10) switch { 1 => $"{n}st", 2 => $"{n}nd", 3 => $"{n}rd", _ => $"{n}th" };

        /// <summary>The kills at a few percentiles of yesterday, once FFLogs has been asked, which is when the menu is open.</summary>
        private void DrawLadderItems(PullReport report)
        {
            if (Ladder is not { } ladder)
                return;
            var asked = ladder.ListOf(report.Territory, report.JobId);
            LadderResponse? list = asked.IsCompletedSuccessfully ? asked.Result : null;
            RotationMenuHead(!asked.IsCompleted ? "Reading FFLogs..." : list == null ? "FFLogs couldn't be read. Open this again to retry."
                : list.Rows.Count == 0 ? "FFLogs has no kills of this on your job"
                : $"FFLogs, {list.Period switch { "day" => "yesterday", "week" => "last 7 days", _ => "last 30 days" }}, {list.Kills} kills");
            foreach (LadderRow row in list?.Rows ?? new List<LadderRow>())
                if (IosMenuCheckItem($"{Ordinal(row.Percentile)} percentile:  {FightNumber(row.Rdps)} rDPS,  {(row.Place == 1 ? "best" : Ordinal(row.Place))} of {list!.Kills}", rotationLadder == row.Percentile))
                    (rotationLadder, rotationWith) = (row.Percentile, null);
        }

        private void RotationMenuHead(string text)
        {
            using (UiCaptionFont.Push())
            {
                Vector2 at = ImGui.GetCursorScreenPos();
                float w = MathF.Max(ImGui.CalcTextSize(text).X + 24f, 190f);
                ImGui.GetWindowDrawList().AddText(at + new Vector2(10f, 8f), ImGui.ColorConvertFloat4ToU32(Dim), text);
                ImGui.Dummy(new Vector2(w, 28f));
            }
        }

        private void DrawRotationMissing(FightRun run, float width)
        {
            // It is read by itself: see JudgeOldFights.
            LogFile? file = Meter?.FfLogs.LogOf(run.StartUtc, run.EndUtc, run.Character);
            DrawAnalysisNote(Meter?.OldPulls?.Reading == run.StartUtc ? "Reading it from the log..." : file == null ? "This pull's rotation wasn't saved, and its log is gone."
                : "This pull's rotation isn't in the log.", width);
        }

        /// <summary>The player's other pulls of this duty on this job, newest first.</summary>
        private List<PullReport> RotationsToCompare(PullReport report)
        {
            var from = (report.StartUtc, report.Who, Meter?.ReportsVersion ?? 0);
            if (rotationListOf == from)
                return rotationList;
            rotationListOf = from;
            // Of somebody else, what there is of this raid.
            if (report.Who.Length > 0)
                return rotationList = analysisPulls.OfType<PullReport>().Where(r => r.JobId == report.JobId && r.StartUtc != report.StartUtc && r.Rotation != null).Reverse().ToList();
            return rotationList = Meter?.Reports is not { } store ? new List<PullReport>()
                : store.Entries.Where(r => r.Territory == report.Territory && r.JobId == report.JobId && r.StartUtc != report.StartUtc && store.HasRotation(r))
                    .Reverse().Take(60).ToList();
        }
        private (DateTime, string, long) rotationListOf;
        private List<PullReport> rotationList = new();

        private string RotationName(PullReport report)
        {
            int here = Array.FindIndex(analysisPulls, r => r?.StartUtc == report.StartUtc);
            return here >= 0 ? $"Pull {here + 1}" : report.StartUtc.ToLocalTime().ToString("d MMM, HH:mm", CultureInfo.InvariantCulture);
        }

        private static string RotationGrade(PullReport report) => report.Uptime is { } u ? $"{report.Grade}, {UptimeText(u)}" : "no grade";

        /// <summary>What it is compared with, and the zoom.</summary>
        private void DrawRotationBar(PullReport report, string name, string detail, List<PullReport> others, float width)
        {
            const float height = 38f, gap = 8f;
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            float buttons = height * 3f + gap * 2f, pill = MathF.Min(width - buttons - gap * 2f, 380f);

            bool can = others.Count > 0 || Ladder != null;
            bool open = ImGui.InvisibleButton("##rotationwith", new Vector2(pill, height)) && can;
            bool hot = can && ImGui.IsItemHovered();
            if (hot)
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
            dl.AddRectFilled(min, min + new Vector2(pill, height), ImGui.ColorConvertFloat4ToU32(hot ? Raised : Field), 12f);
            string says = name.Length > 0 ? $"With {name}{(detail.Length > 0 ? $", {detail}" : string.Empty)}" : can ? "Compare with FFLogs or another pull" : "No other pull to compare yet";
            DrawGlyphAtOn(dl, FontAwesomeIcon.ExchangeAlt, min + new Vector2(13f, 11.5f), 15f, can ? Accent : Dim, UiIconSmall);
            using (UiBodyFont.Push())
                dl.AddText(new Vector2(min.X + 38f, min.Y + (height - ImGui.GetTextLineHeight()) * 0.5f), ImGui.ColorConvertFloat4ToU32(can ? White : Dim), Fit(says, pill - 38f - (can ? 30f : 10f)));
            if (can)
                DrawGlyphAtOn(dl, FontAwesomeIcon.ChevronDown, new Vector2(min.X + pill - 24f, min.Y + 13.5f), 11f, Dim, UiIconSmall);
            if (open)
            {
                Ladder?.Forget(report.Territory, report.JobId); // what couldn't be read is asked for again
                ImGui.OpenPopup("##rotationpulls");
            }
            ImGui.SetNextWindowPos(min + new Vector2(0f, height + 4f));
            ImGui.SetNextWindowSizeConstraints(Vector2.Zero, new Vector2(float.MaxValue, 400f));
            PushIosMenuStyle();
            if (ImGui.BeginPopup("##rotationpulls"))
            {
                ImGui.PushStyleVar(ImGuiStyleVar.ItemSpacing, Vector2.Zero);
                if (IosMenuCheckItem("Nothing", rotationWith == null && rotationLadder == null))
                    (rotationWith, rotationLadder) = (null, null);
                DrawLadderItems(report);
                if (others.Count > 0)
                    RotationMenuHead(report.Who.Length > 0 ? $"{report.Who}'s pulls" : "Your pulls");
                foreach (PullReport other in others)
                {
                    ImGui.PushID(other.StartUtc.GetHashCode());
                    if (IosMenuCheckItem($"{RotationName(other)}:  {FightLength((other.EndUtc - other.StartUtc).TotalSeconds)},  {RotationGrade(other)}", other.StartUtc == rotationWith))
                        (rotationWith, rotationLadder) = (other.StartUtc, null);
                    ImGui.PopID();
                }
                ImGui.PopStyleVar();
                ImGui.EndPopup();
            }
            PopIosMenuStyle();

            float x = min.X + width - buttons;
            if (RotationButton("##rotationout", FontAwesomeIcon.Minus, "Zoom out", new Vector2(x, min.Y), height))
                ZoomRotation(1f / 1.5f, 0.5f);
            if (RotationButton("##rotationin", FontAwesomeIcon.Plus, "Zoom in", new Vector2(x + height + gap, min.Y), height))
                ZoomRotation(1.5f, 0.5f);
            if (RotationButton("##rotationall", FontAwesomeIcon.Expand, "Show all of it", new Vector2(x + 2f * (height + gap), min.Y), height))
                (rotationScale, rotationFrom) = (0f, -RotationBefore); // it is held at the smallest that fits
            ImGui.SetCursorScreenPos(min);
            ImGui.Dummy(new Vector2(width, height));
        }

        private bool RotationButton(string id, FontAwesomeIcon icon, string tip, Vector2 at, float size)
        {
            ImGui.SetCursorScreenPos(at);
            bool pressed = ImGui.InvisibleButton(id, new Vector2(size));
            bool hot = ImGui.IsItemHovered();
            var dl = ImGui.GetWindowDrawList();
            dl.AddRectFilled(at, at + new Vector2(size), ImGui.ColorConvertFloat4ToU32(hot ? Raised : Field), 12f);
            DrawGlyphAtOn(dl, icon, at + new Vector2(size * 0.32f), size * 0.36f, White, UiIconSmall);
            if (hot)
            {
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                PaddedTooltip(tip);
            }
            return pressed;
        }

        /// <param name="at">What stays where it is: 0 is the left edge, 1 the right one.</param>
        private void ZoomRotation(float by, float at)
        {
            float before = rotationScale;
            rotationScale = Math.Clamp(before * by, rotationFit, RotationMostScale);
            rotationFrom += at * rotationShownWidth * (1.0 / before - 1.0 / rotationScale);
        }
        private float rotationFit = 1f, rotationShownWidth = 1f;

        // ── The time line ─────────────────────────────────────────

        private void DrawRotationLines(PullReport report, (Rotation Pull, IReadOnlyList<CooldownLane> Cooldowns) mine,
            PullReport? with, string name, (Rotation Pull, IReadOnlyList<CooldownLane> Cooldowns)? other, float width)
        {
            const float caption = 28f, between = 12f, pad = 14f, map = 24f;
            Rotation pull = mine.Pull;
            bool both = other != null, names = width >= 700f;
            float gutter = names ? 204f : 44f;
            float laneH = both ? 36f : 26f;

            // The cooldowns and what stays up of both, by name: one of the pulls may not have used it.
            var cooldowns = mine.Cooldowns.Concat(other?.Cooldowns ?? Array.Empty<CooldownLane>()).DistinctBy(c => c.Action).ToList();
            var kept = pull.Lanes.Concat(other?.Pull.Lanes ?? Array.Empty<RotationLane>()).DistinctBy(l => l.Name).ToList();
            float player = caption + RotationGcd + 8f + RotationAbility + between;
            // Which boss it was when, over an ultimate's ruler.
            float bossRow = report.Phases.Count > 1 ? 24f : 0f;
            float height = bossRow + RotationRuler + player * (both ? 2f : 1f) + 8f + (cooldowns.Count + kept.Count) * laneH + 10f;

            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            var max = min + new Vector2(width, height);
            float left = min.X + gutter, right = max.X - pad, shown = right - left;
            double end = pull.Seconds + 2; // what the other did after that has nothing beside it
            rotationShownWidth = shown;
            rotationFit = (float)(shown / (end + RotationBefore));
            if (rotationFitTo is { } fit)
            {
                double to = Math.Min(fit.To, end), length = Math.Max(4, to - fit.From + 4);
                (rotationScale, rotationFrom, rotationFitTo) = ((float)(shown / length), fit.From - 2, null);
            }
            rotationScale = Math.Clamp(rotationScale, rotationFit, RotationMostScale);

            dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(Field), 16f);
            ImGui.InvisibleButton("##rotationline", new Vector2(width, height));
            rotationHovered = ImGui.IsItemHovered() || ImGui.IsItemActive();
            Vector2 mouse = ImGui.GetMousePos();
            if (ImGui.IsItemActive() && ImGui.GetIO().MouseDelta != Vector2.Zero)
                rotationFrom -= ImGui.GetIO().MouseDelta.X / rotationScale;
            else if (ImGui.IsItemHovered() && ImGui.GetIO().KeyCtrl && ImGui.GetIO().MouseWheel != 0f)
                ZoomRotation(MathF.Pow(1.25f, ImGui.GetIO().MouseWheel), Math.Clamp((mouse.X - left) / shown, 0f, 1f));
            else if (ImGui.IsItemHovered() && rotationWheel)
                rotationFrom -= ImGui.GetIO().MouseWheel * 0.12 * shown / rotationScale;
            rotationFrom = Math.Clamp(rotationFrom, -RotationBefore, Math.Max(-RotationBefore, end - shown / rotationScale));

            string tip = string.Empty;
            bool inside = ImGui.IsItemHovered() && !ImGui.IsItemActive() && mouse.X >= left && mouse.X <= right;
            double pointed = rotationFrom + (mouse.X - left) / rotationScale;

            float y = min.Y;
            dl.PushClipRect(new Vector2(left, min.Y), new Vector2(right, max.Y), true);
            if (bossRow > 0f)
            {
                for (int i = 0; i < report.Phases.Count; i++)
                {
                    BossPhase phase = report.Phases[i];
                    float a = MathF.Max(left, RotationX(left, phase.From)), b = MathF.Min(right, RotationX(left, phase.To));
                    if (b - a < 4f)
                        continue;
                    dl.AddRectFilled(new Vector2(a, y + 6f), new Vector2(b - 2f, y + bossRow + 2f), ImGui.ColorConvertFloat4ToU32(RuleStrong), 6f);
                    using (UiCaptionFont.Push())
                        if (b - a > 34f)
                            dl.AddText(new Vector2(a + 8f, y + 14f - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(OnPicture), Fit($"P{i + 1} {phase.Name}", b - a - 18f));
                }
                y += bossRow;
            }
            DrawRotationRuler(dl, left, right, y, max.Y - 10f);
            y += RotationRuler;
            foreach (Finding finding in report.Findings.Where(f => f.Weight != Weight.Good))
                foreach (double at in finding.AtSeconds)
                {
                    var dot = new Vector2(RotationX(left, at), y - 6f);
                    dl.AddCircleFilled(dot, 3.5f, ImGui.ColorConvertFloat4ToU32(FaultTint(finding.Key, finding.Weight)), 16);
                    if (inside && Vector2.Distance(mouse, dot) < 8f)
                        tip = $"{finding.Title}\n{FightLength(at)}";
                }
            dl.PopClipRect();

            // Under everything in the rows, so that it doesn't lie over what is looked at.
            bool pointing = inside && pointed >= -RotationBefore;
            if (pointing)
                dl.AddLine(new Vector2(mouse.X, y), new Vector2(mouse.X, max.Y - 10f), ImGui.ColorConvertFloat4ToU32(White with { W = 0.35f }));
            DrawPlayer(pull, "This pull", RotationTitle(RotationGrade(report), pull), Accent);
            if (other is { } o)
                DrawPlayer(o.Pull, name, RotationTitle(RotationGrade(with!), o.Pull), RotationTheirs);

            y += 4f;
            dl.AddLine(new Vector2(min.X + pad, y), new Vector2(right, y), ImGui.ColorConvertFloat4ToU32(RuleHair));
            y += 4f;
            foreach (CooldownLane lane in cooldowns)
                DrawLane(lane.Name, lane.IconId, (from, tall, first) =>
                {
                    if ((first ? mine.Cooldowns : other!.Value.Cooldowns).FirstOrDefault(c => c.Action == lane.Action) is { } its)
                        DrawCooldown(its, from, tall, first);
                });
            foreach (RotationLane lane in kept)
                DrawLane(lane.Name, lane.IconId, (from, tall, first) =>
                {
                    Rotation of = first ? pull : other!.Value.Pull;
                    foreach (RotationStretch up in of.Lanes.FirstOrDefault(l => l.Name == lane.Name)?.Up ?? Array.Empty<RotationStretch>())
                        if (Stretch(up, from, tall, (first ? Positive : RotationTheirs) with { W = 0.62f }))
                            tip = $"{lane.Name}\n{FightLength(Math.Max(0, up.From))} to {FightLength(up.To)}";
                });

            if (pointing)
                PaddedTooltip(tip.Length > 0 ? tip : RotationTime(pointed));

            ImGui.SetCursorScreenPos(new Vector2(min.X, max.Y));
            ImGui.Dummy(new Vector2(width, 10f));
            DrawRotationMap(report, pull, other?.Pull, end, width, map);
            ImGui.Dummy(new Vector2(0f, 10f));
            using (UiPlainFont.Push())
            {
                Vector2 at = ImGui.GetCursorScreenPos() + new Vector2(4f, 0f);
                float line = ImGui.GetTextLineHeight();
                foreach (var (what, ink) in RotationKey)
                {
                    dl.AddRectFilled(new Vector2(at.X, at.Y + line * 0.5f - 5f), new Vector2(at.X + 10f, at.Y + line * 0.5f + 5f), ImGui.ColorConvertFloat4ToU32(ink), 3f);
                    dl.AddText(new Vector2(at.X + 16f, at.Y), ImGui.ColorConvertFloat4ToU32(Dim), what);
                    at.X += 16f + ImGui.CalcTextSize(what).X + 18f;
                }
                const string how = "Scroll or drag to move, Ctrl + scroll to zoom";
                float wide = ImGui.CalcTextSize(how).X;
                if (at.X + wide <= min.X + width - 4f)
                    dl.AddText(new Vector2(min.X + width - 4f - wide, at.Y), ImGui.ColorConvertFloat4ToU32(Dim), how);
                ImGui.Dummy(new Vector2(width, line + 21f));
            }

            // Everything of one pull: its GCDs with the abilities under them.
            void DrawPlayer(Rotation of, string title, string about, Vector4 colour)
            {
                // Its own line, without the ruler's through it.
                dl.AddRectFilled(new Vector2(min.X + pad, y), new Vector2(right, y + caption - 2f), ImGui.ColorConvertFloat4ToU32(Field));
                float x = min.X + pad;
                using (UiCaptionFont.Push())
                {
                    title = Fit(title, width - pad * 2f);
                    dl.AddText(new Vector2(x, y + 3f), ImGui.ColorConvertFloat4ToU32(White), title);
                    x += ImGui.CalcTextSize(title).X + 10f;
                }
                using (UiPlainFont.Push())
                    dl.AddText(new Vector2(x, y + 3f), ImGui.ColorConvertFloat4ToU32(Dim), Fit(about, right - x));
                y += caption;
                if (names)
                {
                    FightTextAt(dl, UiPlainFont, "GCDs", Dim, new Vector2(min.X + pad, y + 7f));
                    FightTextAt(dl, UiPlainFont, "Abilities", Dim, new Vector2(min.X + pad, y + RotationGcd + 9f));
                }
                string says = DrawRotationRows(dl, new TimeView(left, right, rotationFrom, rotationScale), of, y, colour, Field, inside ? mouse : null);
                if (says.Length > 0)
                    tip = says;
                y += RotationRowsH + between;
            }

            void DrawLane(string name, uint iconId, Action<float, float, bool> draw)
            {
                const float icon = 20f;
                var at = new Vector2(min.X + pad, y + (laneH - icon) * 0.5f);
                if (iconId != 0 && TryGetIconHandle(iconId, out var picture))
                    dl.AddImageRounded(picture, at, at + new Vector2(icon), Vector2.Zero, Vector2.One, 0xFFFFFFFF, 4f);
                if (names)
                    using (UiPlainFont.Push())
                        dl.AddText(new Vector2(at.X + icon + 9f, y + (laneH - ImGui.GetTextLineHeight()) * 0.5f), ImGui.ColorConvertFloat4ToU32(OnPicture), Fit(name, gutter - pad - icon - 17f));
                else if (ImGui.IsMouseHoveringRect(at, at + new Vector2(icon)) && rotationHovered)
                    PaddedTooltip(name);
                dl.PushClipRect(new Vector2(left, min.Y), new Vector2(right, max.Y), true);
                float bar = both ? 13f : 16f, first = both ? y + (laneH - bar * 2f - 2f) * 0.5f : y + (laneH - bar) * 0.5f;
                draw(first, bar, true);
                if (both)
                    draw(first + bar + 2f, bar, false);
                dl.PopClipRect();
                y += laneH;
            }

            void DrawCooldown(CooldownLane lane, float from, float tall, bool first)
            {
                foreach (RotationStretch cooling in lane.Cooling)
                    if (Stretch(cooling, from, tall, BorderControl with { W = first ? 1f : 0.6f }))
                        tip = $"{lane.Name}\nComing back until {FightLength(cooling.To)}";
                foreach (RotationStretch waits in lane.Waiting)
                    if (Stretch(waits, from, tall, RotationWaits with { W = first ? 0.75f : 0.4f }))
                        tip = $"{lane.Name}\nReady at {FightLength(waits.From)}, waited {(waits.To - waits.From).ToString("0", CultureInfo.InvariantCulture)} s";
                foreach (double use in lane.Uses)
                {
                    float x = RotationX(left, use);
                    dl.AddRectFilled(new Vector2(x, from), new Vector2(x + 3f, from + tall), ImGui.ColorConvertFloat4ToU32(first ? Accent : White with { W = 0.75f }), 1f);
                    if (inside && mouse.Y >= from && mouse.Y <= from + tall && MathF.Abs(mouse.X - x) <= 5f)
                        tip = $"{lane.Name}\nUsed at {RotationTime(use)}";
                }
            }

            bool Stretch(RotationStretch s, float from, float tall, Vector4 colour)
            {
                float a = RotationX(left, s.From), b = RotationX(left, s.To);
                if (b < left || a > right)
                    return false;
                (a, b) = (MathF.Max(a, left - 8f), MathF.Min(b, right + 8f));
                dl.AddRectFilled(new Vector2(a, from), new Vector2(MathF.Max(b, a + 1f), from + tall), ImGui.ColorConvertFloat4ToU32(colour), 3f);
                return inside && mouse.X >= a && mouse.X <= b && mouse.Y >= from && mouse.Y <= from + tall;
            }

        }

        /// <summary>What the colours mean, under the time line.</summary>
        private static readonly (string What, Vector4 Ink)[] RotationKey = { ("Cooldown waited", ColorFromHex("#ff9f0a")), ("Downtime", ColorFromHex("#48484a")), ("Dead", ColorFromHex("#ff6961")) };

        private static string RotationTitle(string text, Rotation of) => $"{text}, {of.Steps.Count(s => s.Gcd && s.At >= -RotationBefore)} GCDs in {FightLength(of.Seconds)}";

        private float RotationX(float left, double seconds) => left + (float)((seconds - rotationFrom) * rotationScale);

        /// <summary>"1:23.4", and "-1.8" for what was begun before the pull.</summary>
        private static string RotationTime(double seconds) => seconds < 0 ? seconds.ToString("0.0", CultureInfo.InvariantCulture)
            : $"{(int)seconds / 60}:{(Math.Floor(seconds * 10) / 10 % 60).ToString("00.0", CultureInfo.InvariantCulture)}";

        private static readonly double[] RotationTicks = { 1, 2, 5, 10, 15, 30, 60, 120, 300 };

        private void DrawRotationRuler(ImDrawListPtr dl, float left, float right, float top, float bottom)
        {
            double step = RotationTicks.FirstOrDefault(t => t * rotationScale >= 54, 600);
            using (UiPlainFont.Push())
                for (double at = 0; RotationX(left, at) < right; at += step)
                {
                    float x = RotationX(left, at);
                    if (x < left - 40f)
                        continue;
                    dl.AddLine(new Vector2(x, top + RotationRuler - 2f), new Vector2(x, bottom), ImGui.ColorConvertFloat4ToU32(at == 0 ? BorderControl : RuleHair));
                    if (x + 3f + ImGui.CalcTextSize(FightLength(at)).X <= right)
                        dl.AddText(new Vector2(x + 3f, top + 3f), ImGui.ColorConvertFloat4ToU32(Dim), FightLength(at));
                }
        }

        /// <summary>The whole pull, small, with a frame around what is shown above. A press or a drag goes there.</summary>
        private void DrawRotationMap(PullReport report, Rotation mine, Rotation? other, double end, float width, float height)
        {
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            float tall = other != null ? height + 10f : height;
            double scale = width / (end + RotationBefore);
            ImGui.InvisibleButton("##rotationmap", new Vector2(width, tall));
            if (ImGui.IsItemActive())
                rotationFrom = (ImGui.GetMousePos().X - min.X) / scale - RotationBefore - rotationShownWidth / rotationScale * 0.5;
            if (ImGui.IsItemHovered())
            {
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                rotationHovered = true;
                if (rotationWheel && !ImGui.GetIO().KeyCtrl)
                    rotationFrom -= ImGui.GetIO().MouseWheel * 0.12 * rotationShownWidth / rotationScale;
            }
            rotationFrom = Math.Clamp(rotationFrom, -RotationBefore, Math.Max(-RotationBefore, end - rotationShownWidth / rotationScale));

            dl.AddRectFilled(min, min + new Vector2(width, tall), ImGui.ColorConvertFloat4ToU32(Field), 8f);
            dl.PushClipRect(min, min + new Vector2(width, tall), true);
            float row = other != null ? (tall - 10f) * 0.5f : tall - 8f;
            Row(mine, min.Y + 4f, Accent);
            if (other != null)
                Row(other, min.Y + 6f + row, RotationTheirs);
            foreach (RotationStretch pause in Downtime(mine))
                dl.AddRectFilled(new Vector2(X(pause.From), min.Y + 4f), new Vector2(MathF.Max(X(pause.From) + 1f, X(pause.To)), min.Y + 4f + row), ImGui.ColorConvertFloat4ToU32(BorderControl));
            foreach (RotationStretch dead in mine.Dead)
                dl.AddRectFilled(new Vector2(X(dead.From), min.Y + 4f), new Vector2(MathF.Max(X(dead.From) + 1f, X(dead.To)), min.Y + 4f + row), ImGui.ColorConvertFloat4ToU32(DeathRed with { W = 0.6f }));
            foreach (Finding finding in report.Findings.Where(f => f.Weight is Weight.Big or Weight.Medium))
                foreach (double at in finding.AtSeconds)
                    dl.AddRectFilled(new Vector2(X(at) - 1f, min.Y + 2f), new Vector2(X(at) + 1f, min.Y + 4f + row), ImGui.ColorConvertFloat4ToU32(FaultTint(finding.Key, finding.Weight)));
            dl.PopClipRect();
            float a = MathF.Max(min.X, X(rotationFrom)), b = MathF.Min(min.X + width, X(rotationFrom + rotationShownWidth / rotationScale));
            dl.AddRect(new Vector2(a, min.Y), new Vector2(b, min.Y + tall), ImGui.ColorConvertFloat4ToU32(White with { W = 0.9f }), 6f, ImDrawFlags.None, 1.5f);

            float X(double seconds) => min.X + (float)((seconds + RotationBefore) * scale);

            void Row(Rotation of, float top, Vector4 colour)
            {
                // GCDs that follow each other are one block: what is left out is when nothing was cast.
                double from = double.NaN, to = 0;
                foreach (RotationStep step in of.Steps.Where(s => s.Gcd))
                {
                    if (!double.IsNaN(from) && step.At - to < 0.6)
                    {
                        to = Math.Max(to, step.Ready);
                        continue;
                    }
                    Block();
                    (from, to) = (step.At, step.Ready);
                }
                Block();

                void Block()
                {
                    if (!double.IsNaN(from))
                        dl.AddRectFilled(new Vector2(X(from), top), new Vector2(MathF.Max(X(from) + 1f, X(Math.Min(to, of.Seconds))), top + row), ImGui.ColorConvertFloat4ToU32(colour with { W = 0.55f }));
                }
            }
        }

        // ── Side by side ──────────────────────────────────────────

        private void DrawRotationCounts(PullReport report, Rotation mine, PullReport with, string name, Rotation other, float width)
        {
            if (rotationCounted != (report.StartUtc, report.Who, with.StartUtc))
                (rotationCounted, rotationCounts) = ((report.StartUtc, report.Who, with.StartUtc), Rotations.Compare(mine, other));

            const float rowH = 40f, head = 34f, icon = 26f, pad = 16f, column = 76f;
            FightText(UiCaptionFont, $"Uses in the first {FightLength(Math.Min(mine.Seconds, other.Seconds))} of both", Dim, 4f);
            ImGui.Dummy(new Vector2(0f, 8f));
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            float height = head + rotationCounts.Count * rowH, right = min.X + width - pad;
            dl.AddRectFilled(min, min + new Vector2(width, height), ImGui.ColorConvertFloat4ToU32(Field), 16f);
            string[] columns = { report.Who.Length > 0 ? report.Who.Split(' ')[0] : "You", name.Replace("FFLogs ", string.Empty).Split(',')[0], "Change" };
            using (UiPlainFont.Push())
                for (int c = 0; c < 3; c++)
                    Right(columns[c], right - (2 - c) * column, min.Y + 10f, Dim);

            float y = min.Y + head;
            foreach (UseCount use in rotationCounts)
            {
                dl.AddLine(new Vector2(min.X + pad, y), new Vector2(min.X + width, y), ImGui.ColorConvertFloat4ToU32(RuleHair));
                var at = new Vector2(min.X + pad, y + (rowH - icon) * 0.5f);
                if (TryGetIconHandle(use.Label.IconId, out var picture))
                    dl.AddImageRounded(picture, at, at + new Vector2(icon), Vector2.Zero, Vector2.One, 0xFFFFFFFF, 5f);
                using (UiPlainFont.Push())
                {
                    float text = y + (rowH - ImGui.GetTextLineHeight()) * 0.5f;
                    int more = use.Mine - use.Theirs;
                    dl.AddText(new Vector2(at.X + icon + 11f, text), ImGui.ColorConvertFloat4ToU32(Ink), Fit(use.Label.Name, right - 3f * column - at.X - icon - 8f));
                    Right(use.Mine.ToString(CultureInfo.InvariantCulture), right - 2f * column, text, White);
                    Right(use.Theirs.ToString(CultureInfo.InvariantCulture), right - column, text, OnPicture);
                    Right(more == 0 ? "same" : more.ToString("+0;-0", CultureInfo.InvariantCulture), right, text, more == 0 ? Dim : White);
                }
                y += rowH;
            }
            ImGui.Dummy(new Vector2(width, height + 18f));

            void Right(string text, float x, float top, Vector4 colour) => dl.AddText(new Vector2(x - ImGui.CalcTextSize(text).X, top), ImGui.ColorConvertFloat4ToU32(colour), text);
        }
    }
}
#endif
