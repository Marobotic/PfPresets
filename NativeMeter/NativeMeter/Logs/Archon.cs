using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using Microsoft.Win32;

namespace NativeMeter.Logs;

/// <summary>
/// FFLogs' own uploader, the Archon App or Archon App Lite. This starts it and no more: the player signs in there, and it
/// does the uploading. Nothing goes to FFLogs from here.
/// </summary>
/// <remarks>
/// RPGLogs doesn't document the launch options; other tools use them (github.com/Danpiel/cr-sidekick). They count when
/// Archon starts and are ignored while it is open. So whoever presses a button also gets the path, to choose it there.
/// It has one more operation, splitALog, but nobody has written down what that takes, so it is not used.
/// </remarks>
public static class Archon {
    private const string DownloadPage = "https://github.com/RPGLogs/Uploaders-archon-lite/releases/latest";

    /// <summary>Opens it for the sign-in, or the page to get it from.</summary>
    /// <param name="system">What runs the game: Windows, or the system around Wine. Archon is a program of that one.</param>
    /// <returns>What came of it, for the player. The same goes for the others.</returns>
    public static string SignIn(OSPlatform system, Action<string> openPage) =>
        Run(system, [], openPage, "Archon is opening. Choose Final Fantasy XIV at the top of it and sign in there.",
            "Open Archon, choose Final Fantasy XIV at the top of it and sign in there.");

    /// <summary>Has it upload a whole log, or follow the one being written.</summary>
    /// <param name="path">The log, or for <paramref name="live"/> the folder it is in.</param>
    public static string Upload(string path, bool live, OSPlatform system, Action<string> openPage) {
        var byHand = $"choose {(live ? "Live Log" : "Upload a Log")} there and paste the path. It is copied.";
        if (system == OSPlatform.Windows && Find(system) is { } program && IsOpen(program))
            return $"Archon is open already, and only takes a log when it starts. {char.ToUpperInvariant(byHand[0])}{byHand[1..]}";
        return Run(system, Options(system == OSPlatform.Linux ? OutsideWine(path) : path, live), openPage,
            $"Archon is starting. If it doesn't begin by itself, {byHand}", $"Open Archon, {byHand}");
    }

    /// <summary>
    /// Opens it without the log. Told about one when it starts it uploads every fight in it, and there is no option for only
    /// some: that is a switch on its own page.
    /// </summary>
    public static string UploadSome(OSPlatform system, Action<string> openPage) {
        const string byHand = "choose Upload a Log there, paste the path (it is copied), turn on selecting specific fights and press Go. It then asks which ones.";
        return Run(system, [], openPage, $"You left out some fights of a duty, and only Archon can do that. So {byHand}", $"Open Archon, {byHand}");
    }

    /// <param name="done">What to say when it has been started.</param>
    /// <param name="yourself">What to say when the player has to open it.</param>
    private static string Run(OSPlatform system, string[] options, Action<string> openPage, string done, string yourself) {
        // shortcut: on a Mac the player opens it. Starting it from Wine would be the same as on Linux, once somebody can try it.
        if (system == OSPlatform.OSX) return yourself;
        if (Find(system) is not { } program) {
            openPage(DownloadPage);
            return "The download page of Archon App Lite is open in your browser now. " + (system == OSPlatform.Linux
                ? "Get the AppImage, allow it to run as a program and leave it in Downloads or Applications. Then sign in."
                : "Install it, then sign in.");
        }
        var start = new ProcessStartInfo(program) { WorkingDirectory = Path.GetDirectoryName(program) };
        foreach (var option in options) start.ArgumentList.Add(option);
        try {
            Process.Start(start)?.Dispose(); // null for a program outside Wine: it runs, but Wine has no process for it
            return done;
        } catch (Win32Exception) {
            return $"Archon could not be started from the game. {yourself}";
        }
    }

    /// <summary>The path as the system outside Wine has it, for the clipboard and for programs there.</summary>
    public static string OutsideWine(string path) {
        try {
            var unix = wine_get_unix_file_name(path);
            if (unix == 0) return path;
            var outside = Marshal.PtrToStringUTF8(unix)!;
            HeapFree(GetProcessHeap(), 0, unix);
            return outside;
        } catch (EntryPointNotFoundException) {
            return path; // no Wine, or one that hides what it is
        }
    }

    internal static string[] Options(string path, bool live) => live
        ? ["--operation-name", "liveLog", "--directory-path", path]
        : ["--operation-name", "uploadALog", "--file-path", path];

    // ------------------------------------------------------------- where it is

    /// <summary>The program, or null when it isn't there or, on a Mac, can't be started from here.</summary>
    public static string? Find(OSPlatform system) =>
        system == OSPlatform.Linux ? FindOnLinux(Home()) : system == OSPlatform.Windows ? FindInstalled() : null;

    /// <summary>Where it keeps its settings and its own log.</summary>
    public static string SettingsFolder(OSPlatform system) => system == OSPlatform.Windows
        ? Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData)
        : Path.Combine(Home(), ".config");

    private static string? FindInstalled() {
        foreach (var root in new[] { Registry.CurrentUser, Registry.LocalMachine }) {
            foreach (var place in new[] { @"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall", @"SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall" }) {
                using var installed = root.OpenSubKey(place);
                foreach (var name in installed?.GetSubKeyNames() ?? []) {
                    using var entry = installed!.OpenSubKey(name);
                    if (entry?.GetValue("DisplayName") is not string title || !title.StartsWith("Archon", StringComparison.OrdinalIgnoreCase)) continue;
                    var program = ProgramsOf(entry.GetValue("DisplayIcon") as string ?? "", entry.GetValue("UninstallString") as string ?? "").FirstOrDefault(File.Exists);
                    if (program is not null) return program;
                }
            }
        }
        return null;
    }

    /// <summary>The program an entry of Windows' list is about. Its icon is given as "program,0", and beside it is "Uninstall program".</summary>
    internal static IEnumerable<string> ProgramsOf(string icon, string uninstall) {
        if (icon.Split(".exe", 2, StringSplitOptions.None) is [var program, _]) yield return program.TrimStart('"') + ".exe";
        if (uninstall.Split('"') is [_, var uninstaller, ..] && Path.GetFileName(uninstaller) is var file && file.StartsWith("Uninstall ", StringComparison.OrdinalIgnoreCase))
            yield return Path.Combine(Path.GetDirectoryName(uninstaller)!, file["Uninstall ".Length..]);
    }

    /// <summary>An AppImage isn't installed anywhere: it is wherever the player has left it, and that is one of these.</summary>
    internal static string? FindOnLinux(string home) =>
        new[] { "Applications", "AppImages", "Downloads", "Desktop", @".local\bin" }
            .Select(folder => new DirectoryInfo(Path.Combine(home, folder)))
            .Where(folder => folder.Exists)
            .SelectMany(folder => folder.EnumerateFiles("archon*.AppImage"))
            .MaxBy(file => file.LastWriteTimeUtc)?.FullName;

    /// <summary>The player's home folder outside Wine. Wine leaves it here, as \??\Z:\home\name, or \??\unix\home\name without a drive for it.</summary>
    private static string Home() => Environment.GetEnvironmentVariable("WINEHOMEDIR") switch {
        { Length: > 5 } home when home[5] == ':' => home[4..],
        { Length: > 4 } home => @"\\?\" + home[4..],
        _ => @"Z:\",
    };

    private static bool IsOpen(string program) {
        var running = Process.GetProcessesByName(Path.GetFileNameWithoutExtension(program));
        foreach (var process in running) process.Dispose();
        return running.Length > 0;
    }

    // Only Wine's kernel32 has the first one.
    [DllImport("kernel32", CharSet = CharSet.Unicode, CallingConvention = CallingConvention.Cdecl)]
    private static extern nint wine_get_unix_file_name(string path);
    [DllImport("kernel32")]
    private static extern nint GetProcessHeap();
    [DllImport("kernel32")]
    private static extern bool HeapFree(nint heap, uint flags, nint memory);
}
