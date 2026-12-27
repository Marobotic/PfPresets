#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Linq;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using Dalamud.Interface.ManagedFontAtlas;
using NativeMeter.Callouts;

namespace PfPresets
{
    /// <summary>
    /// Settings &gt; Triggers: which duties put warnings on screen, and where those are shown.
    ///
    /// There are hundreds of duties, so they are folded away by expansion and kind, and only the search and "On" open
    /// them by themselves.
    ///
    /// The text itself is drawn here too, in the plugin's own heavy face with a dark outline: the game's faces are thin
    /// at these sizes and were hard to read over a fight.
    /// </summary>
    public partial class PluginUI
    {
        private string triggerSearch = string.Empty;
        private int triggerFilter; // 0 all, 1 only those that are on
        private readonly HashSet<string> triggerGroupsOpen = new();

        private static readonly string[] TriggerFilters = { "All", "On" };
        private const string TriggerCantRun = "Not yet";
        private bool? triggersMissing; // some can't run; that doesn't change while the plugin runs

        private void DrawTriggerSettings()
        {
            ITriggerSettings? triggers = Meter?.Triggers;
            BeginSettingsSection("Triggers");
            if (triggers == null)
            {
                DrawTriggersOffRows();
                EndSettingsSection();
                return;
            }

            DrawSetting("Show triggers", () => triggers.Show, v => triggers.Show = v,
                "Large warnings on screen when a boss is about to do something, for the duties you switch on below.");

            int size = triggers.SizePercent;
            if (DrawStepperRow("Size", ref size, 70, 200, 10, "%", null, string.Empty))
                triggers.SizePercent = size;

            DrawTriggerPlaceRow(triggers);

            if (DrawButtonRow("Sample", string.Empty, "Show", FontAwesomeIcon.Eye, last: true))
                triggers.Sample();
            EndSettingsSection();

            DrawTriggerList(triggers);
        }

        /// <summary>The triggers are part of the meter: without it there is nothing to switch.</summary>
        private void DrawTriggersOffRows()
        {
            string problem = Meter?.Problem ?? string.Empty;
            bool turnedOn = config.MeterEnabled;
            if (problem.Length > 0 || turnedOn)
                DrawStatusRow(problem.Length > 0 ? problem : "Triggers are starting.", last: turnedOn);
            if (!turnedOn && DrawButtonRow("Triggers need NativeMeter", string.Empty, "Turn on", FontAwesomeIcon.PowerOff, last: true))
            {
                config.MeterEnabled = true;
                config.Save();
                Meter?.Apply();
            }
        }

        private void DrawTriggerPlaceRow(ITriggerSettings triggers)
        {
            const float moveW = 92f, resetW = 92f, gap = 8f;
            var row = BeginSettingsRow("Position", "Move shows sample text that you can drag to where you want it; Done locks it. Reset puts it back, at its first size.",
                moveW + gap + resetW);
            float right = row.Min.X + row.Width;
            ImGui.SetCursorScreenPos(new Vector2(right - moveW - gap - resetW, row.CentreY - 15f));
            if (DrawIosButton("Reset", "##triggerReset", FontAwesomeIcon.Undo, new Vector2(resetW, 30f), primary: false))
                triggers.ResetPlace();
            ImGui.SetCursorScreenPos(new Vector2(right - moveW, row.CentreY - 15f));
            bool moving = triggers.Moving;
            if (DrawIosButton(moving ? "Done" : "Move", "##triggerMove", moving ? FontAwesomeIcon.Check : FontAwesomeIcon.ArrowsAlt,
                    new Vector2(moveW, 30f), primary: true))
                triggers.Move(!moving);
            EndSettingsRow(row, false);
        }

        private void DrawTriggerList(ITriggerSettings triggers)
        {
            IReadOnlyList<TriggerSet> all = TriggerList.All;

            triggersMissing ??= all.Any(set => !triggers.CanRun(set));
            using (UiHelpFont.Push())
            {
                ImGui.PushTextWrapPos(ImGui.GetCursorPosX() + ImGui.GetContentRegionAvail().X - SettingsPageMargin);
                ImGui.TextColored(FbSlate400, "The triggers come from cactbot."
                    + (triggersMissing == true ? $" \"{TriggerCantRun}\" means the meter doesn't read everything that duty's triggers need." : string.Empty));
                ImGui.PopTextWrapPos();
            }
            ImGui.Dummy(new Vector2(0, 10f));

            const float filterW = 132f, gap = 10f;
            string count = $"{triggers.OnCount(all)} on";
            float countW;
            using (UiBodyFont.Push())
                countW = ImGui.CalcTextSize(count).X;
            float searchW = MathF.Max(120f, ImGui.GetContentRegionAvail().X - SettingsPageMargin - filterW - countW - gap * 2f);

            Vector2 at = ImGui.GetCursorScreenPos();
            DrawSearchFieldClearable("triggerSearch", "Search duties", ref triggerSearch, searchW, out _, 34f);
            ImGui.SetCursorScreenPos(at + new Vector2(searchW + gap, 0f));
            DrawIosSegmented("##triggerFilter", TriggerFilters, ref triggerFilter, filterW);
            using (UiBodyFont.Push())
                ImGui.GetWindowDrawList().AddText(at + new Vector2(searchW + filterW + gap * 2f, (34f - ImGui.GetTextLineHeight()) * 0.5f),
                    ImGui.ColorConvertFloat4ToU32(FbSlate400), count);
            ImGui.SetCursorScreenPos(at + new Vector2(0f, 34f + 18f));

            bool onlyOn = triggerFilter == 1;
            bool narrowed = onlyOn || triggerSearch.Trim().Length > 0;
            var shown = all.Where(set => set.Matches(triggerSearch) && (!onlyOn || triggers.IsOn(set.Id))).ToList();
            if (shown.Count == 0)
            {
                BeginSettingsSection("Duties");
                DrawStatusRow(onlyOn && triggerSearch.Trim().Length == 0 ? "None on yet." : "Nothing matches that.", last: true);
                EndSettingsSection();
                return;
            }

            foreach (var expansion in shown.GroupBy(set => set.Expansion))
            {
                BeginSettingsSection(expansion.Key);
                var kinds = expansion.GroupBy(set => set.Category).ToList();
                foreach (var kind in kinds)
                {
                    bool lastKind = kind == kinds[^1];
                    var sets = kind.ToList();
                    string key = $"{expansion.Key}/{kind.Key}";
                    bool open = narrowed || triggerGroupsOpen.Contains(key);
                    if (DrawTriggerGroupRow(kind.Key, key, onlyOn ? 0 : triggers.OnCount(sets), sets.Count, open, !narrowed, lastKind && !open)
                        && !triggerGroupsOpen.Remove(key))
                        triggerGroupsOpen.Add(key);
                    if (!open)
                        continue;

                    ImGui.Indent(CardPadding);
                    foreach (TriggerSet set in sets)
                        DrawTriggerRow(triggers, set, lastKind && set == sets[^1]);
                    ImGui.Unindent(CardPadding);
                }
                EndSettingsSection();
            }
        }

        /// <summary>A kind of duty, with how many of its sets are on. True when pressed.</summary>
        private bool DrawTriggerGroupRow(string label, string key, int on, int total, bool open, bool folds, bool last)
        {
            string count = on > 0 ? $"{on} of {total} on" : total.ToString();
            float countW;
            using (UiHelpFont.Push())
                countW = ImGui.CalcTextSize(count).X;

            var row = BeginSettingsRow(label, string.Empty, countW + 28f);
            var dl = ImGui.GetWindowDrawList();
            bool pressed = folds && ImGui.InvisibleButton($"##triggergroup{key}", new Vector2(row.Width, row.Height));
            bool hot = folds && ImGui.IsItemHovered();
            if (hot)
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);

            float right = row.Min.X + row.Width;
            using (UiHelpFont.Push())
                dl.AddText(new Vector2(right - (folds ? 24f : 0f) - countW, row.CentreY - ImGui.GetTextLineHeight() * 0.5f),
                    ImGui.ColorConvertFloat4ToU32(on > 0 ? Accent : FbSlate400), count);
            if (folds)
                DrawGlyphCentered(open ? FontAwesomeIcon.ChevronDown : FontAwesomeIcon.ChevronRight,
                    new Vector2(right - 12f, row.Min.Y), new Vector2(right, row.Min.Y + row.Height), hot ? Ink : FbSlate400);
            EndSettingsRow(row, last);
            return pressed;
        }

        /// <summary>One duty on one line. One that is scrolled out of sight only takes its room: a search can list hundreds.</summary>
        private void DrawTriggerRow(ITriggerSettings triggers, TriggerSet set, bool last)
        {
            float width = SettingsContentWidth();
            if (!ImGui.IsRectVisible(new Vector2(width, SettingRowHeight)))
            {
                ImGui.SetCursorScreenPos(ImGui.GetCursorScreenPos() + new Vector2(0f, SettingRowHeight + (last ? 0f : 1f)));
                return;
            }

            bool can = triggers.CanRun(set), on = triggers.IsOn(set.Id);
            string tag = can ? string.Empty : TriggerCantRun;
            float right = can || on ? FbSwitchW : 0f;
            if (!can)
                using (UiHelpFont.Push())
                    right += ImGui.CalcTextSize(tag).X + 12f;
            string name;
            using (UiBodyFont.Push())
                name = Fit(set.ZoneLabel.Replace($" ({set.Category})", string.Empty), width - right - (can || on ? 40f : 12f)); // the group says "Savage" already

            ImGui.PushID(set.Id);
            // One that was on already keeps its switch, to be turned off.
            if (can || on)
                DrawSetting(name, () => triggers.IsOn(set.Id), v => triggers.SetOn(set.Id, v), string.Empty, last, tag: tag);
            else
                DrawTriggerGreyRow(name, width, last);
            ImGui.PopID();
        }

        /// <summary>A duty that can't be switched on, with why where its switch would be.</summary>
        private void DrawTriggerGreyRow(string name, float width, bool last)
        {
            var row = new SettingsRow(ImGui.GetCursorScreenPos(), SettingRowHeight, width, false, name, string.Empty);
            var dl = ImGui.GetWindowDrawList();
            uint grey = ImGui.ColorConvertFloat4ToU32(FbSlate400 with { W = 0.6f });
            using (UiBodyFont.Push())
                dl.AddText(new Vector2(row.Min.X, row.CentreY - ImGui.GetTextLineHeight() * 0.5f), grey, name);
            using (UiHelpFont.Push())
            {
                Vector2 why = ImGui.CalcTextSize(TriggerCantRun);
                dl.AddText(new Vector2(row.Min.X + width - why.X, row.CentreY - why.Y * 0.5f), grey, TriggerCantRun);
            }
            ImGui.InvisibleButton("##triggerGrey", new Vector2(width, SettingRowHeight));
            if (ImGui.IsItemHovered())
                PaddedTooltip("The meter doesn't read everything these triggers need yet: warnings would be missing.");
            EndSettingsRow(row, last);
        }

        // ── The text on screen ────────────────────────────────────

        // Positions, sizes and colours from cactbot's raidboss.css: alarms on top and largest, then alerts, then infos.
        private static readonly (CalloutKind Kind, float Top, float Px, float Row, Vector4 Colour)[] TriggerStyles =
        {
            (CalloutKind.Alarm, 0f, 37f, 43f, new Vector4(1f, 0.2f, 0f, 1f)),
            (CalloutKind.Alert, 90f, 27f, 32f, new Vector4(1f, 0.733f, 0f, 1f)),
            (CalloutKind.Info, 155f, 22f, 26f, new Vector4(0.133f, 0.733f, 0.133f, 1f)),
        };
        private const float TriggerHeight = 210f, TriggerBoxWidth = 460f;
        private const long TriggerPopMs = 300;

        private readonly IFontHandle?[] triggerFonts = new IFontHandle?[3];
        private int triggerFontPercent;
        private Vector2 triggerDrag;
        private int triggerEscapeFrame = -1;

        /// <summary>
        /// The warnings, every frame. True in a cutscene Dalamud would have hidden us in, where nothing else of the plugin
        /// is to be drawn: a fight's warnings go on through its cutscenes, the windows don't.
        /// </summary>
        private bool DrawTriggers()
        {
            ITriggerSettings? triggers = Meter?.Triggers;
            bool running = triggers?.Running == true;
            pluginInterface.UiBuilder.DisableCutsceneUiHide = running;
            if (triggers == null)
                return false;

            // Built as soon as there are triggers, so a fight's first warning is already in its face.
            int percent = triggers.SizePercent;
            bool ready = BuildTriggerFonts(percent);
            float scale = percent / 100f;
            var viewport = ImGui.GetMainViewport();
            (float centreX, float top) = triggers.Place;
            Vector2 head = viewport.Pos + viewport.Size * new Vector2(centreX, top);
            if (triggers.Moving)
                head = DrawTriggerMover(triggers, head, scale);
            if (ready)
                PaintTriggers(ImGui.GetForegroundDrawList(), triggers.Lines, head, scale);
            return running && triggers.Cutscene;
        }

        /// <summary>One face for each kind at the size asked for, never a smaller one stretched. False while building.</summary>
        /// <remarks>shortcut: the plugin's glyph ranges (Latin, Greek, Cyrillic, signs). Japanese or Chinese callouts
        /// need their ranges added here once triggers are offered in those languages.</remarks>
        private bool BuildTriggerFonts(int percent)
        {
            if (percent != triggerFontPercent)
            {
                DisposeTriggerFonts();
                triggerFontPercent = percent;
            }

            bool ready = true;
            for (int i = 0; i < TriggerStyles.Length; i++)
                ready &= Font(ref triggerFonts[i], TriggerStyles[i].Px * percent / 100f, FontWeight.SemiBold).Available;
            return ready;
        }

        private void DisposeTriggerFonts()
        {
            for (int i = 0; i < triggerFonts.Length; i++)
            {
                triggerFonts[i]?.Dispose();
                triggerFonts[i] = null;
            }
        }

        private void PaintTriggers(ImDrawListPtr dl, IReadOnlyList<CalloutLine> lines, Vector2 head, float scale)
        {
            long now = Environment.TickCount64;
            float edge = MathF.Max(1.5f, 2f * scale);
            uint black = ImGui.ColorConvertFloat4ToU32(new Vector4(0f, 0f, 0f, 1f));
            for (int s = 0; s < TriggerStyles.Length; s++)
            {
                var style = TriggerStyles[s];
                uint colour = ImGui.ColorConvertFloat4ToU32(style.Colour);
                int row = 0;
                using var face = triggerFonts[s]!.Push();
                foreach (CalloutLine line in lines.Where(l => l.Kind == style.Kind))
                {
                    // A short swell as it arrives, so the eye catches it.
                    long age = now - line.From;
                    float pop = age < TriggerPopMs ? 1f + 0.2f * (1f - MathF.Abs(age / (TriggerPopMs / 2f) - 1f)) : 1f;
                    float px = ImGui.GetFontSize() * pop;
                    Vector2 extent = ImGui.CalcTextSize(line.Text) * pop;
                    Vector2 at = head + new Vector2(-extent.X * 0.5f, (style.Top + (row++ + 0.5f) * style.Row) * scale - extent.Y * 0.5f);
                    at = new Vector2(MathF.Round(at.X), MathF.Round(at.Y));
                    for (int i = 0; i < 12; i++)
                    {
                        (float sin, float cos) = MathF.SinCos(i * MathF.Tau / 12f);
                        dl.AddText(ImGui.GetFont(), px, at + new Vector2(cos, sin) * edge, black, line.Text);
                    }
                    dl.AddText(ImGui.GetFont(), px, at, colour, line.Text);
                }
            }
        }

        /// <summary>
        /// The box the samples are dragged by, with Done under them, or over them where under is off the screen. Esc is Done too. Returns where the text is now.
        /// </summary>
        private Vector2 DrawTriggerMover(ITriggerSettings triggers, Vector2 head, float scale)
        {
            const float pad = 8f, doneW = 140f, doneH = 32f;
            var viewport = ImGui.GetMainViewport();
            var area = new Vector2(TriggerBoxWidth, TriggerHeight) * scale;
            Vector2 at = head + triggerDrag;
            bool under = at.Y + area.Y + doneH + pad * 2f <= viewport.Pos.Y + viewport.Size.Y;
            Vector2 min = at - new Vector2(area.X * 0.5f, under ? pad : doneH + pad * 2f);
            var size = new Vector2(area.X, area.Y + doneH + pad * 3f);
            float dragTop = under ? 0f : doneH + pad;

            ImGui.SetNextWindowPos(min, ImGuiCond.Always);
            ImGui.SetNextWindowSize(size, ImGuiCond.Always);
            ImGui.PushStyleVar(ImGuiStyleVar.WindowPadding, Vector2.Zero);
            ImGui.PushStyleVar(ImGuiStyleVar.WindowBorderSize, 0f);
            bool open = ImGui.Begin("##PfPresetsTriggerMove", PromptFlags);
            ImGui.PopStyleVar(2);
            if (open)
            {
                // Or the settings window, clicked, would cover it.
                ImGuiP.BringWindowToDisplayFront(ImGuiP.GetCurrentWindow());
                var dl = ImGui.GetWindowDrawList();
                dl.AddRectFilled(min, min + size, ImGui.ColorConvertFloat4ToU32(new Vector4(0f, 0f, 0f, 0.35f)), Radius.Card);
                dl.AddRect(min, min + size, ImGui.ColorConvertFloat4ToU32(Accent), Radius.Card, ImDrawFlags.None, 2f);

                ImGui.SetCursorScreenPos(min + new Vector2(0f, dragTop));
                ImGui.InvisibleButton("##triggerDrag", new Vector2(size.X, area.Y + pad * 2f));
                if (ImGui.IsItemHovered() || ImGui.IsItemActive())
                    ImGui.SetMouseCursor(ImGuiMouseCursor.ResizeAll);
                if (ImGui.IsItemActive())
                    triggerDrag += ImGui.GetIO().MouseDelta;
                if (ImGui.IsItemDeactivated() && viewport.Size.X > 0f && viewport.Size.Y > 0f)
                {
                    Vector2 share = (at - viewport.Pos) / viewport.Size;
                    triggers.MoveTo(Math.Clamp(share.X, 0f, 1f), Math.Clamp(share.Y, 0f, 0.95f));
                    triggerDrag = Vector2.Zero;
                }

                ImGui.SetCursorScreenPos(min + new Vector2((size.X - doneW) * 0.5f, under ? area.Y + pad * 2f : pad));
                if (DrawIosButton("Done", "##triggerDone", FontAwesomeIcon.Check, new Vector2(doneW, doneH), primary: true))
                    triggers.Move(false);
            }
            ImGui.End();

            if (ImGui.IsKeyPressed(ImGuiKey.Escape, false))
            {
                triggers.Move(false);
                triggerEscapeFrame = ImGui.GetFrameCount();
            }
            return at;
        }
    }
}
#endif
