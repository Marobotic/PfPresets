using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;

namespace NativeMeter.Logs;

/// <summary>
/// Where logs are: ACT's folder, IINACT's, and one the player chose. The first two are found with the same calls those
/// programs make, so under Wine they are the right ones too. ACT in a Wine prefix of its own needs the third.
/// </summary>
public static class LogFolders {
    /// <param name="chosen">The player's own folder, or empty.</param>
    /// <param name="pluginConfigs">Dalamud's folder of plugin settings, where IINACT's are.</param>
    /// <returns>The folders that exist, and whether what writes there keeps its log open.</returns>
    public static IReadOnlyList<(string Folder, bool KeptOpen)> All(string chosen, string pluginConfigs, string appData, string documents) =>
        new[] { (IinactFolder(pluginConfigs, documents), true), (Path.Combine(appData, "Advanced Combat Tracker", "FFXIVLogs"), false), (chosen, false) }
            .Where(f => Directory.Exists(f.Item1))
            .DistinctBy(f => Path.TrimEndingDirectorySeparator(Path.GetFullPath(f.Item1)), StringComparer.OrdinalIgnoreCase)
            .ToList();

    /// <summary>The folder IINACT is set to, or its default. It goes by the same rule: a folder that is gone doesn't count.</summary>
    private static string IinactFolder(string pluginConfigs, string documents) {
        try {
            using var json = JsonDocument.Parse(File.ReadAllText(Path.Combine(pluginConfigs, "IINACT.json")));
            if (json.RootElement.TryGetProperty("LogFilePath", out var set) && Directory.Exists(set.GetString())) return set.GetString()!;
        } catch (Exception) {
            // not installed, or never set up
        }
        return Path.Combine(documents, "IINACT");
    }
}
