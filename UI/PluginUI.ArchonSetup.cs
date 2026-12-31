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
    /// done already is found out and never asked for, and once both are the card is gone. The onboarding shows it, and it comes up
    /// over the game when a run is to go live before that. Battle History has a line of its own: PluginUI.ArchonLine.cs.
    /// </summary>
    public partial class PluginUI
    {
        private const float SetupPad = 22f, SetupButtonH = 46f, SetupCross = 34f;

        /// <summary>The window with it is up over the game. It stays when a step fails.</summary>
        private bool setupOpen;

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

        /// <returns>How high it is. Without <paramref name="draw"/> that is all it does.</returns>
        private float DrawArchonSetup(FfLogs fflogs, Vector2 min, float width, bool draw)
        {
            UploadJob? job = ArchonJobOf(fflogs);
            ArchonSetup setup = ArchonSetupOf(fflogs);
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
                ArchonSetup.Tools => "On Linux, uploading needs xvfb and xdotool. Archon runs in them.",
                ArchonSetup.LoggingIn or ArchonSetup.LogIn => "Your logs go to your own FFLogs account, so you log in once. You type your password in Archon, not in PF Analysis.",
                _ => "Archon is FFLogs' free uploader. Without it, logs can't be uploaded from Battle History.",
            };
            string[] steps = setup switch
            {
                ArchonSetup.Tools => ["Install xvfb and xdotool with your package manager.", "Come back here for the next step."],
                ArchonSetup.LoggingIn or ArchonSetup.LogIn => ["No FFLogs account yet? Create one, then press the link in FFLogs' email.", "The Archon window opens. Log in there.", "That's it. You can upload now."],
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
                if (!onboardingActive) // that counts its own steps
                    using (UiCaptionFont.Push())
                        dl.AddText(new Vector2(left, y), ImGui.ColorConvertFloat4ToU32(Dim), login ? "Step 2 of 2" : "Step 1 of 2");
                ImGui.SetCursorScreenPos(new Vector2(min.X + width - 14f - SetupCross, min.Y + 14f));
                if (!onboardingActive && CardButton("##setupno", FontAwesomeIcon.Times, SetupCross))
                {
                    if (job is { Busy: true })
                        fflogs.Cancel(job);
                    else if (job != null)
                        fflogs.PutAway(job);
                    setupOpen = false;
                }
                if (!onboardingActive && ImGui.IsItemHovered())
                    PaddedTooltip("Not now");
            }
            y += onboardingActive ? 0f : 26f;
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
                    if (BigButton("##setupyes", waits ? "Focus Archon" : login ? "Open Archon and log in" : error.Length > 0 ? "Try again" : "Install Archon",
                            waits ? FontAwesomeIcon.ExternalLinkAlt : login ? FontAwesomeIcon.SignInAlt : FontAwesomeIcon.ArrowDown, new Vector2(room, SetupButtonH), true))
                    {
                        if (waits)
                            PressFocus(fflogs);
                        else if (login)
                            PressLogIn(fflogs);
                        else
                            PressInstall(fflogs);
                    }
                }
                y += SetupButtonH;
                if (login)
                {
                    y += 10f;
                    if (draw)
                    {
                        ImGui.SetCursorScreenPos(new Vector2(left, y));
                        if (BigButton("##setupregister", "Create an FFLogs account", FontAwesomeIcon.ExternalLinkAlt, new Vector2(room, SetupButtonH), false))
                            Links.Go(ArchonHelper.Register);
                    }
                    y += SetupButtonH;
                }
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
