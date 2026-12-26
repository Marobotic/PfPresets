#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using NativeMeter.Logs;

namespace PfPresets
{
    /// <summary>
    /// The small window over the game: "Go live for this run?" going in, "Upload this run?" coming out, and a word about
    /// an upload. When a question shows is <see cref="RunPrompt"/>'s business. The bell turns that question off for good;
    /// the switches in Settings bring it back.
    ///
    /// NOTHING STAYS, AND NOTHING SHOWS DURING A PULL (Maro, 2026-12-25: "live should not persist! any notification is gone as
    /// soon as pull starts too"). A cross on any of it puts that notice away and does nothing else: the one on the "Live"
    /// mark used to end the live log, and he pressed it to be rid of the mark. What is going on is ended where it is shown
    /// as a thing of its own, on its card in Battle History.
    /// </summary>
    public partial class PluginUI
    {
        private const float PromptW = 392f, PromptPicture = 116f, PromptPad = 18f;

        private const ImGuiWindowFlags PromptFlags = ImGuiWindowFlags.NoTitleBar | ImGuiWindowFlags.NoResize | ImGuiWindowFlags.NoScrollbar
            | ImGuiWindowFlags.NoScrollWithMouse | ImGuiWindowFlags.NoSavedSettings | ImGuiWindowFlags.NoCollapse | ImGuiWindowFlags.NoNav
            | ImGuiWindowFlags.NoFocusOnAppearing | ImGuiWindowFlags.NoBackground | ImGuiWindowFlags.NoDocking | ImGuiWindowFlags.NoMove;

        private void DrawFightPrompt()
        {
            if (Fights is not { } fights)
                return;

            // When the player is asked to paste it, and not before: something else may have been copied while they signed in.
            UploadStep? step = fights.FfLogs.Job?.Step;
            if (step == UploadStep.Pick && pathCopiedFor != step)
                ImGui.SetClipboardText(fights.FfLogs.Job!.Path);
            pathCopiedFor = step;
            if (fights.Fighting)
                return;

            if (fights.FfLogs.Job is { Step: UploadStep.NeedsApp or UploadStep.Installing } || (setupOpen && fights.FfLogs.Job is { Step: UploadStep.Failed }))
                DrawFfLogsSetup(fights.FfLogs);
            else
            {
                setupOpen = false;
                if (fights.Prompt.Question != RunQuestion.None)
                    DrawFightQuestion(fights, fights.Prompt.Question);
                else if (fights.FfLogs.Job is { } job && (job.Live || !isMainWindowVisible) && JobMarkShows(job))
                    DrawJobMark(fights, job);
            }
        }

        private void DrawFightQuestion(FightWatch fights, RunQuestion question)
        {
            RunPrompt prompt = fights.Prompt;
            FightWatch.Duty duty = fights.DutyOf(prompt.Territory);
            bool live = question == RunQuestion.GoLive;
            const float height = PromptPicture + 124f;

            if (!BeginPrompt("##PfPresetsFightPrompt", new Vector2(PromptW, height)))
                return;
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetWindowPos(), max = min + new Vector2(PromptW, height);
            const float radius = 26f;
            dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(Field), radius);
            var pictureEnd = new Vector2(max.X, min.Y + PromptPicture);
            DrawDutyPicture(dl, duty.ImageId, min, pictureEnd, radius, ImDrawFlags.RoundCornersTop);
            Shade(dl, new Vector2(min.X, min.Y + PromptPicture * 0.3f), pictureEnd, Field, 1f);
            dl.AddRect(min, max, ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.15f)), radius);

            ImGui.SetCursorScreenPos(new Vector2(max.X - 12f - 32f, min.Y + 12f));
            if (RoundButton("##promptoff", FontAwesomeIcon.BellSlash, 32f))
            {
                if (live)
                    config.FightsAskLive = false;
                else
                    config.FightsAskUpload = false;
                config.Save();
                prompt.Answer();
            }
            if (ImGui.IsItemHovered())
                PaddedTooltip("Don't ask again");

            float left = min.X + PromptPad, width = PromptW - PromptPad * 2f;
            FightTextAt(dl, UiPersonFont, live ? "Go live for this run?" : "Upload this run?", White, new Vector2(left, min.Y + PromptPicture - 4f));
            string about = live ? duty.Name : $"{duty.Name}, {(prompt.Pulls == 1 ? "1 pull" : $"{prompt.Pulls} pulls")}";
            using (UiPlainFont.Push())
                dl.AddText(new Vector2(left, min.Y + PromptPicture + 23f), ImGui.ColorConvertFloat4ToU32(OnPicture), Fit(about, width));

            const float gap = 10f, buttonH = 46f;
            var button = new Vector2((width - gap) * 0.5f, buttonH);
            float y = max.Y - PromptPad - buttonH;
            ImGui.SetCursorScreenPos(new Vector2(left, y));
            if (BigButton("##promptno", "Not now", null, button, false))
                prompt.Answer();
            ImGui.SetCursorScreenPos(new Vector2(left + button.X + gap, y));
            if (BigButton("##promptyes", live ? "Go live" : "Upload", live ? FontAwesomeIcon.BroadcastTower : FontAwesomeIcon.ArrowUp, button, true))
            {
                if (live)
                    fights.FfLogs.GoLive(prompt.Territory, prompt.Since);
                else
                    fights.FfLogs.Upload(prompt.Since, prompt.Until);
                prompt.Answer();
            }

            // The time it has left, along its foot.
            float left01 = prompt.Left(DateTime.UtcNow);
            dl.AddRectFilled(new Vector2(min.X + radius, max.Y - 5f), new Vector2(min.X + radius + (PromptW - radius * 2f) * left01, max.Y - 3f),
                ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.22f)), 1f);
            ImGui.End();
        }

        /// <summary>The window that installs FFLogs' app is up, and stays when that fails.</summary>
        private bool setupOpen;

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
            if (job.Step is UploadStep.SignIn or UploadStep.Pick || job is { Live: false, Busy: true })
                return true;
            return DateTime.UtcNow - markSince < TimeSpan.FromSeconds(job.Step == UploadStep.Failed ? 10 : 5);
        }

        /// <summary>
        /// FFLogs' app is missing. One button gets it, and what was to go up goes up after that: nobody has to find a page, a
        /// file or a folder. Only when that fails is the page offered.
        /// </summary>
        private void DrawFfLogsSetup(FfLogs fflogs)
        {
            if (fflogs.Job is not { } job)
                return;
            setupOpen = true;
            bool failed = job.Step == UploadStep.Failed, installing = job.Step == UploadStep.Installing;
            const float radius = 26f, gap = 10f, buttonH = 46f;
            float height = installing ? JobCardH : 164f;
            if (!BeginPrompt("##PfPresetsFfLogsSetup", new Vector2(PromptW, height)))
                return;
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetWindowPos(), max = min + new Vector2(PromptW, height);
            dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(Field), radius);
            dl.AddRect(min, max, ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.15f)), radius);

            float left = min.X + PromptPad, width = PromptW - PromptPad * 2f, y = max.Y - PromptPad - buttonH;
            if (installing)
            {
                DrawJobCard(dl, fflogs, job, min, PromptW, filled: false);
                ImGui.End();
                return;
            }

            FightTextAt(dl, UiPersonFont, failed ? "That didn't work" : "Set up FFLogs?", White, new Vector2(left, min.Y + 20f));
            using (UiPlainFont.Push())
            {
                float lineY = min.Y + 50f;
                foreach (string text in WrapToWidth(failed ? job.Error : "Installs FFLogs' free uploader. You sign in once.", width))
                {
                    dl.AddText(new Vector2(left, lineY), ImGui.ColorConvertFloat4ToU32(OnPicture), text);
                    lineY += 21f;
                }
            }

            var half = new Vector2((width - gap) * 0.5f, buttonH);
            ImGui.SetCursorScreenPos(new Vector2(left, y));
            if (BigButton("##setupno", failed ? "Get it myself" : "Not now", null, half, false))
            {
                if (failed)
                    FfLogs.OpenPage();
                fflogs.PutAway();
            }
            ImGui.SetCursorScreenPos(new Vector2(left + half.X + gap, y));
            if (BigButton("##setupyes", failed ? "Try again" : "Set up", failed ? FontAwesomeIcon.Redo : FontAwesomeIcon.ArrowDown, half, true))
                fflogs.Install();
            ImGui.End();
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
            Vector4 tint = job.Step switch { UploadStep.Failed => Negative, UploadStep.SignIn or UploadStep.Pick => AccentYellow, _ => Accent };
            bool isLive = job is { Live: true, Step: UploadStep.Uploading };
            if (isLive)
                tint = Negative;
            // A live log has no end to count towards: a whole ring, not one that turns for ever.
            DrawJobRing(dl, centre, ring * 0.5f - 3f, counting ? ringShown : job.Busy && !isLive && job.Step is not (UploadStep.SignIn or UploadStep.Pick) ? null : 1f, tint);
            if (counting)
                using (UiHeadingFont.Push())
                {
                    string percent = $"{(int)(ringShown * 100f)}%";
                    dl.AddText(centre - ImGui.CalcTextSize(percent) * 0.5f, ImGui.ColorConvertFloat4ToU32(White), percent);
                }
            else
                DrawGlyphAtOn(dl, job.Step switch
                {
                    UploadStep.Failed => FontAwesomeIcon.Exclamation,
                    UploadStep.SignIn => FontAwesomeIcon.User,
                    UploadStep.Pick => FontAwesomeIcon.HandPointer,
                    UploadStep.Installing => FontAwesomeIcon.ArrowDown,
                    UploadStep.Uploading when job.Live => FontAwesomeIcon.BroadcastTower,
                    _ => FontAwesomeIcon.ArrowUp,
                }, centre - new Vector2(10f), 20f, White, UiIconRow);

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

            ImGui.SetCursorScreenPos(button);
            if (CardButton("##jobcross", job.Busy ? FontAwesomeIcon.Stop : FontAwesomeIcon.Times, cross))
            {
                if (!job.Busy)
                    fflogs.PutAway();
                else if (fflogs.LiveSince != null && job.Step == UploadStep.Uploading)
                    fflogs.EndLive();
                else
                    fflogs.Cancel();
            }
            if (job.Busy && ImGui.IsItemHovered())
                PaddedTooltip("Stop");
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
                    UploadStep.Opening => "Connecting to FFLogs",
                    UploadStep.SignIn => "In the window that opened",
                    UploadStep.Pick => "The path is copied",
                    _ => string.Empty,
                });

            return (job.Step switch
            {
                UploadStep.Installing => "Setting up FFLogs",
                UploadStep.Preparing => "Getting ready",
                UploadStep.Opening => "Almost there",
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

        /// <summary>A pill at the top: that a run is live now, or how far an upload is whose card isn't on screen. Its cross
        /// puts the pill away and nothing else.</summary>
        private void DrawJobMark(FightWatch fights, UploadJob job)
        {
            const float height = 44f, cross = 28f;
            string text = job.Says;
            float textW;
            using (UiNameFont.Push())
                textW = ImGui.CalcTextSize(text).X;
            var size = new Vector2(16f + 9f + 10f + textW + 12f + cross + 8f, height);
            if (!BeginPrompt("##PfPresetsLive", size))
                return;

            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetWindowPos(), max = min + size;
            dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(new Vector4(0f, 0f, 0f, 0.88f)), height * 0.5f);
            dl.AddRect(min, max, ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.15f)), height * 0.5f);
            dl.AddCircleFilled(new Vector2(min.X + 20.5f, min.Y + height * 0.5f), 4.5f, ImGui.ColorConvertFloat4ToU32(JobColour(job)), 24);
            using (UiNameFont.Push())
                dl.AddText(new Vector2(min.X + 35f, min.Y + (height - ImGui.GetTextLineHeight()) * 0.5f), ImGui.ColorConvertFloat4ToU32(White), text);
            ImGui.SetCursorScreenPos(new Vector2(max.X - 8f - cross, min.Y + 8f));
            if (RoundButton("##markaway", FontAwesomeIcon.Times, cross))
                markAway = true;
            ImGui.End();
        }

        /// <summary>Red is live and what went wrong, green is up, orange waits for the player.</summary>
        private static Vector4 JobColour(UploadJob job) => job.Step switch
        {
            UploadStep.Failed => Negative,
            UploadStep.Done => Positive,
            UploadStep.SignIn or UploadStep.Pick => AccentYellow,
            UploadStep.Uploading when job.Live => Negative,
            _ => Dim,
        };

        private UploadStep? pathCopiedFor;
        private string promptId = string.Empty;
        private int promptFrame;
        private float promptIn;

        /// <summary>At the top in the middle, where a phone puts a notification. True when it is to be drawn, and ended.</summary>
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
