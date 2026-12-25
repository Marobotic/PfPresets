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
/// releases and checks it, opens it, and closes it again. It is only closed if it was started here.
/// </summary>
/// <remarks>
/// On Linux the game runs in Wine and Archon doesn't. Wine starts programs of the system around it but knows nothing of
/// them afterwards, so a shell does: it leaves a file there for as long as Archon runs.
/// </remarks>
/// <param name="folder">Where it goes on Linux, and what is downloaded.</param>
public sealed class ArchonHelper(OSPlatform system, string folder) : IDisposable {
    public const string Page = "https://github.com/RPGLogs/Uploaders-archon-lite/releases/latest";
    private const string Releases = "https://github.com/RPGLogs/Uploaders-archon-lite/releases";
    private static readonly TimeSpan InstallTime = TimeSpan.FromMinutes(10), CloseTime = TimeSpan.FromSeconds(9);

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

    /// <summary>
    /// Whether the one started here still runs. On Linux its file says so, and that can take a while to appear: a computer
    /// that is just loading a duty took more than three seconds for it. So until it has been there once, nobody has closed it.
    /// </summary>
    public bool IsOurs {
        get {
            if (!Linux) return ours is { HasExited: false };
            if (File.Exists(PidFile)) return seen = true;
            return !seen && DateTime.UtcNow - startedUtc < AppearsIn;
        }
    }

    private bool seen;
    private static readonly TimeSpan AppearsIn = TimeSpan.FromSeconds(40);

    /// <summary>Whether the player has it open themselves. On Linux that can't be seen from inside Wine.</summary>
    public bool IsSomebodyElses => !IsOurs && Archon.IsRunning(system);

    /// <summary>
    /// Whether it can be worked without anybody seeing it. The Lite version takes no instructions when it starts (tried with
    /// 9.7.55), so somebody has to press its buttons, and on Linux that can happen on a screen of its own. Windows has
    /// neither of the two programs that takes.
    /// </summary>
    public bool CanWorkAlone => Linux && File.Exists(@"Z:\usr\bin\xvfb-run") && File.Exists(@"Z:\usr\bin\xdotool");

    /// <summary>Opens it for the player.</summary>
    public void Start() => Start("", false);

    /// <summary>Opens it out of sight and presses what the player would: Choose, the path, Go. Needs <see cref="CanWorkAlone"/>.</summary>
    /// <param name="path">The log, or for <paramref name="live"/> the folder to follow, as the system outside Wine has it.</param>
    public void StartAlone(string path, bool live) => Start(path, live);

    // The places of the buttons, on a screen of 1600 by 1000. Should they move one day, the upload doesn't begin, and the
    // player gets the window after all. A press before the page is there does nothing, so it is repeated until the file window opens.
    private const string Alone = """
        app=$1; path=$2; live=$3; own=$4
        press() { xdotool mousemove "$1" "$2" click 1; }
        "$app" --ozone-platform=x11 --xdg-portal-required-version=100 >/dev/null 2>&1 &
        echo $! >"$own"
        for try in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do
          sleep 1.5
          if [ "$live" = 1 ]; then press 362 69; else press 685 69; fi
          sleep 0.5; press 1072 254; sleep 1
          window=$(xdotool search --onlyvisible --name '^(Open|Select|Choose)' | head -n 1)
          [ -n "$window" ] || continue
          # The page may not have changed yet. Then it is the other one's window.
          case "$live $(xdotool getwindowname "$window")" in
            "1 "*older*|"1 "*irector*|"0 "*ile*) break ;;
          esac
          xdotool windowfocus "$window" key Escape; window=
        done
        if [ -n "$window" ]; then
          xdotool windowfocus "$window"; sleep 0.4
          xdotool type --delay 8 "$path"; sleep 0.8; xdotool key Return; sleep 2
          if [ "$live" = 1 ]; then press 1077 541; else press 1077 509; fi
        fi
        wait
        """;

    private void Start(string path, bool live) {
        var program = Find() ?? throw new ArchonException("The Archon App is not installed.");
        ProcessStartInfo start;
        if (Linux) {
            File.Delete(PidFile);
            // Wine takes away from the programs it starts what an AppImage needs to mount itself. So systemd starts it, outside
            // of all that, and behind everything else: the game comes first. Without systemd it unpacks itself instead, which takes longer.
            const string run = """
                pid=$1; app=$2; path=$3; live=$4; alone=$5
                chmod +x "$app"; echo on >"$pid"
                if systemctl --user show-environment >/dev/null 2>&1; then
                  if [ -n "$path" ]; then
                    set -- -E GTK_USE_PORTAL=0 -E XDG_SESSION_TYPE=x11 env -u WAYLAND_DISPLAY xvfb-run -a -s "-screen 0 1600x1000x24" sh -c "$alone" sh "$app" "$path" "$live" "$pid.app"
                  else
                    set -- sh -c '"$0" >/dev/null 2>&1 & echo $! >"$1"; wait' "$app" "$pid.app"
                  fi
                  for name in HOME XDG_CONFIG_HOME DISPLAY WAYLAND_DISPLAY; do
                    eval "value=\$$name"
                    [ -z "$value" ] || set -- -E "$name=$value" "$@"
                  done
                  systemctl --user reset-failed pf-analysis-archon 2>/dev/null
                  systemd-run --user --wait --collect --quiet -p TimeoutStopSec=3 -p LimitCORE=0 -p Nice=15 -p CPUWeight=20 -p IOWeight=20 --unit=pf-analysis-archon "$@" >/dev/null 2>&1
                else
                  unset LD_PRELOAD LD_LIBRARY_PATH
                  APPIMAGE_EXTRACT_AND_RUN=1 "$app" >/dev/null 2>&1 &
                  echo $! >"$pid"; wait $!
                fi
                rm -f "$pid" "$pid.app"
                """;
            start = Shell(run, [Archon.OutsideWine(PidFile), Archon.OutsideWine(program), path, live ? "1" : "0", Alone.ReplaceLineEndings("\n")]);
        } else {
            start = new ProcessStartInfo(program) { WorkingDirectory = Path.GetDirectoryName(program) };
        }
        ours?.Dispose();
        startedUtc = DateTime.UtcNow;
        seen = false;
        try {
            ours = Process.Start(start); // null for a program outside Wine
        } catch (System.ComponentModel.Win32Exception) {
            throw new ArchonException("The Archon App didn't start.");
        }
    }

    /// <summary>Closes the one started here.</summary>
    public async Task Close() {
        if (!IsOurs) return;
        if (Linux) {
            for (var since = DateTime.UtcNow; !File.Exists(PidFile) && IsOurs && DateTime.UtcNow - since < CloseTime;) await Task.Delay(200);
            // The app itself first, by its own number: it moves out of the group it was started in, so that doesn't have it. The
            // screen it is on goes only after it. The other way round, it crashed every time, and the
            // system spent minutes on writing its memory to the disk. It doesn't always listen to TERM; KILL leaves no such file.
            if (File.Exists(PidFile)) Process.Start(Shell("""
                gone() { for wait in 1 2 3 4 5 6 7 8; do [ -e "$1" ] || exit 0; sleep 0.25; done; }
                case "$(cat "$1")" in
                  on)
                    app=$(cat "$1.app")
                    kill -TERM "$app"; gone "$1"
                    kill -KILL "$app"; gone "$1"
                    systemctl --user stop pf-analysis-archon ;;
                  *) kill "$(cat "$1")" ;;
                esac
                """, [Archon.OutsideWine(PidFile)]))?.Dispose();
        } else {
            ours!.CloseMainWindow();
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
