#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Linq;
using System.Numerics;
using System.Text.Json;
using System.Text.Json.Nodes;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using NativeMeter.Callouts;

namespace PfPresets
{
    /// <summary>
    /// Settings &gt; Triggers: what a trigger says, in the player's own words, how long it stays, and the strategy a duty is done
    /// by. It is saved under cactbot's own names, so what somebody has edited there is here already.
    ///
    /// AN EMPTY FIELD IS THE TRIGGER'S OWN TEXT, which stands in it in grey. To hear nothing of it there is its switch.
    /// </summary>
    public partial class PluginUI
    {
        /// <summary>The trigger whose texts are open, one at a time, and what is in its fields right now.</summary>
        private string triggerEditing = string.Empty;
        private readonly Dictionary<string, string> triggerFields = new();

        private void ToggleTriggerEditor(string trigger)
        {
            triggerEditing = triggerEditing == trigger ? string.Empty : trigger;
            triggerFields.Clear();
        }

        /// <summary>What the player can choose in a duty, over its triggers.</summary>
        private void DrawTriggerOptions(ITriggerSettings triggers, TriggerSet set)
        {
            if (!TriggerSets.Texts.IsCompletedSuccessfully || !TriggerSets.Texts.Result.TryGetValue(set.Id, out TriggerSetTexts? says))
                return;

            foreach (TriggerOption option in says.Options)
            {
                JsonNode? saved = triggers.OptionOf(set.Id, option.Id);
                string now = saved?.ToString() ?? (option.Default.ValueKind == JsonValueKind.Undefined ? string.Empty : option.Default.ToString());
                ImGui.PushID($"{set.Id}/{option.Id}");
                switch (option.Type)
                {
                    case "select" when option.Choices is { Length: > 0 } choices:
                        int chosen = Math.Max(0, Array.FindIndex(choices, c => c[1].ToString() == now));
                        // Where both don't fit, the name has a line of its own: it says which mechanic, and must not be cut.
                        bool beside;
                        using (UiBodyFont.Push())
                            beside = ImGui.CalcTextSize(option.Name).X + ImGui.CalcTextSize(choices[chosen][0].ToString()).X + 44f <= SettingsContentWidth();
                        if (!beside)
                            DrawTriggerOptionName(option.Name);
                        if (DrawDropdownRow(beside ? option.Name : string.Empty, choices.Select(c => c[0].ToString()).ToArray(), ref chosen, string.Empty))
                            triggers.SetOption(set.Id, option.Id, JsonSerializer.SerializeToNode(choices[chosen][1]));
                        break;
                    case "checkbox":
                        DrawSetting(option.Name, () => now.Equals("true", StringComparison.OrdinalIgnoreCase), v => triggers.SetOption(set.Id, option.Id, v), string.Empty);
                        break;
                    default:
                        DrawTriggerOptionName(option.Name);
                        DrawTriggerField($"option/{option.Id}", SettingsContentWidth(), now, string.Empty,
                            text => triggers.SetOption(set.Id, option.Id, text.Length > 0 ? JsonValue.Create(text) : null));
                        ImGui.Dummy(new Vector2(0f, 10f));
                        break;
                }
                ImGui.PopID();
            }
        }

        private void DrawTriggerOptionName(string name)
        {
            ImGui.Dummy(new Vector2(0f, 8f));
            using (UiBodyFont.Push())
                foreach (string line in WrapToWidth(name, SettingsContentWidth()))
                    ImGui.TextColored(White, line);
        }

        /// <summary>The fields of the trigger that is open: one for each thing it can say, how long, and back to how it was.</summary>
        private void DrawTriggerEditor(ITriggerSettings triggers, string set, TriggerName trigger)
        {
            if (!TriggerSets.Texts.IsCompletedSuccessfully)
            {
                DrawStatusRow(TriggerSets.Texts.IsFaulted ? "Its texts could not be read." : "Reading its texts.");
                return;
            }
            TriggerTexts? says = TriggerSets.Texts.Result.GetValueOrDefault(set)?.Triggers.GetValueOrDefault(trigger.Id);
            if (says == null || says.Texts.Count == 0)
            {
                DrawStatusRow("This one has no text to change.");
                return;
            }

            ImGui.PushID($"edit{trigger.Id}");
            const float eye = 30f, gap = 8f;
            float width = SettingsContentWidth(), nameW = MathF.Min(190f, width * 0.43f);
            ImGui.Dummy(new Vector2(0f, 4f));
            foreach (var (key, own) in says.Texts)
            {
                Vector2 min = ImGui.GetCursorScreenPos();
                var dl = ImGui.GetWindowDrawList();
                using (UiHelpFont.Push())
                    dl.AddText(new Vector2(min.X, min.Y + (TriggerFieldHeight - ImGui.GetTextLineHeight()) * 0.5f), ImGui.ColorConvertFloat4ToU32(FbSlate400), Fit(WordsOf(key), nameW - 8f));
                ImGui.SetCursorScreenPos(min + new Vector2(nameW, 0f));
                DrawTriggerField(key, width - nameW - eye - gap, triggers.TextOf(trigger.Id, key) ?? string.Empty, own, text => triggers.SetText(trigger.Id, key, text));

                ImGui.SetCursorScreenPos(new Vector2(min.X + width - eye, min.Y));
                if (ImGui.InvisibleButton($"##show{key}", new Vector2(eye, TriggerFieldHeight)))
                    triggers.Preview(trigger.Kind ?? CalloutKind.Info, triggerFields.GetValueOrDefault(key) is { Length: > 0 } mine ? mine : own);
                bool hot = ImGui.IsItemHovered();
                if (hot)
                {
                    ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                    PaddedTooltip("Show it on screen");
                }
                DrawGlyphCentered(FontAwesomeIcon.Eye, new Vector2(min.X + width - eye, min.Y), new Vector2(min.X + width, min.Y + TriggerFieldHeight), hot ? Ink : FbSlate400);
                ImGui.SetCursorScreenPos(new Vector2(min.X, min.Y + TriggerFieldHeight + 6f));
            }

            if (says.Texts.Values.Any(text => text.Contains("${", StringComparison.Ordinal)))
                using (UiHelpFont.Push())
                    foreach (string line in WrapToWidth("Keep words like ${player}: the fight fills them in.", width))
                        ImGui.TextColored(FbSlate400, line);

            int seconds = (int)Math.Round(triggers.SecondsOf(trigger.Id) ?? 0);
            if (DrawStepperRow("Shows for", ref seconds, 0, 30, 1, " s", says.Seconds is { } normal ? $"{normal:0.#} s" : "Normal", string.Empty))
                triggers.SetSeconds(trigger.Id, seconds > 0 ? seconds : null);
            if (triggers.IsEdited(trigger.Id) && DrawButtonRow("Your own version", string.Empty, "Reset", FontAwesomeIcon.Undo))
            {
                triggers.ResetEdit(trigger.Id);
                triggerFields.Clear();
            }
            ImGui.PopID();
        }

        private const float TriggerFieldHeight = 32f;

        /// <summary>One line to write in. It is taken over when the player leaves it, with Enter or a click elsewhere.</summary>
        private void DrawTriggerField(string key, float width, string saved, string hint, Action<string> done)
        {
            string text = triggerFields.TryGetValue(key, out string? typed) ? typed : saved;
            ImGui.PushStyleColor(ImGuiCol.FrameBg, new Vector4(1f, 1f, 1f, 0.07f));
            ImGui.PushStyleColor(ImGuiCol.TextDisabled, FbSlate400 with { W = 0.75f });
            ImGui.PushStyleColor(ImGuiCol.Text, White);
            ImGui.PushStyleVar(ImGuiStyleVar.FrameRounding, Radius.Small);
            using (UiBodyFont.Push())
            {
                ImGui.PushStyleVar(ImGuiStyleVar.FramePadding, new Vector2(10f, (TriggerFieldHeight - ImGui.GetTextLineHeight()) * 0.5f));
                ImGui.SetNextItemWidth(width);
                if (ImGui.InputTextWithHint($"##field{key}", hint, ref text, 200))
                    triggerFields[key] = text;
                bool left = ImGui.IsItemDeactivatedAfterEdit();
                ImGui.PopStyleVar();
                if (left)
                {
                    done(text.Trim());
                    triggerFields.Remove(key);
                }
            }
            ImGui.PopStyleVar();
            ImGui.PopStyleColor(3);
        }

        /// <summary>"stackTrueIce": "Stack true ice".</summary>
        private static string WordsOf(string key)
        {
            var words = new System.Text.StringBuilder();
            for (int i = 0; i < key.Length; i++)
            {
                bool starts = i > 0 && (char.IsUpper(key[i]) && !char.IsUpper(key[i - 1]) || char.IsDigit(key[i]) && !char.IsDigit(key[i - 1]));
                if (starts)
                    words.Append(' ');
                // "dirNE" is about north-east and stays so.
                bool shout = char.IsUpper(key[i]) && (i + 1 == key.Length || char.IsUpper(key[i + 1]) || i > 0 && char.IsUpper(key[i - 1]));
                words.Append(i == 0 ? char.ToUpperInvariant(key[i]) : shout ? key[i] : char.ToLowerInvariant(key[i]));
            }
            return words.ToString();
        }
    }
}
#endif
