#if PFP_RATINGS
using System;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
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
            if (fights.Prompt.Question != RunQuestion.None)
                DrawFightQuestion(fights, fights.Prompt.Question);
            else if (fights.FfLogs.LiveSince != null)
                DrawLiveMark(fights);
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
                CopyPath(live ? fights.FfLogs.GoLive(prompt.Territory, prompt.Since) : fights.FfLogs.Upload(prompt.Since, prompt.Until));
                prompt.Answer();
            }

            // The time it has left, along its foot.
            float left01 = prompt.Left(DateTime.UtcNow);
            dl.AddRectFilled(new Vector2(min.X + radius, max.Y - 5f), new Vector2(min.X + radius + (PromptW - radius * 2f) * left01, max.Y - 3f),
                ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.22f)), 1f);
            ImGui.End();
        }

        /// <summary>A pill with a red dot. The cross ends it: nothing after that goes up.</summary>
        private void DrawLiveMark(FightWatch fights)
        {
            const float height = 44f, cross = 28f;
            string text = fights.Prompt.Pulls > 0 ? $"Live, pull {fights.Prompt.Pulls}" : "Live";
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
            dl.AddCircleFilled(new Vector2(min.X + 20.5f, min.Y + height * 0.5f), 4.5f, ImGui.ColorConvertFloat4ToU32(Negative), 24);
            using (UiNameFont.Push())
                dl.AddText(new Vector2(min.X + 35f, min.Y + (height - ImGui.GetTextLineHeight()) * 0.5f), ImGui.ColorConvertFloat4ToU32(White), text);
            ImGui.SetCursorScreenPos(new Vector2(max.X - 8f - cross, min.Y + 8f));
            if (RoundButton("##liveend", FontAwesomeIcon.Times, cross))
                fights.FfLogs.EndLive();
            if (ImGui.IsItemHovered())
                PaddedTooltip("Stop live log");
            ImGui.End();
        }

        /// <summary>At the top in the middle, where a phone puts a notification. True when it is to be drawn, and ended.</summary>
        private static bool BeginPrompt(string id, Vector2 size)
        {
            var view = ImGui.GetMainViewport();
            ImGui.SetNextWindowPos(new Vector2(view.Pos.X + (view.Size.X - size.X) * 0.5f, view.Pos.Y + view.Size.Y * 0.08f));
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
