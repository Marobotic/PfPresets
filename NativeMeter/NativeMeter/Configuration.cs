using Dalamud.Configuration;

namespace NativeMeter;

/// <summary>Saved settings (pluginConfigs/NativeMeter.json).</summary>
public sealed class Configuration : IPluginConfiguration {
    public int Version { get; set; } = 1;

    /// <summary>Hotkey that toggles the Battle Record window, e.g. "Ctrl+Shift+B". Empty = off.</summary>
    public string ToggleHotkey { get; set; } = Hotkey.Default.ToString();

    public void Save() => Plugin.PluginInterface.SavePluginConfig(this);
}
