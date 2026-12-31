using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Runtime.ExceptionServices;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;

namespace NativeMeter.Logs;

/// <summary>
/// Windows: the Archon App on a desktop of its own, what xvfb is for it on Linux. Nothing of it can come up over the game,
/// take the keyboard or move the mouse, and its file window opens there too. Its buttons are found by their names, through
/// what it tells screen readers, and never by their place. The one time it is opened on the player's own desktop is for
/// signing in. It goes when this process does, however that ends.
/// </summary>
public sealed class ArchonDesktop : IDisposable {
    private const string Name = "pf-analysis-archon";
    // Told to screen readers from the start, and not slowed down for being out of sight.
    private const string Readable = "--force-renderer-accessibility", Switches = Readable + " --disable-renderer-backgrounding --disable-backgrounding-occluded-windows --disable-features=CalculateNativeWinOcclusion";
    private const int PushButton = 0x2B, Unavailable = 0x1, FileBox = 0x47C, FolderBox = 0x480;
    private static readonly TimeSpan Patience = TimeSpan.FromSeconds(12), Look = TimeSpan.FromMilliseconds(150);

    private readonly object gate = new();
    private nint desktop, job;
    private Process? app;
    private bool shown;

    /// <summary>Whether the one opened here is there.</summary>
    public bool IsOpen {
        get {
            lock (gate) return app is { HasExited: false };
        }
    }

    public DateTime OpenedUtc { get; private set; }

    /// <summary>Why the last thing asked of it failed, for the player.</summary>
    public string Why { get; private set; } = string.Empty;

    /// <summary>How the one opened here ended by itself. Null when it didn't.</summary>
    public string? Ended {
        get {
            lock (gate) return app is { HasExited: true } ? UploadErrors.Closed(app.ExitCode) : null;
        }
    }

    /// <summary>It is on the player's desktop.</summary>
    public bool IsShown => IsOpen && shown;

    /// <summary>Opens it out of sight, or on the player's own desktop to sign in. Throws <see cref="Win32Exception"/>.</summary>
    public void Open(string program, bool show) {
        lock (gate) {
            if (app is { HasExited: false }) return;
            app?.Dispose();
            app = null;
            Make();
            if (job == 0) job = NewJob();
            var start = new StartupInfo { Size = Marshal.SizeOf<StartupInfo>(), Desktop = show ? null : Name };
            if (!CreateProcess(program, new StringBuilder($"\"{program}\" {(show ? Readable : Switches)}"), 0, 0, false, Suspended, 0, Path.GetDirectoryName(program), ref start, out var made)) throw new Win32Exception();
            try {
                app = Process.GetProcessById(made.Id);
                _ = app.SafeHandle; // its number may be another's one day
                AssignProcessToJobObject(job, made.Process);
                ResumeThread(made.Thread);
            } finally {
                CloseHandle(made.Thread);
                CloseHandle(made.Process);
            }
            (shown, OpenedUtc, setups) = (show, DateTime.UtcNow, 0);
        }
    }

    /// <summary>The desktop, or the one that is there already.</summary>
    private void Make() {
        lock (gate)
            if (desktop == 0 && (desktop = CreateDesktop(Name, 0, 0, 0, GenericAll, 0)) == 0) throw new Win32Exception();
    }

    /// <summary>Has it close itself, and ends it when it doesn't.</summary>
    public async Task Close() {
        Process? going;
        lock (gate) (going, app) = (app, null);
        if (going is null) return;
        using (going) {
            if (going.HasExited) return;
            if (shown) CloseWindows(going.Id, 0);
            else On(() => CloseWindows(going.Id, desktop));
            using var time = new CancellationTokenSource(TimeSpan.FromSeconds(3));
            try {
                await going.WaitForExitAsync(time.Token);
            } catch (OperationCanceledException) {
                going.Kill(entireProcessTree: true);
            }
        }
    }

    /// <summary>Brings the one on the player's desktop to the front. The game is there now, so Windows allows it.</summary>
    public void Focus() {
        lock (gate) {
            if (!shown || app is not { HasExited: false }) return;
            EachWindow(0, w => {
                GetWindowThreadProcessId(w, out var owner);
                if (owner != app.Id || !IsWindowVisible(w) || ClassOf(w) != "Chrome_WidgetWin_1") return;
                if (IsIconic(w)) ShowWindow(w, 9); // as it was
                SetForegroundWindow(w);
            });
        }
    }

    /// <summary>
    /// Closes one that was opened by somebody else, the player or another game client's plugin: the app is only there once.
    /// False when it can't be, or when that other plugin has a run going up. What the player does in it is asked before.
    /// </summary>
    public async Task<bool> CloseOthers(string program) {
        var others = Process.GetProcessesByName(Path.GetFileNameWithoutExtension(program));
        try {
            if (others.Length == 0) return true;
            Make();
            if (On(() => Page() is var page && (Button(page, "Stop") ?? Button(page, "Cancel")) is not null)) {
                Why = "Another game client is uploading a log with Archon.";
                return false;
            }
            foreach (var other in others) {
                CloseWindows(other.Id, 0);
                On(() => CloseWindows(other.Id, desktop));
            }
            using var time = new CancellationTokenSource(TimeSpan.FromSeconds(6));
            try {
                foreach (var other in others) await other.WaitForExitAsync(time.Token);
            } catch (OperationCanceledException) {
                foreach (var other in others) other.Kill(entireProcessTree: true); // it only went to the tray
            }
            return true;
        } catch (Exception ex) when (ex is Win32Exception or InvalidOperationException) {
            Why = $"The open Archon can't be closed. {UploadErrors.Of(ex)}";
            return false;
        } finally {
            foreach (var other in others) other.Dispose();
        }
    }

    private static void CloseWindows(int process, nint desk) =>
        EachWindow(desk, w => {
            GetWindowThreadProcessId(w, out var owner);
            if (owner == process && IsWindowVisible(w)) PostMessage(w, WmClose, 0, 0);
        });

    // ------------------------------------------------------------- its page

    /// <summary>Gives it a file to upload, or a folder to send live, and has it begin.</summary>
    /// <returns>
    /// "ok"; "busy" when it is at another run; "login" when it asks for one; "signin" when its page has no place for a log for
    /// another reason; "nodialog" when the file didn't get into it.
    /// </returns>
    public string Give(string path, bool live, CancellationToken stop) => On(() => {
        var tab = live ? "Live Log" : "Upload a Log";
        for (var until = DateTime.UtcNow + Patience; ; Pause(stop)) {
            var page = Page();
            if (Button(page, "Stop") is not null) {
                Why = "Archon is already uploading another log.";
                return "busy";
            }
            if (Button(page, "Done") is { } done) Press(done); // the one before
            else if (Button(page, tab) is not null && Button(page, "Choose") is not null) break;
            else if (PageOf(page) == ArchonPage.Login && Settled) {
                Why = "Archon shows the FFLogs login page: nobody is logged in.";
                return "login";
            } else if (SetUp(page, stop)) until = DateTime.UtcNow + Patience;
            if (DateTime.UtcNow > until) {
                var signin = Button(page, tab) is null;
                Why = Missing(signin ? tab : "Choose", page, Patience);
                return signin ? "signin" : "busy";
            }
        }
        for (var turn = 0; turn < 2; turn++) {
            if (Button(Page(), tab) is { } there) Press(there);
            // The other page stays for a moment, and its button opens the wrong window.
            for (var until = DateTime.UtcNow + Look * 20; DateTime.UtcNow < until && Page().Any(p => p.Name.StartsWith("Choose the directory", StringComparison.Ordinal)) != live;) Pause(stop);
            Pause(stop, 2);
            // It remembers the last folder, and its window for that doesn't take the one it is in already.
            if (!Has(Page(), path)) {
                var choices = Page();
                if (Button(choices, "Choose") is not { } choose) {
                    Why = Missing("Choose", choices, Look * 20);
                    continue;
                }
                Press(choose);
                if (!Pick(path, live, stop)) continue;
            }
            // Only when it says itself that it has the right one, and can begin.
            for (var until = DateTime.UtcNow + Patience; DateTime.UtcNow < until; Pause(stop)) {
                var page = Page();
                if (!Has(page, path) || Button(page, "Go!") is not { } go) continue;
                Press(go);
                return "ok";
            }
            var last = Page();
            Why = Has(last, path) ? Missing("Go!", last, Patience) : $"Archon still shows no selected log after {Patience.TotalSeconds:0} seconds: {Path.GetFileName(path)}";
        }
        return "nodialog";
    });

    /// <summary>
    /// Has it ready for a log, or for the player to log in: a new one asks two things before that, and it may be set to another
    /// game.
    /// </summary>
    /// <returns>"ok" when somebody is logged in; "login" when that is what is missing; "signin" when it shows neither.</returns>
    public string Prepare(CancellationToken stop) => On(() => {
        var picked = false;
        for (var until = DateTime.UtcNow + Patience; ; Pause(stop)) {
            var page = Page();
            switch (PageOf(page)) {
                // Logged in, but maybe for another game. Picking the one that is chosen already does nothing.
                case ArchonPage.Ready when !picked && GameOn(page) is { } game:
                    picked = true;
                    Press(game);
                    Pause(stop, 10);
                    continue;
                case ArchonPage.Ready: return "ok";
                case ArchonPage.Login when Settled: return "login";
                case ArchonPage.Login: continue;
            }
            if (SetUp(page, stop)) until = DateTime.UtcNow + Patience;
            if (DateTime.UtcNow <= until) continue;
            Why = Missing(ArchonPages.LogIn, page, Patience);
            return "signin";
        }
    });

    /// <summary>It logs in by itself in the first seconds, and may show the login page until then.</summary>
    private bool Settled => DateTime.UtcNow - OpenedUtc > TimeSpan.FromSeconds(6);

    /// <summary>What it shows right now, also on the player's desktop.</summary>
    public ArchonPage Shows() {
        try {
            return On(() => PageOf(Page()));
        } catch (Exception ex) when (ex is Win32Exception or COMException or InvalidOperationException) {
            return ArchonPage.Unknown; // it is just closing
        }
    }

    /// <summary>Answers what a new one asks, and picks the game. False when there was nothing of that on the page, or it was done too often.</summary>
    private bool SetUp(List<Part> page, CancellationToken stop) {
        if (setups >= 8) return false; // it doesn't do what it is told
        switch (PageOf(page)) {
            case ArchonPage.PickGame or ArchonPage.OtherGame when GameOn(page) is { } game:
                Press(game);
                Pause(stop, 3);
                if (Button(Page(), ArchonPages.Next) is { } next) Press(next);
                break;
            case ArchonPage.PickLanguage when Button(page, ArchonPages.Save) is { } save:
                Press(save);
                break;
            default: return false;
        }
        setups++;
        Pause(stop, 5); // the next page comes a moment later
        return true;
    }
    private int setups;

    /// <summary>The button for FFXIV, if it can be pressed.</summary>
    private static Part? GameOn(List<Part> page) {
        foreach (var part in page)
            if (part.Role == PushButton && (part.State & Unavailable) == 0 && part.Name.StartsWith(ArchonPages.Game, StringComparison.Ordinal)) return part;
        return null;
    }

    private static ArchonPage PageOf(List<Part> page) =>
        ArchonPages.Of([.. page.Where(p => p.Role == PushButton && p.Name.Length > 0).Select(p => (p.Name, (p.State & Unavailable) == 0))]);

    /// <summary>Ends a live log. False when it has no button for that.</summary>
    public bool Stop() => On(() => {
        if (Button(Page(), "Stop") is not { } stop) return false;
        Press(stop);
        return true;
    });

    /// <summary>Fills in its file window. False when that didn't come, or was the one for the other kind.</summary>
    private bool Pick(string path, bool live, CancellationToken stop) {
        nint window = 0;
        for (var until = DateTime.UtcNow + Patience; window == 0; Pause(stop)) {
            if (DateTime.UtcNow > until) {
                Why = $"Archon opened no file window {Patience.TotalSeconds:0} seconds after the click on \"Choose\".";
                return false;
            }
            EachWindow(desktop, w => {
                if (IsWindowVisible(w) && ClassOf(w) == "#32770") window = w;
            });
        }
        // The place for the name comes a moment after the window.
        nint box = 0;
        for (var until = DateTime.UtcNow + Look * 20; box == 0 && DateTime.UtcNow < until; Thread.Sleep(Look)) box = BoxOf(window, live);
        if (box != 0) SendMessageTimeout(box, WmSetText, 0, path, 0x2, 3000, out _);
        // The one for a folder may first go into it, and takes it the second time.
        for (var press = 0; press < 3; press++) {
            var ok = box != 0 && press < 2;
            Thread.Sleep(Look);
            PostMessage(window, WmCommand, ok ? Ok : Cancel, 0);
            for (var until = DateTime.UtcNow + Look * 10; DateTime.UtcNow < until; Thread.Sleep(Look))
                if (!IsWindowVisible(window)) {
                    if (!ok) Why = Refused();
                    return ok;
                }
        }
        Why = Refused();
        return false;

        string Refused() => box == 0 ? "Archon's file window shows no field for the path." : $"Archon's file window rejected the path of {Path.GetFileName(path)}.";
    }

    private static void Pause(CancellationToken stop, int looks = 1) {
        if (stop.WaitHandle.WaitOne(Look * looks)) throw new OperationCanceledException(stop);
    }

    private static nint BoxOf(nint window, bool live) {
        nint found = 0;
        EnumChildWindows(window, (w, _) => {
            if (ClassOf(w) != "Edit") return true;
            // For a folder it is a box of its own, for a file it is in a list of the last ones.
            var of = w;
            while (!live && of != 0 && of != window && GetDlgCtrlID(of) != FileBox) of = GetParent(of);
            if (GetDlgCtrlID(of) == (live ? FolderBox : FileBox)) found = w;
            return found == 0;
        }, 0);
        return found;
    }

    private static bool Has(List<Part> page, string path) => page.Any(p => p.Value.Equals(path, StringComparison.OrdinalIgnoreCase));

    /// <summary>The button with this name that can be pressed. "Choose..." and the like are found by their first word.</summary>
    private static Part? Button(List<Part> page, string name) {
        foreach (var part in page)
            if (part.Role == PushButton && (part.State & Unavailable) == 0 && (part.Name == name || (name is "Choose" or "Stop" && part.Name.StartsWith(name, StringComparison.Ordinal)))) return part;
        return null;
    }

    private string Missing(string name, List<Part> page, TimeSpan waited) => UploadErrors.NoButton(name, Window() != 0, pageError,
        [.. page.Where(p => p.Role == PushButton && p.Name.Length > 0).Select(p => (p.State & Unavailable) == 0 ? p.Name : $"{p.Name} (greyed out)").Distinct()], waited);

    private static void Press(Part button) => button.Of.accDoDefaultAction(button.Child);

    private readonly record struct Part(IAccessible Of, object Child, int Role, string Name, string Value, int State);

    private nint Window() {
        nint found = 0;
        // Out of sight there is nothing but it. On the player's desktop there are browsers with the same windows.
        var id = shown ? app?.Id ?? 0 : 0;
        EachWindow(shown ? 0 : desktop, w => {
            if (found != 0 || !IsWindowVisible(w) || ClassOf(w) != "Chrome_WidgetWin_1") return;
            GetWindowThreadProcessId(w, out var owner);
            if (id == 0 || owner == id) found = w;
        });
        return found;
    }

    private int pageError; // what Windows returned when the page was last read

    private List<Part> Page() {
        pageError = 0;
        var window = Window();
        if (window == 0) return [];
        // The page is in a window inside of it.
        var page = FindWindowEx(window, 0, "Chrome_RenderWidgetHostHWND", null);
        var id = typeof(IAccessible).GUID;
        pageError = AccessibleObjectFromWindow(page != 0 ? page : window, ClientArea, ref id, out var root);
        if (pageError != 0 || root is null) return [];
        var parts = new List<Part>();
        Walk(root, 0, parts);
        return parts;
    }

    // What is written in its fields is only read out of sight, where the path of the log is. On the player's desktop somebody
    // types a password there.
    private void Walk(IAccessible of, int depth, List<Part> parts) {
        if (depth > 60 || parts.Count > 4000) return;
        parts.Add(Read(of, 0));
        if (of.get_accChildCount(out var count) != 0 || count <= 0) return;
        var children = new object[count];
        if (AccessibleChildren(of, 0, count, children, out var got) < 0) return;
        for (var i = 0; i < got; i++) {
            if (children[i] is IAccessible child) Walk(child, depth + 1, parts);
            else if (children[i] is int number) parts.Add(Read(of, number));
        }
    }

    private Part Read(IAccessible of, object child) {
        of.get_accName(child, out var name);
        string? value = null;
        if (!shown) of.get_accValue(child, out value);
        of.get_accRole(child, out var role);
        of.get_accState(child, out var state);
        return new(of, child, role as int? ?? 0, name?.Trim() ?? "", value ?? "", state as int? ?? 0);
    }

    /// <summary>Runs this on a thread of the desktop it is on: only from there can its windows be reached.</summary>
    private T On<T>(Func<T> what) {
        T result = default!;
        Exception? error = null;
        var thread = new Thread(() => {
            try {
                if (!IsShown && !SetThreadDesktop(desktop)) throw new Win32Exception();
                result = what();
            } catch (Exception ex) {
                error = ex;
            }
        }) { IsBackground = true, Name = "PF Analysis uploader" };
        thread.SetApartmentState(ApartmentState.MTA);
        thread.Start();
        thread.Join();
        if (error is not null) ExceptionDispatchInfo.Throw(error);
        return result;
    }

    private void On(Action what) => On(() => {
        what();
        return 0;
    });

    public void Dispose() {
        lock (gate) {
            app?.Dispose();
            app = null;
            if (job != 0) CloseHandle(job); // ends what is still there
            if (desktop != 0) CloseDesktop(desktop);
            job = desktop = 0;
        }
    }

    // ------------------------------------------------------------- Windows

    /// <summary>
    /// Whatever is in it ends when its last handle goes, and that one is this process's. What the app starts itself is not in
    /// it: its other processes go with it, and an installer that brings it up to date must not be cut off.
    /// </summary>
    private static nint NewJob() {
        var made = CreateJobObject(0, 0);
        var limits = new JobLimits { Flags = 0x2000 | 0x1000 }; // kill on close, silent breakaway
        if (made == 0 || !SetInformationJobObject(made, 9, ref limits, Marshal.SizeOf<JobLimits>())) throw new Win32Exception();
        return made;
    }

    private static void EachWindow(nint desk, Action<nint> each) => EnumDesktopWindows(desk, (w, _) => {
        each(w);
        return true;
    }, 0);

    private static string ClassOf(nint window) {
        var text = new StringBuilder(100);
        GetClassName(window, text, text.Capacity);
        return text.ToString();
    }

    private static string TitleOf(nint window) {
        var text = new StringBuilder(200);
        GetWindowText(window, text, text.Capacity);
        return text.ToString();
    }

    private const uint GenericAll = 0x10000000, Suspended = 0x4, WmClose = 0x10, WmSetText = 0xC, WmCommand = 0x111, ClientArea = 0xFFFFFFFC;
    private const int Ok = 1, Cancel = 2;

    private delegate bool Each(nint window, nint with);

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct StartupInfo {
        public int Size;
        public string? Reserved, Desktop, Title;
        public int X, Y, XSize, YSize, XChars, YChars, Fill, Flags;
        public short Show, Reserved2;
        public nint Reserved3, Input, Output, Error;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct Made {
        public nint Process, Thread;
        public int Id, ThreadId;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct JobLimits {
        public long ProcessTime, JobTime;
        public uint Flags;
        public nuint MinSet, MaxSet;
        public uint Processes;
        public nuint Affinity;
        public uint Priority, Scheduling;
        public ulong Io1, Io2, Io3, Io4, Io5, Io6;
        public nuint ProcessMemory, JobMemory, PeakProcess, PeakJob;
    }

    [ComImport, Guid("618736E0-3C3D-11CF-810C-00AA00389B71"), InterfaceType(ComInterfaceType.InterfaceIsDual)]
    private interface IAccessible {
        [PreserveSig] int get_accParent([MarshalAs(UnmanagedType.IDispatch)] out object? parent);
        [PreserveSig] int get_accChildCount(out int count);
        [PreserveSig] int get_accChild([MarshalAs(UnmanagedType.Struct)] object child, [MarshalAs(UnmanagedType.IDispatch)] out object? found);
        [PreserveSig] int get_accName([MarshalAs(UnmanagedType.Struct)] object child, [MarshalAs(UnmanagedType.BStr)] out string? name);
        [PreserveSig] int get_accValue([MarshalAs(UnmanagedType.Struct)] object child, [MarshalAs(UnmanagedType.BStr)] out string? value);
        [PreserveSig] int get_accDescription([MarshalAs(UnmanagedType.Struct)] object child, [MarshalAs(UnmanagedType.BStr)] out string? text);
        [PreserveSig] int get_accRole([MarshalAs(UnmanagedType.Struct)] object child, [MarshalAs(UnmanagedType.Struct)] out object? role);
        [PreserveSig] int get_accState([MarshalAs(UnmanagedType.Struct)] object child, [MarshalAs(UnmanagedType.Struct)] out object? state);
        [PreserveSig] int get_accHelp([MarshalAs(UnmanagedType.Struct)] object child, [MarshalAs(UnmanagedType.BStr)] out string? text);
        [PreserveSig] int get_accHelpTopic([MarshalAs(UnmanagedType.BStr)] out string? file, [MarshalAs(UnmanagedType.Struct)] object child, out int topic);
        [PreserveSig] int get_accKeyboardShortcut([MarshalAs(UnmanagedType.Struct)] object child, [MarshalAs(UnmanagedType.BStr)] out string? text);
        [PreserveSig] int get_accFocus([MarshalAs(UnmanagedType.Struct)] out object? child);
        [PreserveSig] int get_accSelection([MarshalAs(UnmanagedType.Struct)] out object? children);
        [PreserveSig] int get_accDefaultAction([MarshalAs(UnmanagedType.Struct)] object child, [MarshalAs(UnmanagedType.BStr)] out string? text);
        [PreserveSig] int accSelect(int flags, [MarshalAs(UnmanagedType.Struct)] object child);
        [PreserveSig] int accLocation(out int left, out int top, out int width, out int height, [MarshalAs(UnmanagedType.Struct)] object child);
        [PreserveSig] int accNavigate(int direction, [MarshalAs(UnmanagedType.Struct)] object start, [MarshalAs(UnmanagedType.Struct)] out object? end);
        [PreserveSig] int accHitTest(int left, int top, [MarshalAs(UnmanagedType.Struct)] out object? child);
        [PreserveSig] int accDoDefaultAction([MarshalAs(UnmanagedType.Struct)] object child);
    }

    [DllImport("oleacc")] private static extern int AccessibleObjectFromWindow(nint window, uint part, ref Guid id, [MarshalAs(UnmanagedType.Interface)] out IAccessible? found);
    [DllImport("oleacc")] private static extern int AccessibleChildren(IAccessible of, int from, int count, [Out, MarshalAs(UnmanagedType.LPArray, ArraySubType = UnmanagedType.Struct, SizeParamIndex = 2)] object[] children, out int got);
    [DllImport("user32", SetLastError = true, CharSet = CharSet.Unicode)] private static extern nint CreateDesktop(string name, nint device, nint mode, uint flags, uint access, nint security);
    [DllImport("user32")] private static extern bool CloseDesktop(nint desktop);
    [DllImport("user32", SetLastError = true)] private static extern bool SetThreadDesktop(nint desktop);
    [DllImport("user32")] private static extern bool EnumDesktopWindows(nint desktop, Each each, nint with);
    [DllImport("user32")] private static extern bool IsWindowVisible(nint window);
    [DllImport("user32")] private static extern bool IsIconic(nint window);
    [DllImport("user32")] private static extern bool ShowWindow(nint window, int how);
    [DllImport("user32")] private static extern bool SetForegroundWindow(nint window);
    [DllImport("user32")] private static extern uint GetWindowThreadProcessId(nint window, out uint process);
    [DllImport("user32", CharSet = CharSet.Unicode)] private static extern int GetClassName(nint window, StringBuilder text, int room);
    [DllImport("user32", CharSet = CharSet.Unicode)] private static extern int GetWindowText(nint window, StringBuilder text, int room);
    [DllImport("user32", CharSet = CharSet.Unicode)] private static extern nint FindWindowEx(nint parent, nint after, string? type, string? title);
    [DllImport("user32")] private static extern bool EnumChildWindows(nint window, Each each, nint with);
    [DllImport("user32")] private static extern int GetDlgCtrlID(nint window);
    [DllImport("user32")] private static extern nint GetParent(nint window);
    [DllImport("user32", CharSet = CharSet.Unicode)] private static extern nint SendMessageTimeout(nint window, uint message, nint w, string l, uint how, uint time, out nint result);
    [DllImport("user32", CharSet = CharSet.Unicode)] private static extern bool PostMessage(nint window, uint message, nint w, nint l);
    [DllImport("kernel32", SetLastError = true, CharSet = CharSet.Unicode)] private static extern bool CreateProcess(string program, StringBuilder line, nint a, nint b, bool inherit, uint flags, nint environment, string? folder, ref StartupInfo start, out Made made);
    [DllImport("kernel32")] private static extern uint ResumeThread(nint thread);
    [DllImport("kernel32")] private static extern bool CloseHandle(nint handle);
    [DllImport("kernel32", SetLastError = true)] private static extern nint CreateJobObject(nint security, nint name);
    [DllImport("kernel32", SetLastError = true)] private static extern bool SetInformationJobObject(nint job, int kind, ref JobLimits limits, int size);
    [DllImport("kernel32")] private static extern bool AssignProcessToJobObject(nint job, nint process);
}
