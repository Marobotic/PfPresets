#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Linq;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using NativeMeter.Callouts;

namespace PfPresets
{
    /// <summary>
    /// Settings &gt; Triggers: which duties put warnings on screen, and where those are shown.
    ///
    /// There are hundreds of duties, so they are folded away by expansion and kind, and only the search and "On" open
    /// them by themselves. While the text is being placed, or a sample is up, the window gets out of its way.
    /// </summary>
    public partial class PluginUI
    {
        private string triggerSearch = string.Empty;
        private int triggerFilter; // 0 all, 1 only those that are on
        private readonly HashSet<string> triggerGroupsOpen = new();

        /// <summary>The window is away so the text can be seen, and comes back by itself.</summary>
        private bool triggersHidWindow;
        private DateTime triggerSampleUntil;
        private const int TriggerSampleSeconds = 8;

        private static readonly string[] TriggerFilters = { "All", "On" };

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
            if (DrawStepperRow("Size", ref size, 50, 200, 10, "%", null, string.Empty))
                triggers.SizePercent = size;

            DrawTriggerPlaceRow(triggers);

            if (DrawButtonRow("Sample", string.Empty, "Show", FontAwesomeIcon.Eye, last: true))
            {
                triggers.Sample();
                triggerSampleUntil = DateTime.UtcNow.AddSeconds(TriggerSampleSeconds);
                HideWindowForTriggers();
            }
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
            var row = BeginSettingsRow("Position", "Move shows sample text that you can drag to where you want it. Reset puts it back, at its first size.",
                moveW + gap + resetW);
            float right = row.Min.X + row.Width;
            ImGui.SetCursorScreenPos(new Vector2(right - moveW - gap - resetW, row.CentreY - 15f));
            if (DrawIosButton("Reset", "##triggerReset", FontAwesomeIcon.Undo, new Vector2(resetW, 30f), primary: false))
                triggers.ResetPlace();
            ImGui.SetCursorScreenPos(new Vector2(right - moveW, row.CentreY - 15f));
            if (DrawIosButton("Move", "##triggerMove", FontAwesomeIcon.ArrowsAlt, new Vector2(moveW, 30f), primary: true))
            {
                triggers.Move(true);
                HideWindowForTriggers();
            }
            EndSettingsRow(row, false);
        }

        private void HideWindowForTriggers()
        {
            triggersHidWindow = true;
            isMainWindowVisible = false;
        }

        private void DrawTriggerList(ITriggerSettings triggers)
        {
            IReadOnlyList<TriggerInfo> all = TriggerList.All;

            using (UiHelpFont.Push())
                ImGui.TextColored(FbSlate400, "The triggers come from cactbot.");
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
                    if (DrawTriggerGroupRow(kind.Key, key, triggers.OnCount(sets), sets.Count, open, !narrowed, lastKind && !open)
                        && !triggerGroupsOpen.Remove(key))
                        triggerGroupsOpen.Add(key);
                    if (!open)
                        continue;

                    ImGui.Indent(CardPadding);
                    foreach (TriggerInfo set in sets)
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
        private void DrawTriggerRow(ITriggerSettings triggers, TriggerInfo set, bool last)
        {
            float width = SettingsContentWidth();
            if (!ImGui.IsRectVisible(new Vector2(width, SettingRowHeight)))
            {
                ImGui.SetCursorScreenPos(ImGui.GetCursorScreenPos() + new Vector2(0f, SettingRowHeight + (last ? 0f : 1f)));
                return;
            }

            string name;
            using (UiBodyFont.Push())
                name = Fit(set.ZoneLabel, width - FbSwitchW - 40f);
            ImGui.PushID(set.Id);
            DrawSetting(name, () => triggers.IsOn(set.Id), v => triggers.SetOn(set.Id, v), string.Empty, last);
            ImGui.PopID();
        }

        /// <summary>
        /// The one thing on screen while the window is away for the text: what to do, and the way back. Esc goes back too.
        /// </summary>
        private void DrawTriggerMoveBar()
        {
            ITriggerSettings? triggers = Meter?.Triggers;
            bool moving = triggers?.Moving == true;
            bool sample = triggers != null && triggersHidWindow && !moving && DateTime.UtcNow < triggerSampleUntil;
            if (!moving && !sample)
            {
                if (triggersHidWindow)
                    ReturnFromTriggers();
                return;
            }

            var viewport = ImGui.GetMainViewport();
            (Vector2 head, Vector2 foot) = triggers!.Edges;
            // Under the text, or over it when it sits at the bottom of the screen.
            bool under = foot.Y + 100f < viewport.Size.Y;
            ImGui.SetNextWindowPos(viewport.Pos + (under ? foot + new Vector2(0f, 8f) : head - new Vector2(0f, 8f)),
                ImGuiCond.Always, new Vector2(0.5f, under ? 0f : 1f));
            const ImGuiWindowFlags flags = ImGuiWindowFlags.NoDecoration | ImGuiWindowFlags.AlwaysAutoResize
                | ImGuiWindowFlags.NoSavedSettings | ImGuiWindowFlags.NoMove;
            bool back = ImGui.IsKeyPressed(ImGuiKey.Escape, false);
            if (ImGui.Begin("##PfPresetsTriggerMove", flags))
            {
                if (moving)
                    ImGui.TextUnformatted("Drag the text where you want it.");
                Vector2 size = new(moving ? MathF.Max(120f, ImGui.GetItemRectSize().X) : 140f, 32f);
                back |= DrawIosButton(moving ? "Done" : "Back", "##triggerDone",
                    moving ? FontAwesomeIcon.Check : FontAwesomeIcon.ChevronLeft, size, primary: true);
            }
            ImGui.End();

            if (!back)
                return;
            if (moving)
                triggers.Move(false);
            triggerSampleUntil = default;
            if (triggersHidWindow)
                ReturnFromTriggers();
        }

        private void ReturnFromTriggers()
        {
            triggersHidWindow = false;
            isMainWindowVisible = true;
        }
    }
}
#endif
