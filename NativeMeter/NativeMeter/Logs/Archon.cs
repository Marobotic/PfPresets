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
/// FFLogs' own uploader, the Archon App or Archon App Lite. This starts it on a log and no more: the player signs in
/// there, and it does the uploading. Nothing goes to FFLogs from here.
/// </summary>
/// <remarks>
/// RPGLogs doesn't document the launch options; other tools use them (github.com/Danpiel/cr-sidekick). They count when
/// Archon starts and are ignored while it is open. So whoever presses the button also gets the path, to choose it there.
/// </remarks>
public static class Archon {
    private const string DownloadPage = "https://github.com/RPGLogs/Uploaders-archon-lite/releases/latest";

    /// <param name="path">The log to upload, or the folder to follow: Archon takes a folder for the log being written.</param>
    /// <param name="system">What runs the game: Windows, or the system around Wine. Archon is a program of that one.</param>
    /// <returns>What came of it, for the player.</returns>
    public static string Start(string path, bool live, OSPlatform system, Action<string> openPage) {
        var linux = system == OSPlatform.Linux;
        var there = $"choose {(live ? "Live Log" : "Upload a Log")} there and paste the path. It is copied";
        // shortcut: on a Mac the player opens it. Starting it from Wine would be the same as on Linux, once somebody can try it.
        if (system == OSPlatform.OSX) return $"Open Archon, {there}.";

        var program = linux ? FindOnLinux(Home()) : FindInstalled();
        if (program is null) {
            openPage(DownloadPage);
            return "FFLogs' own uploader, Archon App Lite, " + (linux
                ? "is not in your Downloads or Applications folder. Its download page is open in your browser now: get the AppImage, allow it to run as a program, sign in there, then press this again."
                : "is not installed. Its download page is open in your browser now: install it, sign in there, then press this again.");
        }
        if (!linux && IsOpen(program)) return $"Archon is open already, and only takes a log when it starts. {char.ToUpperInvariant(there[0])}{there[1..]}.";

        var start = new ProcessStartInfo(program) { WorkingDirectory = Path.GetDirectoryName(program) };
        foreach (var option in Options(linux ? OutsideWine(path) : path, live)) start.ArgumentList.Add(option);
        try {
            Process.Start(start)?.Dispose(); // null for a program outside Wine: it runs, but Wine has no process for it
        } catch (Win32Exception) {
            return $"Archon could not be started from the game. Open it yourself, {there}.";
        }
        return $"Archon is starting. If it doesn't begin by itself, {there}.";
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
