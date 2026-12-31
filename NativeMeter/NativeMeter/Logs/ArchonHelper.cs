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
/// releases and checks it, has it open for as long as the plugin is there, and gives it one run after the other.
/// </summary>
/// <param name="folder">Where it goes on Linux, and what is downloaded.</param>
public sealed class ArchonHelper(OSPlatform system, string folder) : IDisposable {
    public const string Page = "https://github.com/RPGLogs/Uploaders-archon-lite/releases/latest";
    private const string Releases = "https://github.com/RPGLogs/Uploaders-archon-lite/releases";
    private static readonly TimeSpan InstallTime = TimeSpan.FromMinutes(10);

    private readonly HttpClient http = new() { Timeout = Timeout.InfiniteTimeSpan };

    private bool Linux => system == OSPlatform.Linux;
    private bool Windows => system == OSPlatform.Windows;
    private string AppImage => Path.Combine(folder, "archon-lite.AppImage");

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
    //
    // ONE APP FOR AS LONG AS THE PLUGIN IS THERE (Maro, 2026-12-25: "Archon boots with the plugin, closes with the plugin, we
    // don't keep opening and closing it over and over"). It is opened once and given one run after the other.
    //
    // On Linux the game runs in Wine and the app doesn't, and Wine knows nothing of what it has started. So a small shell
    // script, the keeper, runs beside the app outside of Wine and owns it: opens it on a screen nobody sees, presses its
    // buttons when told to (it takes no instructions when it starts, tried with 9.7.55), opens it again should it die, and
    // closes it when no plugin is left. The two leave each other notes in a folder of the player's:
    //   state      the keeper, every two seconds: that it is there, and what the app shows
    //   alive.ID   each plugin, every few seconds: that somebody still wants the app
    //   cmd.ID     a plugin's wish: what, and on the next line with what
    //   res.ID     the keeper's answer to it
    // The folder is the player's and not a game client's, because the app is: two clients share the one app.
    //
    // On Windows the plugin can do all of that itself, on a desktop of the app's own: see ArchonDesktop.

    private static readonly TimeSpan Stale = TimeSpan.FromSeconds(10), BeatEvery = TimeSpan.FromSeconds(5), BootEvery = TimeSpan.FromSeconds(15), ReturnEvery = TimeSpan.FromMinutes(2);

    private readonly string me = Guid.NewGuid().ToString("N")[..8];
    private readonly ArchonDesktop hidden = new(); // Windows
    private Timer? beat;
    private DateTime bootedUtc;
    private int wishes, boots;

    private string Notes => Path.Combine(Archon.HomeFolder, ".cache", "pf-analysis");

    /// <summary>
    /// Whether its buttons can be pressed for the player, out of sight. On Linux that takes a screen of its own and
    /// something to press with.
    /// </summary>
    public bool CanWorkAlone => Windows || Linux && File.Exists(@"Z:\usr\bin\xvfb-run") && File.Exists(@"Z:\usr\bin\xdotool");

    /// <summary>Whether it is there: opened here, or on Linux by another game client's plugin.</summary>
    public bool IsOpen => Linux
        ? DateTime.UtcNow - File.GetLastWriteTimeUtc(Path.Combine(Notes, "state")) < Stale
        : hidden.IsOpen;

    /// <summary>Windows: it was opened by somebody else, and has to go before it can be opened here.</summary>
    public bool IsOthers => Windows && !hidden.IsOpen && Archon.IsRunning(system);

    /// <summary>When it was opened here. On Linux that isn't known.</summary>
    public DateTime OpenedUtc => hidden.OpenedUtc;

    /// <summary>Whether the player can see it right now.</summary>
    public bool IsShown {
        get {
            if (!Linux) return hidden.IsShown;
            try {
                return IsOpen && File.ReadAllText(Path.Combine(Notes, "state")).Contains("shown");
            } catch (IOException) {
                return false;
            }
        }
    }

    /// <summary>Opens it if it isn't open. Returns at once; <see cref="WaitOpen"/> says when it is there.</summary>
    /// <param name="atBoot">Nobody has asked for it yet. Then one that the player has open is left alone.</param>
    public async Task Open(bool atBoot = false) {
        var program = Find() ?? throw new ArchonException("FFLogs is not set up yet.");
        try {
            if (!Linux) {
                beat ??= new Timer(_ => ReturnOnWindows(), null, BeatEvery, BeatEvery);
                await opening.WaitAsync();
                try {
                    if (IsOpen || (atBoot && Archon.IsRunning(system))) return;
                    if (!await hidden.CloseOthers(program)) throw new ArchonException("Close Archon, then try again.");
                    hidden.Open(program, show: false);
                } finally {
                    opening.Release();
                }
                return;
            }
            Directory.CreateDirectory(Notes);
            Beat();
            beat ??= new Timer(_ => {
                Beat();
                Return();
            }, null, BeatEvery, BeatEvery);
            BootKeeper(program, BootEvery);
        } catch (System.ComponentModel.Win32Exception) {
            throw new ArchonException("The FFLogs uploader didn't start.");
        }
    }

    private void BootKeeper(string program, TimeSpan every) {
        if (IsOpen || DateTime.UtcNow - bootedUtc < every) return;
        bootedUtc = DateTime.UtcNow;
        boots++;
        Process.Start(Shell(Boot, [Archon.OutsideWine(Notes), Archon.OutsideWine(program), Keeper.ReplaceLineEndings("\n")]))?.Dispose();
    }

    /// <summary>
    /// Has the keeper back when it has gone, or never came: after a new version of the plugin the last one may still have been
    /// closing. Soon at first, and then now and again, for as long as the plugin is there.
    /// </summary>
    private void Return() {
        try {
            if (IsOpen) boots = 0;
            else if (left) return;
            else if (Find() is { } program) BootKeeper(program, boots < 4 ? BootEvery : ReturnEvery);
        } catch (Exception ex) when (ex is IOException or System.ComponentModel.Win32Exception or InvalidOperationException) {
            // the next time
        }
    }

    /// <summary>
    /// The same on Windows: when it crashed, or closed itself to bring itself up to date. Not while somebody is opening or closing
    /// it here, and never in the way of one that the player, or another game client's plugin, has open.
    /// </summary>
    private void ReturnOnWindows() {
        if (IsOpen) {
            boots = 0;
            return;
        }
        if (left || DateTime.UtcNow - bootedUtc < (boots < 4 ? BootEvery : ReturnEvery) || !opening.Wait(0)) return;
        try {
            // Looked at once with it closed, and opened the next time: what has only just gone may be starting itself again.
            if (IsOpen || left || Find() is not { } program || Archon.IsRunning(system)) return;
            bootedUtc = DateTime.UtcNow;
            if (boots++ > 0) hidden.Open(program, show: false);
        } catch (Exception ex) when (ex is System.ComponentModel.Win32Exception or InvalidOperationException) {
            // the next time
        } finally {
            opening.Release();
        }
    }
    /// <summary>One at a time opens or closes it, on Windows.</summary>
    private readonly SemaphoreSlim opening = new(1, 1);
    /// <summary>The plugin is going: nothing is opened any more.</summary>
    private volatile bool left;

    /// <summary>Opens it where the player sees it.</summary>
    public async Task Show(CancellationToken stop) {
        if (Linux) {
            await Open();
            await WaitOpen(TimeSpan.FromSeconds(40), stop);
        }
        if (await Tell("shown", string.Empty, stop) == "busy") throw new ArchonException("FFLogs is busy with another run.");
    }

    /// <summary>Brings it to the front. On Linux nothing here can do that: there it is only opened again if it was closed.</summary>
    public void Focus() {
        if (Linux) _ = Tell("shown", string.Empty, CancellationToken.None, 10);
        else hidden.Focus();
    }

    /// <summary>Waits until it is there. False when it isn't after that time.</summary>
    public async Task<bool> WaitOpen(TimeSpan time, CancellationToken stop) {
        for (var until = DateTime.UtcNow + time; !IsOpen; await Task.Delay(300, stop))
            if (DateTime.UtcNow > until) return false;
        return true;
    }

    /// <summary>
    /// Asks the keeper for something:
    /// "upload" with a file, "live" with a folder: gives that to the app and has it begin;
    /// "stop": ends a live log; "shown", "hidden": where the app is to be; "again": closes the app and opens it anew.
    /// </summary>
    /// <returns>
    /// "ok"; "manual" when the app is shown and its buttons can't be pressed; "busy" when it is at another run; "signin" when
    /// nobody is signed in, which only Windows can tell; "nodialog" when its window wasn't what it should be; "none" when nobody answered.
    /// </returns>
    public async Task<string> Tell(string what, string with, CancellationToken stop, int seconds = 70) {
        if (!Linux) return await TellWindows(what, with, stop);
        var id = $"{me}-{Interlocked.Increment(ref wishes)}";
        string wish = Path.Combine(Notes, $"cmd.{id}"), answer = Path.Combine(Notes, $"res.{id}");
        try {
            File.WriteAllText(Path.Combine(Notes, $"new.{id}"), $"{what}\n{with}\n");
            File.Move(Path.Combine(Notes, $"new.{id}"), wish, overwrite: true);
            for (var until = DateTime.UtcNow.AddSeconds(seconds); DateTime.UtcNow < until; await Task.Delay(200, stop))
                if (File.Exists(answer)) return File.ReadAllText(answer).Trim();
            return "none";
        } catch (IOException) {
            return "none";
        } finally {
            try {
                File.Delete(answer);
                File.Delete(wish);
            } catch (IOException) {
                // the keeper clears up after itself
            }
        }
    }

    private async Task<string> TellWindows(string what, string with, CancellationToken stop) {
        try {
            if (what is "upload" or "live") return IsOpen ? hidden.Give(with, what == "live", stop) : "none";
            if (what == "stop" && hidden.Stop()) return "ok";
            // Everything else is the app opened anew, and so is a live log that has no button to end it.
            await opening.WaitAsync(stop);
            try {
                await hidden.Close();
                if (Find() is not { } program) return "none";
                if (!await hidden.CloseOthers(program)) return "busy";
                hidden.Open(program, show: what == "shown");
                return "ok";
            } finally {
                opening.Release();
            }
        } catch (Exception ex) when (ex is System.ComponentModel.Win32Exception or COMException or InvalidOperationException) {
            return "none"; // it went while it was being told
        }
    }

    /// <summary>The plugin is going, and the app with it, unless another game client still wants it.</summary>
    public async Task Leave() {
        left = true;
        beat?.Dispose();
        beat = null;
        try {
            if (Linux) {
                File.Delete(Path.Combine(Notes, $"alive.{me}"));
                if (IsOpen) File.WriteAllText(Path.Combine(Notes, $"cmd.{me}-bye"), "bye\n\n");
            } else {
                await opening.WaitAsync();
                try {
                    await hidden.Close();
                } finally {
                    opening.Release();
                }
            }
        } catch (Exception ex) when (ex is IOException or InvalidOperationException or System.ComponentModel.Win32Exception or UnauthorizedAccessException) {
            // it has gone already
        }
    }

    /// <summary>Says that this plugin is there. With something new in it each time, so that the file's time changes.</summary>
    private void Beat() {
        try {
            File.WriteAllText(Path.Combine(Notes, $"alive.{me}"), DateTime.UtcNow.Ticks.ToString());
        } catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) {
            // the next one will do
        }
    }

    // Wine takes away from the programs it starts what an AppImage needs to mount itself. So systemd starts the keeper,
    // outside of all that and behind everything else: the game comes first. It leaves no crash files: the system took
    // minutes to write one, with the game stuttering all the while. Without systemd the app unpacks itself instead, which
    // takes longer.
    private const string Boot = """
        exec </dev/null >/dev/null 2>&1
        notes=$1; app=$2; keeper=$3
        mkdir -p "$notes"; chmod +x "$app"
        systemctl --user is-active --quiet pf-analysis-archon && exit 0
        hide=0; command -v xvfb-run >/dev/null 2>&1 && command -v xdotool >/dev/null 2>&1 && hide=1
        set -- sh -c "$keeper" keeper "$notes" "$app" "$hide"
        [ "$hide" = 1 ] && set -- xvfb-run -a -s "-screen 0 1600x1000x24" "$@"
        export REAL_DISPLAY="$DISPLAY" REAL_WAYLAND="$WAYLAND_DISPLAY" REAL_XAUTH="$XAUTHORITY" GTK_USE_PORTAL=0
        if systemctl --user show-environment >/dev/null 2>&1; then
          systemctl --user reset-failed pf-analysis-archon 2>/dev/null
          for name in HOME XDG_CONFIG_HOME REAL_DISPLAY REAL_WAYLAND REAL_XAUTH GTK_USE_PORTAL; do
            eval "value=\$$name"
            [ -z "$value" ] || set -- -E "$name=$value" "$@"
          done
          exec systemd-run --user --collect --quiet -p TimeoutStopSec=5 -p LimitCORE=0 -p Nice=15 -p CPUWeight=20 -p IOWeight=20 --unit=pf-analysis-archon "$@" >/dev/null 2>&1
        fi
        unset LD_PRELOAD LD_LIBRARY_PATH
        ulimit -c 0
        APPIMAGE_EXTRACT_AND_RUN=1 setsid "$@" >/dev/null 2>&1 &
        """;

    // The places of the app's buttons, on a screen of 1600 by 1000: the tabs "Live Log" 362,69 and "Upload a Log" 685,69;
    // "Choose" 1072,254; "Go!" 1077,509 for a file and 1077,541 for a live log; "Stop" of a live log 804,396; "Done" after an
    // upload 686,410. Should they move one day, the file window doesn't come, the keeper says so, and the player gets the
    // window after all. Nothing is ever pressed where "Delete Now" (464,342) or "Open FF Logs Report" are.
    //
    // The app is ended by its own number: where the system moves it out of the keeper's group, ending the group only took
    // its screen away, and it crashed.
    //
    // NO ${...} IN IT: systemd fills those in itself before the shell sees them, and made an empty word of one.
    private const string Keeper = """
        notes=$1; app=$2; hide=$3
        cd "$notes" || exit 1
        rm -f cmd.* res.* new.*
        mv -f log log.old 2>/dev/null
        mode=shown; [ "$hide" = 1 ] && mode=hidden
        state=form; pid=; died=0; turn=0
        here() { echo "$state $mode" >state; }
        note() { echo "$(date +%T) $*" >>log; }
        press() { xdotool mousemove "$1" "$2" click 1; }
        alive() { [ -d "/proc/$1" ] && ! grep -q '^State:.*Z' "/proc/$1/status" 2>/dev/null; }
        open() {
          if [ "$mode" = hidden ]; then
            ( unset WAYLAND_DISPLAY; export XDG_SESSION_TYPE=x11
              exec "$app" --ozone-platform=x11 --xdg-portal-required-version=100 >/dev/null 2>&1 ) &
          else
            ( export DISPLAY="$REAL_DISPLAY"
              if [ -n "$REAL_XAUTH" ]; then export XAUTHORITY="$REAL_XAUTH"; else unset XAUTHORITY; fi
              [ -z "$REAL_WAYLAND" ] || export WAYLAND_DISPLAY="$REAL_WAYLAND"
              exec "$app" >/dev/null 2>&1 ) &
          fi
          pid=$!; state=form
        }
        shut() {
          [ -n "$pid" ] || return 0
          kill -TERM "$pid" 2>/dev/null
          for wait in 1 2 3 4 5 6 7 8 9 10; do alive "$pid" || break; sleep 0.3; done
          kill -KILL "$pid" 2>/dev/null; wait "$pid" 2>/dev/null
          pid=
        }
        # The file window, looked for up to $1 times, a quarter of a second apart. A hand-over took 19 seconds once and nobody
        # saw why: so it waits here instead of pressing Choose again, and says in its log what it met.
        filewindow() {
          window=; looks=$1
          while [ "$looks" -gt 0 ]; do
            window=$(xdotool search --onlyvisible --name '^(Open|Select|Choose)' | head -n 1)
            [ -n "$window" ] && return 0
            looks=$((looks - 1)); here; sleep 0.25
          done
          return 1
        }
        # Presses the tab and Choose, waits for the file window, and types into it. $1 = the tab, $2 = what, $3 = live or file
        pick() {
          for try in 1 2 3 4 5 6; do
            here
            press "$1" 69; sleep 0.5; press 1072 254; sleep 1
            filewindow 16 || { note "$3, try $try: no file window"; continue; }
            # The page may not have changed yet. Then it is the other one's window.
            name=$(xdotool getwindowname "$window")
            case "$3 $name" in
              "live "*older*|"live "*irector*|"file "*ile*)
                xdotool windowfocus "$window"; sleep 0.4
                xdotool type --delay 8 "$2"; sleep 0.8; xdotool key Return; sleep 2
                # Still there: it needs longer to take that. Up to 2 seconds more before Go.
                gone=8
                while [ "$gone" -gt 0 ] && [ -n "$(xdotool search --onlyvisible --name '^(Open|Select|Choose)' | head -n 1)" ]; do
                  sleep 0.25; here; gone=$((gone - 1))
                done
                [ "$gone" = 8 ] || note "$3, try $try: the file window stayed $((8 - gone)) quarter seconds longer"
                return 0 ;;
            esac
            note "$3, try $try: wrong window, $name"
            xdotool windowfocus "$window" key Escape; sleep 0.5
          done
          return 1
        }
        open
        while :; do
          if [ -n "$pid" ] && ! alive "$pid"; then
            wait "$pid" 2>/dev/null; pid=
            # Closed by the player, where it was shown: back out of sight. Died where nobody saw it: once more, but not for ever.
            if [ "$mode" = shown ]; then
              [ "$hide" = 1 ] && { mode=hidden; open; }
            else
              died=$((died + 1)); [ "$died" -le 3 ] && open
            fi
          fi
          turn=$((turn + 1))
          if [ $((turn % 4)) = 1 ]; then
            here
            now=$(date +%s); wanted=0
            for f in alive.*; do
              [ -e "$f" ] || continue
              if [ $((now - $(stat -c %Y "$f"))) -lt 30 ]; then wanted=1; else rm -f "$f"; fi
            done
            [ "$wanted" = 1 ] || break
          fi
          for f in cmd.*; do
            [ -e "$f" ] || continue
            { read -r what; read -r with; } <"$f"; rm -f "$f"; id=$(echo "$f" | cut -c5-); answer=ok
            case "$what" in
              upload|live)
                if [ "$mode" != hidden ] || [ -z "$pid" ]; then answer=manual
                elif [ "$state" = live ]; then answer=busy
                else
                  began=$(date +%s); from=$state
                  [ "$state" = sent ] && { press 686 410; sleep 1; }
                  if [ "$what" = live ]; then
                    if pick 362 "$with" live; then press 1077 541; state=live; else answer=nodialog; fi
                  else
                    if pick 685 "$with" file; then press 1077 509; state=sent; else answer=nodialog; fi
                  fi
                  note "$what from $from: $answer, $(($(date +%s) - began)) s"
                fi ;;
              stop) [ "$state" = live ] && { press 804 396; sleep 2; state=sent; } ;;
              shown) [ "$mode" = shown ] && [ -n "$pid" ] || { shut; mode=shown; open; sleep 2; } ;;
              hidden)
                if [ "$hide" != 1 ]; then answer=manual
                elif [ "$mode" != hidden ] || [ -z "$pid" ]; then shut; mode=hidden; open; sleep 4; fi ;;
              again) note "again: the app is closed and opened"; shut; open; sleep 4 ;;
              bye) turn=0 ;;
            esac
            here
            echo "$answer" >"new.$id" && mv "new.$id" "res.$id"
          done
          sleep 0.5
        done
        shut
        rm -f state cmd.* res.* new.*
        """;

    /// <summary>
    /// A script outside of Wine. Without what the launcher has the game load first: XIVLauncher asks for GameMode's library
    /// whether there is one or not, every program the game starts then complains about it, and once the launcher is closed
    /// nobody reads that any more, and the program is ended for it before its first line (Maro's CachyOS, 2026-12-29).
    /// </summary>
    internal static ProcessStartInfo Shell(string script, string[] arguments) {
        var start = new ProcessStartInfo(@"Z:\bin\sh") { WorkingDirectory = @"Z:\", UseShellExecute = false };
        foreach (var name in (string[])["LD_PRELOAD", "LD_LIBRARY_PATH"]) start.Environment.Remove(name);
        foreach (var argument in (string[])["-c", script.ReplaceLineEndings("\n"), "sh", .. arguments]) start.ArgumentList.Add(argument);
        return start;
    }

    public void Dispose() {
        http.Dispose();
        beat?.Dispose();
        hidden.Dispose();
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
