using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace NativeMeter.Callouts;

/// <summary>
/// Saved in pluginConfigs/PfPresets/callouts.json. <see cref="Cactbot"/> has the same shape as cactbot's
/// own raidboss options, so strategies and custom texts carry over unchanged.
/// </summary>
internal sealed class CalloutSettings {
    public bool Enabled { get; set; } = true;
    /// <summary>Ids of the trigger sets the player has turned on (<see cref="TriggerSets.All"/>). Nothing runs that isn't in here.</summary>
    public List<string> Sets { get; set; } = [];
    /// <summary>Middle of the text, as a share of the screen width.</summary>
    public float CenterX { get; set; } = 0.5f;
    /// <summary>Top of the text, as a share of the screen height.</summary>
    public float Top { get; set; } = 0.24f;
    public float Scale { get; set; } = 1.0f;
    public JsonObject Cactbot { get; set; } = [];

    /// <summary>
    /// Turns a set on or off. On is on: cactbot's own "disabled" for the whole set, which may have been imported, goes. It
    /// would keep a duty silent whose switch here says something else.
    /// </summary>
    public void SwitchSet(string id, bool on) {
        Sets = [.. Sets.Where(set => set != id), .. on ? [id] : Array.Empty<string>()]; // a new list, so a reader never sees one being changed
        if (!on || (Cactbot["triggerSets"] as JsonObject)?[id] is not JsonObject saved || saved["Output"]?.ToString() != "disabled") return;
        var next = (JsonObject)Cactbot.DeepClone();
        next["triggerSets"]![id]!.AsObject().Remove("Output");
        Cactbot = next;
    }

    private sealed record Switched(JsonObject Of, HashSet<string> Off);
    private Switched? switched; // worked out again when Cactbot is another object: asked for every row on every frame

    /// <summary>Ids of the triggers switched off one by one, saved as cactbot does: "Output": "disabled".</summary>
    public IReadOnlySet<string> OffTriggers() {
        var of = Cactbot;
        var known = switched;
        if (!ReferenceEquals(known?.Of, of))
            switched = known = new Switched(of, (of["triggers"] as JsonObject)?.Where(t => t.Value is JsonObject saved && saved["Output"]?.ToString() == "disabled")
                .Select(t => t.Key).ToHashSet() ?? []);
        return known.Off;
    }

    /// <summary>Switches single triggers off or on. Whatever else is saved for them stays; on again takes only "disabled" away.</summary>
    public void SwitchTriggers(IEnumerable<string> ids, bool on) {
        var next = (JsonObject)Cactbot.DeepClone(); // a new one, so a reader never sees one being changed
        if (next["triggers"] is not JsonObject triggers) next["triggers"] = triggers = [];
        foreach (var id in ids) {
            var saved = triggers[id] as JsonObject;
            if (!on) {
                if (saved is null) triggers[id] = saved = [];
                saved["Output"] = "disabled";
            } else if (saved?["Output"]?.ToString() == "disabled") {
                saved.Remove("Output");
                if (saved.Count == 0) triggers.Remove(id);
            }
        }
        Cactbot = next;
    }

    private JsonObject? SavedFor(string trigger) => (Cactbot["triggers"] as JsonObject)?[trigger] as JsonObject;

    /// <summary>What the player has written instead of one of a trigger's texts, or null.</summary>
    public string? TextOf(string trigger, string key) => (SavedFor(trigger)?["OutputStrings"] as JsonObject)?[key]?.ToString() is { Length: > 0 } text ? text : null;

    /// <summary>How long they have it stay up, or null for as long as it does by itself.</summary>
    public double? SecondsOf(string trigger) =>
        double.TryParse(SavedFor(trigger)?["Duration"]?.ToString(), NumberStyles.Float, CultureInfo.InvariantCulture, out var seconds) && seconds > 0 ? seconds : null;

    /// <summary>Something of it is the player's own.</summary>
    public bool IsEdited(string trigger) => SecondsOf(trigger) is not null
        || (SavedFor(trigger)?["OutputStrings"] as JsonObject)?.Any(text => text.Value?.ToString() is { Length: > 0 }) == true;

    /// <param name="text">Null or empty: the trigger's own again.</param>
    public void SetText(string trigger, string key, string? text) => Edit(trigger, saved => {
        var texts = saved["OutputStrings"] as JsonObject;
        if (string.IsNullOrWhiteSpace(text)) texts?.Remove(key);
        else {
            if (texts is null) saved["OutputStrings"] = texts = [];
            texts[key] = text;
        }
        if (texts is { Count: 0 }) saved.Remove("OutputStrings");
    });

    public void SetSeconds(string trigger, double? seconds) => Edit(trigger, saved => {
        if (seconds is { } s) saved["Duration"] = s;
        else saved.Remove("Duration");
    });

    /// <summary>Everything as cactbot has it. Its switch stays as it is.</summary>
    public void ResetEdit(string trigger) => Edit(trigger, saved => {
        saved.Remove("OutputStrings");
        saved.Remove("Duration");
    });

    private void Edit(string trigger, Action<JsonObject> edit) {
        var next = (JsonObject)Cactbot.DeepClone(); // a new one, so a reader never sees one being changed
        if (next["triggers"] is not JsonObject triggers) next["triggers"] = triggers = [];
        if (triggers[trigger] is not JsonObject saved) triggers[trigger] = saved = [];
        edit(saved);
        if (saved.Count == 0) triggers.Remove(trigger);
        Cactbot = next;
    }

    /// <summary>What the player has chosen in a duty, as cactbot saves it, or null for its default.</summary>
    public JsonNode? OptionOf(string set, string option) => ((Cactbot["TriggerSetConfig"] as JsonObject)?[set] as JsonObject)?[option];

    public void SetOption(string set, string option, JsonNode? value) {
        var next = (JsonObject)Cactbot.DeepClone();
        if (next["TriggerSetConfig"] is not JsonObject sets) next["TriggerSetConfig"] = sets = [];
        if (sets[set] is not JsonObject saved) sets[set] = saved = [];
        if (value is null) saved.Remove(option);
        else saved[option] = value;
        if (saved.Count == 0) sets.Remove(set);
        Cactbot = next;
    }

    /// <summary>
    /// A switch for triggers whose set has no switch of its own on the page ("Tank actions"): the first one on turns the set
    /// on with all its others off, and the last one off turns the set off.
    /// </summary>
    /// <param name="all">Every trigger of the set.</param>
    public void SwitchInSet(string set, IReadOnlyCollection<string> ids, bool on, IReadOnlyList<string> all) {
        if (on && !Sets.Contains(set)) {
            SwitchTriggers(all.Except(ids), false);
            SwitchTriggers(ids, true);
            Sets = [.. Sets, set];
            return;
        }
        SwitchTriggers(ids, on);
        if (!on && all.All(OffTriggers().Contains)) Sets = [.. Sets.Where(other => other != set)];
    }

    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web) { WriteIndented = true };
    private string path = string.Empty;

    /// <summary>Reads the saved file; the first time, starts from the settings cactbot has now.</summary>
    public static CalloutSettings Load(string configDirectory) {
        var path = Path.Combine(configDirectory, "callouts.json");
        CalloutSettings? settings = null;
        var changed = false;
        if (File.Exists(path) && JsonNode.Parse(File.ReadAllText(path)) is JsonObject saved) {
            settings = saved.Deserialize<CalloutSettings>(Json);
            // From when there was only Dancing Mad: who had it on keeps it.
            if (settings is { Enabled: true } && !saved.ContainsKey("sets")) {
                settings.Sets = [CalloutEngine.DancingMad];
                changed = true;
            }
        }
        var isNew = settings is null;
        settings ??= new CalloutSettings();
        settings.path = path;
        if (isNew) settings.ImportFromCactbot(configDirectory);
        if (isNew || changed) settings.Save();
        return settings;
    }

    public void Save() {
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        var temp = path + ".tmp";
        File.WriteAllText(temp, JsonSerializer.Serialize(this, Json));
        File.Move(temp, path, true);
    }

    /// <summary>Copies the strategies and texts of all fights out of IINACT's saved cactbot options. False when there are none.</summary>
    public bool ImportFromCactbot(string configDirectory) {
        var file = Path.Combine(Path.GetDirectoryName(configDirectory.TrimEnd('\\', '/'))!, "IINACT", "RainbowMage.OverlayPlugin.config.json");
        if (!File.Exists(file)) return false;
        var raidboss = JsonNode.Parse(File.ReadAllText(file))?["EventSourceConfigs"]?["CactbotESConfig"]?["OverlayData"]?["options"]?["raidboss"];
        if (raidboss is null) return false;

        var found = new JsonObject();
        foreach (var part in (string[])["TriggerSetConfig", "triggerSets", "triggers"]) {
            if (raidboss[part] is JsonObject { Count: > 0 } options) found[part] = options.DeepClone();
        }
        if (found.Count == 0) return false;
        Cactbot = found;
        return true;
    }
}
