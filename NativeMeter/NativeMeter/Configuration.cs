using System;

namespace NativeMeter;

/// <summary>
/// The meter's one saved setting. PF Analysis keeps it in its own config file. This must never be an
/// IPluginConfiguration again: Dalamud would save it over that file.
/// </summary>
public sealed class Configuration(string toggleHotkey, Action<string> save) {
    /// <summary>Hotkey that toggles the Battle Record window, e.g. "Ctrl+Shift+B". Empty = off.</summary>
    public string ToggleHotkey { get; set; } = toggleHotkey;

    public void Save() => save(ToggleHotkey);
}
