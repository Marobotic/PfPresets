using System;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Net.Http;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Threading;
using System.Threading.Tasks;

namespace NativeMeter.Logs;

/// <summary>
/// FFLogs' own uploader, Archon App Lite, looked after so that the player only ever sees its sign-in: gets it from RPGLogs'
/// releases and checks it, starts it on one thing at a time, and closes it again. It is only closed if it was started here.
/// </summary>
/// <remarks>
/// On Linux the game runs in Wine and Archon doesn't. Wine starts programs of the system around it but knows nothing of
/// them afterwards, so a shell does: it leaves a file there for as long as Archon runs.
/// </remarks>
/// <param name="folder">Where it goes on Linux, and what is downloaded.</param>
public sealed class ArchonHelper(OSPlatform system, string folder) : IDisposable {
    public const string Page = "https://github.com/RPGLogs/Uploaders-archon-lite/releases/latest";
    private const string Releases = "https://github.com/RPGLogs/Uploaders-archon-lite/releases";
    private static readonly TimeSpan InstallTime = TimeSpan.FromMinutes(10), CloseTime = TimeSpan.FromSeconds(6);

    private readonly HttpClient http = new() { Timeout = Timeout.InfiniteTimeSpan };
    private Process? ours;
    private DateTime startedUtc;

    private bool Linux => system == OSPlatform.Linux;
    private string AppImage => Path.Combine(folder, "archon-lite.AppImage");
    private string PidFile => Path.Combine(folder, "archon.pid");

    /// <summary>Whether it can be installed from here. On a Mac the player does that.</summary>
    public bool CanInstall => system != OSPlatform.OSX;

    public string? Find() => Linux && File.Exists(AppImage) ? AppImage : Archon.Find(system);

    // ------------------------------------------------------------- getting it

    /// <summary>Downloads and installs the newest release. Throws with a message for the player when that fails.</summary>
    /// <param name="progress">How many bytes are there, and of how many. All of them while it is being installed.</param>
    public async Task Install(Action<long, long> progress, CancellationToken stop) {
        Directory.CreateDirectory(folder);
        var part = Path.Combine(folder, Linux ? "archon-lite.part" : "archon-lite-setup.exe");
        try {
            var release = ArchonRelease.Parse(await http.GetStringAsync($"{Releases}/latest/download/{(Linux ? "latest-linux.yml" : "latest.yml")}", stop))
                ?? throw new ArchonException("FFLogs has changed its downloads.");
            await Download($"{Releases}/download/v{release.Version}/{release.File}", part, release, progress, stop);
            progress(release.Size, release.Size);
            if (Linux) File.Move(part, AppImage, overwrite: true);
            else await RunInstaller(part, stop);
        } catch (HttpRequestException) {
            throw new ArchonException("The download didn't work. Check your internet.");
        } catch (IOException ex) when ((ex.HResult & 0xFFFF) is 112 or 39) { // disk full
            throw new ArchonException("There is not enough space on your disk.");
        } finally {
            File.Delete(part);
        }
        if (Find() is null) throw new ArchonException("The Archon App didn't install.");
    }

    private async Task Download(string url, string to, ArchonRelease release, Action<long, long> progress, CancellationToken stop) {
        using var answer = await http.GetAsync(url, HttpCompletionOption.ResponseHeadersRead, stop);
        answer.EnsureSuccessStatusCode();
        await using var from = await answer.Content.ReadAsStreamAsync(stop);
        await using var file = File.Create(to);
        using var sha = IncrementalHash.CreateHash(HashAlgorithmName.SHA512);
        var buffer = new byte[1 << 17];
        long there = 0;
        for (int n; (n = await from.ReadAsync(buffer, stop)) > 0;) {
            sha.AppendData(buffer, 0, n);
            await file.WriteAsync(buffer.AsMemory(0, n), stop);
            progress(Math.Min(there += n, release.Size - 1), release.Size);
        }
        if (Convert.ToBase64String(sha.GetHashAndReset()) != release.Sha512) throw new ArchonException("The download was damaged. Try again.");
    }

    /// <summary>Its installer asks nothing with /S, and installs for this user only.</summary>
    private static async Task RunInstaller(string setup, CancellationToken stop) {
        using var time = CancellationTokenSource.CreateLinkedTokenSource(stop);
        time.CancelAfter(InstallTime);
        using var installer = Process.Start(new ProcessStartInfo(setup, "/S")) ?? throw new ArchonException("The Archon App didn't install.");
        try {
            await installer.WaitForExitAsync(time.Token);
        } catch (OperationCanceledException) when (!stop.IsCancellationRequested) {
            throw new ArchonException("Installing the Archon App took too long.");
        }
    }

    // ------------------------------------------------------------- running it

    /// <summary>Whether the one started here still runs. A moment after starting it counts as running in any case.</summary>
    public bool IsOurs => Linux ? File.Exists(PidFile) || DateTime.UtcNow - startedUtc < TimeSpan.FromSeconds(3) : ours is { HasExited: false };

    /// <summary>Whether the player has it open themselves. On Linux that can't be seen from inside Wine.</summary>
    public bool IsSomebodyElses => !IsOurs && Archon.IsRunning(system);

    /// <summary>Starts it. What it is told only counts when it starts, so it must not be running.</summary>
    /// <param name="quiet">
    /// Out of sight, for somebody who has signed in before: the card in the game says all there is to say. Linux needs Xvfb
    /// for that, a screen nobody sees; without it the window shows.
    /// </param>
    public void Start(string[] options, bool quiet = false) {
        var program = Find() ?? throw new ArchonException("The Archon App is not installed.");
        ProcessStartInfo start;
        if (Linux) {
            File.Delete(PidFile);
            // Wine takes away from the programs it starts what an AppImage needs to mount itself. So systemd starts it, outside
            // of all that. Without systemd it unpacks itself instead, which takes longer.
            const string run = """
                pid=$1; app=$2; quiet=$3; shift 3
                chmod +x "$app"; echo on >"$pid"
                if systemctl --user show-environment >/dev/null 2>&1; then
                  if [ "$quiet" = 1 ] && command -v xvfb-run >/dev/null; then
                    set -- xvfb-run -a env -u WAYLAND_DISPLAY XDG_SESSION_TYPE=x11 "$app" --ozone-platform=x11 "$@"
                  else
                    set -- "$app" "$@"
                  fi
                  for name in HOME XDG_CONFIG_HOME DISPLAY WAYLAND_DISPLAY; do
                    eval "value=\$$name"
                    [ -z "$value" ] || set -- -E "$name=$value" "$@"
                  done
                  systemctl --user reset-failed pf-analysis-archon 2>/dev/null
                  systemd-run --user --wait --collect --quiet -p TimeoutStopSec=3 --unit=pf-analysis-archon "$@" >/dev/null 2>&1
                else
                  unset LD_PRELOAD LD_LIBRARY_PATH
                  APPIMAGE_EXTRACT_AND_RUN=1 "$app" "$@" >/dev/null 2>&1 &
                  echo $! >"$pid"; wait $!
                fi
                rm -f "$pid"
                """;
            start = Shell(run, [Archon.OutsideWine(PidFile), Archon.OutsideWine(program), quiet ? "1" : "0", .. options]);
        } else {
            start = new ProcessStartInfo(program) { WorkingDirectory = Path.GetDirectoryName(program) };
            foreach (var option in options) start.ArgumentList.Add(option);
        }
        ours?.Dispose();
        startedUtc = DateTime.UtcNow;
        try {
            ours = Process.Start(start); // null for a program outside Wine
            (window, hide) = (0, quiet);
            if (!Linux && ours is not null) _ = KeepOutOfSight(ours);
        } catch (System.ComponentModel.Win32Exception) {
            throw new ArchonException("The Archon App didn't start.");
        }
    }

    private nint window; // on Windows, once it is out of sight: then the process has no main window any more
    private volatile bool hide;

    /// <summary>Its work has begun, and it has nothing more to ask. Only on Windows.</summary>
    public void Hide() => hide = true;

    private async Task KeepOutOfSight(Process process) {
        try {
            while (process == ours && !process.HasExited) {
                if (hide) {
                    process.Refresh();
                    if (process.MainWindowHandle is not 0 and var shown) {
                        window = shown;
                        ShowWindow(shown, 0);
                    }
                }
                await Task.Delay(hide && DateTime.UtcNow - startedUtc < TimeSpan.FromSeconds(40) ? 30 : 500);
            }
        } catch (InvalidOperationException) {
            // it has been closed, and another one started
        }
    }

    [DllImport("user32")] private static extern bool ShowWindow(nint window, int how);
    [DllImport("user32")] private static extern bool PostMessageW(nint window, uint message, nint w, nint l);
    private const uint WmClose = 0x10;

    /// <summary>Closes the one started here.</summary>
    public async Task Close() {
        if (!IsOurs) return;
        if (Linux) {
            if (!File.Exists(PidFile)) await Task.Delay(TimeSpan.FromSeconds(3));
            if (File.Exists(PidFile)) Process.Start(Shell("""
                case "$(cat "$1")" in on) systemctl --user stop pf-analysis-archon ;; *) kill "$(cat "$1")" ;; esac
                """, [Archon.OutsideWine(PidFile)]))?.Dispose();
        } else {
            if (window != 0) PostMessageW(window, WmClose, 0, 0);
            else ours!.CloseMainWindow();
        }
        for (var since = DateTime.UtcNow; IsOurs && DateTime.UtcNow - since < CloseTime;) await Task.Delay(200);
        if (!Linux && ours is { HasExited: false }) ours.Kill(entireProcessTree: true); // it only went to the tray
        if (Linux) File.Delete(PidFile);
    }

    private static ProcessStartInfo Shell(string script, string[] arguments) {
        var start = new ProcessStartInfo(@"Z:\bin\sh") { WorkingDirectory = @"Z:\" };
        foreach (var argument in (string[])["-c", script.ReplaceLineEndings("\n"), "sh", .. arguments]) start.ArgumentList.Add(argument);
        return start;
    }

    public void Dispose() {
        http.Dispose();
        ours?.Dispose();
    }
}

/// <summary>Something that went wrong, in words for the player.</summary>
public sealed class ArchonException(string message) : Exception(message);

/// <summary>What electron-builder's latest.yml says about the newest release.</summary>
public sealed record ArchonRelease(string Version, string File, string Sha512, long Size) {
    public static ArchonRelease? Parse(string yml) {
        string? Of(string key) => yml.Split('\n').Select(l => l.Trim()).FirstOrDefault(l => l.StartsWith(key + ": ", StringComparison.Ordinal))?[(key.Length + 2)..].Trim('\'', '"');
        // They become part of an address and a file name.
        return Of("version") is { Length: > 0 } version && version.All(c => char.IsAsciiLetterOrDigit(c) || c is '.' or '-')
            && Of("path") is { Length: > 0 } file && file.All(c => char.IsAsciiLetterOrDigit(c) || c is '.' or '-' or '_')
            && Of("sha512") is { Length: 88 } sha && long.TryParse(Of("size"), out var size) ? new(version, file, sha, size) : null;
    }
}
