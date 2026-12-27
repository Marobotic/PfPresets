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
    /// <summary>Ids of the trigger sets the player has turned on (<see cref="TriggerSets.All"/>). Nothing runs that isn't in here.</summary>
    public List<string> Sets { get; set; } = [];
    /// <summary>Middle of the text, as a share of the screen width.</summary>
    public float CenterX { get; set; } = 0.5f;
    /// <summary>Top of the text, as a share of the screen height.</summary>
    public float Top { get; set; } = 0.24f;
    public float Scale { get; set; } = 1.0f;
    public JsonObject Cactbot { get; set; } = [];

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
