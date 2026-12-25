using System;
using System.Collections.Generic;
using Dalamud.Game.ClientState.Keys;

namespace NativeMeter;

/// <summary>A key plus an exact set of modifiers (Ctrl / Shift / Alt).</summary>
public readonly record struct Hotkey(VirtualKey Key, bool Ctrl, bool Shift, bool Alt) {
    public static readonly Hotkey Default = new(VirtualKey.B, Ctrl: true, Shift: true, Alt: false);

    private static readonly Dictionary<string, VirtualKey> Aliases = new(StringComparer.OrdinalIgnoreCase) {
        ["esc"] = VirtualKey.ESCAPE, ["escape"] = VirtualKey.ESCAPE,
        ["space"] = VirtualKey.SPACE, ["tab"] = VirtualKey.TAB,
        ["enter"] = VirtualKey.RETURN, ["return"] = VirtualKey.RETURN,
        ["backspace"] = VirtualKey.BACK,
        ["insert"] = VirtualKey.INSERT, ["ins"] = VirtualKey.INSERT,
        ["delete"] = VirtualKey.DELETE, ["del"] = VirtualKey.DELETE,
        ["home"] = VirtualKey.HOME, ["end"] = VirtualKey.END,
        ["pageup"] = VirtualKey.PRIOR, ["pgup"] = VirtualKey.PRIOR,
        ["pagedown"] = VirtualKey.NEXT, ["pgdn"] = VirtualKey.NEXT,
        ["up"] = VirtualKey.UP, ["down"] = VirtualKey.DOWN, ["left"] = VirtualKey.LEFT, ["right"] = VirtualKey.RIGHT,
        ["`"] = VirtualKey.OEM_3, ["-"] = VirtualKey.OEM_MINUS, ["="] = VirtualKey.OEM_PLUS,
        ["["] = VirtualKey.OEM_4, ["]"] = VirtualKey.OEM_6, ["\\"] = VirtualKey.OEM_5,
        [";"] = VirtualKey.OEM_1, ["'"] = VirtualKey.OEM_7, [","] = VirtualKey.OEM_COMMA,
        ["."] = VirtualKey.OEM_PERIOD, ["/"] = VirtualKey.OEM_2,
    };

    /// <summary>Parses "ctrl+shift+b", "alt+m", "f9", "ctrl+numpad5". Exactly one non-modifier key.</summary>
    public static bool TryParse(string text, out Hotkey hotkey, out string error) {
        hotkey = default;
        error = string.Empty;
        bool ctrl = false, shift = false, alt = false;
        VirtualKey? key = null;

        foreach (var raw in text.Split('+', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries)) {
            switch (raw.ToLowerInvariant()) {
                case "ctrl" or "control": ctrl = true; continue;
                case "shift": shift = true; continue;
                case "alt": alt = true; continue;
            }

            if (key is not null) {
                error = $"Only one key besides Ctrl/Shift/Alt is allowed (got \"{Display(key.Value)}\" and \"{raw}\").";
                return false;
            }

            if (!TryParseKey(raw, out var parsed)) {
                error = $"Unknown key \"{raw}\". Use a letter, digit, F1-F24, numpad0-9 or a key name like space, home, pageup.";
                return false;
            }

            key = parsed;
        }

        if (key is null) {
            error = "Add a key after the modifiers, e.g. ctrl+shift+b.";
            return false;
        }

        hotkey = new Hotkey(key.Value, ctrl, shift, alt);
        return true;
    }

    private static bool TryParseKey(string raw, out VirtualKey key) {
        key = default;
        if (raw.Length == 1 && char.IsAsciiLetterOrDigit(raw[0])) {
            key = (VirtualKey)char.ToUpperInvariant(raw[0]); // VK_A..VK_Z / VK_0..VK_9 match ASCII.
            return true;
        }

        if (Aliases.TryGetValue(raw, out key)) return true;

        if (raw.StartsWith("numpad", StringComparison.OrdinalIgnoreCase)
            && int.TryParse(raw.AsSpan(6), out var n) && n is >= 0 and <= 9) {
            key = (VirtualKey)((int)VirtualKey.NUMPAD0 + n);
            return true;
        }

        if ((raw[0] is 'f' or 'F') && int.TryParse(raw.AsSpan(1), out var f) && f is >= 1 and <= 24) {
            key = (VirtualKey)((int)VirtualKey.F1 + f - 1);
            return true;
        }

        // Last resort: a VirtualKey enum name (e.g. "OEM_PLUS"), but never a modifier key.
        if (Enum.TryParse(raw, ignoreCase: true, out key) && Enum.IsDefined(key) && !IsModifier(key)) return true;

        key = default;
        return false;
    }

    internal static bool IsModifier(VirtualKey key) => key is VirtualKey.CONTROL or VirtualKey.LCONTROL or VirtualKey.RCONTROL
        or VirtualKey.SHIFT or VirtualKey.LSHIFT or VirtualKey.RSHIFT or VirtualKey.MENU or VirtualKey.LMENU or VirtualKey.RMENU;

    private static string Display(VirtualKey key) => key switch {
        >= VirtualKey.A and <= VirtualKey.Z => ((char)key).ToString(),
        >= VirtualKey.KEY_0 and <= VirtualKey.KEY_9 => ((char)key).ToString(),
        >= VirtualKey.NUMPAD0 and <= VirtualKey.NUMPAD9 => $"Numpad{key - VirtualKey.NUMPAD0}",
        >= VirtualKey.F1 and <= VirtualKey.F24 => $"F{key - VirtualKey.F1 + 1}",
        VirtualKey.PRIOR => "PageUp",
        VirtualKey.NEXT => "PageDown",
        VirtualKey.RETURN => "Enter",
        VirtualKey.BACK => "Backspace",
        _ => key.ToString(),
    };

    /// <summary>Round-trips through <see cref="TryParse"/>: "Ctrl+Shift+B".</summary>
    public override string ToString()
        => $"{(Ctrl ? "Ctrl+" : "")}{(Shift ? "Shift+" : "")}{(Alt ? "Alt+" : "")}{Display(Key)}";
}
