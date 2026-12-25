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
/// FFLogs' own uploader, the Archon App or Archon App Lite: where it is, and what it understands when it starts. The player
/// signs in there, and it does the uploading. Nothing goes to FFLogs from here. See <see cref="ArchonHelper"/>.
/// </summary>
/// <remarks>
/// RPGLogs doesn't document the launch options; other tools use them (github.com/Danpiel/cr-sidekick). They count when
/// Archon starts and are ignored while it is open. It has one more operation, splitALog, but nobody has written down what
/// that takes, so it is not used.
/// </remarks>
public static class Archon {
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
        // The run may have begun before the app did: without the second one it would only send what comes after that.
        ? ["--operation-name", "liveLog", "--directory-path", path, "--include-entire-file-in-report", "true", "--enable-real-time-uploading", "true"]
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

    /// <summary>Whether it is open. On Linux that can't be seen from inside Wine.</summary>
    public static bool IsRunning(OSPlatform system) => system == OSPlatform.Windows && Find(system) is { } program && IsOpen(program);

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
