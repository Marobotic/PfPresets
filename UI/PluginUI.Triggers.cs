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
    /// them by themselves. A duty folds open again to its single triggers. Tank actions, which are for every duty, are on
    /// top with a switch each.
    ///
    /// The text itself is drawn here too, in the plugin's own heavy face with a dark outline: the game's faces are thin
    /// at these sizes and were hard to read over a fight.
    /// </summary>
    public partial class PluginUI
    {
        private string triggerSearch = string.Empty;
        private int triggerFilter; // 0 all, 1 only those that are on
        private readonly HashSet<string> triggerGroupsOpen = new();
        private readonly HashSet<string> triggerDutiesOpen = new();
        // What the search and the filter leave, in its groups, with the triggers a search found in each duty: put together
        // again only when one of these has changed.
        private (string Search, int Filter, int On, bool Names)? triggersShownFor;
        private List<(string Expansion, List<(string Kind, List<(TriggerSet Set, TriggerName[] Hits)> Duties)> Kinds)> triggersShown = new();
        private const float TriggerNameRowHeight = 36f;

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

            DrawAlphaSetting("Show triggers", () => triggers.Show, v => triggers.Show = v,
                "Large warnings on screen when a boss is about to do something, for the duties you switch on below.", feature: "triggers");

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
                AskAlpha("NativeMeter", () =>
                {
                    config.MeterEnabled = true;
                    Meter?.Apply();
                });
            }
        }

        /// <summary>The first trigger of all asks. Whoever has one on has read it, and there are hundreds.</summary>
        private void SwitchTriggers(ITriggerSettings triggers, bool on, Action change)
        {
            if (on && triggers.OnCount(TriggerList.All) == 0)
                AskAlpha("triggers", change);
            else
                change();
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

            using (UiHelpFont.Push())
                foreach (string line in FbWrap("The triggers come from cactbot. Open a duty to switch single ones off or write your own text.", ImGui.GetContentRegionAvail().X - SettingsPageMargin))
                    ImGui.TextColored(FbSlate400, line);
            ImGui.Dummy(new Vector2(0, 10f));

            const float filterW = 132f, gap = 10f;
            int on = triggers.OnCount(all);
            string count = $"{on} on";
            float countW;
            using (UiBodyFont.Push())
                countW = ImGui.CalcTextSize(count).X;
            float searchW = MathF.Max(120f, ImGui.GetContentRegionAvail().X - SettingsPageMargin - filterW - countW - gap * 2f);

            Vector2 at = ImGui.GetCursorScreenPos();
            DrawSearchFieldClearable("triggerSearch", "Duty or trigger", ref triggerSearch, searchW, out _, 34f);
            ImGui.SetCursorScreenPos(at + new Vector2(searchW + gap, 0f));
            DrawIosSegmented("##triggerFilter", TriggerFilters, ref triggerFilter, filterW);
            using (UiBodyFont.Push())
                ImGui.GetWindowDrawList().AddText(at + new Vector2(searchW + filterW + gap * 2f, (34f - ImGui.GetTextLineHeight()) * 0.5f),
                    ImGui.ColorConvertFloat4ToU32(FbSlate400), count);
            ImGui.SetCursorScreenPos(at + new Vector2(0f, 34f + 18f));

            bool onlyOn = triggerFilter == 1;
            bool searching = triggerSearch.Trim().Length > 0;
            bool narrowed = onlyOn || searching;
            var names = searching ? TriggerSets.Names : null; // read in the background, from the first search
            bool named = names?.IsCompletedSuccessfully == true;
            if (triggersShownFor != (triggerSearch, triggerFilter, on, named))
            {
                triggersShownFor = (triggerSearch, triggerFilter, on, named);
                var found = new List<(TriggerSet Set, TriggerName[] Hits)>();
                foreach (TriggerSet set in all)
                {
                    if (set.Id == TriggerList.General || onlyOn && !triggers.IsOn(set.Id))
                        continue;
                    if (set.Matches(triggerSearch))
                        found.Add((set, Array.Empty<TriggerName>()));
                    else if (named && set.Hits(names!.Result.GetValueOrDefault(set.Id, Array.Empty<TriggerName>()), triggerSearch) is { Length: > 0 } hits)
                        found.Add((set, hits));
                }
                triggersShown = found.GroupBy(duty => duty.Set.Expansion)
                    .Select(e => (e.Key, e.GroupBy(duty => duty.Set.Category).Select(kind => (kind.Key, kind.ToList())).ToList())).ToList();
            }

            bool tanks = DrawTankActions(triggers, onlyOn);
            bool general = DrawGeneralTriggers(triggers, all, onlyOn);
            if (triggersShown.Count == 0 && !tanks && !general)
            {
                BeginSettingsSection("Duties");
                DrawStatusRow(onlyOn && !searching ? "None on yet." : names is { IsCompleted: false } ? "Reading the triggers." : "Nothing matches that.", last: true);
                EndSettingsSection();
                return;
            }

            foreach (var (expansion, kinds) in triggersShown)
            {
                BeginSettingsSection(expansion);
                foreach (var (kind, duties) in kinds)
                {
                    bool lastKind = duties == kinds[^1].Duties;
                    string key = $"{expansion}/{kind}";
                    bool open = narrowed || triggerGroupsOpen.Contains(key);
                    if (DrawTriggerGroupRow(kind, key, onlyOn ? 0 : duties.Count(duty => triggers.IsOn(duty.Set.Id)), duties.Count, open, !narrowed, lastKind && !open)
                        && !triggerGroupsOpen.Remove(key))
                        triggerGroupsOpen.Add(key);
                    if (!open)
                        continue;

                    ImGui.Indent(CardPadding);
                    for (int i = 0; i < duties.Count; i++)
                        DrawTriggerRow(triggers, duties[i].Set, duties[i].Hits, lastKind && i == duties.Count - 1);
                    ImGui.Unindent(CardPadding);
                }
                EndSettingsSection();
            }
        }

        /// <summary>The tank actions the search and the filter leave, each with its own switch. False when that is none.</summary>
        private bool DrawTankActions(ITriggerSettings triggers, bool onlyOn)
        {
            bool IsOn(string[] ids) => triggers.IsOn(TriggerList.General) && !triggers.IsSwitchedOff(ids[0]);
            string[] words = triggerSearch.Split(' ', StringSplitOptions.RemoveEmptyEntries);
            var shown = TriggerList.TankActions.Where(action => (!onlyOn || IsOn(action.Triggers))
                && words.All(word => $"Tank actions {action.Name}".Contains(word, StringComparison.OrdinalIgnoreCase))).ToList();
            if (shown.Count == 0)
                return false;

            BeginSettingsSection("Tank actions");
            DrawStatusRow("Says who used one. Shown only while you play a tank, a healer or a Blue Mage.");
            foreach (var (name, ids) in shown)
                DrawTriggerNameRow(triggers, TriggerList.General, new TriggerName(ids[0], name), IsOn(ids), lit: true, v => SwitchTriggers(triggers, v, () => triggers.SwitchGeneral(ids, v)), name == shown[^1].Name);
            EndSettingsSection();
            return true;
        }

        /// <summary>What else is for every duty (falling asleep). False when the search and the filter leave it out.</summary>
        private bool DrawGeneralTriggers(ITriggerSettings triggers, IReadOnlyList<TriggerSet> all, bool onlyOn)
        {
            TriggerSet? set = all.FirstOrDefault(s => s.Id == TriggerList.General);
            TriggerName asleep = TriggerList.FallingAsleep;
            bool on = triggers.IsOn(TriggerList.General) && !triggers.IsSwitchedOff(asleep.Id);
            if (set == null || onlyOn && !on || !set.Matches(triggerSearch) && set.Hits(new[] { asleep }, triggerSearch).Length == 0)
                return false;

            BeginSettingsSection(set.Expansion);
            DrawTriggerNameRow(triggers, TriggerList.General, asleep, on, lit: true, v => SwitchTriggers(triggers, v, () => triggers.SwitchGeneral(new[] { asleep.Id }, v)), last: true);
            EndSettingsSection();
            return true;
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

        /// <summary>
        /// One duty on one line: pressing it folds its triggers open, its switch turns it on. A search that found triggers
        /// holds it open with those. One that is scrolled out of sight only takes its room: a search can list hundreds.
        /// </summary>
        private void DrawTriggerRow(ITriggerSettings triggers, TriggerSet set, TriggerName[] hits, bool last)
        {
            bool held = hits.Length > 0;
            bool open = held || triggerDutiesOpen.Contains(set.Id);
            IReadOnlyList<TriggerName>? shown = hits;
            if (open && !held)
            {
                var names = TriggerSets.Names;
                shown = names.IsCompletedSuccessfully ? names.Result.GetValueOrDefault(set.Id, Array.Empty<TriggerName>()) : null;
            }

            float width = SettingsContentWidth();
            bool visible = ImGui.IsRectVisible(new Vector2(width, SettingRowHeight));
            CantRun? why = visible || open ? triggers.WhyNot(set) : null;
            // One that can't run has nothing to switch, unless it was on already.
            open &= why == null;
            if (!visible)
                ImGui.SetCursorScreenPos(ImGui.GetCursorScreenPos() + new Vector2(0f, SettingRowHeight + (last && !open ? 0f : 1f)));
            else
                DrawTriggerDutyRow(triggers, set, why, width, open, held, last && !open);
            if (!open)
                return;

            ImGui.Indent(CardPadding);
            if (shown == null)
                DrawStatusRow("Reading the triggers.", last: last);
            else
            {
                bool lit = triggers.IsOn(set.Id);
                if (!held)
                    DrawTriggerOptions(triggers, set);
                for (int i = 0; i < shown.Count; i++)
                {
                    TriggerName t = shown[i];
                    DrawTriggerNameRow(triggers, set.Id, t, !triggers.IsSwitchedOff(t.Id), lit, v => triggers.Switch(t.Id, v), last && i == shown.Count - 1);
                }
                // The line that sets the next duty apart from these.
                if (!last)
                    DrawTriggerHairline();
            }
            ImGui.Unindent(CardPadding);
        }

        private void DrawTriggerDutyRow(ITriggerSettings triggers, TriggerSet set, CantRun? why, float width, bool open, bool held, bool last)
        {
            bool on = triggers.IsOn(set.Id);
            bool can = why == null, switchable = can || on; // one that was on already keeps its switch, to be turned off
            string tag = why?.Tag ?? string.Empty;
            float right = switchable ? FbSwitchW + 12f : 0f;
            if (!can)
                using (UiHelpFont.Push())
                    right += ImGui.CalcTextSize(tag).X + 12f;

            var min = ImGui.GetCursorScreenPos();
            var row = new SettingsRow(min, SettingRowHeight, width, false, set.Id, string.Empty);
            var dl = ImGui.GetWindowDrawList();
            const float arrow = 20f;
            ImGui.PushID(set.Id);

            bool folds = can && !held;
            ImGui.SetCursorScreenPos(min);
            if (ImGui.InvisibleButton("##triggerDuty", new Vector2(MathF.Max(1f, width - (switchable ? FbSwitchW + 12f : 0f)), row.Height))
                && folds && !triggerDutiesOpen.Remove(set.Id))
                triggerDutiesOpen.Add(set.Id);
            bool hot = ImGui.IsItemHovered();
            if (hot && folds)
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
            if (hot && !can)
                PaddedTooltip(why!.Reason);
            if (can)
                DrawGlyphCentered(open ? FontAwesomeIcon.ChevronDown : FontAwesomeIcon.ChevronRight,
                    min, min + new Vector2(10f, row.Height), hot && folds ? Ink : FbSlate400);

            using (UiBodyFont.Push())
            {
                // The group says "Savage" already.
                string name = Fit(set.ZoneLabel.Replace($" ({set.Category})", string.Empty), width - right - arrow);
                dl.AddText(new Vector2(min.X + arrow, row.CentreY - ImGui.GetTextLineHeight() * 0.5f),
                    ImGui.ColorConvertFloat4ToU32(can ? new Vector4(1f, 1f, 1f, 1f) : FbSlate400 with { W = 0.6f }), name);
            }
            if (!can)
                using (UiHelpFont.Push())
                {
                    Vector2 size = ImGui.CalcTextSize(tag);
                    dl.AddText(new Vector2(min.X + width - (switchable ? FbSwitchW + 12f : 0f) - size.X, row.CentreY - size.Y * 0.5f),
                        ImGui.ColorConvertFloat4ToU32(FbSlate400 with { W = 0.6f }), tag);
                }
            if (switchable && DrawTriggerSwitch($"duty{set.Id}", new Vector2(min.X + width - FbSwitchW, row.CentreY), on, row.Height))
                SwitchTriggers(triggers, !on, () => triggers.SetOn(set.Id, !on));

            ImGui.PopID();
            ImGui.SetCursorScreenPos(min);
            EndSettingsRow(row, last);
        }

        /// <summary>
        /// One trigger of an open duty: its name, how loud it is, a pencil for what it says, its switch. Grey while its duty is
        /// off. The pencil has the accent where the player has changed something, and opens the fields under the row.
        /// </summary>
        private void DrawTriggerNameRow(ITriggerSettings triggers, string duty, TriggerName trigger, bool on, bool lit, Action<bool> set, bool last)
        {
            float width = SettingsContentWidth();
            Vector2 min = ImGui.GetCursorScreenPos();
            float next = min.Y + TriggerNameRowHeight;
            if (ImGui.IsRectVisible(new Vector2(width, TriggerNameRowHeight)))
            {
                var dl = ImGui.GetWindowDrawList();
                const float pencil = 28f;
                float cy = min.Y + TriggerNameRowHeight * 0.5f, right = min.X + width - FbSwitchW - 8f - pencil - 4f;
                ImGui.PushID(trigger.Id);
                // Before the row, which is a button too: the first one gets the click.
                ImGui.SetCursorScreenPos(new Vector2(right + 4f, min.Y));
                if (ImGui.InvisibleButton("##triggerEdit", new Vector2(pencil, TriggerNameRowHeight)))
                    ToggleTriggerEditor(trigger.Id);
                bool overPencil = ImGui.IsItemHovered();
                if (overPencil)
                    PaddedTooltip("Edit");
                DrawGlyphCentered(FontAwesomeIcon.Pen, new Vector2(right + 4f, min.Y), new Vector2(right + 4f + pencil, next),
                    triggers.IsEdited(trigger.Id) ? Accent : overPencil || triggerEditing == trigger.Id ? Ink : FbSlate400 with { W = 0.7f });
                ImGui.SetCursorScreenPos(min);
                if (ImGui.InvisibleButton("##triggerName", new Vector2(width, TriggerNameRowHeight)))
                    set(!on);
                if (overPencil || ImGui.IsItemHovered())
                    ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);

                if (trigger.Kind is { } kind)
                    using (UiHelpFont.Push())
                    {
                        string tag = kind.ToString();
                        Vector2 size = ImGui.CalcTextSize(tag);
                        right -= size.X;
                        Vector4 colour = TriggerStyles.First(style => style.Kind == kind).Colour;
                        dl.AddText(new Vector2(right, cy - size.Y * 0.5f), ImGui.ColorConvertFloat4ToU32(colour with { W = lit ? 1f : 0.55f }), tag);
                        right -= 12f;
                    }
                using (UiBodyFont.Push())
                    dl.AddText(new Vector2(min.X, cy - ImGui.GetTextLineHeight() * 0.5f),
                        ImGui.ColorConvertFloat4ToU32(lit ? new Vector4(1f, 1f, 1f, 1f) : FbSlate400), Fit(trigger.Name, right - min.X));

                string key = $"trigger{trigger.Id}";
                float t = switchAnim.TryGetValue(key, out float anim) ? anim : (on ? 1f : 0f);
                DrawFbSwitch(dl, new Vector2(min.X + width - FbSwitchW, cy - FbSwitchH * 0.5f), on, ref t);
                switchAnim[key] = t;
                ImGui.PopID();
            }
            ImGui.SetCursorScreenPos(new Vector2(min.X, next + (last ? 0f : 1f)));
            if (triggerEditing == trigger.Id)
                DrawTriggerEditor(triggers, duty, trigger);
        }

        /// <summary>A switch with a press area of its own, for a row that does something else too. True when pressed.</summary>
        private bool DrawTriggerSwitch(string key, Vector2 leftCentre, bool on, float height)
        {
            ImGui.SetCursorScreenPos(new Vector2(leftCentre.X - 6f, leftCentre.Y - height * 0.5f));
            bool pressed = ImGui.InvisibleButton($"##{key}", new Vector2(FbSwitchW + 6f, height));
            if (ImGui.IsItemHovered())
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
            float t = switchAnim.TryGetValue(key, out float anim) ? anim : (on ? 1f : 0f);
            DrawFbSwitch(ImGui.GetWindowDrawList(), new Vector2(leftCentre.X, leftCentre.Y - FbSwitchH * 0.5f), on, ref t);
            switchAnim[key] = t;
            return pressed;
        }

        private void DrawTriggerHairline()
        {
            float y = ImGui.GetCursorScreenPos().Y;
            ImGui.GetWindowDrawList().AddRectFilled(new Vector2(settingsCardMin.X, y - 1f), new Vector2(settingsCardMin.X + settingsCardWidth, y),
                ImGui.ColorConvertFloat4ToU32(new Vector4(1, 1, 1, 0.08f)));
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

        /// <summary>
        /// The dark edge of a callout, from the outside in: how far, how many copies, how dark each one is, and how far down.
        ///
        /// NO COPY IS BLACK. A letter's edge is smooth because its last pixel is only partly there. Copies in full black on top
        /// of each other fill that pixel up, and the edge is a staircase. Faint ones add up to black under the letter and run
        /// out softly around it.
        /// </summary>
        private static readonly (float Radius, int Copies, float Alpha, float Down)[] TriggerEdge =
            { (3.4f, 14, 0.055f, 0.45f), (2.1f, 14, 0.12f, 0.15f), (1.1f, 10, 0.3f, 0f) };

        private void PaintTriggers(ImDrawListPtr dl, IReadOnlyList<CalloutLine> lines, Vector2 head, float scale)
        {
            long now = Environment.TickCount64;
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
                    foreach (var (radius, copies, alpha, down) in TriggerEdge)
                    {
                        uint dark = ImGui.ColorConvertFloat4ToU32(new Vector4(0f, 0f, 0f, alpha));
                        for (int i = 0; i < copies; i++)
                        {
                            (float sin, float cos) = MathF.SinCos((i + 0.5f) * MathF.Tau / copies);
                            dl.AddText(ImGui.GetFont(), px, at + new Vector2(cos, sin + down) * radius * MathF.Max(scale, 0.75f), dark, line.Text);
                        }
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
