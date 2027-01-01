#if PFP_RATINGS
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Numerics;
using System.Threading.Tasks;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using NativeMeter.Analysis;
using PfPresets.Clipping;

namespace PfPresets
{
    /// <summary>Two more of the new steps: Extreme Clipping, and the grades on the player's profile.</summary>
    public partial class PluginUI
    {
        // ── Extreme Clipping ──────────────────────────────────────

        private enum LagTool { Extreme, NoClippy, Alexander }

        private Task<bool>? onbAlexander;
        private bool onbClipBegun;
        private LagTool? onbClipPick;
        /// <summary>NoClippy ran when this began, so going back to it turns it on again.</summary>
        private bool onbNoClippyRan;

        private bool OnbHasNoClippy => onbPreview != null ? onbPreviewTools.NoClippy : LagTools.HasNoClippy(pluginInterface);
        private bool OnbHasAlexander => onbPreview != null ? onbPreviewTools.Alexander : onbAlexander is { IsCompletedSuccessfully: true, Result: true };

        private bool OnbClipOn => onbPreview != null ? onbPreviewClip : config.ExtremeClipping?.EnableAnimLockComp == true;

        /// <summary>Looks for what else changes the lock while the first steps are read.</summary>
        private void LookForLagTools()
        {
            (onbClipBegun, onbClipPick) = (false, null);
            onbNoClippyRan = LagTools.IsNoClippyOn(pluginInterface);
            onbAlexander ??= Task.Run(LagTools.HasXivAlexander);
        }

        private void SetOnbClip(bool on)
        {
            if (onbPreview != null)
                onbPreviewClip = on;
            else if (config.ExtremeClipping is { } clip && clip.EnableAnimLockComp != on)
            {
                clip.EnableAnimLockComp = on;
                config.Save();
            }
        }

        private void PickLagTool(LagTool tool)
        {
            onbClipPick = tool;
            SetOnbClip(tool == LagTool.Extreme);
            // Switching ours on has turned it off, see ExtremeClipping.
            if (tool == LagTool.NoClippy && onbPreview == null && onbNoClippyRan && !LagTools.IsNoClippyOn(pluginInterface))
                DalamudApi.CommandManager.ProcessCommand($"/xlenableplugin {LagTools.NoClippy}");
        }

        /// <summary>
        /// With nothing else there it is switched on and said so, with the switch beside it. With NoClippy or XivAlexander it is a choice
        /// between that and this one, and nothing changes before the player picks (Maro, 2026-12-31).
        /// </summary>
        private void DrawOnbClipping(ImDrawListPtr dl, Vector2 box)
        {
            bool noClippy = OnbHasNoClippy, alexander = OnbHasAlexander, looking = onbPreview == null && onbAlexander is { IsCompleted: false };
            bool choice = noClippy || alexander;
            if (!onbClipBegun && !looking)
            {
                onbClipBegun = true;
                if (!choice)
                    SetOnbClip(true);
            }

            OnbPanel(dl, box, out Vector2 pMin, out Vector2 pMax);
            if (!choice)
            {
                float y = OnbIntro(dl, box, "Extreme Clipping",
                    "We're enabling Extreme Clipping for you, your weaving will be easier from now on.");
                if (!looking && OnbToggleRow(dl, new Vector2(box.X, y), "Extreme Clipping", OnbClipOn ? "On" : "Off", OnbClipOn, live: true, "##OnbClip"))
                    SetOnbClip(!OnbClipOn);
                DrawOnbWeave(dl, pMin + new Vector2(24f, 0f), pMax - new Vector2(24f, 0f));
                return;
            }

            string found = noClippy && alexander ? "NoClippy and XivAlexander" : noClippy ? "NoClippy" : "XivAlexander";
            LagTool now = OnbClipOn ? LagTool.Extreme : onbClipPick is { } pick and not LagTool.Extreme ? pick : noClippy ? LagTool.NoClippy : LagTool.Alexander;
            float under = OnbIntro(dl, box, "Extreme Clipping",
                $"You have {found} installed. Pick the one you want to use.");
            // The plugin can't do that one for them, and Extreme Clipping does nothing while both run.
            if (now == LagTool.Extreme && alexander)
                OnbNote(dl, box.X, under, "Turn XivAlexander off, or Extreme Clipping won't work.");

            var cards = new List<(LagTool Tool, FontAwesomeIcon Icon, string Title, string Body)>
            {
                (LagTool.Extreme, FontAwesomeIcon.Stopwatch, "Extreme Clipping", "8 ms lock, no log invalidation, you're able to triple weave."),
            };
            if (noClippy)
                cards.Add((LagTool.NoClippy, FontAwesomeIcon.Clock, "NoClippy", "40 ms lock"));
            if (alexander)
                cards.Add((LagTool.Alexander, FontAwesomeIcon.ExclamationTriangle, "XivAlexander", "0 ms. Might cause log invalidation, modifies game client, possible crashes."));
            bool small = cards.Count > 2;
            float pad = 12f, gap = small ? 8f : 10f, high = small ? 78f : 88f;
            var at = pMin + new Vector2(pad, pad);
            for (int i = 0; i < cards.Count; i++, at.Y += high + gap)
                if (OnbChoice(dl, at, new Vector2(OnbPanelW - pad * 2f, high), cards[i].Icon, cards[i].Title, cards[i].Body, chosen: now == cards[i].Tool,
                        suggested: cards[i].Tool == LagTool.Extreme, $"##OnbLag{i}", "We fully recommend"))
                    PickLagTool(cards[i].Tool);
            DrawOnbWeave(dl, new Vector2(pMin.X + 24f, at.Y - 2f), pMax - new Vector2(24f, 6f), small);
        }

        // Every action locks for 0.6 s, and for as long again as its answer takes: the ping without it, 8 ms with it.
        private const float WeaveGcd = 2.5f, WeaveLock = 0.6f, WeavePing = 0.15f, WeaveOn = 0.008f, WeavePlays = 4.4f, WeaveRests = 0.5f;

        /// <summary>The hotbar: Keen Edge and Brutal Shell, which share their recast, then No Mercy, Bow Shock and Blasting Zone.</summary>
        private static readonly uint[] WeaveBar = { 16137, 16139, 16138, 16159, 16165 };
        private const int WeaveSkills = 2;
        /// <summary>What is pressed, by its place on the bar: all three abilities between the two weaponskills.</summary>
        private static readonly int[] WeaveOrder = { 0, 2, 3, 4, 1 };

        private (uint Icon, float Recast)[]? weaveBar;
        /// <summary>To look at one moment of it. Otherwise it plays.</summary>
        private float weaveStill = -1f;

        /// <summary>When each of <see cref="WeaveOrder"/> goes off, pressed as early as the game lets it.</summary>
        internal static float[] WeaveTimes(float answer)
        {
            var times = new float[WeaveOrder.Length];
            float free = 0f, gcd = 0f;
            for (int i = 0; i < times.Length; i++)
            {
                bool skill = WeaveOrder[i] < WeaveSkills;
                times[i] = skill ? System.MathF.Max(free, gcd) : free;
                free = times[i] + WeaveLock + answer;
                if (skill)
                    gcd = times[i] + WeaveGcd;
            }
            return times;
        }

        private static readonly float[] WeaveTimesOff = WeaveTimes(WeavePing), WeaveTimesOn = WeaveTimes(WeaveOn);

        /// <summary>
        /// The same buttons pressed on two hotbars, without it and with it, in real time and over and over. It is how XivAlexander's own
        /// page shows it, which Maro likes (2026-12-31): the recasts run round, what is pressed flashes, and without it the next
        /// weaponskill lies there ready and can't be pressed yet. With "Reduce motion" it is one picture of that moment.
        /// </summary>
        private void DrawOnbWeave(ImDrawListPtr dl, Vector2 min, Vector2 max, bool small = false)
        {
            weaveBar ??= WeaveBar.Select(a => Fights?.ActionOf(a) ?? default).ToArray();
            float at = weaveStill >= 0f ? weaveStill : Motion.Reduced ? 2.85f : (float)(ImGui.GetTime() % (WeavePlays + WeaveRests));
            float gap = small ? 7f : 9f, headH = small ? 22f : 30f, slot = small ? 40f : System.MathF.Floor(System.MathF.Min(70f, (max.X - min.X - gap * (WeaveBar.Length - 1)) / WeaveBar.Length)), wide = slot * WeaveBar.Length + gap * (WeaveBar.Length - 1);
            float apart = small ? 9f : 40f, total = (headH + slot) * 2f + apart;
            var left = OnbSnap(new Vector2(min.X + (max.X - min.X - wide) * 0.5f, min.Y + (max.Y - min.Y - total) * 0.5f));
            for (int row = 0; row < 2; row++, left.Y += headH + slot + apart)
                DrawWeaveBar(dl, left, wide, slot, gap, headH, row == 1, System.MathF.Min(at, WeavePlays));
        }

        private void DrawWeaveBar(ImDrawListPtr dl, Vector2 min, float wide, float slot, float gap, float headH, bool on, float at)
        {
            float[] times = on ? WeaveTimesOn : WeaveTimesOff;
            // How long the weaponskills have lain ready so far.
            float lost = 0f, last = float.NegativeInfinity;
            for (int i = 0; i < times.Length; i++)
                if (WeaveOrder[i] < WeaveSkills && times[i] <= at)
                {
                    lost += i == 0 ? 0f : System.MathF.Max(0f, times[i] - last - WeaveGcd);
                    last = times[i];
                }
            bool more = System.Array.Exists(times, t => t > at && WeaveOrder[System.Array.IndexOf(times, t)] < WeaveSkills);
            if (more && at > last + WeaveGcd)
                lost += at - last - WeaveGcd;

            using (OnbBodyBold.Push())
                OnbText(dl, min, Ink, on ? "On" : "Off");
            using (OnbSmallBold.Push())
            {
                string says = $"{lost.ToString("0.0", CultureInfo.InvariantCulture)} s late";
                if (lost >= 0.05f)
                    OnbText(dl, new Vector2(min.X + wide - ImGui.CalcTextSize(says).X, min.Y), ColorFromHex("#ff6961"), says);
            }

            for (int i = 0; i < WeaveBar.Length; i++)
            {
                (uint icon, float recast) = weaveBar![i];
                float pressed = float.NegativeInfinity;
                for (int k = 0; k < times.Length; k++)
                    if (WeaveOrder[k] == i && times[k] <= at)
                        pressed = times[k];
                float since = at - pressed, began = i < WeaveSkills ? last : pressed, length = i < WeaveSkills ? WeaveGcd : recast;
                float runs = length > 0f ? (at - began) / length : 1f;
                DrawWeaveSlot(dl, new Vector2(min.X + i * (slot + gap), min.Y + headH), slot, icon, runs, i < WeaveSkills ? 0f : length - (at - began), since, i < WeaveSkills ? at - began - WeaveGcd : -1f);
            }
        }

        /// <summary>One button, as the game draws it.</summary>
        /// <param name="runs">How far its recast is, 0 to 1. Over that it is ready.</param>
        /// <param name="left">The seconds in its corner. 0 for none.</param>
        /// <param name="since">How long ago it was pressed.</param>
        /// <param name="ready">How long ago it came back. Below 0 for not.</param>
        private void DrawWeaveSlot(ImDrawListPtr dl, Vector2 min, float size, uint icon, float runs, float left, float since, float ready)
        {
            float round = size > 50f ? 9f : 5f;
            Vector2 all = new(size), middle = min + all * 0.5f;
            float push = since < 0.16f ? 1f - 0.12f * System.MathF.Sin(since / 0.16f * System.MathF.PI) : 1f;
            Vector2 a = middle - all * 0.5f * push, b = middle + all * 0.5f * push;
            dl.AddRectFilled(a, b, ImGui.ColorConvertFloat4ToU32(Raised), round);
            if (icon != 0 && TryGetIconHandle(icon, out var picture))
                dl.AddImageRounded(picture, a, b, Vector2.Zero, Vector2.One, 0xFFFFFFFF, round);
            if (runs < 1f)
                DrawRecast(dl, a, b, runs);
            dl.AddRect(a, b, ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.22f)), round);
            if (runs < 1f && left >= 1f)
                using ((size > 50f ? UiHeroFont : OnbSmallBold).Push())
                {
                    string says = System.MathF.Ceiling(left).ToString("0", CultureInfo.InvariantCulture);
                    Vector2 ts = ImGui.CalcTextSize(says), to = OnbSnap(middle - ts * 0.5f);
                    uint dark = ImGui.ColorConvertFloat4ToU32(new Vector4(0f, 0f, 0f, 0.9f));
                    foreach (Vector2 off in new[] { new Vector2(1f, 0f), new Vector2(-1f, 0f), new Vector2(0f, 1f), new Vector2(0f, -1f) })
                        dl.AddText(to + off, dark, says);
                    dl.AddText(to, 0xFFFFFFFF, says);
                }

            // Back again: the light the game gives it.
            if (ready is >= 0f and < 0.25f)
                dl.AddRectFilled(a, b, ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.5f * (1f - ready / 0.25f))), round);
            if (since < 0.45f)
            {
                float gone = since / 0.45f;
                dl.AddRectFilled(a, b, ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 0.9f, 0.55f * (1f - gone) * (1f - gone))), round);
                for (int i = 0; i < 3; i++)
                    dl.AddRect(a - new Vector2(1f + i), b + new Vector2(1f + i), ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 0.93f, 0.62f, (0.95f - i * 0.3f) * (1f - gone))), round + 1f + i, ImDrawFlags.None, 1.5f);
            }
        }

        /// <summary>The dark part of a button whose recast runs: it opens clockwise from the top, with a light edge on what moves.</summary>
        private static void DrawRecast(ImDrawListPtr dl, Vector2 min, Vector2 max, float runs)
        {
            Vector2 middle = (min + max) * 0.5f;
            float reach = (max.X - min.X) * 0.8f, from = -System.MathF.PI * 0.5f + System.MathF.Tau * System.Math.Clamp(runs, 0f, 1f), to = System.MathF.PI * 1.5f;
            uint dark = ImGui.ColorConvertFloat4ToU32(new Vector4(0f, 0f, 0f, 0.62f)), edge = ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.75f));
            Vector2 Out(float angle) => middle + new Vector2(System.MathF.Cos(angle), System.MathF.Sin(angle)) * reach;
            // In pieces of less than a quarter, or it isn't convex; without soft edges, or they show between the pieces.
            var before = dl.Flags;
            dl.Flags &= ~ImDrawListFlags.AntiAliasedFill;
            dl.PushClipRect(min, max, true);
            for (float at = from; at < to - 0.001f; at += 0.7f)
                dl.AddTriangleFilled(middle, Out(at), Out(System.MathF.Min(to, at + 0.7f)), dark);
            dl.Flags = before;
            dl.AddLine(middle, Out(from), edge, 1.4f);
            dl.AddLine(middle, Out(to), edge, 1f);
            dl.PopClipRect();
        }

        // ── The grades ────────────────────────────────────────────

        private static readonly Skill[] OnbSkills =
        {
            new("Uptime", 96.2, "96.2%", string.Empty), new("Cooldowns", 94, "94%", string.Empty), new("Burst", 88, "88%", string.Empty),
            new("Weaving", 78, "31 of 40", string.Empty), new("Flow", 85, "34 of 40", string.Empty), new("Survival", 93, "37 of 40", string.Empty),
        };

        private Form? onbForm;

        private static FormGroup OnbGroup(RaidKind kind, double uptime, int raids)
        {
            var rows = Enumerable.Repeat(new FormRaid(string.Empty, 0, default, default, uptime, 0, 1, true, kind, null, null), raids).ToList();
            return new FormGroup(kind, rows, rows, uptime, OnbSkills);
        }

        /// <summary>The profile's own cards, with somebody's numbers in them who doesn't exist.</summary>
        private void DrawOnbGrades(ImDrawListPtr dl, Vector2 box)
        {
            OnbIntro(dl, box, "Your new profile",
                "Each kind of content now has a grade. " + OnbGradeIs,
                "The lowest uptime for each grade: S+ 100%, S 99%, A+ 95%, A 90%, B 80%, C 70%, D 60%.");

            OnbPanel(dl, box, out Vector2 pMin, out _);
            if (Fights == null)
                return;
            onbForm ??= new Form(string.Empty, true, new[]
            {
                OnbGroup(RaidKind.HighEnd, 96.2, 10), OnbGroup(RaidKind.Normal, 91.4, 8), OnbGroup(RaidKind.Dungeon, 84.7, 6), OnbGroup(RaidKind.Other, 99.1, 3),
            });
            const float pad = 16f, skillsH = 236f, tilesH = 62f * 2f + 8f + ProfileGap;
            float width = OnbPanelW - pad * 2f;
            RaidKind? picked = formKind;
            formKind = RaidKind.HighEnd;
            // Only to look at.
            ImGui.PushStyleVar(ImGuiStyleVar.DisabledAlpha, 1f);
            ImGui.PushStyleVar(ImGuiStyleVar.ItemSpacing, Vector2.Zero);
            ImGui.BeginDisabled();
            try
            {
                ImGui.SetCursorScreenPos(OnbSnap(pMin + new Vector2(pad, (OnbContentH - tilesH - skillsH) * 0.5f)));
                Vector2 at = ImGui.GetCursorScreenPos();
                FormGroup group = DrawRankTiles(onbForm, width, 2, reading: false);
                ImGui.SetCursorScreenPos(at + new Vector2(0f, tilesH));
                DrawProfileSkills(onbForm, group, width, skillsH);
            }
            finally
            {
                ImGui.EndDisabled();
                ImGui.PopStyleVar(2);
                formKind = picked;
            }
        }
    }
}
#endif
