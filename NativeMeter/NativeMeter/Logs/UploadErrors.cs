using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Linq;
using System.Net.Http;
using System.Runtime.InteropServices;

namespace NativeMeter.Logs;

/// <summary>
/// What the player reads when an upload fails: which program failed, at what, and the code or text that came back (Maro,
/// 2026-12-31: "explain IT exactly as is"). The first sentence says it all, because a card has room for one line.
/// </summary>
public static class UploadErrors {
    /// <summary>A button of Archon's page can't be pressed.</summary>
    /// <param name="error">What Windows returned when the page was read. 0 when that worked.</param>
    /// <param name="buttons">The ones that are on the page.</param>
    public static string NoButton(string name, bool window, int error, IReadOnlyList<string> buttons, TimeSpan waited) =>
        !window ? $"Archon opened no window in {waited.TotalSeconds:0} seconds."
        : error != 0 ? $"Windows error 0x{error:X8}: Archon's page can't be read."
        : buttons.Count == 0 ? $"Archon's page was still empty after {waited.TotalSeconds:0} seconds."
        : $"No usable \"{name}\" button in Archon after {waited.TotalSeconds:0} seconds. Buttons on the page: {string.Join(", ", buttons.Take(12))}.";

    /// <summary>Archon has gone: by itself, or the player closed the window.</summary>
    public static string Closed(int code) => $"Archon closed, exit code {(code is >= 0 and < 0x10000 ? $"{code}" : $"0x{code:X8}")}.";

    public static string Of(Exception ex) => ex switch {
        Win32Exception windows => $"Windows error {windows.NativeErrorCode}: {windows.Message}",
        COMException com => $"Windows error 0x{com.HResult:X8}: {com.Message}",
        HttpRequestException { StatusCode: { } status } => $"GitHub answered HTTP {(int)status} ({status}).",
        HttpRequestException web => $"No connection to GitHub ({web.HttpRequestError}): {web.Message}",
        _ => $"{ex.GetType().Name}: {ex.Message}",
    };

    /// <summary>What the keeper's answer means, on Linux.</summary>
    public static string OfKeeper(string answer) => answer switch {
        "busy" => "Archon is already uploading another log.",
        "nodialog" => "Archon opened no file window after 6 clicks on \"Choose\".",
        "manual" => "Archon is closed or open on your desktop, so the plugin can't press the buttons.",
        _ => "The script that controls Archon sent no answer. The script's log: ~/.cache/pf-analysis/log",
    };
}
