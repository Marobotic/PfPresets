#if PFP_RATINGS
using System;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using NativeMeter.Logs;

namespace PfPresets
{
    /// <summary>
    /// Archon as it is right now, over the list in Battle History: not installed, not logged in, or active, with the one button
    /// that gets it further, and what it is sending while it does. It has the place of the number of raids (Maro, 2026-12-31: "I don't want to
    /// see 36 raids, I want to see real Archon feed here"). The upload buttons come once it is active, see <see cref="ArchonTakes"/>.
    /// </summary>
    public partial class PluginUI
    {
        private const float ArchonLineH = 68f, ArchonButtonH = 38f;

        /// <summary>What is said, and what can be pressed.</summary>
        private readonly record struct ArchonWords(Vector4 Dot, string Title, string About, string Button, FontAwesomeIcon Icon, bool Primary = true, bool Bad = false);

        private DateTime archonStartingSince;

        private void DrawArchonLine(FfLogs fflogs, float width)
        {
            ArchonState state = ArchonStateOf(fflogs);
            UploadJob? job = ArchonJobOf(fflogs);
            if (state != ArchonState.Starting)
                archonStartingSince = DateTime.UtcNow;
            ArchonWords says = WordsOf(state, job, fflogs);

            ImGui.Dummy(new Vector2(0f, 16f));
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos(), max = min + new Vector2(width, ArchonLineH);
            float middle = min.Y + ArchonLineH * 0.5f;
            dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(Field), FightCardRadius);
            dl.AddRect(min, max, ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.1f)), FightCardRadius);

            var dot = new Vector2(min.X + 24f, middle);
            int drawn = Motion.Mark(dl);
            bool sends = state == ArchonState.Active && job is { Busy: true, Step: UploadStep.Uploading or UploadStep.Preparing or UploadStep.Opening };
            if (state is ArchonState.Looking or ArchonState.Starting or ArchonState.Opening or ArchonState.Installing || sends && job!.Live == false)
                DrawTurning(dl, dot, 8f, says.Dot, job is { Live: false, Progress: > 0 and < 1 } ? (float)job.Progress : null);
            else
            {
                float pulse = state is ArchonState.Active or ArchonState.LoggingIn ? 0.5f + 0.5f * MathF.Sin((float)ImGui.GetTime() * 2.4f) : 0f;
                dl.AddCircleFilled(dot, 6f + 4f * pulse, ImGui.ColorConvertFloat4ToU32(says.Dot with { W = 0.22f * pulse }), 24);
                dl.AddCircleFilled(dot, 5f, ImGui.ColorConvertFloat4ToU32(says.Dot), 24);
            }
            Motion.Shape(dl, drawn, dot, Motion.Pop(ImGui.GetID("##archondot"), (int)state));

            float right = max.X - 15f;
            if (says.Button.Length > 0)
            {
                float wide = ArchonButtonWidth(says.Button, true);
                right -= wide;
                ImGui.SetCursorScreenPos(new Vector2(right, middle - ArchonButtonH * 0.5f));
                if (BigButton("##archongo", says.Button, says.Icon, new Vector2(wide, ArchonButtonH), says.Primary))
                    PressArchon(state, job, fflogs);
                right -= 8f;
            }
            bool link = false;
            if (state == ArchonState.LoggedOut)
            {
                float wide = ArchonButtonWidth("Create account", false);
                // On a narrow window the words come first.
                if (right - wide - min.X > 220f)
                {
                    right -= wide;
                    ImGui.SetCursorScreenPos(new Vector2(right, middle - ArchonButtonH * 0.5f));
                    if (BigButton("##archonnew", "Create account", null, new Vector2(wide, ArchonButtonH), false))
                        Links.Go(ArchonHelper.Register);
                    right -= 8f;
                }
                else
                    link = !says.Bad;
            }

            float x = min.X + 46f, room = right - 6f - x;
            using (UiHeadingFont.Push())
                dl.AddText(new Vector2(x, says.About.Length > 0 || link ? middle - ImGui.GetTextLineHeight() - 1f : middle - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(White), Fit(says.Title, room));
            using (UiPlainFont.Push())
            {
                if (link)
                {
                    // No room for a second button: then it is under the words.
                    const string create = "Create account";
                    var at = new Vector2(x, middle + 3f);
                    ImGui.SetCursorScreenPos(at);
                    if (ImGui.InvisibleButton("##archonnew", ImGui.CalcTextSize(create)))
                        Links.Go(ArchonHelper.Register);
                    bool hot = ImGui.IsItemHovered();
                    if (hot)
                        ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                    dl.AddText(at, ImGui.ColorConvertFloat4ToU32(hot ? AccentHover : Accent), create);
                }
                string about = Fit(says.About, room);
                dl.AddText(new Vector2(x, middle + 3f), ImGui.ColorConvertFloat4ToU32(says.Bad ? ColorFromHex("#ff6961") : Dim), about);
                if (about != says.About && ImGui.IsWindowHovered() && ImGui.IsMouseHoveringRect(new Vector2(x, min.Y), new Vector2(x + room, max.Y)))
                    WrappedTooltip(says.About);
            }

            ImGui.SetCursorScreenPos(min);
            ImGui.Dummy(new Vector2(width, ArchonLineH));
        }

        private float ArchonButtonWidth(string label, bool icon)
        {
            using (UiHeadingFont.Push())
                return MathF.Ceiling(ImGui.CalcTextSize(label).X + (icon ? 25f : 0f) + 32f);
        }

        private ArchonWords WordsOf(ArchonState state, UploadJob? job, FfLogs fflogs)
        {
            // Setting it up went wrong. An upload that did has its own card to say so.
            string error = job is { Step: UploadStep.Failed } && job.FromUtc == default ? job.Error : string.Empty;
            bool bad = error.Length > 0;
            // The lines are Maro's, and there is nothing under them but what Archon is doing or what went wrong (2026-12-31: "I told you
            // exactly what to write").
            switch (state)
            {
                case ArchonState.Looking:
                    return new(Dim, "Looking for Archon", string.Empty, string.Empty, default);
                case ArchonState.Unsupported:
                    return new(Faint, "Archon can't be used on a Mac", string.Empty, string.Empty, default);
                case ArchonState.NeedsTools:
                    return new(AccentYellow, "Archon needs xvfb and xdotool installed", string.Empty, string.Empty, default);
                case ArchonState.NotInstalled:
                    return new(Negative, "Archon not installed", error, "Install", FontAwesomeIcon.ArrowDown, Bad: bad);
                case ArchonState.Installing:
                    return new(Accent, job is { Total: > 0, Progress: < 1 } ? $"Installing Archon, {(int)(job.Progress * 100)}%" : "Installing Archon", string.Empty, "Stop", FontAwesomeIcon.Times, Primary: false);
                case ArchonState.LoggedOut:
                    return new(AccentYellow, "Archon not logged in", error, "Open", FontAwesomeIcon.SignInAlt, Bad: bad);
                case ArchonState.Opening:
                    return new(AccentYellow, "Archon not logged in", string.Empty, string.Empty, default);
                case ArchonState.LoggingIn:
                    return new(AccentYellow, "Archon not logged in", string.Empty, "Focus", FontAwesomeIcon.ExternalLinkAlt);
                case ArchonState.Starting:
                    // It comes back by itself. When it takes this long, somebody has to ask for it.
                    bool late = DateTime.UtcNow - archonStartingSince > TimeSpan.FromSeconds(40);
                    return new(AccentYellow, late ? "Archon isn't running" : "Archon is starting", string.Empty, late ? "Open" : string.Empty, FontAwesomeIcon.Play);
            }

            const string active = "Archon is logged in and active.";
            if (job is { Step: UploadStep.Failed })
                return new(Positive, active, $"Upload failed: {job.Error}", string.Empty, default, Bad: true);
            if (job is { Busy: true, FromUtc: var from } && from != default)
            {
                string of = fightRuns.Find(r => FightRuns.Overlap(r.StartUtc, r.EndUtc, job.FromUtc, job.ToUtc)) is { } run ? FightName(run.Name) : string.Empty;
                string how = job is { Live: true, Step: UploadStep.Uploading } ? $"Live since {FightClock(job.FromUtc)}{(job.Pull > 0 ? $", {job.Pull} {(job.Pull == 1 ? "pull" : "pulls")} sent" : string.Empty)}" : job.Says;
                string more = fflogs.InLine > 0 ? $", {fflogs.InLine} more waiting" : string.Empty;
                return new(job.Live ? Negative : Accent, active, of.Length > 0 && !job.Live ? $"{how}: {of}{more}" : how + more, string.Empty, default);
            }
            return new(Positive, active, string.Empty, string.Empty, default);
        }

        private void PressArchon(ArchonState state, UploadJob? job, FfLogs fflogs)
        {
            switch (state)
            {
                case ArchonState.NotInstalled: PressInstall(fflogs); break;
                case ArchonState.Installing when job != null: PressStop(fflogs, job); break;
                case ArchonState.LoggedOut: PressLogIn(fflogs); break;
                case ArchonState.LoggingIn: PressFocus(fflogs); break;
                case ArchonState.Starting:
                    archonStartingSince = DateTime.UtcNow;
                    fflogs.Start();
                    break;
            }
        }
    }
}
#endif
