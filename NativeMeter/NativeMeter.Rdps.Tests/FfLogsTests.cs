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
        Assert.Equal("Uploading", new UploadJob(start, start, false, false, UploadStep.Opening, Path: "/logs/run.log").Says);
        Assert.Equal("Going live", new UploadJob(start, start, true, false, UploadStep.Opening, Path: "/logs/live").Says);
        // Opened from Settings, with no run: there it is the app that opens.
        Assert.Equal("Opening FFLogs", new UploadJob(default, default, false, false, UploadStep.Opening).Says);
    }

    [Fact]
    public void AnUploadGoesByWhatTheAppsLogSays() {
        var start = new DateTime(2026, 12, 25, 9, 0, 0, DateTimeKind.Utc);
        var job = new UploadJob(start, start, false, false, UploadStep.Opening);
        UploadJob After(bool byHand, params string[] log) => job.Next(ArchonLog.Read(log), start, byHand);
        const string begun = "[2026-12-25T09:00:20.000Z] [info] [Uploader] Starting upload-a-log operation {", done = "[2026-12-25T09:01:00.000Z] [info] Report code: aBc123XY";
        const string before = "[2026-12-25T08:00:00.000Z] [info] Report code: old", failedBefore = "[2026-12-25T08:00:00.000Z] [error] Operation failed: old";

        // From the app itself, 9.7.55. With somebody it says "nobody" first, and signs them in a second later. It has been
        // open since before the job, as it is from the plugin's start on.
        const string starts = """[2026-12-25T08:30:02.000Z] [info]  [UserEventStream] connect() called {"tokenMatchesSiteAndUser":false,"userId":null,"baseUrl":"https://www.fflogs.com"}""";
        const string nobody = """[2026-12-25T08:30:02.100Z] [info]  [DesktopClientUser] autologin {"source":"attempt-autologin","autoLogInEnabled":false,"hasSavedEmail":false,"hasSavedPassword":false}""";
        string saved = nobody.Replace("false", "true"), somebody = starts.Replace("null", "123").Replace("30:02", "30:03"), elsewhere = somebody.Replace("fflogs", "warcraftlogs");

        // Its buttons were pressed for the player: until it begins there is nothing to do.
        Assert.Equal(UploadStep.Opening, After(false, before, failedBefore, starts, saved, somebody).Step);
        // The player has its window: what there is to do in it.
        Assert.Equal(UploadStep.SignIn, After(true, before, starts, nobody).Step);
        Assert.Equal(UploadStep.Pick, After(true, before, starts, saved, somebody).Step);
        Assert.Equal(UploadStep.Pick, After(true, before, starts, nobody, somebody).Step); // has signed in
        Assert.Equal(UploadStep.SignIn, After(true, before, starts, nobody, elsewhere).Step); // for another game
        foreach (var byHand in new[] { false, true }) {
            Assert.Equal(UploadStep.Uploading, After(byHand, starts, saved, somebody, begun).Step);
            Assert.Equal(UploadStep.Uploading, After(byHand, before, begun).Step);
            Assert.Equal(UploadStep.Done, After(byHand, begun, done).Step);
            Assert.Equal("FFLogs says: Network Error", After(byHand, begun, "[2026-12-25T09:00:30.000Z] [error] Operation failed: Network Error").Says);
            Assert.Equal("This log is too big for FFLogs.", After(byHand, begun, "[2026-12-25T09:00:30.000Z] [error] Operation failed: file_too_large").Says);
            Assert.Equal("Pick FFXIV in the FFLogs app, then try again.", After(byHand, begun + "baseUrl: 'https://www.warcraftlogs.com'").Says);
        }

        job = job with { Live = true };
        Assert.Equal(UploadStep.Uploading, After(false, begun.Replace("upload-a-log", "live log"), done).Step); // it has a report from the start, and goes on
    }

    [Fact]
    public void AnUploadSaysHowFarItIs() {
        // From the first real one, 9.7.55.
        const string begun = """[2026-12-25T15:38:57.766Z] [info]  [Uploader] Starting upload-a-log operation {"parameters":{"baseUrl":"https://www.fflogs.com","filePath":"/tmp/x.log"}}""";
        static string End(int second, int offset) => $"[2026-12-25T15:39:{second:00}.000Z] [info]  [UploaderParser] gameContentEndEncounter {{\"timeOffset\":{offset},\"isSuccess\":false}}";
        var start = new DateTime(2026, 12, 25, 2, 0, 0, DateTimeKind.Utc);
        var job = new UploadJob(start, start.AddSeconds(1000), false, false, UploadStep.Uploading, Total: 50_000_000, Pulls: 3);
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

        var job = new UploadJob(start, start, false, false, UploadStep.Installing, Bytes: 40_000_000, Total: 100_000_000, Speed: 2_000_000);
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
}
