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
    /// How an upload of the player's own run is doing, in the clear announcement's banner.
    ///
    /// ONE NOTIFICATION, NOT TWO (Maro, 2026-12-26: "why do we have two different notifications system, one rewrote for
    /// uploading logs and one for clears?"). These were a card with a picture and a pill, sliding down from the top edge,
    /// written next to an announcement that already had a place the player chose, a face they chose, a ground, a motion and
    /// a rule for sharing the screen. They are that announcement now: the same spot and offsets, the same panel, the same
    /// face, the same rise and drift, the same cross, and the same one slot.
    ///
    /// THE QUESTIONS ARE THE CARD WITH THE PICTURE AGAIN (Maro, 2026-12-28: "we had this designed better before"), see
    /// PluginUI.FightPrompt.cs. They still take their turn in this slot: a clear and a question never show together.
    ///
    /// Its switches are its own: turning clear announcements off doesn't silence it, and it shows inside a duty, where a clear waits.
    ///
    /// NOTHING DURING A PULL, and gone at once when one starts (Maro, 2026-12-25).
    /// </summary>
    public partial class PluginUI
    {
        /// <param name="Dot">An upload's state as a colour, or none.</param>
        /// <param name="Tail">What follows the text, quieter.</param>
        /// <param name="Waits">It waits for the player: a step of an upload that they have to do. It takes clicks
        /// whatever the click-through setting says, and its cross is there from the start: one that couldn't be put away
        /// would keep the banner, and every clear behind it, for as long as it took.</param>
        private readonly record struct RunNote(Vector4? Dot, string Text, string Tail, bool Waits);

        private readonly record struct RunNoteLayout(
            IFontHandle Font, string Text, float TextW, float TailW, float TextH, float ActionsW, Vector2 Size);

        private const float RunNoteDot = 5f, RunNoteDotGap = 11f;

        /// <summary>What is on screen, or was a moment ago and is leaving.</summary>
        private RunNote? runNote;
        private float runNoteIn, runNoteOut = -1f, runNoteFade;

        /// <summary>
        /// Draws the run's notice, if there is one and the banner is free.
        /// </summary>
        /// <param name="slotTaken">A clear is on screen. It finishes first, and a question's time doesn't run meanwhile.</param>
        /// <returns>True while it, or a question, has the place: no clear begins then.</returns>
        private bool DrawRunNotice(bool fontsReady, bool slotTaken)
        {
            if (Fights is not { } fights)
            {
                runNote = null;
                return false;
            }

            // How a pull went has the same place, and its turn is after a question.
            bool asks = !fights.Fighting && (fights.Prompt.Question != RunQuestion.None || PullCardShows(fights)) && !SetupOverGame(fights.FfLogs);
            questionWaits = slotTaken;
            RunNote? want = fights.Fighting || asks ? null : WantedRunNote(fights);
            if (fights.Fighting || slotTaken || asks || !fontsReady)
            {
                runNote = null;
                if (asks && slotTaken)
                {
                    fights.Prompt.NotYetSeen(DateTime.UtcNow);
                    pullCardSince = DateTime.UtcNow;
                }
                if (want != null || asks)
                    markSince = DateTime.UtcNow;
                return asks && !slotTaken;
            }

            float dt = ImGui.GetIO().DeltaTime;
            if (want is { } wanted)
            {
                if (runNote is not { } was || was.Waits != wanted.Waits || runNoteOut >= 0f)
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

        /// <summary>A question is there, and a clear is still on screen before it.</summary>
        private bool questionWaits;

        /// <summary>How an upload is doing. Null for nothing.</summary>
        private RunNote? WantedRunNote(FightWatch fights)
        {
            // The window that sets FFLogs up is a thing to decide in, and has the screen to itself.
            if (SetupOverGame(fights.FfLogs))
                return null;

            if (fights.FfLogs.Job is { Step: not (UploadStep.NeedsApp or UploadStep.NeedsLogin) } job && (job.Live || !isMainWindowVisible) && JobMarkShows(job))
                return new RunNote(JobColour(job), job.Says, job is { Live: false, Busy: true } && fights.FfLogs.InLine is > 0 and var more ? $", {more} more waiting" : string.Empty, job.Step == UploadStep.SignIn);
            return null;
        }

        private RunNoteLayout MeasureRunNote(RunNote note)
        {
            // Room for the cross is kept whether it shows or not: the words don't move when it comes.
            bool pressable = note.Waits || !config.ClearAnnouncementClickThrough;
            float actions = !pressable ? 0f : AnnounceActionInset + AnnounceActionSize;

            var font = AnnounceFontFor(note.Text + note.Tail);
            string text;
            float textW, tailW, textH;
            for (bool again = false; ; again = true)
            {
                using (font.Push())
                {
                    textH = ImGui.GetTextLineHeight();
                    tailW = ImGui.CalcTextSize(note.Tail).X;
                    float rest = (note.Dot != null ? RunNoteDot * 2f + RunNoteDotGap : 0f) + tailW + actions + AnnouncePadX * 2f;
                    // What FFLogs said went wrong is cut before it runs off the screen.
                    text = Fit(note.Text, MathF.Max(160f, ImGui.GetMainViewport().Size.X * 0.8f - rest));
                    textW = ImGui.CalcTextSize(text).X;
                }

                // The game's face has no sign for what was cut off, and shows a question mark there: then the other face.
                var whole = AnnounceFontFor(text + note.Tail);
                if (again || ReferenceEquals(whole, font))
                    break;
                font = whole;
            }

            float body = MathF.Max(textH, AnnounceActionSize);
            float width = (note.Dot != null ? RunNoteDot * 2f + RunNoteDotGap : 0f) + textW + tailW + actions + AnnouncePadX * 2f;
            return new RunNoteLayout(font, text, textW, tailW, textH, actions, new Vector2(MathF.Ceiling(width), body + AnnouncePadY * 2f));
        }

        /// <summary>Where its cross is.</summary>
        private static (Vector2 Min, Vector2 Max) RunNoteCross(RunNoteLayout l, Vector2 min)
        {
            var at = new Vector2(min.X + l.Size.X - AnnouncePadX - AnnounceActionSize, min.Y + (l.Size.Y - AnnounceActionSize) * 0.5f);
            return (at, at + new Vector2(AnnounceActionSize));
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
            bool onCross = false;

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
                        var cross = RunNoteCross(layout, min);
                        onCross = ImGui.IsMouseHoveringRect(cross.Min, cross.Max);
                        // The rest of it opens Battle History.
                        ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                    }
                }

                ImGui.End();
            }

            float dt = ImGui.GetIO().DeltaTime;
            runNoteFade = Math.Clamp(runNoteFade + (hot ? 1f : -1f) * dt / AnnounceActionFadeTime, 0f, 1f);

            PaintRunNote(ImGui.GetForegroundDrawList(), note, layout, min, motion.Alpha, hot, runNoteFade, onCross);

            if (!pressed)
                return;

            if (onCross)
                markAway = true;
            else
                (isMainWindowVisible, activeTab) = (true, MainTab.Fights);
        }

        private void PaintRunNote(ImDrawListPtr dl, RunNote note, RunNoteLayout l, Vector2 min, float alpha, bool hot, float actionFade, bool onCross)
        {
            // The announcement's ground, to the number.
            var ground = new Vector4(0.10f, 0.10f, 0.12f, 1f);
            Vector2 max = min + l.Size;
            dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(ground with { W = (hot ? 0.97f : 0.88f) * alpha }), Radius.Control);

            float x = min.X + AnnouncePadX, centreY = min.Y + l.Size.Y * 0.5f;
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

            // A clear's heart and cross come when the pointer does. What waits for the player has its cross from the start.
            float shown = note.Waits ? 1f : actionFade;
            if (shown <= 0f || l.ActionsW <= 0f)
                return;
            var cross = RunNoteCross(l, min);
            AnnounceGlyph(dl, FontAwesomeIcon.Times, cross.Min, cross.Max, (onCross ? Ink : Faint) with { W = alpha * shown });
        }
    }
}
#endif
