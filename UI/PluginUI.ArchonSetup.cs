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
            var dl = ImGui.GetWindowDrawList();
            float left = min.X + SetupPad, room = width - SetupPad * 2f, y = min.Y + SetupPad;
            if (draw)
            {
                float height = DrawArchonSetup(fflogs, min, width, draw: false);
                dl.AddRectFilled(min, min + new Vector2(width, height), ImGui.ColorConvertFloat4ToU32(Field), 24f);
                dl.AddRect(min, min + new Vector2(width, height), ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.12f)), 24f);
            }
            if (setup == ArchonSetup.Installing && job != null)
            {
                if (draw)
                    DrawJobCard(dl, fflogs, job, min, width, filled: false);
                return DrawSetupChecks(dl, fflogs, setup, left, min.Y + JobCardH, draw) - 12f + SetupPad - min.Y;
            }

            bool login = setup is ArchonSetup.LogIn or ArchonSetup.LoggingIn, waits = setup == ArchonSetup.LoggingIn;
            string title = setup switch
            {
                ArchonSetup.Tools => "Install two small tools",
                ArchonSetup.LoggingIn => "Waiting for your login",
                ArchonSetup.LogIn => "Log in to Archon",
                ArchonSetup.Ready => "Archon is ready",
                _ => "Archon is required to upload",
            };
            string why = setup switch
            {
                ArchonSetup.Tools => "On Linux, uploading needs xvfb and xdotool. Install them with your package manager, then come back here.",
                ArchonSetup.LoggingIn or ArchonSetup.LogIn => "You log in once, in Archon and not in PF Analysis. No FFLogs account yet? Create one, then press the link in FFLogs' email.",
                ArchonSetup.Ready => "One press on a raid in Battle History uploads it.",
                _ => "Archon is FFLogs' free uploader. PF Analysis downloads it from FFLogs, about 200 MB, and installs it for you.",
            };
            string error = setup != ArchonSetup.Ready && job is { Step: UploadStep.Failed } ? job.Error : string.Empty;

            if (draw)
            {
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
            if (draw)
                FightTextAt(dl, UiHeroFont, title, White, new Vector2(left, y));
            y += 38f;
            y = SetupText(dl, why, OnPicture, left, y, room, draw) + 14f;
            y = DrawSetupChecks(dl, fflogs, setup, left, y, draw);
            if (error.Length > 0)
                y = SetupText(dl, error, ColorFromHex("#ff6961"), left, y + 2f, room, draw) + 10f;
            if (setup is not (ArchonSetup.Tools or ArchonSetup.Ready))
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

        /// <summary>What is done, each with its own check mark that comes when it is (Maro, 2027-01-01).</summary>
        /// <returns>Where the next thing goes.</returns>
        private float DrawSetupChecks(ImDrawListPtr dl, FfLogs fflogs, ArchonSetup setup, float x, float y, bool draw)
        {
            bool ready = setup == ArchonSetup.Ready;
            bool installed = ready || setup is ArchonSetup.LogIn or ArchonSetup.LoggingIn || setup == ArchonSetup.Tools && fflogs.Installed == true;
            foreach ((string text, bool done) in new[] { ("Archon installed", installed), ("Archon logged in", ready), ("You're all set!", ready) })
            {
                if (draw)
                {
                    var centre = new Vector2(x + 12f, y + 10f);
                    float pop = Motion.Pop(ImGui.GetID($"##check{text}"), done ? 1 : 0);
                    if (done)
                    {
                        int drawn = Motion.Mark(dl);
                        dl.AddCircleFilled(centre, 12f, ImGui.ColorConvertFloat4ToU32(Positive), 32);
                        DrawGlyphAtOn(dl, FontAwesomeIcon.Check, centre - new Vector2(7f), 14f, White, UiIconSmall);
                        Motion.Shape(dl, drawn, centre, pop);
                    }
                    else
                        dl.AddCircle(centre, 11f, ImGui.ColorConvertFloat4ToU32(BorderControl), 32, 2f);
                }
                y = SetupText(dl, text, done ? White : Dim, x + 36f, y, float.MaxValue, draw) + 12f;
            }
            return y;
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
