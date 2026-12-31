using System.Security.Cryptography;
using System.Text;
using NativeMeter.Logs;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>Which fights are in a log, and a file with some of its duties in which nothing but the rest is missing.</summary>
public sealed class FfLogsTests : IDisposable {
    private readonly string dir = Directory.CreateDirectory(Path.Combine(Path.GetTempPath(), "nm-fflogs-" + Guid.NewGuid().ToString("N"))).FullName;

    public void Dispose() => Directory.Delete(dir, recursive: true);

    /// <summary>What a program writes when it starts: two lines about its settings, its version, what else will be in the log.</summary>
    private static FakeLog Session(FakeLog log) => log
        .Line(249, "Selected Language ID: English").Line(249, "Selected Process ID: 0")
        .Line(253, "FFXIV_ACT_Plugin Version: 3.0.3.7 (0123456789ABCDEF)").Line(256, "260", "OverlayPlugin", "InCombat", "1").Line(250, "Detected Process ID: 1").Line(256, "261", "OverlayPlugin", "CombatantMemory", "1");

    private static FakeLog Pull(FakeLog log, string boss = FakeLog.Boss, double seconds = 30) => log.After(5)
        .Hit(FakeLog.Me, boss, "3", "3E80000").After(0.8).Combat(true).After(seconds - 0.8).Hit(FakeLog.Me, boss, "3", "3E80000");

    /// <summary>Two sessions: a duty with two pulls, a city, another duty; and after ACT was started again the first one once more.</summary>
    private static FakeLog Evening() {
        var log = Session(new FakeLog()).Line(39, "something else before the first zone").Start("553");
        Pull(log).Wipe();
        Pull(log, seconds: 60).Director("40000003").Combat(false).After(20);
        log.Start("81").After(300).Start("554").Line(249, "Parse Filter: Party");
        Pull(log, FakeLog.Add, seconds: 45).Wipe();
        Session(log.After(60)).Start("553");
        return Pull(log, seconds: 90).Wipe();
    }

    private static bool IsRestart(string line) => line.StartsWith("01|") || line.StartsWith("253|");
    private static string Hash(string text, int number) => Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(text + number)))[..16];

    /// <summary>The checksums ACT would have written, and the numbers in them.</summary>
    private static string[] Signed(FakeLog log) {
        var lines = log.ToString().Split("\r\n")[..^1];
        for (var (i, number) = (0, 0); i < lines.Length; i++) {
            var newProcess = lines[i].StartsWith("249|") && lines.ElementAtOrDefault(i + 2)?.StartsWith("253|") == true;
            number = IsRestart(lines[i]) || newProcess ? 1 : number + 1;
            var text = lines[i][..(lines[i].LastIndexOf('|') + 1)];
            lines[i] = text + Hash(text, number);
        }
        return lines;
    }

    /// <summary>Not the code that wrote the file: the numbers are counted here from its first line on, as FFLogs has to.</summary>
    private static void EveryChecksumHolds(string[] lines) {
        for (var (i, number) = (0, 0); i < lines.Length; i++) {
            number = IsRestart(lines[i]) ? 1 : number + 1;
            var bar = lines[i].LastIndexOf('|') + 1;
            Assert.True(lines[i][bar..] == Hash(lines[i][..bar], number), $"line {i + 1}: {lines[i]}");
        }
    }

    private string Write(IEnumerable<string> lines) {
        var path = Path.Combine(dir, "Network_30307_20261215.log");
        File.WriteAllText(path, string.Concat(lines.Select(l => l + "\r\n")));
        return path;
    }

    private static List<LogDuty> Find(string path, bool growing = false) => LogFights.Find(path, growing, _ => { }, default);

    private string[]? Cut(string log, params LogDuty[] duties) {
        var file = Path.Combine(dir, "cut.log");
        if (!LogCut.Write(log, duties, file, default)) {
            Assert.Equal([log], Directory.GetFiles(dir));
            return null;
        }
        var text = File.ReadAllText(file);
        Assert.EndsWith("\r\n", text);
        return text.Split("\r\n")[..^1];
    }

    [Fact]
    public void TheDutiesOfALogAndTheirFights() {
        var duties = Find(Write(Signed(Evening())));
        Assert.Equal(["Some Duty", "Some Duty", "Some Duty"], duties.Select(d => d.Name)); // the name is the log's own
        Assert.Equal([("Striking Dummy", "Wiped", 30), ("Striking Dummy", "Cleared", 60)], duties[0].Fights.Select(f => (f.Boss, f.Result, (int)Math.Round(f.Seconds))));
        Assert.Equal([("Little Dummy", "Wiped", 45)], duties[1].Fights.Select(f => (f.Boss, f.Result, (int)Math.Round(f.Seconds))));
        Assert.Equal(new DateTime(2026, 12, 15, 20, 0, 5, DateTimeKind.Utc), duties[0].Fights[0].StartUtc);
        Assert.Equal(duties[0].Header, duties[1].Header);
        Assert.NotEqual(duties[0].Header, duties[2].Header);
    }

    [Fact]
    public void AFightThatIsStillGoingOnAndASingleBlowAreNotListed() {
        var log = Session(new FakeLog()).Start().Combat(false).Hit(FakeLog.Me, FakeLog.Add, "3", "3E80000").After(40);
        var path = Write(Signed(Pull(Pull(log).Wipe())));
        Assert.Single(Assert.Single(Find(path, growing: true)).Fights);
        Assert.Equal(["Wiped", "Ended"], Assert.Single(Find(path)).Fights.Select(f => f.Result));
    }

    [Fact]
    public void AFileWithOneDutyHasItsLinesAndTheHeaderExactlyAsTheyAre() {
        var lines = Signed(Evening());
        var path = Write(lines);
        var duties = Find(path);

        var zones = lines.Index().Where(l => l.Item.StartsWith("01|")).Select(l => l.Index).ToArray();
        string[] header = lines[2..6];
        Assert.StartsWith("253|", header[0]);
        Assert.Equal([.. header, .. lines[zones[2]..(zones[3] - 6)]], Cut(path, duties[1])!);

        foreach (var duty in duties) EveryChecksumHolds(Cut(path, duty)!);
    }

    /// <summary>The order of a real log of IINACT 2.10.4.1: its version first, and the list of line types only in the first zone.</summary>
    private static FakeLog Iinact(FakeLog log) => log
        .Line(253, "This is IINACT 2.10.4.1 (API 1.6.0) based on FFXIV_ACT_Plugin 3.0.3.7").Line(249, "Selected Language ID: English").Line(249, "Selected Process ID: 0")
        .Line(251, "Found Signature [PartyList]").Line(251, "Found Signature [Player]").Line(250, "Detected Process ID: 1")
        .Start("81").Line(256, "256", "OverlayPlugin", "RegisterLogLine", "1").Line(256, "260", "OverlayPlugin", "InCombat", "1").Combat(false).After(60);

    [Fact]
    public void ALogOfIinactIsSeparatedWithItsWholeHeaderToo() {
        var log = Iinact(new FakeLog()).Start("553");
        Pull(log).Wipe();
        Iinact(log.After(30)).Start("554");
        var lines = Signed(Pull(log, FakeLog.Add).Wipe());
        var path = Write(lines);
        var duties = Find(path);
        Assert.Equal(["Striking Dummy", "Little Dummy"], duties.Select(d => d.Fights.Single().Boss));

        var zones = lines.Index().Where(l => l.Item.StartsWith("01|")).Select(l => l.Index).ToArray();
        var second = Array.FindLastIndex(lines, l => l.StartsWith("253|"));
        Assert.Equal([.. lines[..6], .. lines[zones[1]..second]], Cut(path, duties[0])!);
        Assert.Equal([.. lines[second..(second + 6)], .. lines[zones[3]..]], Cut(path, duties[1])!);
        EveryChecksumHolds(Cut(path, [.. duties])!);
    }

    [Fact]
    public void SeveralDutiesGoIntoOneFileInTheirOrderEachWithItsSession() {
        var path = Write(Signed(Evening()));
        var duties = Find(path);
        var both = Cut(path, duties[2], duties[0])!;
        EveryChecksumHolds(both);
        Assert.Equal(["253", "01", "253", "01"], both.Where(IsRestart).Select(l => l.Split('|')[0]));
        Assert.Equal([.. Cut(path, duties[0])!, .. Cut(path, duties[2])!], both);
        Assert.Equal(["253", "01", "01"], Cut(path, duties[0], duties[1])!.Where(IsRestart).Select(l => l.Split('|')[0])); // one session, one header
        Assert.Equal(4, duties.Sum(d => d.Fights.Count));
        Assert.Equal(4, Find(Path.Combine(dir, "cut.log")).Sum(d => d.Fights.Count) + 1);
    }

    [Fact]
    public void ALogWhoseChecksumsDoNotAddUpIsLeftWhole() {
        var lines = Signed(Evening());
        var middle = Array.FindIndex(lines, l => l.StartsWith("21|"));

        var duty = Find(Write(lines))[0];
        Assert.NotNull(Cut(Write(lines), duty));
        File.Delete(Path.Combine(dir, "cut.log"));
        Assert.Null(Cut(Write([.. lines[..middle], lines[middle].Replace("3E80000", "FE80000"), .. lines[(middle + 1)..]]), duty)); // changed
        var gap = Write([.. lines[..middle], .. lines[(middle + 1)..]]);
        Assert.Null(Cut(gap, Find(gap)[0])); // a line is missing
        var headless = Write(lines.SkipWhile(l => !l.StartsWith("01|")));
        Assert.Null(Cut(headless, Find(headless)[0])); // nothing says what wrote it
        Assert.NotNull(Cut(headless, Find(headless)[2])); // the second session does
    }

    [Fact]
    public void ALineCutOffAtTheEndOfASessionIsLeftOut() {
        var lines = Signed(Evening());
        var crash = lines.Index().Last(l => l.Item.StartsWith("249|")).Index - 1; // the line before the second session
        string[] torn = [.. lines[..(crash - 1)], lines[crash - 1][..40] + lines[crash], .. lines[(crash + 1)..]];
        var path = Write(torn);
        var cut = Cut(path, Find(path)[1])!;
        EveryChecksumHolds(cut);
        Assert.Equal(lines[crash - 2], cut[^1]);
    }

    // ------------------------------------------------------------- live, one duty only

    /// <summary>Writes a log bit by bit, as ACT does, and gives what the file for Archon has in the end.</summary>
    [Fact]
    public void LiveKnowsWhenTheDutyIsCleared() {
        var lines = Signed(Evening());
        var zones = lines.Index().Where(l => l.Item.StartsWith("01|")).Select(l => l.Index).ToArray();
        var clear = Array.FindIndex(lines, l => l.StartsWith("33|") && l.Contains("|40000003|"));
        Assert.InRange(clear, zones[0], zones[1]);

        var path = Write(lines[..(zones[0] + 1)]);
        using var relay = LogRelay.Start(path, 0x553, Path.Combine(dir, "live.log"), default)!;
        void Add(int from, int to) {
            File.AppendAllText(path, string.Concat(lines[from..to].Select(l => l + "\r\n")));
            relay.Pump();
        }
        Add(zones[0] + 1, clear); // a wipe is in there: that is no clear
        Assert.False(relay.IsCleared);
        Add(clear, clear + 1);
        Assert.True(relay.IsCleared);
        Assert.False(relay.IsOver); // they are still inside
        Add(clear + 1, zones[1] + 1);
        Assert.True(relay.IsOver);
    }

    private string[] Relayed(string[] lines, int there, uint territory, out bool over) {
        var path = Write(lines[..there]);
        var file = Path.Combine(dir, "live.log");
        using (var relay = LogRelay.Start(path, territory, file, default)!) {
            for (var i = there; i < lines.Length; i++) {
                File.AppendAllText(path, lines[i][..10]);
                relay.Pump();
                File.AppendAllText(path, lines[i][10..] + "\r\n");
                relay.Pump();
            }
            over = relay.IsOver;
        }
        return File.ReadAllLines(file);
    }

    [Fact]
    public void LiveHasTheDutyTheLogIsInAndNothingBeforeOrAfterIt() {
        var lines = Signed(Evening());
        var zones = lines.Index().Where(l => l.Item.StartsWith("01|")).Select(l => l.Index).ToArray();
        string[] whole = [.. lines[2..6], .. lines[zones[0]..zones[1]]];

        // Said yes after the zone was in the log, before it was, and in the middle of a pull.
        foreach (var there in new[] { zones[0] + 1, zones[0], zones[0] + 6 }) {
            var live = Relayed(lines, there, 0x553, out var over);
            Assert.Equal(whole, live);
            Assert.True(over);
            EveryChecksumHolds(live);
        }

        // The second one: the first is in the log too and stays out of it.
        var second = Relayed(lines, zones[2] + 1, 0x554, out _);
        EveryChecksumHolds(second);
        Assert.Equal(lines[zones[2]], second[4]);
        Assert.Equal(["253", "01"], second.Where(IsRestart).Select(l => l.Split('|')[0]));
    }

    /// <summary>Two games on one computer write into the same folder, and the other one's log is not this player's.</summary>
    [Fact]
    public void ALogSaysWhosGameItIsFrom() {
        string At(int minute) => $"2026-12-29T11:{minute:00}:00.0000000-05:00";
        DateTime Utc(int minute) => new(2026, 12, 29, 16, minute, 0, DateTimeKind.Utc);
        var path = Write([$"253|{At(0)}|x|0", $"02|{At(5)}|10000A02|Nunulu Nanalu|0", $"01|{At(6)}|81|Limsa|0", $"02|{At(6)}|10000A02|Nunulu Nanalu|0"]);
        var owners = new LogOwners();
        Assert.Null(owners.IsOf(path, "Tarien Solvaig", Utc(1), Utc(2))); // nobody has read it
        owners.Read(path, default);
        Assert.False(owners.IsOf(path, "Tarien Solvaig", Utc(10), Utc(20)));
        Assert.True(owners.IsOf(path, "Nunulu Nanalu", Utc(10), Utc(20)));
        Assert.Null(owners.IsOf(path, string.Empty, Utc(10), Utc(20)));

        // Somebody else logs in there later: from then on it is theirs, and before that it wasn't.
        File.AppendAllText(path, $"02|{At(30)}|10000A01|Tarien Sol");
        owners.Read(path, default);
        Assert.False(owners.IsOf(path, "Tarien Solvaig", Utc(35), Utc(40)));
        File.AppendAllText(path, "vaig|0\r\n");
        owners.Read(path, default);
        Assert.True(owners.IsOf(path, "Tarien Solvaig", Utc(35), Utc(40)));
        Assert.True(owners.IsOf(path, "Tarien Solvaig", Utc(20), Utc(40)));
        Assert.False(owners.IsOf(path, "Tarien Solvaig", Utc(10), Utc(20)));
        Assert.False(owners.IsOf(path, "Nunulu Nanalu", Utc(35), Utc(40)));
    }

    /// <summary>The run goes up out of this player's log: neither live nor afterwards out of the one of the game beside it.</summary>
    [Fact]
    public void ARunIsNeverTakenFromAnotherGamesLog() {
        DateTime Utc(int minute) => new(2026, 12, 29, 16, minute, 0, DateTimeKind.Utc);
        var path = Write(["253|2026-12-29T11:00:00.0000000-05:00|x|0", "02|2026-12-29T11:00:01.0000000-05:00|10000A01|Tarien Solvaig|0"]);
        var theirs = new LogFile(path, 1, Utc(59), true, Utc(0));
        var ours = new LogFile(Path.Combine(dir, "ours.log"), 1, Utc(59), true, Utc(10), Ours: true); // begun in the middle, and still the right one
        var owners = new LogOwners();

        Assert.Same(ours, owners.PickLive([theirs, ours], "Mira Vale", Utc(30))); // not read yet: it doesn't say that it is of this game
        Assert.Null(owners.PickLive([theirs], "Mira Vale", Utc(30)));
        owners.Read(path, default);
        Assert.Same(ours, owners.PickLive([theirs, ours], "Mira Vale", Utc(30)));
        Assert.Same(ours, owners.Pick([theirs, ours], "Mira Vale", Utc(5), Utc(30)));
        Assert.Null(owners.Pick([theirs], "Mira Vale", Utc(5), Utc(30)));

        // And of the other one it is the right one, before the plugin's own.
        Assert.Same(theirs, owners.PickLive([theirs, ours], "Tarien Solvaig", Utc(30)));
        Assert.Same(theirs, owners.Pick([theirs, ours], "Tarien Solvaig", Utc(5), Utc(30)));
    }

    /// <summary>
    /// Every duty with a pull in the logs that were really written: what is cut out of them, and what goes up live, is the
    /// log's header and that duty from its first line to its last, byte for byte.
    /// </summary>
    [RealLogTheory]
    [MemberData(nameof(RealLogTests.Files), MemberType = typeof(RealLogTests))]
    public void EveryRealRunGoesUpWhole(string file) {
        var path = Path.Combine(RealLogTheoryAttribute.Folder, file);
        var growing = Path.Combine(dir, "growing.log");
        long there = 0;
        using var log = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete);
        foreach (var duty in LogFights.Find(path, false, _ => { }, default).Where(d => d.Header.From >= 0).TakeLast(12)) {
            var cut = Path.Combine(dir, "cut.log");
            Assert.True(LogCut.Write(path, [duty], cut, default), $"{duty.Name}: damaged");
            var whole = Hashed(path, duty.Header, duty.Lines);
            Assert.Equal(whole, Hashed(cut, (0, new FileInfo(cut).Length)));

            // Said yes a moment before the log knew of the duty, as on the evening it went wrong.
            var straight = GrowTo(duty.Lines.From, duty.Territory);
            var live = Path.Combine(dir, "live.log");
            using (var relay = LogRelay.Start(growing, duty.Territory, live, default)!) {
                relay.Pump();
                Assert.Equal(straight, relay.HasBegun); // out of the same duty into it: that one is in it as well
                GrowTo(duty.Lines.To, 0);
                relay.Pump();
                Assert.True(relay is { HasBegun: true, IsOver: false });
            }
            if (!straight) Assert.Equal(whole, Hashed(live, (0, new FileInfo(live).Length)));
            else Assert.Equal(Hashed(path, duty.Lines), Hashed(live, (new FileInfo(live).Length - Lines(path, duty.Lines), new FileInfo(live).Length)));
        }

        // Whether the last place in it by then is that same duty.
        bool GrowTo(long end, uint territory) {
            using (var to = new FileStream(growing, FileMode.Append, FileAccess.Write, FileShare.ReadWrite)) {
                var buffer = new byte[1 << 20];
                for (log.Position = there; there < end; ) {
                    var read = log.Read(buffer, 0, (int)Math.Min(buffer.Length, end - there));
                    to.Write(buffer, 0, read);
                    there += read;
                }
            }
            if (territory == 0) return false;
            uint last = 0;
            using var lines = new LogLines(growing);
            while (lines.ReadOn((line, _) => {
                if (line.StartsWith("253|"u8)) last = 0;
                else if (line.StartsWith("01|"u8)) last = Convert.ToUInt32(Encoding.UTF8.GetString(line).Split('|')[2], 16);
            })) { }
            return last == territory;
        }
    }

    /// <summary>How long that part of a log is in a file of ours, where a line ends with one character.</summary>
    private static long Lines(string path, (long From, long To) part) {
        long length = 0;
        using var lines = new LogLines(path, part.From);
        while (lines.ReadOn((line, at) => length += at >= part.To ? 0 : line.Length + 1)) { }
        return length;
    }

    private static string Hashed(string path, params (long From, long To)[] parts) {
        using var sha = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
        foreach (var part in parts) {
            using var lines = new LogLines(path, part.From);
            while (lines.ReadOn((line, at) => {
                if (at < part.To) sha.AppendData(line);
            })) { }
        }
        return Convert.ToHexString(sha.GetHashAndReset());
    }

    /// <summary>What the launcher has the game load kills a script that the game starts, once the launcher is closed.</summary>
    [Fact]
    public void TheUploadersScriptDoesntGetWhatTheLauncherLoads() {
        Environment.SetEnvironmentVariable("LD_PRELOAD", "libgamemodeauto.so.0");
        try {
            var start = ArchonHelper.Shell("echo", ["a", "b c"]);
            Assert.False(start.Environment.ContainsKey("LD_PRELOAD"));
            Assert.True(start.Environment.ContainsKey("PATH"));
            Assert.Equal(["-c", "echo", "sh", "a", "b c"], start.ArgumentList);
        } finally {
            Environment.SetEnvironmentVariable("LD_PRELOAD", null);
        }
    }

    /// <summary>The header alone is not a run: FFLogs would make a report of it with nothing in it, in an unknown zone.</summary>
    [Fact]
    public void LiveHasOnlyBegunOnceItsDutyIsInTheLog() {
        var lines = Signed(Evening());
        var first = lines.Index().First(l => l.Item.StartsWith("01|")).Index;
        var path = Write(lines[..first]);
        using var relay = LogRelay.Start(path, 0x553, Path.Combine(dir, "live.log"), default)!;
        relay.Pump();
        Assert.False(relay.HasBegun);
        File.AppendAllText(path, lines[first] + "\r\n");
        relay.Pump();
        Assert.True(relay.HasBegun);
    }

    [Fact]
    public void LiveWaitsForItsDutyAndEndsWhenActIsStartedAgain() {
        var lines = Signed(Evening());
        var zones = lines.Index().Where(l => l.Item.StartsWith("01|")).Select(l => l.Index).ToArray();
        var none = Relayed(lines[..zones[2]], zones[1] + 1, 0x554, out var over);
        Assert.Equal(lines[2..6], none); // still in the city
        Assert.False(over);

        Relayed(lines, zones[2] + 1, 0x554, out over);
        Assert.True(over);
        Assert.Null(LogRelay.Start(Write(lines[zones[0]..zones[1]]), 0x553, Path.Combine(dir, "x.log"), default)); // nothing says what wrote it
    }

    // ------------------------------------------------------------- Archon's own log

    [Fact]
    public void ArchonsLogSaysWhenItBeganAndWhichReportCameOfIt() {
        string[] log = [
            "[2026-12-24T19:00:00.000Z] [info] Report code: OLDcode1",
            "[2026-12-24T20:00:00.000Z] [info] [Uploader] Starting upload-a-log operation {",
            "  parameters: {", "    baseUrl: 'https://www.fflogs.com',", @"    filePath: 'C:\\x.log'", "  }", "}",
            "[2026-12-24T20:00:01.000Z] [info] [Uploader] Reading file: x.log (10 bytes)",
            "[2026-12-24T20:00:05.000Z] [info] Report code: aBc123XY",
        ];
        var news = ArchonLog.Read(log);
        Assert.Equal((new DateTime(2026, 12, 24, 20, 0, 0, DateTimeKind.Utc), false), (news.BeganUtc!.Value, news.IsAnotherGame));
        Assert.Equal((new DateTime(2026, 12, 24, 20, 0, 5, DateTimeKind.Utc), "https://www.fflogs.com/reports/aBc123XY"), (news.ReportUtc!.Value, news.Link));
        Assert.Equal(DateTimeKind.Utc, news.ReportUtc.Value.Kind);

        // Somebody uploads a log of another game after that: its report is not one of FFLogs'.
        news = ArchonLog.Read([.. log, """[2026-12-25T09:00:00.000Z] [info] [Uploader] Starting live log operation {"parameters":{"baseUrl":"https://www.warcraftlogs.com"}}""", "[2026-12-25T09:00:09.000Z] [info] Report code: other"]);
        Assert.True(news.IsAnotherGame);
        Assert.Equal("https://www.fflogs.com/reports/aBc123XY", news.Link);

        news = ArchonLog.Read(["Hello", "", "[not a time] [info] Report code: x", "[2026-12-25T09:00:00.000Z] [info] Window opened"]);
        Assert.Equal((null, null), (news.BeganUtc, news.Link));
    }

    /// <summary>The app is open from the plugin's start on. A run that waits for it to begin is on its way, not "opening" anything.</summary>
    [Fact]
    public void ARunOnItsWayDoesNotSayThatTheAppOpens() {
        var start = new DateTime(2026, 12, 26, 5, 33, 0, DateTimeKind.Utc);
        Assert.Equal("Uploading", new UploadJob(start, start, false, UploadStep.Opening, Path: "/logs/run.log").Says);
        Assert.Equal("Going live", new UploadJob(start, start, true, UploadStep.Opening, Path: "/logs/live").Says);
        // Opened from Settings, with no run: there it is the app that opens.
        Assert.Equal("Opening FFLogs", new UploadJob(default, default, false, UploadStep.Opening).Says);
    }

    [Fact]
    public void AnUploadGoesByWhatTheAppsLogSays() {
        var start = new DateTime(2026, 12, 25, 9, 0, 0, DateTimeKind.Utc);
        var job = new UploadJob(start, start, false, UploadStep.Opening);
        UploadJob After(params string[] log) => job.Next(ArchonLog.Read(log), start);
        const string begun = "[2026-12-25T09:00:20.000Z] [info] [Uploader] Starting upload-a-log operation {", done = "[2026-12-25T09:01:00.000Z] [info] Report code: aBc123XY";
        const string before = "[2026-12-25T08:00:00.000Z] [info] Report code: old", failedBefore = "[2026-12-25T08:00:00.000Z] [error] Operation failed: old";

        // From the app itself, 9.7.55. With somebody it says "nobody" first, and signs them in a second later. It has been
        // open since before the job, as it is from the plugin's start on.
        const string starts = """[2026-12-25T08:30:02.000Z] [info]  [UserEventStream] connect() called {"tokenMatchesSiteAndUser":false,"userId":null,"baseUrl":"https://www.fflogs.com"}""";
        const string nobody = """[2026-12-25T08:30:02.100Z] [info]  [DesktopClientUser] autologin {"source":"attempt-autologin","autoLogInEnabled":false,"hasSavedEmail":false,"hasSavedPassword":false}""";
        string saved = nobody.Replace("false", "true"), somebody = starts.Replace("null", "123").Replace("false", "true").Replace("30:02", "30:03"), elsewhere = somebody.Replace("fflogs", "warcraftlogs");

        // Its buttons were pressed for the player: until it begins there is nothing for them to do, whoever is signed in.
        Assert.Equal(UploadStep.Opening, After(before, failedBefore, starts, saved, somebody).Step);
        Assert.Equal(UploadStep.Opening, After(before, starts, nobody).Step);
        Assert.Null(ArchonLog.Read([starts, nobody]).SignedInUtc);
        // A login that has run out: the app still knows the name, and shows the login page.
        Assert.Null(ArchonLog.Read([starts, saved, somebody.Replace("AndUser\":true", "AndUser\":false")]).SignedInUtc);
        Assert.Null(ArchonLog.Read([starts, nobody, elsewhere]).SignedInUtc); // for another game
        Assert.Equal(UploadStep.Uploading, After(starts, saved, somebody, begun).Step);
        Assert.Equal(UploadStep.Uploading, After(before, begun).Step);
        Assert.Equal(UploadStep.Done, After(begun, done).Step);
        Assert.Equal("Archon's upload failed: Network Error", After(begun, "[2026-12-25T09:00:30.000Z] [error] Operation failed: Network Error").Says);
        Assert.Equal("FFLogs rejected the log: file_too_large.", After(begun, "[2026-12-25T09:00:30.000Z] [error] Operation failed: file_too_large").Says);
        Assert.StartsWith("Archon is set to https://www.warcraftlogs.com, not to FFLogs.", After(begun + "baseUrl: 'https://www.warcraftlogs.com'").Says);

        // Whether it is at something, which is not to be cut off. A live log has its report from the start and goes on.
        const string anew = "[2026-12-25T09:02:00.000Z] [info]  Archon App Lite v9.7.55 is starting...";
        Assert.True(ArchonLog.Read([begun]).Working);
        Assert.False(ArchonLog.Read([begun, done]).Working);
        Assert.True(ArchonLog.Read([begun.Replace("upload-a-log", "live log"), done]).Working);
        Assert.False(ArchonLog.Read([begun.Replace("upload-a-log", "live log"), done, anew]).Working);

        // The app was opened again to sign in: it counts from then, not from the time before.
        var again = ArchonLog.Read([starts, saved, somebody, somebody.Replace("08:30:03", "08:45:00")]).SignedInUtc;
        Assert.Equal(new DateTime(2026, 12, 25, 8, 45, 0, DateTimeKind.Utc), again);

        job = job with { Live = true };
        Assert.Equal(UploadStep.Uploading, After(begun.Replace("upload-a-log", "live log"), done).Step); // it has a report from the start, and goes on
    }

    /// <summary>Its pages as 9.7.55 shows them on Windows 11, from the first start to the login.</summary>
    [Fact]
    public void EveryPageOfArchonIsKnown() {
        static ArchonPage Of(params string[] buttons) => ArchonPages.Of([.. buttons.Select(b => (b.TrimStart('-'), !b.StartsWith('-')))]);
        Assert.Equal(ArchonPage.PickGame, Of("World of Warcraft WoW: Midnight", "Final Fantasy XIV FFXIV", "Elder Scrolls Online ESO", "-Back", "Next"));
        Assert.Equal(ArchonPage.PickLanguage, Of("Back", "Save"));
        Assert.Equal(ArchonPage.Login, Of("World of Warcraft", "-Final Fantasy XIV", "Fellowship", "-? Go Back", "Log In"));
        Assert.Equal(ArchonPage.OtherGame, Of("-World of Warcraft", "Final Fantasy XIV", "Fellowship", "Log In"));
        Assert.Equal(ArchonPage.Ready, Of("World of Warcraft", "Final Fantasy XIV", "Live Log", "Upload a Log", "Choose..."));
        Assert.Equal(ArchonPage.Unknown, Of());
    }

    /// <summary>A connection that breaks off goes on where it was, and one from which nothing comes doesn't wait for ever.</summary>
    [Fact]
    public async Task ADownloadThatBreaksOffGoesOn() {
        var all = new byte[300_000];
        new Random(1).NextBytes(all);
        var release = new ArchonRelease("1", "a.exe", Convert.ToBase64String(System.Security.Cryptography.SHA512.HashData(all)), all.Length);
        var to = Path.GetTempFileName();
        try {
            var broken = new Broken(all, giveUpAfter: 1);
            using (var http = new HttpClient(broken)) await ArchonHelper.Download(http, "https://x/a.exe", to, release, (_, _) => { }, TimeSpan.FromSeconds(0.3), default);
            Assert.Equal(all, File.ReadAllBytes(to));
            Assert.Equal([0L, 100_000L], broken.Asked);

            using var dead = new HttpClient(new Broken(all, giveUpAfter: int.MaxValue));
            var said = await Assert.ThrowsAsync<ArchonException>(() => ArchonHelper.Download(dead, "https://x/a.exe", to, release with { Size = 1 << 30 }, (_, _) => { }, TimeSpan.FromSeconds(0.3), default));
            Assert.StartsWith("The Archon download stopped at 0 of 1024 MB: no data for", said.Message);
        } finally {
            File.Delete(to);
        }
    }

    /// <summary>Sends the first 100,000 bytes and then nothing more, as often as it is told to; after that all of it.</summary>
    private sealed class Broken(byte[] all, int giveUpAfter) : HttpMessageHandler {
        public List<long> Asked { get; } = [];

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken stop) {
            var from = request.Headers.Range?.Ranges.Single().From ?? 0;
            Asked.Add(from);
            Stream body = Asked.Count > giveUpAfter ? new MemoryStream(all, (int)from, all.Length - (int)from) : new Stuck(from == 0 ? all[..100_000] : []);
            return Task.FromResult(new HttpResponseMessage(from > 0 ? System.Net.HttpStatusCode.PartialContent : System.Net.HttpStatusCode.OK) { Content = new StreamContent(body) });
        }
    }

    private sealed class Stuck(byte[] first) : MemoryStream(first) {
        public override async ValueTask<int> ReadAsync(Memory<byte> into, CancellationToken stop = default) {
            var n = Read(into.Span);
            if (n == 0) await Task.Delay(Timeout.Infinite, stop);
            return n;
        }
    }

    /// <summary>Which program failed, at what, and what came back. Never only that something did.</summary>
    [Fact]
    public void AFailedUploadSaysExactlyWhy() {
        var waited = TimeSpan.FromSeconds(12);
        Assert.Equal("Archon opened no window in 12 seconds.", UploadErrors.NoButton("Go!", false, 0, [], waited));
        Assert.Equal("Windows error 0x80070005: Archon's page can't be read.", UploadErrors.NoButton("Go!", true, unchecked((int)0x80070005), [], waited));
        Assert.Equal("Archon's page was still empty after 12 seconds.", UploadErrors.NoButton("Go!", true, 0, [], waited));
        Assert.Equal("No usable \"Go!\" button in Archon after 12 seconds. Buttons on the page: Log In, Go! (greyed out).", UploadErrors.NoButton("Go!", true, 0, ["Log In", "Go! (greyed out)"], waited));
        Assert.Equal("Archon closed, exit code 1.", UploadErrors.Closed(1));
        Assert.Equal("Archon closed, exit code 0xC0000005.", UploadErrors.Closed(unchecked((int)0xC0000005)));
        Assert.StartsWith("Windows error 5: ", UploadErrors.Of(new System.ComponentModel.Win32Exception(5)));
        Assert.Equal("GitHub answered HTTP 404 (NotFound).", UploadErrors.Of(new HttpRequestException("x", null, System.Net.HttpStatusCode.NotFound)));
        Assert.StartsWith("No connection to GitHub (NameResolutionError): ", UploadErrors.Of(new HttpRequestException(HttpRequestError.NameResolutionError, "x")));
        Assert.Equal("InvalidOperationException: gone", UploadErrors.Of(new InvalidOperationException("gone")));
    }

    [Fact]
    public void AnUploadSaysHowFarItIs() {
        // From the first real one, 9.7.55.
        const string begun = """[2026-12-25T15:38:57.766Z] [info]  [Uploader] Starting upload-a-log operation {"parameters":{"baseUrl":"https://www.fflogs.com","filePath":"/tmp/x.log"}}""";
        static string End(int second, int offset) => $"[2026-12-25T15:39:{second:00}.000Z] [info]  [UploaderParser] gameContentEndEncounter {{\"timeOffset\":{offset},\"isSuccess\":false}}";
        var start = new DateTime(2026, 12, 25, 2, 0, 0, DateTimeKind.Utc);
        var job = new UploadJob(start, start.AddSeconds(1000), false, UploadStep.Uploading, Total: 50_000_000, Pulls: 3);
        var now = new DateTime(2026, 12, 25, 15, 39, 0, DateTimeKind.Utc);
        var pace = new Pace(over: 9);

        var at = job.Reach(ArchonLog.Read([End(1, 900000), begun]), now, pace); // what an earlier one had is no part of this
        Assert.Equal((0, 0L, 0, 0d, "Uploading 0%"), (at.Progress, at.Bytes, at.Pull, at.Speed, at.Says));
        at = job.Reach(ArchonLog.Read([begun, End(1, 100000), End(5, 500000)]), now.AddSeconds(5), pace);
        Assert.Equal((0.5, 25_000_000L, 2, 5_000_000d, "Uploading 50%"), (at.Progress, at.Bytes, at.Pull, at.Speed, at.Says));
        Assert.Equal(5, at.Left!.Value.TotalSeconds, 3);
        at = job.Reach(ArchonLog.Read([begun, End(1, 100000), End(5, 500000), End(8, 1000000), End(9, 1000500)]), now.AddSeconds(9), pace);
        Assert.Equal((0.98, 3), (at.Progress, at.Pull)); // done is when it says so
        Assert.Same(job with { Live = true } is var live ? live : null, live.Reach(ArchonNews.None, now, pace));
    }

    [Fact]
    public void ADownloadSaysHowFastItIsAndHowLongItTakes() {
        var start = new DateTime(2026, 12, 25, 9, 0, 0, DateTimeKind.Utc);
        var pace = new Pace();
        Assert.Equal(0, pace.Add(start, 0));
        Assert.Equal(0, pace.Add(start.AddSeconds(0.1), 500_000)); // too soon to say
        for (var i = 1; i <= 20; i++) pace.Add(start.AddSeconds(i), i * 1_000_000);
        Assert.InRange(pace.Add(start.AddSeconds(21), 21_000_000), 999_000, 1_001_000);
        for (var i = 22; i <= 26; i++) pace.Add(start.AddSeconds(i), 21_000_000 + (i - 21) * 3_000_000);
        Assert.InRange(pace.Add(start.AddSeconds(27), 39_000_000), 2_990_000, 3_010_000); // what it was before is forgotten

        var job = new UploadJob(start, start, false, UploadStep.Installing, Bytes: 40_000_000, Total: 100_000_000, Speed: 2_000_000);
        Assert.Equal(TimeSpan.FromSeconds(30), job.Left);
        Assert.Null((job with { Speed = 0 }).Left);
        Assert.Null((job with { Bytes = 100_000_000 }).Left);
    }

    [Fact]
    public void WhatIsDownloadedIsReadFromTheReleasesOwnList() {
        var sha = new string('A', 86) + "==";
        var yml = $"version: 9.7.55\nfiles:\n  - url: archon-lite-v9.7.55.AppImage\n    sha512: {sha}\n    size: 123144533\n    blockMapSize: 129385\npath: archon-lite-v9.7.55.AppImage\nsha512: {sha}\nreleaseDate: '2026-12-03T16:14:16.190Z'\n";
        Assert.Equal(new ArchonRelease("9.7.55", "archon-lite-v9.7.55.AppImage", sha, 123144533), ArchonRelease.Parse(yml));
        Assert.Null(ArchonRelease.Parse(yml.Replace("path: archon", "path: ../archon")));
        Assert.Null(ArchonRelease.Parse(yml.Replace(sha, "short")));
        Assert.Null(ArchonRelease.Parse("<html>Not found</html>"));
    }

    [Fact]
    public void ItIsTheNewestOfArchonsMainLogsThatCounts() {
        Assert.Same(ArchonNews.None, new ArchonLog(Path.Combine(dir, "nowhere")).Read());
        var log = new ArchonLog(dir);
        Assert.Equal(ArchonNews.None, log.Read());
        void Put(string app, string name, string code, int hour) {
            var path = Path.Combine(Directory.CreateDirectory(Path.Combine(dir, app, "logs")).FullName, name);
            File.WriteAllText(path, $"[2026-12-24T{hour}:00:00.000Z] [info] Report code: {code}\n");
            File.SetLastWriteTimeUtc(path, new DateTime(2026, 12, 24, hour, 0, 0, DateTimeKind.Utc));
        }
        Put("Archon App", "archon-app-2026-12-24.000.log", "first", 10);
        Put("Archon App", "archon-app-2026-12-24.001.log", "second", 12);
        Put("Archon App", "archon-app-2026-12-24.secondary-190000-12.log", "helper", 14);
        Put("Something", "archon-app-2026-12-24.000.log", "stranger", 15);
        var news = log.Read();
        Assert.Equal("second", news.Report);
        Assert.Same(news, log.Read()); // nothing new, so it isn't read again
        Put("Archon App Lite", "archon-app-lite-2026-12-24.000.log", "lite", 13);
        Assert.Equal("lite", log.Read().Report);
    }

    [Fact]
    public void ALiveRunIsWrittenDownOnceAndKeepsItsReport() {
        DateTime At(int minute) => new(2026, 12, 29, 1, minute, 0, DateTimeKind.Utc);
        List<SentRun> sent = [new(At(0), At(2), At(3), "Earlier")];
        sent = SentRun.With(sent, new SentRun(At(6), At(7), At(7), "aBcDeFgH12345678"));
        sent = SentRun.With(sent, new SentRun(At(6), At(29), At(29)));
        Assert.Equal(["Earlier", "aBcDeFgH12345678"], sent.Select(s => s.Report));
        Assert.Equal((At(6), At(29)), (sent[1].FromUtc, sent[1].ToUtc));
        Assert.Equal("https://www.fflogs.com/reports/aBcDeFgH12345678", sent[1].Link);
    }
}
