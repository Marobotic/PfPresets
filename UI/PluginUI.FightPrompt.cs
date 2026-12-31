#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using Dalamud.Interface.ManagedFontAtlas;
using NativeMeter.Analysis;
using NativeMeter.Logs;

namespace PfPresets
{
    /// <summary>
    /// The card with a question about the player's run - go live, read how it went, upload it - the card an upload has on a
    /// page, and the window that sets FFLogs up (PluginUI.ArchonSetup.cs has what is in that).
    ///
    /// THE QUESTIONS WERE A LINE IN THE CLEAR ANNOUNCEMENT'S BANNER FOR TWO DAYS, and Maro wanted this back (2026-12-28).
    /// They still wait for that banner's slot, see PluginUI.RunNotice.cs, where the word about an upload is. What decides when
    /// a question shows is <see cref="RunPrompt"/>, and how long an upload's mark stays <see cref="JobMarkShows"/>.
    ///
    /// NOTHING STAYS, AND NOTHING SHOWS DURING A PULL (Maro, 2026-12-25: "live should not persist! any notification is gone as
    /// soon as pull starts too"). A cross on any of it puts that notice away and does nothing else: the one on the "Live"
    /// mark used to end the live log, and he pressed it to be rid of the mark. What is going on is ended where it is shown
    /// as a thing of its own, on its card in Battle History.
    /// </summary>
    public partial class PluginUI
    {
        private const float PromptW = 392f, PromptPad = 18f, PromptPicture = 128f;

        private const ImGuiWindowFlags PromptFlags = ImGuiWindowFlags.NoTitleBar | ImGuiWindowFlags.NoResize | ImGuiWindowFlags.NoScrollbar
            | ImGuiWindowFlags.NoScrollWithMouse | ImGuiWindowFlags.NoSavedSettings | ImGuiWindowFlags.NoCollapse | ImGuiWindowFlags.NoNav
            | ImGuiWindowFlags.NoFocusOnAppearing | ImGuiWindowFlags.NoBackground | ImGuiWindowFlags.NoDocking | ImGuiWindowFlags.NoMove;

        private void DrawFightPrompt()
        {
            if (Fights is not { } fights)
                return;

            if (fights.Fighting)
                return;

            if (SetupOverGame(fights.FfLogs))
                DrawSetupOverGame(fights.FfLogs);
            else
            {
                setupOpen = false;
                if (fights.Prompt.Question != RunQuestion.None && !questionWaits)
                    DrawFightQuestion(fights, fights.Prompt);
                else if (PullCardShows(fights) && !questionWaits)
                    DrawPullCard(fights);
            }
        }

        private IFontHandle? uiGradeFont;
        private IFontHandle UiGradeFont => Font(ref uiGradeFont, 50f, FontWeight.SemiBold, userText: false);

        /// <summary>The switch under "Go live for this run?". It counts with the answer, whichever that is.</summary>
        private bool promptAlways;

        /// <summary>
        /// The duty's picture, the question, what it is about, and two answers. The bell turns the question off for good.
        /// Going in there is a switch for never being asked again where it counts; coming out, the grade.
        /// </summary>
        private void DrawFightQuestion(FightWatch fights, RunPrompt prompt)
        {
            RunQuestion question = prompt.Question;
            FightWatch.Duty duty = fights.DutyOf(prompt.Territory);
            bool live = question == RunQuestion.GoLive, analysis = question == RunQuestion.Analysis;
            const float buttonH = 46f, gap = 10f, radius = 26f, textH = 48f, switchH = 44f;
            float height = PromptPicture + textH + (live ? switchH : 6f) + 8f + buttonH + PromptPad;

            string id = $"##PfPresetsFightPrompt{question}";
            if (promptId != id)
                promptAlways = false;
            if (!BeginPrompt(id, new Vector2(PromptW, height)))
                return;
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetWindowPos(), max = min + new Vector2(PromptW, height);
            dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(Field), radius);
            var pictureEnd = new Vector2(max.X, min.Y + PromptPicture);
            DrawDutyPicture(dl, duty.ImageId, min, pictureEnd, radius, ImDrawFlags.RoundCornersTop);
            Shade(dl, new Vector2(min.X, min.Y + PromptPicture * 0.3f), pictureEnd, Field, 1f);
            dl.AddRect(min, max, ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.15f)), radius);

            bool answered = false;
            ImGui.SetCursorScreenPos(new Vector2(max.X - 12f - 32f, min.Y + 12f));
            if (RoundButton("##promptoff", FontAwesomeIcon.BellSlash, 32f))
            {
                if (live)
                    config.FightsLive = LiveLogs.Never;
                else if (analysis)
                    config.FightsAskAnalysis = false;
                else
                    config.FightsAskUpload = false;
                config.Save();
                answered = true;
            }
            if (ImGui.IsItemHovered())
                PaddedTooltip("Don't ask again");

            float left = min.X + PromptPad, width = PromptW - PromptPad * 2f, textX = left, top = min.Y + PromptPicture;
            double? uptime = analysis ? RunUptime(prompt.Since, prompt.Until) : null;
            if (uptime != null)
                using (UiGradeFont.Push())
                {
                    // Beside both lines, and into the picture a little: it is what the player looks for first.
                    string grade = Grades.Of(uptime);
                    Vector2 ts = ImGui.CalcTextSize(grade);
                    dl.AddText(new Vector2(left, top + 17f - ts.Y * 0.5f), ImGui.ColorConvertFloat4ToU32(GradeColour(grade)), grade);
                    textX += ts.X + 16f;
                }
            float textW = left + width - textX;
            FightTextAt(dl, UiPersonFont, live ? "Go live for this run?" : analysis ? "Read your analysis?" : "Upload this run?", White, new Vector2(textX, top - 4f));
            string pulls = prompt.Pulls == 1 ? "1 pull" : $"{prompt.Pulls} pulls";
            string about = live ? duty.Name ?? string.Empty : uptime is { } u ? $"{UptimeText(u)} casting uptime, {pulls}" : $"{duty.Name}, {pulls}";
            using (UiPlainFont.Push())
                dl.AddText(new Vector2(textX, top + 23f), ImGui.ColorConvertFloat4ToU32(OnPicture), Fit(about, textW));

            float y = top + textH;
            if (live)
            {
                ImGui.SetCursorScreenPos(new Vector2(left, y));
                if (ImGui.InvisibleButton("##promptalways", new Vector2(width, switchH)))
                    promptAlways = !promptAlways;
                if (ImGui.IsItemHovered())
                    ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                float cy = y + switchH * 0.5f;
                using (UiPlainFont.Push())
                    dl.AddText(new Vector2(left, cy - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(promptAlways ? White : Dim), "Always for high-end duties");
                DrawFbSwitch(dl, new Vector2(left + width - FbSwitchW, cy - FbSwitchH * 0.5f), promptAlways, "##promptalways");
            }

            var button = new Vector2((width - gap) * 0.5f, buttonH);
            y = max.Y - PromptPad - buttonH;
            bool yes = false;
            ImGui.SetCursorScreenPos(new Vector2(left, y));
            answered |= BigButton("##promptno", "Not now", null, button, false);
            ImGui.SetCursorScreenPos(new Vector2(left + button.X + gap, y));
            if (BigButton("##promptyes", live ? "Go live" : analysis ? "Read" : "Upload",
                    live ? FontAwesomeIcon.BroadcastTower : analysis ? FontAwesomeIcon.ChartLine : FontAwesomeIcon.ArrowUp, button, true))
                answered = yes = true;

            // The time it has left, along its foot.
            dl.AddRectFilled(new Vector2(min.X + radius, max.Y - 5f), new Vector2(min.X + radius + (PromptW - radius * 2f) * prompt.Left(DateTime.UtcNow), max.Y - 3f),
                ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.22f)), 1f);
            ImGui.End();

            if (!answered)
                return;
            if (live && promptAlways)
            {
                config.FightsLive = LiveLogs.HighEnd;
                config.Save();
            }
            if (yes && live)
                fights.FfLogs.GoLive(prompt.Territory, prompt.Since);
            else if (yes && analysis)
                OpenAnalysis(prompt.Since, prompt.Until);
            else if (yes)
                fights.FfLogs.Upload(prompt.Since, prompt.Until);
            prompt.Answer();
        }

        private (DateTime From, UploadStep Step) markOf;
        private DateTime markSince;
        private bool markAway;

        /// <summary>
        /// Whether a job's mark is on screen. What needs the player stays until they have done it, and an upload shows how
        /// far it is. Everything else, a live log most of all, is said for a moment and gone.
        /// </summary>
        private bool JobMarkShows(UploadJob job)
        {
            if (markOf != (job.FromUtc, job.Step))
                (markOf, markSince, markAway) = ((job.FromUtc, job.Step), DateTime.UtcNow, false);
            if (markAway)
                return false;
            if (job.Step == UploadStep.SignIn || job is { Live: false, Busy: true })
                return true;
            return DateTime.UtcNow - markSince < TimeSpan.FromSeconds(job.Step == UploadStep.Failed ? 10 : 5);
        }

        private const float JobCardH = 112f;

        /// <summary>How full the ring is on screen, and of which upload: it glides to where that is.</summary>
        private float ringShown;
        private (DateTime From, UploadStep Step) ringOf;

        /// <summary>
        /// One upload, or the app being set up, as a card: a ring with the percentage in it, what is going on, how much of how
        /// much at what speed, how long still, and a cross that stops it. The same on the run's page and over the game.
        /// </summary>
        /// <param name="filled">Draws its own background. Over the game the window has one already.</param>
        private void DrawJobCard(ImDrawListPtr dl, FfLogs fflogs, UploadJob job, Vector2 min, float width, bool filled = true)
        {
            const float pad = 20f, ring = 68f, cross = 34f, gap = 18f;
            if (filled)
                dl.AddRectFilled(min, min + new Vector2(width, JobCardH), ImGui.ColorConvertFloat4ToU32(Field), 24f);

            if (ringOf != (job.FromUtc, job.Step))
                (ringOf, ringShown) = ((job.FromUtc, job.Step), 0f);
            bool installing = job.Step == UploadStep.Installing, counting = job is { Total: > 0, Progress: < 1, Busy: true, Live: false } || job.Step == UploadStep.Preparing && job.Progress > 0;
            ringShown += ((float)job.Progress - ringShown) * MathF.Min(1f, MathF.Min(0.1f, ImGui.GetIO().DeltaTime) * (installing ? 7f : 2.2f));

            var centre = new Vector2(min.X + pad + ring * 0.5f, min.Y + JobCardH * 0.5f);
            Vector4 tint = job.Step switch { UploadStep.Failed => Negative, UploadStep.SignIn => AccentYellow, UploadStep.Waiting => RuleStrong, _ => Accent };
            bool isLive = job is { Live: true, Step: UploadStep.Uploading };
            if (isLive)
                tint = Negative;
            // A live log has no end to count towards: a whole ring, not one that turns for ever.
            DrawJobRing(dl, centre, ring * 0.5f - 3f, counting ? ringShown : job.Busy && !isLive && job.Step is not (UploadStep.SignIn or UploadStep.Waiting) ? null : 1f, tint);
            if (counting)
                using (UiHeadingFont.Push())
                {
                    string percent = $"{(int)(ringShown * 100f)}%";
                    dl.AddText(centre - ImGui.CalcTextSize(percent) * 0.5f, ImGui.ColorConvertFloat4ToU32(White), percent);
                }
            else
            {
                int sign = Motion.Mark(dl);
                DrawGlyphAtOn(dl, job.Step switch
                {
                    UploadStep.Failed => FontAwesomeIcon.Exclamation,
                    UploadStep.SignIn => FontAwesomeIcon.User,
                    UploadStep.Waiting => FontAwesomeIcon.Clock,
                    UploadStep.Installing => FontAwesomeIcon.ArrowDown,
                    UploadStep.Uploading when job.Live => FontAwesomeIcon.BroadcastTower,
                    _ => FontAwesomeIcon.ArrowUp,
                }, centre - new Vector2(10f), 20f, White, UiIconRow);
                Motion.Shape(dl, sign, centre, Motion.Pop(ImGui.GetID("##jobsign"), (int)job.Step));
            }

            var button = new Vector2(min.X + width - pad - cross, centre.Y - cross * 0.5f);
            float left = min.X + pad + ring + gap, room = button.X - gap - left;
            (string title, List<string> lines) = JobWords(job, room);
            float titleH, lineH;
            using (UiCardFont.Push())
                titleH = ImGui.GetTextLineHeight();
            using (UiPlainFont.Push())
                lineH = ImGui.GetTextLineHeight();
            float y = centre.Y - (titleH + lines.Count * (lineH + 4f)) * 0.5f;
            using (UiCardFont.Push())
                dl.AddText(new Vector2(left, y), ImGui.ColorConvertFloat4ToU32(White), Fit(title, room));
            y += titleH + 4f;
            for (int i = 0; i < lines.Count; i++, y += lineH + 4f)
                FightTextAt(dl, UiPlainFont, lines[i], i == 0 ? OnPicture : Dim, new Vector2(left, y));

            if (job.Step == UploadStep.Failed && ImGui.IsWindowHovered() && ImGui.IsMouseHoveringRect(new Vector2(left, min.Y), new Vector2(left + room, min.Y + JobCardH)))
                WrappedTooltip(job.Error); // two lines of it fit

            ImGui.SetCursorScreenPos(button);
            if (CardButton("##jobcross", job.Busy ? FontAwesomeIcon.Stop : FontAwesomeIcon.Times, cross))
            {
                if (archonPreview is { } preview)
                    preview.Stop();
                else if (!job.Busy)
                    fflogs.PutAway(job);
                else if (fflogs.LiveSince != null && job.Step == UploadStep.Uploading)
                    fflogs.EndLive();
                else
                    fflogs.Cancel(job);
            }
            if (job.Busy && ImGui.IsItemHovered())
                PaddedTooltip(job.Step == UploadStep.Waiting ? "Don't upload" : "Stop");
        }

        /// <summary>What a job's card says: what is going on, and at most two short lines about it.</summary>
        private (string Title, List<string> Lines) JobWords(UploadJob job, float room)
        {
            var lines = new List<string>();
            if (job.Step == UploadStep.Failed)
                using (UiPlainFont.Push())
                    return ("Not uploaded", WrapToWidth(job.Error, room).GetRange(0, Math.Min(2, WrapToWidth(job.Error, room).Count)));

            if (job is { Total: > 0, Progress: < 1, Live: false })
            {
                lines.Add(job.Speed > 0 ? $"{Megabytes(job.Bytes)} of {Megabytes(job.Total)} MB at {Speed(job)}" : $"{Megabytes(job.Bytes)} of {Megabytes(job.Total)} MB");
                string pull = job.Pulls > 0 ? $"Pull {Math.Min(job.Pull + 1, job.Pulls)} of {job.Pulls}" : string.Empty, left = job.Left is { } wait ? TimeLeft(wait) : string.Empty;
                if (pull.Length + left.Length > 0)
                    lines.Add(pull.Length > 0 && left.Length > 0 ? $"{pull}, {char.ToLowerInvariant(left[0])}{left[1..]}" : pull + left);
            }
            else if (job.Step == UploadStep.Installing)
                lines.Add(job.Total == 0 ? "Finding the newest version" : "Installing, nearly there");
            else if (job is { Live: true, Step: UploadStep.Uploading })
                lines.Add($"Since {job.FromUtc.ToLocalTime().ToString("HH:mm", CultureInfo.InvariantCulture)}");
            else
                lines.Add(job.Step switch
                {
                    UploadStep.Preparing => "Finding this run in its log",
                    UploadStep.SignIn => "In the window that opened",
                    UploadStep.Waiting => "Starts after the one before",
                    _ => string.Empty,
                });

            return (job.Step switch
            {
                UploadStep.Installing => "Installing Archon",
                UploadStep.Preparing => "Getting ready",
                UploadStep.Uploading => job.Live ? "Live" : "Uploading",
                _ => job.Says,
            }, lines);
        }

        /// <param name="done">0 to 1, or null when nobody knows: then a piece of it goes round.</param>
        private static void DrawJobRing(ImDrawListPtr dl, Vector2 centre, float radius, float? done, Vector4 tint)
        {
            const float thick = 6f;
            dl.AddCircle(centre, radius, ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.1f)), 64, thick);
            float time = (float)ImGui.GetTime(), from = -MathF.PI * 0.5f, to = from + MathF.PI * 2f * (done ?? 0f);
            if (done == null)
            {
                from = time * 3.6f % (MathF.PI * 2f);
                to = from + MathF.PI * (0.55f + 0.35f * MathF.Sin(time * 2.1f));
            }
            if (to - from < 0.02f)
                return;
            uint colour = ImGui.ColorConvertFloat4ToU32(tint);
            dl.PathArcTo(centre, radius, from, to, 64);
            dl.PathStroke(colour, ImDrawFlags.None, thick);
            if (done >= 1f)
                return;
            // Round ends, and a soft light on the one that moves.
            Vector2 At(float angle) => centre + new Vector2(MathF.Cos(angle), MathF.Sin(angle)) * radius;
            dl.AddCircleFilled(At(from), thick * 0.5f, colour, 16);
            dl.AddCircleFilled(At(to), thick * 0.5f + 3f + MathF.Sin(time * 4f), ImGui.ColorConvertFloat4ToU32(tint with { W = 0.25f }), 24);
            dl.AddCircleFilled(At(to), thick * 0.5f, colour, 16);
        }

        /// <summary>A round grey button for a card, where <see cref="RoundButton"/>'s black would be a hole.</summary>
        private bool CardButton(string id, FontAwesomeIcon icon, float size)
        {
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            bool pressed = ImGui.InvisibleButton(id, new Vector2(size)), hot = ImGui.IsItemHovered();
            if (hot)
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
            dl.AddCircleFilled(min + new Vector2(size * 0.5f), size * 0.5f, ImGui.ColorConvertFloat4ToU32(hot ? BorderControl : RuleStrong), 40);
            DrawGlyphAtOn(dl, icon, min + new Vector2(size * 0.3f), size * 0.4f, OnPicture, UiIconSmall);
            return pressed;
        }

        private static string Speed(UploadJob job) => $"{(job.Speed / (1 << 20)).ToString("0.0", CultureInfo.InvariantCulture)} MB/s";

        private static string Megabytes(long bytes) => (bytes / (double)(1 << 20)).ToString("0", CultureInfo.InvariantCulture);

        /// <summary>In steps, so that it counts down and doesn't flicker.</summary>
        private static string TimeLeft(TimeSpan time) => time.TotalSeconds switch
        {
            < 5 => "A few seconds left",
            < 60 => $"{Math.Ceiling(time.TotalSeconds / 5) * 5:0} s left",
            _ => $"{Math.Ceiling(time.TotalSeconds / 60):0} min left",
        };

        /// <summary>Red is live and what went wrong, green is up, orange waits for the player.</summary>
        private static Vector4 JobColour(UploadJob job) => job.Step switch
        {
            UploadStep.Failed => Negative,
            UploadStep.Done => Positive,
            UploadStep.SignIn => AccentYellow,
            UploadStep.Uploading when job.Live => Negative,
            _ => Dim,
        };

        private string promptId = string.Empty;
        private int promptFrame;
        private float promptIn;

        /// <summary>A question's card, or the setup window: at the top in the middle. True when it is to be drawn, and ended.</summary>
        private bool BeginPrompt(string id, Vector2 size)
        {
            // It comes down from the edge, quickly at first, and settles. One that was gone for a moment comes anew.
            int frame = ImGui.GetFrameCount();
            if (promptId != id || frame - promptFrame > 2)
                promptIn = 0f;
            (promptId, promptFrame) = (id, frame);
            promptIn = MathF.Min(1f, promptIn + MathF.Min(0.05f, ImGui.GetIO().DeltaTime) / 0.38f);
            float still = MathF.Pow(1f - promptIn, 3f);

            var view = ImGui.GetMainViewport();
            float rest = view.Size.Y * 0.08f;
            ImGui.SetNextWindowPos(new Vector2(view.Pos.X + (view.Size.X - size.X) * 0.5f, view.Pos.Y + rest - (rest + size.Y) * still));
            ImGui.SetNextWindowSize(size);
            ImGui.PushStyleVar(ImGuiStyleVar.WindowPadding, Vector2.Zero);
            ImGui.PushStyleVar(ImGuiStyleVar.WindowBorderSize, 0f);
            ImGui.PushStyleVar(ImGuiStyleVar.WindowMinSize, Vector2.One);
            bool open = ImGui.Begin(id, PromptFlags);
            ImGui.PopStyleVar(3);
            if (open)
                ImGuiP.BringWindowToDisplayFront(ImGuiP.GetCurrentWindow()); // or whatever is over it gets the clicks, see DrawClearAnnouncement
            else
                ImGui.End();
            return open;
        }
    }
}
#endif
