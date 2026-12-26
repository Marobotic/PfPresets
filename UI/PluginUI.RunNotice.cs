#if PFP_RATINGS
using System;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using Dalamud.Interface.ManagedFontAtlas;
using NativeMeter.Logs;

namespace PfPresets
{
    /// <summary>
    /// What the plugin says about the player's own run - "go live?", "upload?", and how an upload is doing - in the clear
    /// announcement's banner.
    ///
    /// ONE NOTIFICATION, NOT TWO (Maro, 2026-12-26: "why do we have two different notifications system, one rewrote for
    /// uploading logs and one for clears?"). These were a card with a picture and a pill, sliding down from the top edge,
    /// written next to an announcement that already had a place the player chose, a face they chose, a ground, a motion and
    /// a rule for sharing the screen. They are that announcement now: the same spot and offsets, the same panel, the same
    /// face, the same rise and drift, the same cross, and the same one slot - a clear and a question never show together.
    ///
    /// WHAT IS THEIR OWN, because a clear has none of it: a question has a button, and can always be pressed, whatever the
    /// click-through setting says; it stays for as long as <see cref="RunPrompt"/> keeps it, not for the announcement's
    /// seconds; and it shows inside a duty, where a clear waits. Their switches are their own too: turning clear
    /// announcements off doesn't silence them.
    ///
    /// NOTHING DURING A PULL, and gone at once when one starts (Maro, 2026-12-25).
    /// </summary>
    public partial class PluginUI
    {
        /// <param name="Key">What it is about. Another one comes anew; the same one changes its words where it is.</param>
        /// <param name="ImageId">The duty's picture, or 0.</param>
        /// <param name="Dot">An upload's state as a colour, or none.</param>
        /// <param name="Tail">What follows the text, quieter.</param>
        /// <param name="Button">The answer to a question, or empty.</param>
        /// <param name="Asks">A question: it has a bell that turns it off for good.</param>
        /// <param name="Waits">It waits for the player: a question, or a step of an upload that they have to do. It takes clicks
        /// whatever the click-through setting says, and its cross is there from the start: one that couldn't be put away
        /// would keep the banner, and every clear behind it, for as long as it took.</param>
        /// <param name="Left">How much of its time a question has left, 1 to 0. Below 0: no time is shown.</param>
        private readonly record struct RunNote(string Key, uint ImageId, Vector4? Dot, string Text, string Tail, string Button, bool Asks, bool Waits, float Left);

        private readonly record struct RunNoteLayout(
            IFontHandle Font, string Text, float TextW, float TailW, float TextH, float ArtW, float ButtonW, float ActionsW, Vector2 Size);

        private const float RunNoteArtAspect = 1.6f, RunNoteDot = 5f, RunNoteDotGap = 11f;
        private const float RunNoteButtonH = 32f, RunNoteButtonPadX = 15f, RunNoteButtonGap = 16f;

        /// <summary>What is on screen, or was a moment ago and is leaving.</summary>
        private RunNote? runNote;
        private float runNoteIn, runNoteOut = -1f, runNoteFade;

        /// <summary>
        /// Draws the run's notice, if there is one and the banner is free.
        /// </summary>
        /// <param name="slotTaken">A clear is on screen. It finishes first, and a question's time doesn't run meanwhile.</param>
        /// <returns>True while it has the banner: no clear begins then.</returns>
        private bool DrawRunNotice(bool fontsReady, bool slotTaken)
        {
            if (Fights is not { } fights)
            {
                runNote = null;
                return false;
            }

            RunNote? want = fights.Fighting ? null : WantedRunNote(fights);
            if (fights.Fighting || slotTaken || !fontsReady)
            {
                runNote = null;
                if (want != null)
                {
                    fights.Prompt.NotYetSeen(DateTime.UtcNow);
                    markSince = DateTime.UtcNow;
                }
                return false;
            }

            float dt = ImGui.GetIO().DeltaTime;
            if (want is { } wanted)
            {
                if (runNote is not { } was || was.Asks != wanted.Asks || was.Waits != wanted.Waits || (was.Asks && was.Key != wanted.Key) || runNoteOut >= 0f)
                    runNoteIn = 0f;
                (runNote, runNoteOut) = (wanted, -1f);
            }
            else if (runNote != null)
            {
                runNoteOut = MathF.Max(0f, runNoteOut) + dt;
                if (runNoteOut >= AnnounceFadeOut)
                    runNote = null;
            }

            if (runNote is not { } note)
            {
                runNoteFade = 0f;
                return false;
            }

            // The announcement's own motion: it rises in, and drifts on upward when it is done.
            runNoteIn += dt;
            AnnounceMotion motion = new(1f, 0f);
            if (runNoteOut >= 0f)
            {
                float gone = Ease(Math.Clamp(runNoteOut / AnnounceFadeOut, 0f, 1f));
                motion = new AnnounceMotion(1f - gone, -AnnounceDriftTo * gone);
            }
            else if (runNoteIn < AnnounceFadeIn)
            {
                float come = Ease(Math.Clamp(runNoteIn / AnnounceFadeIn, 0f, 1f));
                motion = new AnnounceMotion(come, AnnounceRiseFrom * (1f - come));
            }

            DrawRunNoteBanner(fights, note, motion, taking: runNoteOut < 0f);
            return true;
        }

        /// <summary>What there is to say right now: a question first, then how an upload is doing. Null for nothing.</summary>
        private RunNote? WantedRunNote(FightWatch fights)
        {
            // The window that sets FFLogs up is a thing to decide in, and has the screen to itself.
            if (fights.FfLogs.Job is { Step: UploadStep.NeedsApp or UploadStep.Installing } || (setupOpen && fights.FfLogs.Job is { Step: UploadStep.Failed }))
                return null;

            RunPrompt prompt = fights.Prompt;
            if (prompt.Question != RunQuestion.None)
            {
                FightWatch.Duty duty = fights.DutyOf(prompt.Territory);
                bool live = prompt.Question == RunQuestion.GoLive;
                return new RunNote($"{prompt.Question} {prompt.Since.Ticks}", duty.ImageId, null, duty.Name ?? string.Empty,
                    live ? string.Empty : prompt.Pulls == 1 ? ", 1 pull" : $", {prompt.Pulls} pulls", live ? "Go live" : "Upload", true, true, prompt.Left(DateTime.UtcNow));
            }

            if (fights.FfLogs.Job is { } job && (job.Live || !isMainWindowVisible) && JobMarkShows(job))
                return new RunNote("job", 0, JobColour(job), job.Says, string.Empty, string.Empty, false, job.Step is UploadStep.SignIn or UploadStep.Pick, -1f);
            return null;
        }

        private RunNoteLayout MeasureRunNote(RunNote note)
        {
            // Room for the cross, and a question's bell, is kept whether they show or not: the words don't move when they come.
            bool pressable = note.Waits || !config.ClearAnnouncementClickThrough;
            float actions = !pressable ? 0f : AnnounceActionInset + AnnounceActionSize + (note.Asks ? AnnounceActionGap + AnnounceActionSize : 0f);

            float button = 0f;
            if (note.Button.Length > 0)
            {
                using (UiHeadingFont.Push())
                    button = MathF.Ceiling(ImGui.CalcTextSize(note.Button).X) + RunNoteButtonPadX * 2f;
            }

            var font = AnnounceFontFor(note.Text + note.Tail);
            string text;
            float textW, tailW, textH, art;
            for (bool again = false; ; again = true)
            {
                using (font.Push())
                {
                    textH = ImGui.GetTextLineHeight();
                    art = note.ImageId != 0 ? MathF.Round(textH * RunNoteArtAspect) + AnnounceFightIconGap + 3f : 0f;
                    tailW = ImGui.CalcTextSize(note.Tail).X;
                    float rest = art + (note.Dot != null ? RunNoteDot * 2f + RunNoteDotGap : 0f) + tailW
                        + (button > 0f ? RunNoteButtonGap + button : 0f) + actions + AnnouncePadX * 2f;
                    // A long name, or what FFLogs said went wrong, is cut before it runs off the screen.
                    text = Fit(note.Text, MathF.Max(160f, ImGui.GetMainViewport().Size.X * 0.8f - rest));
                    textW = ImGui.CalcTextSize(text).X;
                }

                // The game's face has no sign for what was cut off, and shows a question mark there: then the other face.
                var whole = AnnounceFontFor(text + note.Tail);
                if (again || ReferenceEquals(whole, font))
                    break;
                font = whole;
            }

            float body = MathF.Max(MathF.Max(textH, AnnounceActionSize), button > 0f ? RunNoteButtonH : 0f);
            float width = art + (note.Dot != null ? RunNoteDot * 2f + RunNoteDotGap : 0f) + textW + tailW
                + (button > 0f ? RunNoteButtonGap + button : 0f) + actions + AnnouncePadX * 2f;
            return new RunNoteLayout(font, text, textW, tailW, textH, art, button, actions, new Vector2(MathF.Ceiling(width), body + AnnouncePadY * 2f));
        }

        /// <summary>Where its button, its bell and its cross are. Ones it hasn't got are empty.</summary>
        private static void RunNoteRects(RunNote note, RunNoteLayout l, Vector2 min,
            out Vector2 buttonMin, out Vector2 buttonMax, out Vector2 bellMin, out Vector2 bellMax, out Vector2 closeMin, out Vector2 closeMax)
        {
            float centreY = min.Y + l.Size.Y * 0.5f, half = AnnounceActionSize * 0.5f, right = min.X + l.Size.X - AnnouncePadX;
            closeMax = new Vector2(right, centreY + half);
            closeMin = new Vector2(right - AnnounceActionSize, centreY - half);
            bellMax = new Vector2(closeMin.X - AnnounceActionGap, centreY + half);
            bellMin = new Vector2(bellMax.X - AnnounceActionSize, centreY - half);
            if (!note.Asks)
                bellMin = bellMax = Vector2.Zero;
            if (l.ActionsW <= 0f)
                closeMin = closeMax = bellMin = bellMax = Vector2.Zero;

            float buttonX = min.X + l.Size.X - AnnouncePadX - l.ActionsW - l.ButtonW;
            buttonMin = new Vector2(buttonX, centreY - RunNoteButtonH * 0.5f);
            buttonMax = new Vector2(buttonX + l.ButtonW, centreY + RunNoteButtonH * 0.5f);
            if (l.ButtonW <= 0f)
                buttonMin = buttonMax = Vector2.Zero;
        }

        /// <param name="taking">It is there to be pressed. One that is leaving isn't.</param>
        private void DrawRunNoteBanner(FightWatch fights, RunNote note, AnnounceMotion motion, bool taking)
        {
            var layout = MeasureRunNote(note);

            // Where the clear's line is, by the same numbers: the player placed one thing, not two.
            var vp = ImGui.GetMainViewport();
            var centre = new Vector2(
                vp.Pos.X + vp.Size.X * 0.5f + layout.ActionsW * 0.5f + config.ClearAnnouncementOffsetX,
                vp.Pos.Y + vp.Size.Y * ClearAnnounceTopFraction + config.ClearAnnouncementOffsetY + motion.OffsetY);

            Vector2 min = centre - layout.Size * 0.5f;
            bool hot = false, pressed = false;
            int on = 0; // 1 its button, 2 the bell, 3 the cross

            if (taking && layout.ActionsW > 0f)
            {
                ImGui.SetNextWindowPos(centre, ImGuiCond.Always, new Vector2(0.5f, 0.5f));
                ImGui.SetNextWindowSize(layout.Size, ImGuiCond.Always);
                ImGui.PushStyleVar(ImGuiStyleVar.WindowPadding, Vector2.Zero);
                ImGui.PushStyleVar(ImGuiStyleVar.WindowBorderSize, 0f);
                ImGui.PushStyleVar(ImGuiStyleVar.WindowMinSize, Vector2.One);
                bool open = ImGui.Begin("##PfPresetsRunNotice", PromptFlags);
                ImGui.PopStyleVar(3);

                if (open)
                {
                    // Or whatever is over it gets the clicks, see DrawClearAnnouncement.
                    ImGuiP.BringWindowToDisplayFront(ImGuiP.GetCurrentWindow());
                    min = ImGui.GetWindowPos();

                    ImGui.SetCursorScreenPos(min);
                    ImGui.InvisibleButton("##runnotehit", layout.Size);
                    hot = ImGui.IsItemHovered();
                    pressed = ImGui.IsItemClicked(ImGuiMouseButton.Left);

                    if (hot)
                    {
                        RunNoteRects(note, layout, min, out var buttonMin, out var buttonMax, out var bellMin, out var bellMax, out var closeMin, out var closeMax);
                        on = ImGui.IsMouseHoveringRect(buttonMin, buttonMax) ? 1
                            : ImGui.IsMouseHoveringRect(bellMin, bellMax) ? 2
                            : ImGui.IsMouseHoveringRect(closeMin, closeMax) ? 3 : 0;
                        // A question is answered on its button. The rest of an upload's line opens Battle History.
                        if (on != 0 || !note.Asks)
                            ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                        if (on == 2)
                            PaddedTooltip("Don't ask again");
                    }
                }

                ImGui.End();
            }

            float dt = ImGui.GetIO().DeltaTime;
            runNoteFade = Math.Clamp(runNoteFade + (hot ? 1f : -1f) * dt / AnnounceActionFadeTime, 0f, 1f);

            PaintRunNote(ImGui.GetForegroundDrawList(), note, layout, min, motion.Alpha, hot, runNoteFade, on);

            if (!pressed)
                return;

            if (!note.Asks)
            {
                if (on == 3)
                    markAway = true;
                else
                    (isMainWindowVisible, activeTab) = (true, MainTab.Fights);
                return;
            }

            RunPrompt prompt = fights.Prompt;
            if (prompt.Question == RunQuestion.None || on == 0)
                return;
            bool live = prompt.Question == RunQuestion.GoLive;
            if (on == 1)
            {
                if (live)
                    fights.FfLogs.GoLive(prompt.Territory, prompt.Since);
                else
                    fights.FfLogs.Upload(prompt.Since, prompt.Until);
            }
            else if (on == 2)
            {
                if (live)
                    config.FightsAskLive = false;
                else
                    config.FightsAskUpload = false;
                config.Save();
            }
            prompt.Answer();
        }

        private void PaintRunNote(ImDrawListPtr dl, RunNote note, RunNoteLayout l, Vector2 min, float alpha, bool hot, float actionFade, int on)
        {
            // The announcement's ground, to the number.
            var ground = new Vector4(0.10f, 0.10f, 0.12f, 1f);
            Vector2 max = min + l.Size;
            dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(ground with { W = (hot ? 0.97f : 0.88f) * alpha }), Radius.Control);

            float x = min.X + AnnouncePadX, centreY = min.Y + l.Size.Y * 0.5f;
            if (l.ArtW > 0f)
            {
                float width = l.ArtW - AnnounceFightIconGap - 3f;
                DrawDutyPicture(dl, note.ImageId, new Vector2(x, centreY - l.TextH * 0.5f), new Vector2(x + width, centreY + l.TextH * 0.5f), 5f, alpha: alpha);
                x += l.ArtW;
            }
            if (note.Dot is { } dot)
            {
                dl.AddCircleFilled(new Vector2(x + RunNoteDot, centreY), RunNoteDot, ImGui.ColorConvertFloat4ToU32(dot with { W = dot.W * alpha }), 24);
                x += RunNoteDot * 2f + RunNoteDotGap;
            }

            using (l.Font.Push())
            {
                float y = centreY - l.TextH * 0.5f;
                dl.AddText(new Vector2(x, y), ImGui.ColorConvertFloat4ToU32(Ink with { W = alpha }), l.Text);
                if (note.Tail.Length > 0)
                    dl.AddText(new Vector2(x + l.TextW, y), ImGui.ColorConvertFloat4ToU32(Dim with { W = alpha }), note.Tail);
            }

            RunNoteRects(note, l, min, out var buttonMin, out var buttonMax, out var bellMin, out var bellMax, out var closeMin, out var closeMax);
            if (l.ButtonW > 0f)
            {
                dl.AddRectFilled(buttonMin, buttonMax, ImGui.ColorConvertFloat4ToU32((on == 1 ? AccentHover : Accent) with { W = alpha }), Radius.Control);
                using (UiHeadingFont.Push())
                {
                    Vector2 ts = ImGui.CalcTextSize(note.Button);
                    dl.AddText(buttonMin + (buttonMax - buttonMin - ts) * 0.5f, ImGui.ColorConvertFloat4ToU32(White with { W = alpha }), note.Button);
                }
            }

            // The time a question has left, along its foot.
            if (note.Left >= 0f)
            {
                float from = min.X + Radius.Control, to = max.X - Radius.Control;
                dl.AddRectFilled(new Vector2(from, max.Y - 3f), new Vector2(from + (to - from) * Math.Clamp(note.Left, 0f, 1f), max.Y - 1f),
                    ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.22f * alpha)), 1f);
            }

            // A clear's heart and cross come when the pointer does. A question's two are ways to answer it: they are there
            // from the start, or "not now" and "don't ask again" would have to be found.
            float shown = note.Waits ? 1f : actionFade;
            if (shown <= 0f || l.ActionsW <= 0f)
                return;
            if (note.Asks)
                AnnounceGlyph(dl, FontAwesomeIcon.BellSlash, bellMin, bellMax, (on == 2 ? Ink : Faint) with { W = alpha * shown });
            AnnounceGlyph(dl, FontAwesomeIcon.Times, closeMin, closeMax, (on == 3 ? Ink : Faint) with { W = alpha * shown });
        }
    }
}
#endif
