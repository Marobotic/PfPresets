using System.Text;
using NativeMeter.Combat;
using NativeMeter.Logs;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>Which log is being written, and when the numbers come from it instead of from the game.</summary>
public sealed class LogSourceTests : IDisposable {
    private readonly string dir = Directory.CreateDirectory(Path.Combine(Path.GetTempPath(), "nm-logs-" + Guid.NewGuid().ToString("N"))).FullName;

    public void Dispose() => Directory.Delete(dir, recursive: true);

    private static readonly DateTime T0 = new(2026, 12, 15, 20, 0, 0, DateTimeKind.Utc);
    private readonly LogOrGame source = new();
    private DateTime now = T0;
    private DateTime grew, acted;

    /// <summary>Lets time pass, a frame every tenth of a second, and gives what it was at the end.</summary>
    private bool For(double seconds, bool fighting = false, bool wanted = true, bool log = true, bool grows = true, bool acts = true) {
        for (var i = 0; i < seconds * 10; i++) {
            now = now.AddSeconds(0.1);
            if (log && grows) grew = now;
            if (log && grows && acts && fighting) acted = now;
            source.Decide(now, wanted, fighting, log ? (grew, acted) : null);
        }
        return source.UsesLog;
    }

    [Fact]
    public void TheLogIsUsedWhileItIsWrittenAndWanted() {
        Assert.False(For(60, wanted: false));
        Assert.False(For(60, log: false));
        Assert.True(For(1));
        Assert.True(For(300, fighting: true));
        Assert.True(For(60, grows: false)); // a quiet place: its writer still has it open
        Assert.True(For(4, fighting: true, grows: false)); // the pull reaches the log a moment later
        Assert.True(For(60, fighting: true));
        Assert.False(For(1, log: false));
    }

    [Fact]
    public void AFightStaysWithWhateverSawItBegin() {
        Assert.False(For(30, fighting: true, wanted: false));
        Assert.False(For(30, fighting: true)); // switched on, or ACT started, in the middle of one
        Assert.False(For(4)); // its last lines may still be on their way
        Assert.True(For(2));
        Assert.True(For(30, fighting: true));
        Assert.True(For(30, fighting: true, wanted: false)); // switched off in the middle of one
        Assert.False(For(1, wanted: false));
    }

    [Fact]
    public void ALogThatStopsInTheMiddleOfAFightIsLeftAtOnce() {
        For(10);
        Assert.True(For(30, fighting: true));
        Assert.False(For(6, fighting: true, grows: false)); // still open, but nothing comes
        Assert.False(For(30, fighting: true)); // it goes on, and so does the meter with this fight
        Assert.True(For(6));
        Assert.True(For(30, fighting: true));
        Assert.False(For(0.1, fighting: true, log: false)); // closed
        Assert.False(For(60, log: false));
        Assert.True(For(1, acts: false)); // the next one counts from its beginning
    }

    [Fact]
    public void ALogWithoutAnyActionsIsNoUse() {
        For(10);
        Assert.False(For(16, fighting: true, acts: false)); // ACT after a patch
        Assert.False(For(60, acts: false));
        Assert.False(For(60, fighting: true, acts: false)); // no second fight has to pay for it
        Assert.False(For(5, fighting: true)); // updated
        Assert.True(For(6));
    }

    [Fact]
    public void ALogThatIsOpenButNoLongerWrittenCostsOneFightItsStartAndNotEveryFight() {
        For(10);
        Assert.True(For(30, fighting: true));
        Assert.True(For(60, grows: false)); // IINACT is told to stop writing, and keeps the file open
        Assert.False(For(6, fighting: true, grows: false));
        Assert.False(For(60, grows: false));
        Assert.False(For(1, fighting: true, grows: false));
    }

    // ------------------------------------------------------------- files

    private WatchedLog Watch(bool keptOpen, out string path) {
        path = Path.Combine(dir, $"Network_30307_{(keptOpen ? "iinact" : "act")}.log");
        File.WriteAllText(path, new FakeLog().Start().ToString());
        return new WatchedLog(path, keptOpen);
    }

    private static ActLogReader NewReader() => new(id => new ZoneInfo(id, 0, ""), _ => 0, () => 0);

    [Fact]
    public void ALogThatGrowsIsBeingWritten() {
        using var log = Watch(keptOpen: false, out var path);
        log.Look(T0);
        Assert.False(log.IsGrowing(T0));
        File.AppendAllText(path, new FakeLog().Combat(true).ToString());
        log.Look(T0.AddSeconds(2));
        Assert.True(log.IsGrowing(T0.AddSeconds(2)));
        log.Look(T0.AddSeconds(9));
        Assert.True(log.IsGrowing(T0.AddSeconds(9)));
        log.Look(T0.AddSeconds(13));
        Assert.False(log.IsGrowing(T0.AddSeconds(13)));
    }

    [Fact]
    public void ALogThatIinactHoldsIsBeingWrittenHoweverQuietItIs() {
        using var log = Watch(keptOpen: true, out var path);
        log.Look(T0);
        Assert.False(log.IsGrowing(T0));

        using (var iinact = new FileStream(path, FileMode.Append, FileAccess.Write, FileShare.ReadWrite)) {
            iinact.Write("253|"u8);
            iinact.Flush();
            for (var s = 2; s < 600; s += 2) log.Look(T0.AddSeconds(s));
            Assert.Equal(iinact.Length, log.Length);
            Assert.True(log.IsGrowing(T0.AddSeconds(600)));
            Assert.True(log.Follow(NewReader)); // reading it doesn't get in its way
            iinact.Write("more"u8);
        }
        log.Look(T0.AddSeconds(602));
        log.Look(T0.AddSeconds(604));
        log.Look(T0.AddSeconds(605)); // closed, and seen without waiting for a pause that long
        Assert.False(log.IsGrowing(T0.AddSeconds(605)));
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void WhatWasWrittenWhileNobodyLookedSaysNothingAboutNow(bool keptOpen) {
        using var log = Watch(keptOpen, out var path);
        using (var writer = new FileStream(path, FileMode.Append, FileAccess.Write, FileShare.ReadWrite)) {
            log.Look(T0);
            Assert.Equal(keptOpen, log.IsGrowing(T0));
            writer.Write("more"u8);
        }
        var later = T0.AddMinutes(3); // the page is opened again, and IINACT or ACT is gone
        log.Look(later);
        Assert.False(log.IsGrowing(later));

        using var again = new FileStream(path, FileMode.Append, FileAccess.Write, FileShare.ReadWrite);
        again.Write("more"u8);
        again.Flush();
        log.Look(later.AddSeconds(2));
        Assert.True(log.IsGrowing(later.AddSeconds(2)));
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void ALogThatWasDeletedIsGoneEvenIfAnotherTakesItsName(bool another) {
        using var log = Watch(keptOpen: false, out var path);
        while (log.Follow(NewReader)) { }
        log.Look(T0);
        File.AppendAllText(path, new FakeLog().Combat(true).ToString());
        log.Look(T0.AddSeconds(2));
        Assert.True(log.IsGrowing(T0.AddSeconds(2)));

        File.Delete(path);
        if (another) File.WriteAllText(path, new FakeLog().Combat(true).ToString());
        log.Look(T0.AddSeconds(4));
        Assert.True(log.IsGone);
        Assert.False(log.IsGrowing(T0.AddSeconds(4)));
    }

    [Fact]
    public void AFollowedLogSaysHowFarItIs() {
        using var log = Watch(keptOpen: false, out var path);
        while (log.Follow(NewReader)) { }
        Assert.True(log.CaughtUp);
        Assert.True(log.Behind > TimeSpan.FromDays(1)); // a log of 15 December
        Assert.Equal(0x10FF0001u, log.Reader!.PlayerId);

        var line = new FakeLog { Now = DateTimeOffset.Now.AddSeconds(-90) }.Hit(FakeLog.Me, FakeLog.Boss, "3", "3E80000"); // this clock is a minute and a half ahead
        File.AppendAllText(path, line.ToString());
        while (log.Follow(NewReader)) { }
        Assert.InRange(log.Behind.TotalSeconds, 90, 100);
        Assert.InRange((DateTime.UtcNow - log.Acted).TotalSeconds, 0, 10);
    }

    // ------------------------------------------------------------- folders

    [Fact]
    public void TheFoldersAreActsIinactsAndTheChosenOne() {
        string Make(params string[] path) => Directory.CreateDirectory(Path.Combine([dir, .. path])).FullName;
        IReadOnlyList<(string, bool, bool)> All(string chosen) => LogFolders.All(chosen, Path.Combine(dir, "configs"), Path.Combine(dir, "roaming"), Path.Combine(dir, "documents"));

        Assert.Empty(All(""));
        var act = Make("roaming", "Advanced Combat Tracker", "FFXIVLogs");
        var iinact = Make("documents", "IINACT");
        Assert.Equal([(iinact, true, false), (act, false, false)], All(""));

        // IINACT keeps to its own setting only while that folder is there.
        Make("configs");
        var setting = Path.Combine(dir, "configs", "IINACT.json");
        File.WriteAllText(setting, """{"$type":"IINACT.Configuration, IINACT","LogFilePath":"C:\\gone\\logs"}""");
        Assert.Equal([(iinact, true, false), (act, false, false)], All(""));
        var set = Make("elsewhere");
        File.WriteAllText(setting, $$"""{"LogFilePath":{{System.Text.Json.JsonSerializer.Serialize(set)}},"Version":1}""");
        Assert.Equal([(set, true, false), (act, false, false)], All(""));
        File.WriteAllText(setting, "{ damaged");
        Assert.Equal([(iinact, true, false), (act, false, false)], All(""));

        var chosen = Make("chosen");
        Assert.Equal([(iinact, true, false), (act, false, false), (chosen, false, false)], All(chosen));
        Assert.Equal([(iinact, true, false), (act, false, false)], All(act + Path.DirectorySeparatorChar)); // the same folder twice
        Assert.Equal([(iinact, true, false), (act, false, false)], All(Path.Combine(dir, "gone")));

        // Ours is known as ours even when somebody chooses its folder.
        var ours = Make("configs", "PfPresets", "logs");
        Assert.Equal(ours, LogFolders.OurFolder(Path.Combine(dir, "configs", "PfPresets")));
        Assert.Equal([(ours, true, true), (iinact, true, false), (act, false, false)], All(ours));
    }

    /// <summary>Everything about uploading asks for <see cref="LogFile.Ours"/>, because of what <see cref="LogIdentity"/> says in such a log.</summary>
    [Fact]
    public void OurOwnLogsAreListedAndMarked() {
        var configs = Path.Combine(dir, "configs");
        var folder = LogFolders.OurFolder(Path.Combine(configs, "PfPresets"));
        using (var sink = new LogFileSink(folder)) new NetworkLog(sink).Header(DateTimeOffset.Now, 253, LogIdentity.Version);
        using var list = new LogList();
        var file = Assert.Single(list.Look(DateTime.UtcNow, "", configs), f => f.Path.StartsWith(folder));
        Assert.True(file.Ours);
        Assert.DoesNotContain(list.Look(DateTime.UtcNow, folder, configs, ours: false), f => f.Ours);
    }

    // ------------------------------------------------------------- FFLogs' uploader

    [Fact]
    public void ArchonIsTheProgramItsInstallerNames() {
        const string there = @"C:\Users\Me, Myself\AppData\Local\Programs\Archon App Lite\";
        Assert.Equal([there + "Archon App Lite.exe", there + "Archon App Lite.exe"],
            Archon.ProgramsOf(there + "Archon App Lite.exe,0", $"\"{there}Uninstall Archon App Lite.exe\" /currentuser"));
        Assert.Equal([there + "Archon App Lite.exe"], Archon.ProgramsOf(there + "uninstallerIcon.ico", $"\"{there}Uninstall Archon App Lite.exe\" /currentuser"));
        Assert.Empty(Archon.ProgramsOf("", ""));
        Assert.Empty(Archon.ProgramsOf("", "MsiExec.exe /X{0123}"));
    }

    [Fact]
    public void OnLinuxArchonIsTheNewestAppImageThePlayerHas() {
        Assert.Null(Archon.FindOnLinux(dir));
        string Put(string folder, string name, int days) {
            var path = Path.Combine(Directory.CreateDirectory(Path.Combine(dir, folder)).FullName, name);
            File.WriteAllText(path, "");
            File.SetLastWriteTimeUtc(path, T0.AddDays(days));
            return path;
        }
        Put("Downloads", "another-app.AppImage", 9);
        Assert.Null(Archon.FindOnLinux(dir));
        Put("Downloads", "archon-lite-v9.7.50.AppImage", 1);
        var newest = Put("Applications", "archon-lite-v9.7.55_0a1b.AppImage", 2);
        Assert.Equal(newest, Archon.FindOnLinux(dir));
    }

}
