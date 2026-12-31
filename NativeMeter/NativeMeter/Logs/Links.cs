using System;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using Dalamud.Utility;

namespace NativeMeter.Logs;

/// <summary>
/// Opens a page in the player's browser. On Linux Wine's own way to it breaks with the launcher closed, for the same reason as
/// the uploader's script did, see <see cref="ArchonHelper.Shell"/>: every link in the plugin was dead then (Maro, 2026-12-29).
/// So the player's desktop is asked there, outside of Wine.
/// </summary>
public static class Links {
    // Through systemd, so that a browser that isn't open yet is not started as a part of the game, with the game's limits. And
    // it has to stay when xdg-open is done (KillMode).
    private const string Open = """
        exec </dev/null >/dev/null 2>&1
        command -v systemd-run >/dev/null 2>&1 && systemd-run --user --collect --quiet -p KillMode=process xdg-open "$1" && exit 0
        exec xdg-open "$1"
        """;

    public static void Go(string address) {
        if (!Uri.TryCreate(address, UriKind.Absolute, out var page) || page.Scheme is not ("https" or "http")) return;
        if (Util.GetHostPlatform() != OSPlatform.Linux) {
            Util.OpenLink(page.AbsoluteUri);
            return;
        }
        // Not on the game's thread: starting something out of Wine takes a moment.
        Task.Run(() => {
            try {
                Process.Start(ArchonHelper.Shell(Open, [page.AbsoluteUri]))?.Dispose();
            } catch (Exception ex) when (ex is System.ComponentModel.Win32Exception or InvalidOperationException) {
                Util.OpenLink(page.AbsoluteUri);
            }
        });
    }
}
