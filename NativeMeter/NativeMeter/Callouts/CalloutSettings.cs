using System;
using System.Collections.Generic;
using System.IO;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace NativeMeter.Callouts;

/// <summary>
/// Saved in pluginConfigs/PfPresets/callouts.json. <see cref="Cactbot"/> has the same shape as cactbot's
/// own raidboss options, so strategies and custom texts carry over unchanged.
/// </summary>
internal sealed class CalloutSettings {
    public bool Enabled { get; set; } = true;
    /// <summary>The trigger sets that are on, by the id triggers.json gives them.</summary>
    public List<string> Sets { get; set; } = [];
    /// <summary>Middle of the text, as a share of the screen width.</summary>
    public float CenterX { get; set; } = 0.5f;
    /// <summary>Top of the text, as a share of the screen height.</summary>
    public float Top { get; set; } = 0.24f;
    public float Scale { get; set; } = 1.0f;
    public JsonObject Cactbot { get; set; } = [];

    private const string TriggerSet = "DancingMadUltimate";
    private const string TriggerPrefix = "DMU ";
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web) { WriteIndented = true };
    private string path = string.Empty;

    /// <summary>Reads the saved file; the first time, starts from the settings cactbot has now.</summary>
    public static CalloutSettings Load(string configDirectory) {
        var path = Path.Combine(configDirectory, "callouts.json");
        CalloutSettings? settings = null;
        if (File.Exists(path)) settings = JsonSerializer.Deserialize<CalloutSettings>(File.ReadAllText(path), Json);
        var isNew = settings is null;
        settings ??= new CalloutSettings();
        settings.path = path;
        if (isNew) {
            settings.ImportFromCactbot(configDirectory);
            settings.Save();
        }
        return settings;
    }

    public void Save() {
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        var temp = path + ".tmp";
        File.WriteAllText(temp, JsonSerializer.Serialize(this, Json));
        File.Move(temp, path, true);
    }

    /// <summary>Copies the Dancing Mad strategies and texts out of IINACT's saved cactbot options. False when there are none.</summary>
    public bool ImportFromCactbot(string configDirectory) {
        var file = Path.Combine(Path.GetDirectoryName(configDirectory.TrimEnd('\\', '/'))!, "IINACT", "RainbowMage.OverlayPlugin.config.json");
        if (!File.Exists(file)) return false;
        var raidboss = JsonNode.Parse(File.ReadAllText(file))?["EventSourceConfigs"]?["CactbotESConfig"]?["OverlayData"]?["options"]?["raidboss"];
        if (raidboss is null) return false;

        var sets = new JsonObject();
        if (raidboss["TriggerSetConfig"]?[TriggerSet] is { } set) sets[TriggerSet] = set.DeepClone();
        var triggers = new JsonObject();
        if (raidboss["triggers"] is JsonObject all) {
            foreach (var (id, value) in all) {
                if (id.StartsWith(TriggerPrefix, StringComparison.Ordinal) && value is not null) triggers[id] = value.DeepClone();
            }
        }
        if (sets.Count == 0 && triggers.Count == 0) return false;
        Cactbot = new JsonObject { ["TriggerSetConfig"] = sets, ["triggers"] = triggers };
        return true;
    }
}
