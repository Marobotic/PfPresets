#if PFP_RATINGS
using System;
using System.Linq;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using NativeMeter.Logs;

namespace PfPresets
{
    /// <summary>
    /// The steps about fights: what Battle History is, which damage meter the player uses, and getting Archon ready.
    /// </summary>
    public partial class PluginUI
    {
        /// <summary>The headline and the paragraphs on the left of a step.</summary>
        /// <returns>Where the next thing goes.</returns>
        private float OnbIntro(ImDrawListPtr dl, Vector2 box, string title, params string[] paragraphs)
        {
            float y = box.Y;
            y += OnbStepLabel(dl, new Vector2(box.X, y)) + 10f;
            using (OnbTitle.Push())
                foreach (string line in OnbWrap(title, OnbColW))
                {
                    OnbText(dl, new Vector2(box.X, y), Ink, line);
                    y += ImGui.GetTextLineHeight() * 1.12f;
                }
            y += 12f;
            using (OnbBody.Push())
                foreach (string text in paragraphs)
                    y += OnbWrapped(dl, text, new Vector2(box.X, y), OnbColW, Dim, ImGui.GetTextLineHeight() * 1.5f) + 12f;
            return y + 8f;
        }

        private float OnbNote(ImDrawListPtr dl, float x, float y, string text)
        {
            OnbIcon(dl, FontAwesomeIcon.InfoCircle, new Vector2(x + 7f, y + 8f), Faint);
            using (OnbTiny.Push())
                return y + OnbWrapped(dl, text, new Vector2(x + 22f, y), OnbColW - 22f, Faint, ImGui.GetTextLineHeight() * 1.4f);
        }

        // ── Battle History ────────────────────────────────────────

        // Two raids that are in the game's own sheets, so their pictures and names come in the player's language.
        private const uint OnbSavage = 1232, OnbAlliance = 1248;

        /// <summary>What a grade is and isn't, in the steps that show one. What it says is Maro's (2027-01-01).</summary>
        private const string OnbGradeIs = "It's only another way to say your casting uptime. It doesn't measure or account for anything else.";

        private void DrawOnbBattles(ImDrawListPtr dl, Vector2 box)
        {
            float y = OnbIntro(dl, box, "Your raids, pull by pull",
                "Battle History lists every raid you do. Open one to see each pull, how far the boss got, and who was there.",
                "Each pull also has a grade. " + OnbGradeIs,
                "You also get a list of what went wrong in the pull.");
            OnbNote(dl, box.X, y, "Battle History is on, and has a tab of its own.");

            OnbPanel(dl, box, out Vector2 pMin, out _);
            const float cardW = 398f, cardH = 176f, gap = 14f;
            var at = OnbSnap(new Vector2(pMin.X + (OnbPanelW - cardW) * 0.5f, pMin.Y + (OnbContentH - cardH * 2f - gap) * 0.5f));
            DrawOnbRaid(dl, at, new Vector2(cardW, cardH), OnbSavage, "AAC Light-heavyweight M4 (Savage)", "7 pulls, 58:12", "A",
                new[] { 0.22f, 0.35f, 0.31f, 0.58f, 0.74f, 0.69f, 1f });
            DrawOnbRaid(dl, at + new Vector2(0f, cardH + gap), new Vector2(cardW, cardH), OnbAlliance, OnbSampleDuty, "4 pulls, 31:40", "S",
                new[] { 1f, 1f, 1f, 1f });
        }

        /// <summary>A raid as its card shows it, with the bars from its page under it.</summary>
        private void DrawOnbRaid(ImDrawListPtr dl, Vector2 min, Vector2 size, uint territory, string name, string summary, string grade, float[] pulls)
        {
            FightWatch.Duty duty = Fights?.DutyOf(territory) ?? default;
            Vector2 max = min + size;
            const float bars = 30f;
            var pictureEnd = new Vector2(max.X, max.Y - bars);
            dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(Field), FightCardRadius);
            DrawDutyPicture(dl, duty.ImageId, min, pictureEnd, FightCardRadius, ImDrawFlags.RoundCornersTop, behind: Field);
            Shade(dl, new Vector2(min.X, min.Y + size.Y * 0.15f), pictureEnd, Field, 1f);
            dl.AddRect(min, max, ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.12f)), FightCardRadius);
            DrawFightChip(dl, "Cleared", min + new Vector2(14f, 14f));

            using (UiHeroFont.Push())
            {
                Vector2 ts = ImGui.CalcTextSize(grade);
                var chip = OnbSnap(new Vector2(max.X - 12f - ts.X - 20f, min.Y + 12f));
                dl.AddRectFilled(chip, chip + new Vector2(ts.X + 20f, 34f), ImGui.ColorConvertFloat4ToU32(new Vector4(0f, 0f, 0f, 0.65f)), 12f);
                OnbText(dl, chip + new Vector2(10f, (34f - ts.Y) * 0.5f), GradeColour(grade), grade);
            }
            using (UiCardFont.Push())
                OnbText(dl, new Vector2(min.X + 16f, pictureEnd.Y - 48f), White, Fit(duty.Name is { Length: > 0 } known ? known : name, size.X - 32f));
            using (UiPlainFont.Push())
                OnbText(dl, new Vector2(min.X + 16f, pictureEnd.Y - 24f), OnPicture, summary);

            float wide = PullMarkWidth(pulls.Length, size.X - 32f, out float gap);
            for (int i = 0; i < pulls.Length; i++)
                DrawPullMark(dl, new Vector2(min.X + 16f + i * (wide + gap), max.Y - 15f), wide, pulls[i], lit: true);
        }

        // ── The damage meter ──────────────────────────────────────

        private static readonly (MeterChoice Choice, FontAwesomeIcon Icon, string Title, string Body)[] OnbMeters =
        {
            // The words are Maro's (2026-12-31).
            (MeterChoice.Native, FontAwesomeIcon.ChartBar, "Use NativeMeter only",
                "Does not require ACT, both displays DPS meter next to your party list and writes logs for FFLogs."),
            (MeterChoice.Act, FontAwesomeIcon.FileAlt, "Keep using ACT as normal",
                "I do not want NativeMeter or changes to my setup."),
            (MeterChoice.Both, FontAwesomeIcon.Columns, "Use NativeMeter as an overlay only",
                "Displays DPS meter beside party list. *Requires ACT on."),
        };

        private bool onbMeterPicked;

        /// <summary>
        /// The one that is lit. For who has no ACT and hasn't picked yet that is ours, and Next takes it. Who has ACT keeps it
        /// unless they press another.
        /// </summary>
        private MeterChoice OnbMeterNow
        {
            get
            {
                MeterChoice now = onbPreview != null ? onbPreviewMeter : config.MeterChoice;
                return !onbMeterPicked && now == MeterChoice.Act && !OnbHasAct && (onbPreview != null || Fights?.FfLogs.Installed != null) ? MeterChoice.Native : now;
            }
        }

        /// <summary>A new player in the preview has none.</summary>
        private bool OnbHasAct => onbPreview == null && Fights?.FfLogs.Files.Any(f => !f.Ours) == true;

        private void PickOnbMeter(MeterChoice choice)
        {
            onbMeterPicked = true;
            if (onbPreview != null)
                onbPreviewMeter = choice;
            else if (config.MeterChoice != choice)
                SetMeterChoice(choice);
        }

        private void DrawOnbMeter(ImDrawListPtr dl, Vector2 box)
        {
            Fights?.FfLogs.Look();
            bool act = OnbHasAct;
            MeterChoice now = OnbMeterNow;

            float y = OnbIntro(dl, box, "Pick your damage meter");
            if (now == MeterChoice.Native)
                OnbNote(dl, box.X, y, "The log is saved on your PC. It includes the chat you see, private messages too.");
            else if (!act)
                OnbNote(dl, box.X, y, "No ACT logs found on this PC.");

            float x = box.X + OnbPanelX - OnbPadX;
            const float gap = 12f;
            float height = MathF.Floor((OnbContentH - gap * 2f) / 3f);
            for (int i = 0; i < OnbMeters.Length; i++)
            {
                var (choice, icon, title, body) = OnbMeters[i];
                if (OnbChoice(dl, new Vector2(x, box.Y + i * (height + gap)), new Vector2(OnbPanelW, height), icon, title, body,
                        chosen: now == choice, suggested: choice == MeterChoice.Native, $"##OnbMeter{i}"))
                    PickOnbMeter(choice);
            }
        }

        /// <summary>One of several, of which one is chosen.</summary>
        private bool OnbChoice(ImDrawListPtr dl, Vector2 at, Vector2 size, FontAwesomeIcon icon, string title, string body, bool chosen, bool suggested, string id, string tag = "Suggested")
        {
            at = OnbSnap(at);
            bool clicked = OnbHit(id, at, size, out bool hot);
            if (hot)
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
            Vector2 max = at + size;
            dl.AddRectFilled(at, max, ImGui.ColorConvertFloat4ToU32(hot ? ColorFromHex("#18181b") : Panel), 14f);
            dl.AddRect(at, max, ImGui.ColorConvertFloat4ToU32(chosen ? Accent : hot ? BorderControl : RuleHair), 14f, ImDrawFlags.None, chosen ? 2f : 1.5f);

            float mid = at.Y + size.Y * 0.5f;
            var tile = OnbSnap(new Vector2(at.X + 18f, mid - 18f));
            dl.AddRectFilled(tile, tile + new Vector2(36f, 36f), ImGui.ColorConvertFloat4ToU32(chosen ? Accent : Raised), 11f);
            OnbIcon(dl, icon, tile + new Vector2(18f, 18f), chosen ? OnAccent : Ink, OnbIconMidPx);

            float textX = at.X + 68f, textW = size.X - 68f - 52f, titleH, lineH;
            using (OnbCard.Push())
                titleH = ImGui.GetTextLineHeight();
            float bodyH;
            using (OnbSmall.Push())
            {
                lineH = ImGui.GetTextLineHeight() * 1.35f;
                bodyH = OnbWrap(body, textW).Count * lineH;
            }
            float y = mid - (titleH + 4f + bodyH) * 0.5f;
            using (OnbCard.Push())
            {
                OnbText(dl, new Vector2(textX, y), Ink, title);
                float after = textX + ImGui.CalcTextSize(title).X + 10f;
                if (suggested)
                    using (UiLabelFont.Push())
                        OnbChip(dl, new Vector2(after, y + (titleH - ChipHeight) * 0.5f), tag, AccentAlpha(0.18f), Accent, ChipHeight, ChipPadX, Radius.Chip);
            }
            using (OnbSmall.Push())
                OnbWrapped(dl, body, new Vector2(textX, y + titleH + 4f), textW, Dim, lineH);

            var ring = OnbSnap(new Vector2(max.X - 28f, mid));
            dl.AddCircle(ring, 9f, ImGui.ColorConvertFloat4ToU32(chosen ? Accent : BorderControl), 32, 2f);
            if (chosen)
                dl.AddCircleFilled(ring, 5f, ImGui.ColorConvertFloat4ToU32(Accent), 24);
            return clicked;
        }

        // ── Archon ────────────────────────────────────────────────

        private void DrawOnbArchon(ImDrawListPtr dl, Vector2 box)
        {
            if (Fights?.FfLogs is not { } fflogs)
                return;
            fflogs.Look();
            ArchonSetup setup = ArchonSetupOf(fflogs);

            float y = OnbIntro(dl, box, "Upload to FFLogs",
                "This step is optional, but you can't upload logs without it.",
                "The only way to upload logs is with Archon. We don't own or develop Archon, and we aren't endorsed by them.",
                "PF Analysis has a little helper that talks to the Archon app on your PC and automates the upload. You only need this step if you want to upload logs with PF Analysis.");
            if (setup != ArchonSetup.Ready)
                OnbNote(dl, box.X, y, setup == ArchonSetup.Installing
                    ? "You can press Next. The download goes on."
                    : "Not now? Press Next. You can do this later in Battle History.");

            float x = box.X + OnbPanelX - OnbPadX;
            if (setup == ArchonSetup.Ready)
            {
                bool known = archonPreview != null || fflogs.Installed == true, mac = !fflogs.CanInstall;
                OnbPanel(dl, box, out Vector2 pMin, out Vector2 pMax);
                Vector2 centre = OnbSnap((pMin + pMax) * 0.5f);
                dl.AddCircleFilled(centre - new Vector2(0f, 40f), 34f, ImGui.ColorConvertFloat4ToU32(known ? Positive : Raised), 48);
                OnbIcon(dl, known ? FontAwesomeIcon.Check : mac ? FontAwesomeIcon.Times : FontAwesomeIcon.Search, centre - new Vector2(0f, 40f), White, OnbIconLargePx);
                FightTextAt(dl, UiCardFont, known ? "Archon is ready" : mac ? "Not available on a Mac" : "Looking for Archon", White, centre + new Vector2(0f, 12f), centred: true);
                FightTextAt(dl, UiPlainFont, known ? "You are logged in to FFLogs." : mac ? "The plugin can't control Archon there." : string.Empty, Dim, centre + new Vector2(0f, 40f), centred: true);
                return;
            }
            float height = DrawArchonSetup(fflogs, Vector2.Zero, OnbPanelW, draw: false);
            DrawArchonSetup(fflogs, OnbSnap(new Vector2(x, box.Y + MathF.Max(0f, (OnbContentH - height) * 0.5f))), OnbPanelW, draw: true);
        }
    }
}
#endif
