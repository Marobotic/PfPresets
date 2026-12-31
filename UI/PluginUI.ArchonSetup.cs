#if PFP_RATINGS
using System;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using NativeMeter.Logs;

namespace PfPresets
{
    /// <summary>
    /// Getting ready to upload, in two steps and no more (Maro, 2026-12-27: "dumbed down as much as possible"): Archon has to
    /// be there, and somebody has to be logged in to it. Each says what it is for and what pressing its button does. What is
    /// done already is found out and never asked for, and once both are the card is gone. It stands over the list in Battle
    /// History, and comes up by itself when an upload is pressed before that.
    /// </summary>
    public partial class PluginUI
    {
        private const float SetupMax = 560f, SetupPad = 22f, SetupButtonH = 46f, SetupCross = 34f;

        /// <summary>The window with it is up over the game. It stays when a step fails.</summary>
        private bool setupOpen;

        /// <summary>Whether the list in Battle History shows the card, or would if it were open.</summary>
        private bool SetupOnPage(FfLogs fflogs) => fflogs.Setup != ArchonSetup.Ready && (!config.ArchonSetupAway || setupAsked);

        /// <summary>An upload was pressed: then it is wanted after all.</summary>
        private bool setupAsked;

        /// <summary>Whether it is to be over the game: something waits for it, and the page doesn't show it already.</summary>
        private bool SetupOverGame(FfLogs fflogs)
        {
            bool page = isMainWindowVisible && activeTab == MainTab.Fights && fightOpen == null;
            return !page && fflogs.Setup != ArchonSetup.Ready && (fflogs.Job is { Step: UploadStep.NeedsApp or UploadStep.NeedsLogin or UploadStep.Installing }
                || (setupOpen && fflogs.Job is { Step: UploadStep.SignIn or UploadStep.Failed }));
        }

        private void DrawSetupOverGame(FfLogs fflogs)
        {
            setupOpen = true;
            float height = DrawArchonSetup(fflogs, Vector2.Zero, PromptSetupW, draw: false);
            if (!BeginPrompt("##PfPresetsFfLogsSetup", new Vector2(PromptSetupW, height)))
                return;
            DrawArchonSetup(fflogs, ImGui.GetWindowPos(), PromptSetupW, draw: true);
            ImGui.End();
        }

        private const float PromptSetupW = 460f;

        /// <summary>Over the list. Nothing once everything is there.</summary>
        private void DrawSetupOnPage(FfLogs fflogs, float width)
        {
            if (fflogs.Job is { Step: UploadStep.NeedsApp or UploadStep.NeedsLogin } && !setupAsked)
            {
                setupAsked = true;
                ImGui.SetScrollY(0f); // the button that was pressed may be far down
            }
            if (!SetupOnPage(fflogs))
            {
                setupAsked = false;
                return;
            }
            ImGui.Dummy(new Vector2(0f, 16f));
            Vector2 min = ImGui.GetCursorScreenPos();
            float cardW = MathF.Min(width, SetupMax), height = DrawArchonSetup(fflogs, min, cardW, draw: true);
            ImGui.SetCursorScreenPos(min);
            ImGui.Dummy(new Vector2(width, height));
        }

        /// <returns>How high it is. Without <paramref name="draw"/> that is all it does.</returns>
        private float DrawArchonSetup(FfLogs fflogs, Vector2 min, float width, bool draw)
        {
            UploadJob? job = fflogs.Job;
            ArchonSetup setup = fflogs.Setup;
            if (setup == ArchonSetup.Installing && job != null)
            {
                if (draw)
                    DrawJobCard(ImGui.GetWindowDrawList(), fflogs, job, min, width);
                return JobCardH;
            }

            bool login = setup is ArchonSetup.LogIn or ArchonSetup.LoggingIn, waits = setup == ArchonSetup.LoggingIn;
            string title = setup switch
            {
                ArchonSetup.Tools => "Install two small tools",
                ArchonSetup.LoggingIn => "Waiting for your login",
                ArchonSetup.LogIn => "Log in to Archon",
                _ => "Archon is required to upload",
            };
            string why = setup switch
            {
                ArchonSetup.Tools => "On Linux, uploading needs xvfb and xdotool. They keep Archon out of your way.",
                ArchonSetup.LoggingIn or ArchonSetup.LogIn => "Your logs go to your own FFLogs account, so you log in once. PF Analysis never sees your password.",
                _ => "Archon is FFLogs' free uploader. Without it, logs can't be uploaded from Battle History.",
            };
            string[] steps = setup switch
            {
                ArchonSetup.Tools => ["Install xvfb and xdotool with your package manager.", "Come back here. It goes on by itself."],
                ArchonSetup.LoggingIn or ArchonSetup.LogIn => ["Archon opens.", "Pick Final Fantasy XIV and log in with FFLogs.", "Archon hides, and you can upload."],
                _ => ["Downloads Archon from FFLogs, about 200 MB.", "Installs it for you. Nothing to click.", "Then you log in once, and that's it."],
            };
            string error = job is { Step: UploadStep.Failed } ? job.Error : string.Empty;

            var dl = ImGui.GetWindowDrawList();
            float left = min.X + SetupPad, room = width - SetupPad * 2f, y = min.Y + SetupPad;
            if (draw)
            {
                float height = DrawArchonSetup(fflogs, min, width, draw: false);
                dl.AddRectFilled(min, min + new Vector2(width, height), ImGui.ColorConvertFloat4ToU32(Field), 24f);
                dl.AddRect(min, min + new Vector2(width, height), ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.12f)), 24f);
                using (UiCaptionFont.Push())
                    dl.AddText(new Vector2(left, y), ImGui.ColorConvertFloat4ToU32(Dim), login ? "Step 2 of 2" : "Step 1 of 2");
                ImGui.SetCursorScreenPos(new Vector2(min.X + width - 14f - SetupCross, min.Y + 14f));
                if (CardButton("##setupno", FontAwesomeIcon.Times, SetupCross))
                {
                    if (job is { Busy: true })
                        fflogs.Cancel(job);
                    else if (job != null)
                        fflogs.PutAway(job);
                    (setupOpen, setupAsked) = (false, false);
                    config.ArchonSetupAway = true;
                    config.Save();
                }
                if (ImGui.IsItemHovered())
                    PaddedTooltip("Not now");
            }
            y += 26f;
            if (draw)
                FightTextAt(dl, UiHeroFont, title, White, new Vector2(left, y));
            y += 38f;
            y = SetupText(dl, why, OnPicture, left, y, room, draw) + 14f;
            for (int i = 0; i < steps.Length; i++)
            {
                if (draw)
                {
                    var centre = new Vector2(left + 12f, y + 10f);
                    dl.AddCircleFilled(centre, 12f, ImGui.ColorConvertFloat4ToU32(RuleStrong), 32);
                    FightTextAt(dl, UiCaptionFont, $"{i + 1}", White, centre - new Vector2(0f, 8f), centred: true);
                }
                y = SetupText(dl, steps[i], White, left + 36f, y, room - 36f, draw) + 12f;
            }
            if (error.Length > 0)
                y = SetupText(dl, error, ColorFromHex("#ff6961"), left, y + 2f, room, draw) + 10f;
            if (setup != ArchonSetup.Tools)
            {
                y += 6f;
                if (draw)
                {
                    ImGui.SetCursorScreenPos(new Vector2(left, y));
                    if (BigButton("##setupyes", waits ? "Show Archon" : login ? "Open Archon and log in" : error.Length > 0 ? "Try again" : "Install Archon",
                            waits ? FontAwesomeIcon.ExternalLinkAlt : login ? FontAwesomeIcon.SignInAlt : FontAwesomeIcon.ArrowDown, new Vector2(room, SetupButtonH), true))
                    {
                        if (waits)
                            fflogs.FocusApp();
                        else if (login)
                            fflogs.LogIn();
                        else
                            fflogs.Install();
                    }
                }
                y += SetupButtonH;
            }
            else
                y -= 12f;
            return y + SetupPad - min.Y;
        }

        /// <returns>Where the next thing goes.</returns>
        private float SetupText(ImDrawListPtr dl, string text, Vector4 colour, float x, float y, float width, bool draw)
        {
            using (UiPlainFont.Push())
                foreach (string line in WrapToWidth(text, width))
                {
                    if (draw)
                        dl.AddText(new Vector2(x, y), ImGui.ColorConvertFloat4ToU32(colour), line);
                    y += ImGui.GetTextLineHeight() + 4f;
                }
            return y;
        }
    }
}
#endif
