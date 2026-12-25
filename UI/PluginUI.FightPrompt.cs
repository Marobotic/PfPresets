#if PFP_RATINGS
using System;
using System.Globalization;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using Dalamud.Interface.ManagedFontAtlas;
using NativeMeter.Logs;

namespace PfPresets
{
    /// <summary>
    /// The small window over the game: "Go live for this run?" going in, "Upload this run?" coming out, and a mark while a
    /// run goes up. When it shows is <see cref="RunPrompt"/>'s business. The bell turns that question off for good; the
    /// switches in Settings bring it back.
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

        private UploadJob? jobShown;
        private DateTime jobShownSince;

        /// <summary>One that is over shows for a few seconds and goes.</summary>
        private bool JobMarkShows(UploadJob job)
        {
            if (job.Step != jobShown?.Step)
                jobShownSince = DateTime.UtcNow;
            jobShown = job;
            return job.Busy || DateTime.UtcNow - jobShownSince < TimeSpan.FromSeconds(job.Step == UploadStep.Failed ? 12 : 6);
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
            float height = installing ? 200f : 164f;
            if (!BeginPrompt("##PfPresetsFfLogsSetup", new Vector2(PromptW, height)))
                return;
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetWindowPos(), max = min + new Vector2(PromptW, height);
            dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(Field), radius);
            dl.AddRect(min, max, ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.15f)), radius);

            float left = min.X + PromptPad, width = PromptW - PromptPad * 2f, y = max.Y - PromptPad - buttonH;
            FightTextAt(dl, UiPersonFont, failed ? "That didn't work" : installing ? "Setting up FFLogs" : "Set up FFLogs?", White, new Vector2(left, min.Y + 20f));
            if (installing)
            {
                DrawJobProgress(dl, job, new Vector2(left, min.Y + 20f), width, ref setupShown);
                ImGui.SetCursorScreenPos(new Vector2(left, y));
                if (BigButton("##setupstop", "Stop", null, new Vector2(width, buttonH), false))
                    fflogs.Cancel();
                ImGui.End();
                return;
            }

            setupShown = 0f;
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

        /// <summary>The bar's length on screen: it glides to where the download is.</summary>
        private float setupShown;

        /// <summary>
        /// The percentage beside the title; under it how much of how much, how fast and how long still; and the bar, with a
        /// light running along it. A step without numbers has a piece of the bar go back and forth.
        /// </summary>
        /// <param name="shown">The bar's length on screen.</param>
        private void DrawJobProgress(ImDrawListPtr dl, UploadJob job, Vector2 min, float width, ref float shown)
        {
            float right = min.X + width;
            bool installing = job.Step == UploadStep.Installing;
            shown += ((float)job.Progress - shown) * MathF.Min(1f, MathF.Min(0.1f, ImGui.GetIO().DeltaTime) * (installing ? 7f : 2.5f));
            bool counting = job.Total > 0 && (!installing || job.Progress < 1 || shown < 0.995f);

            void Right(IFontHandle font, string text, Vector4 colour, float y)
            {
                using (font.Push())
                    dl.AddText(new Vector2(right - ImGui.CalcTextSize(text).X, y), ImGui.ColorConvertFloat4ToU32(colour), text);
            }

            float line = min.Y + 32f;
            if (counting)
            {
                string size = $"{Megabytes((long)(job.Total * (double)shown))} of {Megabytes(job.Total)} MB";
                Right(UiPersonFont, $"{(int)(shown * 100f)}%", White, min.Y);
                FightTextAt(dl, UiPlainFont, job.Speed > 0 ? $"{size},  {Speed(job)}" : size, OnPicture, new Vector2(min.X, line));
                if (job.Left is { } wait)
                    Right(UiPlainFont, TimeLeft(wait), Dim, line);
            }
            else if (installing)
            {
                FightTextAt(dl, UiPlainFont, job.Total == 0 ? "Finding the newest version" : "Installing", OnPicture, new Vector2(min.X, line));
                if (job.Total > 0)
                    Right(UiPlainFont, $"{Megabytes(job.Total)} MB", Dim, line);
            }
            else
            {
                bool finding = job.Step == UploadStep.Preparing;
                FightTextAt(dl, UiPlainFont, finding ? "Finding this run in its log" : job.Says, OnPicture, new Vector2(min.X, line));
                if (finding && job.Progress > 0)
                    Right(UiPersonFont, $"{(int)(shown * 100f)}%", White, min.Y);
            }

            DrawJobBar(dl, new Vector2(min.X, min.Y + 68f), width, 10f, counting || job.Step == UploadStep.Preparing && job.Progress > 0 ? shown : null, Accent);
        }

        /// <param name="done">0 to 1, or null when nobody knows: then a piece of it goes back and forth.</param>
        private static void DrawJobBar(ImDrawListPtr dl, Vector2 min, float width, float height, float? done, Vector4 colour)
        {
            float time = (float)ImGui.GetTime(), round = height * 0.5f;
            dl.AddRectFilled(min, min + new Vector2(width, height), ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.18f)), round);
            float from = 0f, to = MathF.Max(height, width * (done ?? 0f));
            if (done == null)
            {
                float piece = width * 0.32f;
                from = (width - piece) * (0.5f - 0.5f * MathF.Cos(time * 2.4f));
                to = from + piece;
            }
            Vector2 fillMin = min + new Vector2(from, 0f), fillMax = min + new Vector2(to, height);
            dl.AddRectFilled(fillMin, fillMax, ImGui.ColorConvertFloat4ToU32(colour), round);

            // The light. Kept off the round ends, where a straight gradient would stick out.
            const float light = 70f;
            float x = fillMin.X - light + (to - from + light * 2f) * (time * 0.55f % 1f), middle = x + light * 0.5f;
            dl.PushClipRect(fillMin + new Vector2(round, 0f), fillMax - new Vector2(round, 0f), true);
            uint none = ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0f)), lit = ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.45f));
            dl.AddRectFilledMultiColor(new Vector2(x, min.Y), new Vector2(middle, fillMax.Y), none, lit, lit, none);
            dl.AddRectFilledMultiColor(new Vector2(middle, min.Y), new Vector2(x + light, fillMax.Y), lit, none, none, lit);
            dl.PopClipRect();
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

        /// <summary>
        /// A pill at the top: live, or an upload whose card isn't on screen. The cross ends it, and nothing after that goes
        /// up. Pressing one that is done opens the report.
        /// </summary>
        private void DrawJobMark(FightWatch fights, UploadJob job)
        {
            const float height = 44f, cross = 28f;
            string text = job is { Live: true, Step: UploadStep.Uploading } && fights.Prompt.Pulls > 0 ? $"Live, pull {fights.Prompt.Pulls}" : job.Says;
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
            if (RoundButton("##liveend", FontAwesomeIcon.Times, cross))
            {
                if (!job.Busy)
                    fights.FfLogs.PutAway();
                else if (fights.FfLogs.LiveSince != null && job.Step == UploadStep.Uploading)
                    fights.FfLogs.EndLive();
                else
                    fights.FfLogs.Cancel();
            }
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
