using System;
using System.IO;
using System.Text.Json;

namespace NativeMeter.Data;

/// <summary>Reads what the separate NativeMeter plugin saved. Only ever copies: its own files stay as they are.</summary>
public static class OldPluginData {
    private const string OldWindowName = "NativeMeterBattleRecord";

    /// <summary>
    /// Copies the old plugin's folder (history, callouts.json, the window's position) into <paramref name="folder"/>.
    /// A file that is already there is newer and is kept, and a copy that is cut short leaves none behind, so running
    /// this again is safe.
    /// </summary>
    /// <param name="windowName">The window's name now; its position is saved under it.</param>
    /// <param name="leftOut">Told about each file that could not be copied: one another program holds must not cost the rest.</param>
    public static void Copy(string oldFolder, string folder, string windowName, Action<string, Exception> leftOut) {
        if (!Directory.Exists(oldFolder)) return;
        foreach (var file in Directory.EnumerateFiles(oldFolder, "*", new EnumerationOptions { RecurseSubdirectories = true, AttributesToSkip = 0 })) {
            var target = Path.Combine(folder, Path.GetRelativePath(oldFolder, file));
            if (File.Exists(target)) continue;

            try {
                Directory.CreateDirectory(Path.GetDirectoryName(target)!);
                var temp = target + ".tmp";
                if (Path.GetFileName(file) == "addonconfig.json") File.WriteAllText(temp, File.ReadAllText(file).Replace(OldWindowName, windowName));
                else File.Copy(file, temp, overwrite: true);
                File.Move(temp, target);
            } catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) {
                leftOut(file, ex);
            }
        }
    }

    /// <summary>The hotkey in the old plugin's NativeMeter.json. Null when there is none: it wrote that file only once the hotkey was changed.</summary>
    public static string? Hotkey(string configFile) {
        if (!File.Exists(configFile)) return null;
        try {
            using var json = JsonDocument.Parse(File.ReadAllText(configFile));
            return json.RootElement.GetProperty("ToggleHotkey").GetString();
        } catch (Exception) {
            return null; // damaged: the default hotkey, rather than no history either
        }
    }
}
