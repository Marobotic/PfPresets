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
/// FFLogs' own uploader, the Archon App or Archon App Lite: where it is. The player signs in there, and it does the
/// uploading. Nothing goes to FFLogs from here. See <see cref="ArchonHelper"/>.
/// </summary>
/// <remarks>
/// ONLY THE LITE ONE IS INSTALLED FROM HERE. The full one can be told what to upload when it starts, and Lite can't. But the
/// full one has Overwolf in it, which was found to write the game's command line, and the player's login with it, into a
/// plain file (hkalice.github.io, April 2026).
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

    // ------------------------------------------------------------- where it is

    /// <summary>The program, or null when it isn't there or, on a Mac, can't be started from here.</summary>
    public static string? Find(OSPlatform system) =>
        system == OSPlatform.Linux ? FindOnLinux(Home()) : system == OSPlatform.Windows ? FindInstalled() : null;

    /// <summary>Where it keeps its settings and its own log.</summary>
    public static string SettingsFolder(OSPlatform system) => system == OSPlatform.Windows
        ? Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData)
        : Path.Combine(Home(), ".config");

    /// <summary>The name of the one that is installed from here, of its program and of its folder in the settings.</summary>
    public const string Lite = "Archon App Lite";

    /// <summary>Lite before the full one, when both are there: it is the one all of this was made with.</summary>
    private static string? FindInstalled() => Installed().OrderByDescending(IsLite).FirstOrDefault();

    public static bool IsLite(string program) => Path.GetFileNameWithoutExtension(program) == Lite;

    private static IEnumerable<string> Installed() {
        foreach (var root in new[] { Registry.CurrentUser, Registry.LocalMachine }) {
            foreach (var place in new[] { @"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall", @"SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall" }) {
                using var installed = root.OpenSubKey(place);
                foreach (var name in installed?.GetSubKeyNames() ?? []) {
                    using var entry = installed!.OpenSubKey(name);
                    if (entry?.GetValue("DisplayName") is not string title || !title.StartsWith("Archon", StringComparison.OrdinalIgnoreCase)) continue;
                    var program = ProgramsOf(entry.GetValue("DisplayIcon") as string ?? "", entry.GetValue("UninstallString") as string ?? "").FirstOrDefault(File.Exists);
                    if (program is not null) yield return program;
                }
            }
        }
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
    /// <summary>The player's home folder outside Wine, as Wine has it.</summary>
    internal static string HomeFolder => Home();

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
