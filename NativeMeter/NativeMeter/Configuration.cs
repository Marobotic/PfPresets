using System;

namespace NativeMeter;

/// <summary>
/// The meter's settings. PF Analysis keeps them in its own config file. This must never be an
/// IPluginConfiguration again: Dalamud would save it over that file.
/// </summary>
public sealed class Configuration(string toggleHotkey, Action<string> save) {
    /// <summary>Has a window, numbers in the party list, an info bar entry, a hotkey, commands and triggers. Off, it only keeps and grades the fights.</summary>
    public bool OnScreen { get; init; } = true;

    /// <summary>What a right-click on somebody in the window does, with their name.</summary>
    public Action<string>? NameMenu { get; init; }

    /// <summary>Hotkey that toggles the Battle Record window, e.g. "Ctrl+Shift+B". Empty = off.</summary>
    public string ToggleHotkey { get; set; } = toggleHotkey;

    /// <summary>Take the numbers from the log ACT or IINACT is writing, instead of reading the game a second time.</summary>
    public bool UseLog { get; set; }

    /// <summary>A folder with logs besides ACT's and IINACT's own, or empty.</summary>
    public string LogFolder { get; set; } = string.Empty;

    /// <summary>Write a log of our own, in ACT's format.</summary>
    public bool WriteLog { get; set; }

    /// <summary>Say after every pull what went wrong in it, and how much of it was spent casting.</summary>
    public bool Analyse { get; set; }

    public void Save() => save(ToggleHotkey);
}
