using System.Text.Json;
using System.Globalization;
using System.Text;
using NativeMeter.Analysis;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>Made-up pulls, as log lines, through the whole analysis.</summary>
public sealed class AnalysisTests {
    private const string Me = "10000001", Boss = "40000001", Add = "40000002";
    private const uint Viper = 41, Sage = 40, Gunbreaker = 37, Bard = 23;

    /// <summary>Writes a log: seconds from the pull on, which the first hit begins.</summary>
    private sealed class Log {
        private static readonly DateTime Zero = new(2026, 12, 28, 12, 0, 0, DateTimeKind.Utc);
        private readonly List<(double At, int Type, string Text)> lines = [];
        private uint sequence = 0x100;

        public Log(uint job, int level = 100, int party = 8, bool food = true) {
            Line(-20, 1, "553|Somewhere"); // Dancing Mad's number
            Line(-20, 2, $"{Me}|Some Body");
            Line(-20, 3, $"{Me}|Some Body|{job:X}|{level:X}|0000|4B|World|0|0|100|100|10000|10000|||0|0|0|0");
            Line(-20, 12, $"{job}|100|100|100|100|100|100|100|100|100|100|100|100|{(level == 100 ? "420|420" : "364|364")}|364|4000");
            Line(-20, 11, $"{party}|{Me}" + string.Concat(Enumerable.Range(2, party - 1).Select(i => $"|1000000{i}")));
            foreach (var foe in (string[])[Boss, Add]) Line(-19, 3, $"{foe}|Foe|00|{level:X}|0000|00||1|1|1000|1000|10000|10000|||0|0|0|0");
            if (food) Status(-15, 48, 1800);
        }

        public Log Line(double at, int type, string text) {
            lines.Add((at, type, text));
            return this;
        }

        public Log Begin(double at, uint action, string target = Boss) => Line(at, 20, $"{Me}|Some Body|{action:X}|x|{target}|Foe|1.5|0|0|0|0");
        public Log Cancel(double at, uint action) => Line(at, 23, $"{Me}|Some Body|{action:X}|x|Cancelled");

        /// <param name="bonus">The percent the game shows for a combo.</param>
        public Log Use(double at, uint action, string target = Boss, int bonus = 0, string source = Me) => Line(at, 21,
            $"{source}|x|{action:X}|x|{target}|x|{bonus:X2}000003|10000{string.Concat(Enumerable.Repeat("|0|0", 7))}|900|1000|10000|10000|||0|0|0|0|100|100|10000|10000|||0|0|0|0|{sequence++:X8}|0|1|00||01|{action:X}|{action:X}|0.1|0");

        /// <summary>The same GCD again and again.</summary>
        public Log Every(double step, double from, double to, params uint[] actions) {
            var i = 0;
            for (var at = from; at < to - 0.001; at += step) Use(at, actions[i++ % actions.Length], bonus: 30);
            return this;
        }

        public Log Status(double at, uint status, double seconds, string target = Me, int stacks = 0) => Line(at, 26, string.Create(CultureInfo.InvariantCulture, $"{status:X}|x|{seconds:0.00}|{Me}|x|{target}|x|{stacks:X2}|100|100"));
        public Log Lose(double at, uint status, string target = Me) => Line(at, 30, $"{status:X}|x|0.00|{Me}|x|{target}|x|00|100|100");
        public Log Targetable(double at, bool on, string who = Boss) => Line(at, 34, $"{who}|x|{who}|x|{(on ? "01" : "00")}");
        public Log Dies(double at, string who = Me) => Line(at, 25, $"{who}|x|{Boss}|Foe");
        public Log Wipe(double at) => Line(at, 33, "80037573|40000005|00|00|00|00");
        public Log Clear(double at) => Line(at, 33, "80037573|40000003|00|00|00|00");

        public List<PullReport> Reports(double clock = 0) {
            var reports = new List<PullReport>();
            var errors = new List<Exception>();
            var now = Zero;
            var analyzer = new PullAnalyzer(XivaFacts.All, () => now.AddSeconds(clock), errors.Add);
            analyzer.Finished += reports.Add;
            foreach (var (at, type, text) in lines.OrderBy(l => l.At)) {
                now = Zero.AddSeconds(at);
                analyzer.Line(Encoding.UTF8.GetBytes($"{type:00}|{now:yyyy-MM-dd'T'HH:mm:ss.fffffff}+00:00|{text}|0123456789abcdef"), type, now);
            }
            Assert.Empty(errors);
            return reports;
        }

        public PullReport Report() => Assert.Single(Reports());
        public static DateTime At(double seconds) => Zero.AddSeconds(seconds);
    }

    private static Finding? Of(PullReport report, string key) => report.Findings.SingleOrDefault(f => f.Key == key);

    // ---------------------------------------------------------------- the boss, and everybody else

    /// <summary>A pull against one boss with 1000 HP, who has 900 at every hit of ours.</summary>
    private static Log Enraged(int survivors, string ability = "BAE1") {
        var log = new Log(Viper).Every(2.5, 0, 60, 34606).Line(60, 20, $"{Boss}|Foe|{ability}|Light of Judgment|{Boss}|Foe|4.7|0|0|0|0").Line(60.5, 39, $"{Boss}|Foe|250|1000|10000|10000|||0|0|0|0");
        for (var i = 1; i <= 8 - survivors; i++) log.Dies(65 + i * 0.1, $"1000000{i}");
        return log.Wipe(66.5);
    }

    [Fact]
    public void AnEnrageSaysWhatWasMissing() {
        var report = Enraged(0).Report();
        Assert.Equal(("Light of Judgment", 60.0, 250L, 0), (report.Enrage!.Ability, report.Enrage.At, report.Enrage.Needed, report.Enrage.Mark));
        var boss = Assert.Single(report.Phases);
        Assert.Equal(("Foe", 25.0), (boss.Name, boss.PercentLeft));
        // The first phase is over at 15 %, so it was 100 HP and not 250.
        Assert.Equal((100L, 15), (Enraged(0, "BABB").Report().Enrage!.Needed, Enraged(0, "BABB").Report().Enrage!.Mark));
    }

    [Fact]
    public void OnlyWhatEndedThePullIsAnEnrage() {
        Assert.Null(Enraged(5).Report().Enrage); // most lived through it
        Assert.Null(Enraged(0, "C622").Report().Enrage); // the ability of the same name that comes on the way
        var log = new Log(Viper).Every(2.5, 0, 60, 34606);
        for (var i = 1; i <= 6; i++) log.Dies(50 + i, $"1000000{i}"); // it was over before
        Assert.Null(log.Line(60, 20, $"{Boss}|Foe|BAE1|x|{Boss}|Foe|4.7|0|0|0|0").Dies(65, "10000007").Dies(65, "10000008").Wipe(66).Report().Enrage);
    }

    /// <summary>Somebody on the same job must not end up in the player's own report, and gets one of their own.</summary>
    [Fact]
    public void EverybodyIsJudgedForThemselves() {
        var log = new Log(Viper).Line(-19, 3, $"10000002|Else Body|{Viper:X}|64|0000|4B|World|0|0|100|100|10000|10000|||0|0|0|0").Every(2.5, 0, 60, 34606);
        for (var at = 0.1; at < 60; at += 5) log.Use(at, 34606, source: "10000002");
        var report = log.Wipe(60).Report();
        Assert.Equal(["Some Body", "Else Body"], report.Party.Select(m => m.Name));
        Assert.All(report.Party, m => Assert.Equal("World", m.World)); // without it nobody has a profile
        Assert.Equal(100, report.Uptime!.Value, 0);
        Assert.InRange(report.Party[1].Uptime!.Value, 45, 55);
        Assert.Equal(12, Assert.Single(report.Others).Report.Rotation!.Steps.Count);
    }

    // ---------------------------------------------------------------- uptime

    [Fact]
    public void WhoeverNeverStopsHasAHundredPercent() {
        var report = new Log(Viper).Every(2.5, 0, 60, 34606).Wipe(60).Report();
        Assert.Equal(100, report.Uptime!.Value, 1);
        Assert.Equal("S+", report.Grade);
        Assert.Equal((Viper, 0x553u), (report.JobId, report.Territory));
        Assert.Contains(report.Findings, f => f is { Key: "uptime", Weight: Weight.Good });
    }

    [Fact]
    public void HalfTheGcdsAreHalfTheUptime() => Assert.Equal(50, new Log(Viper).Every(5, 0, 60, 34606).Use(60, 7).Wipe(60).Report().Uptime!.Value, 0);

    /// <summary>Dosis III: 1.5 s of casting, 2.5 s until the next, and the log has it half a second before the bar is full.</summary>
    [Fact]
    public void ACastCountsWithItsWholeRecast() {
        var log = new Log(Sage);
        for (var at = -1.0; at < 59; at += 2.5) log.Begin(at, 24312).Use(at + 1, 24312);
        // xivanalysis counts of the one before the pull what is left of its recast after the cast.
        Assert.InRange(log.Wipe(60).Report().Uptime!.Value, 97, 100);
    }

    [Fact]
    public void TimeWithNothingToHitIsLeftOut() {
        var report = new Log(Viper).Every(2.5, 0, 30, 34606).Targetable(30, false).Targetable(50, true).Every(2.5, 50.1, 80, 34606).Wipe(80).Report();
        Assert.Equal(100, report.Uptime!.Value, 0);
        Assert.InRange(report.ActiveSeconds, 57, 58); // the last hit was at 77.5
        Assert.Null(Of(report, "gap"));
    }

    [Fact]
    public void TheChecklistSaysHowManyOfHowMany() {
        // Serpent's Ire comes back after 120 s: used at 1 and at 200, and there was time for a third.
        var report = new Log(Viper, party: 8, food: true).Every(2.5, 0, 290, 34606).Use(1, 34647).Use(200, 34647).Wipe(290).Report();
        var ire = Assert.Single(report.Checks, c => c.Key == "cooldown.34647");
        Assert.Equal((CheckKind.Uses, 2.0, 3.0, false), (ire.Kind, ire.Did, ire.Could, ire.Good));
        var wrong = Of(report, "cooldown.34647")!;
        Assert.Equal(("2 of 3", 121), (wrong.Short, Math.Round(wrong.Moments[0].From)));
        Assert.Equal(200, wrong.Moments[0].To, 0);
        Assert.Equal((1, 1, true), Fed(report));
        Assert.True(Assert.Single(report.Checks, c => c.Key == "uptime").Good);

        var raid = RunFindings.Checks([report, null, report]);
        Assert.Equal((4.0, 6.0), (raid.Single(c => c.Key == "cooldown.34647").Did, raid.Single(c => c.Key == "cooldown.34647").Could));
        Assert.Equal(report.Checks.Select(c => c.Key), raid.Select(c => c.Key));

        static (double, double, bool) Fed(PullReport r) => r.Checks.Where(c => c.Key == "food").Select(c => (c.Did, c.Could, c.Good)).Single();
    }

    /// <summary>A clean Gunbreaker kill of Dancing Mad, as our server hands it out.</summary>
    [Fact]
    public void APullFromFFLogsIsWorkedOutLikeOnesOwn() {
        var file = JsonSerializer.Deserialize<JsonElement>(File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "Fixtures", "ladder-kill.json")));
        var pull = new OtherPull(37, file.GetProperty("seconds").GetDouble(), file.GetProperty("events").Deserialize<double[][]>()!);
        var report = pull.Report(XivaFacts.All, 1363, DateTime.UnixEpoch)!;
        Assert.InRange(report.Uptime!.Value, 96, 100);
        var rotation = report.Rotation!;
        Assert.Equal(pull.Seconds, rotation.Seconds, 1);
        Assert.InRange(rotation.Steps.Count(s => s.Gcd), 350, 450);
        Assert.DoesNotContain(rotation.Away, a => a.From < 100);
        Assert.Contains(rotation.Away, a => a.To - a.From > 20); // Kefka gone, Exdeath and Chaos not there yet
        Assert.NotEmpty(Rotations.Cooldowns(rotation));
        Assert.Contains(rotation.Lanes, l => l.Name == "Party buffs");
        Assert.Null(new OtherPull(37, 10, []).Report(XivaFacts.All, 1363, DateTime.UnixEpoch));
    }

    /// <summary>Four abilities after one GCD: what was lost is from its end to the next one's beginning.</summary>
    [Fact]
    public void AClipIsShownFromTheEndOfTheGcdToTheNext() {
        var report = new Log(Viper).Every(2.5, 0, 30, 34606).Use(28.2, 34647).Use(28.9, 7548).Use(29.6, 7549).Use(30.4, 7541).Use(31.2, 7546).Every(2.5, 33, 90, 34606).Wipe(90).Report();
        var clip = Of(report, "weave")!;
        Assert.Equal((30, 33), (Math.Round(clip.Moments[0].From, 1), Math.Round(clip.Moments[0].To, 1)));
        Assert.Equal((CheckKind.Times, 1.0, false), report.Checks.Where(c => c.Key == "weave").Select(c => (c.Kind, c.Did, c.Good)).Single());
    }

    /// <summary>Forsaken Kefka is taken away before Exdeath and Chaos come, and nothing says that he can't be targeted.</summary>
    [Fact]
    public void ABossThatIsTakenAwayPausesTheClockUntilTheNextIsThere() {
        var log = new Log(Viper).Every(2.5, 0, 30, 34606).Line(30, 4, $"{Boss}|Foe|00|64|0000|00||1|1|1000|1000|10000|10000|||0|0|0|0").Targetable(75, true, Add);
        for (var at = 75.1; at < 105; at += 2.5) log.Use(at, 34606, Add, 30);
        var report = log.Wipe(105).Report();
        Assert.Equal(100, report.Uptime!.Value, 0);
        Assert.InRange(report.PausedSeconds, 44, 46);
        Assert.Null(Of(report, "gap"));
        var away = Assert.Single(report.Rotation!.Away);
        Assert.Equal((30, 75), (Math.Round(away.From), Math.Round(away.To)));
    }

    [Fact]
    public void AnotherEnemyKeepsTheClockRunning() {
        var report = new Log(Viper).Use(0, 34606, Add).Every(2.5, 0, 30, 34606).Targetable(30, false).Targetable(50, true).Every(2.5, 50, 80, 34606).Wipe(80).Report();
        Assert.InRange(report.ActiveSeconds, 77, 78);
        Assert.InRange(report.Uptime!.Value, 70, 80);
    }

    [Fact]
    public void ABardIsntJudgedUnderTheSongThatMakesThemFasterAndNobodyElseIsTouchedByIt() {
        Log Of(uint job) => new Log(job).Every(2.5, 0, 30, 97).Status(30, 2218, 45).Every(2, 30, 60, 97).Lose(60, 2218).Every(2.5, 60, 90, 97).Wipe(90);
        Assert.InRange(Of(Bard).Report().ActiveSeconds, 57, 58);
        Assert.InRange(Of(Viper).Report().ActiveSeconds, 87, 88);
    }

    [Fact]
    public void TimesAreThisComputersClock() {
        var report = Assert.Single(new Log(Viper).Every(2.5, 0, 60, 34606).Wipe(60).Reports(clock: 17));
        Assert.Equal((Log.At(17), Log.At(74.5)), (report.StartUtc, report.EndUtc));
    }

    // ---------------------------------------------------------------- pulls

    [Fact]
    public void AMomentsPullSaysNothing() => Assert.Empty(new Log(Viper).Every(2.5, 0, 14, 34606).Wipe(14).Reports());

    [Fact]
    public void AWipeAndAPauseEndAPull() {
        var log = new Log(Viper).Line(0, 260, "1|1|0|1").Every(2.5, 0, 20, 34606).Wipe(20).Line(20.1, 260, "0|0|1|1");
        log.Line(40, 260, "1|1|0|1").Every(2.5, 40, 60, 34606).Line(60, 260, "0|0|1|1").Line(66, 24, "x");
        Assert.Equal([Log.At(0), Log.At(40)], log.Reports().Select(r => r.StartUtc));
    }

    [Fact]
    public void NothingALogSaysThrows() {
        var log = new Log(Viper);
        foreach (var type in (int[])[1, 2, 3, 11, 12, 20, 21, 22, 23, 25, 26, 30, 33, 34, 260]) {
            log.Line(1, type, "").Line(1, type, "|||||||").Line(1, type, string.Concat(Enumerable.Repeat("FFFFFFFF|", 60)));
        }
        log.Line(2, 2, $"{Me}|Some Body").Reports();
        new PullAnalyzer(XivaFacts.All, () => DateTime.UtcNow, ex => Assert.Fail(ex.ToString())).Line(default, 21, DateTime.UtcNow);
    }

    [Fact]
    public void WithoutStatsTheSpeedIsGuessedFromTheTimesBetweenGcds() {
        var log = new Log(Viper, level: 97).Every(2.4, 0, 60, 34606).Wipe(60); // no worth of speed is known for that level
        Assert.InRange(log.Report().Uptime!.Value, 99, 100);
    }

    // ---------------------------------------------------------------- findings

    [Fact]
    public void AGapIsSaidWithItsTime() {
        var gap = Of(new Log(Viper).Every(2.5, 0, 30, 34606).Every(2.5, 38, 80, 34606).Wipe(80).Report(), "gap")!;
        Assert.Contains("8.0 s at 0:30", gap.Detail);
        Assert.Equal([30], gap.AtSeconds);
    }

    [Fact]
    public void ADeathIsBlamedButNotTheOneThatEndsAWipe() {
        var report = new Log(Viper).Every(2.5, 0, 30, 34606).Dies(30).Status(50, 418, 5).Every(2.5, 52.5, 80, 34606).Wipe(80).Report();
        Assert.Equal("death", report.Findings[0].Key);
        Assert.Contains("20 s", report.Findings[0].Detail);
        Assert.Null(Of(report, "gap"));

        var wipe = new Log(Viper).Every(2.5, 0, 50, 34606).Dies(50).Use(60, 7, source: "10000002").Wipe(60).Report();
        Assert.Null(Of(wipe, "death"));
        Assert.Equal(Weight.Small, Of(wipe, "wiped")!.Weight);
    }

    [Theory]
    [InlineData(100, 1), InlineData(86, 1), InlineData(85, 0)] // Serpent's Ire comes at 86
    public void ACooldownIsOnlyMissedByWhoHasIt(int level, int times) =>
        Assert.Equal(times, new Log(Viper, level).Every(2.5, 0, 100, 34606).Wipe(100).Report().Findings.Count(f => f.Key == "cooldown.34647"));

    [Fact]
    public void ACooldownThatWasJustComingUpIsNotLost() {
        Log Used(double end) => new Log(Viper).Use(5, 34647).Every(2.5, 0, end, 34606).Wipe(end);
        Assert.Null(Of(Used(135).Report(), "cooldown.34647"));
        Assert.Contains("used it once and there was time for 1 more", Of(Used(200).Report(), "cooldown.34647")!.Detail);
        Assert.Null(Of(Used(200).Use(130, 34647).Report(), "cooldown.34647"));
    }

    [Fact]
    public void WhatWasUsedInThePackBeforeIsNotThereYet() {
        var log = new Log(Viper).Every(2.5, 0, 20, 34606).Use(15, 34647).Line(1, 260, "1|1|0|1").Line(20, 260, "0|0|1|1").Line(26, 260, "0|0|0|1");
        log.Line(30, 260, "1|1|0|1").Every(2.5, 30, 120, 34606).Wipe(120);
        Assert.Equal(2, log.Reports().Count);
        Assert.Null(Of(log.Reports()[1], "cooldown.34647"));
    }

    [Fact]
    public void AComboBreaksOnlyWhenAStepComesWithoutTheOneBeforeIt() {
        const uint keen = 16137, brutal = 16139, solid = 16145, burst = 16162;
        var whole = new Log(Gunbreaker).Every(2.5, 0, 60, keen, burst, brutal, solid).Wipe(60);
        Assert.Null(Of(whole.Report(), "combo"));
        var broken = new Log(Gunbreaker).Every(2.5, 0, 30, keen, brutal, solid).Use(30, keen, bonus: 0).Use(32.5, solid, bonus: 0).Every(2.5, 35, 60, keen, brutal, solid).Wipe(60);
        Assert.Equal([32.5], Of(broken.Report(), "combo")!.AtSeconds);
    }

    [Fact]
    public void AProcRunsOutOrIsUsed() {
        Log Got() => new Log(Viper).Every(2.5, 0, 80, 34606).Status(20, 3671, 30).Wipe(80);
        Assert.Equal([50], Of(Got().Lose(50, 3671).Report(), "proc.3671")!.AtSeconds);
        Assert.Null(Of(Got().Use(30, 34626).Lose(30.1, 3671).Report(), "proc.3671"));
        Assert.Null(Of(Got().Lose(80, 3671).Report(), "proc.3671")); // the pull was over
    }

    [Fact]
    public void ADotFallsOffOrStaysUp() {
        Log Dosis() => new Log(Sage).Every(2.5, 0, 120, 24312).Status(3, 2616, 120, Boss).Wipe(120);
        var off = Of(Dosis().Lose(33, 2616, Boss).Status(70, 2616, 60, Boss).Report(), "dot.2616")!;
        Assert.Contains("missing for 37 s", off.Detail);
        Assert.Equal([33], off.AtSeconds);
        Assert.Equal(Weight.Good, Of(Dosis().Report(), "dot.2616")!.Weight);
    }

    [Fact]
    public void FoodAndPotionsAreForEight() {
        Log Fight(int party, bool food) => new Log(Viper, party: party, food: food).Every(2.5, 0, 150, 34606).Wipe(150);
        Assert.Equal((true, true), (Of(Fight(8, false).Report(), "food") is not null, Of(Fight(8, false).Report(), "potion") is not null));
        Assert.Null(Of(Fight(8, true).Report(), "food"));
        Assert.Null(Of(Fight(8, true).Status(3, 49, 30).Report(), "potion"));
        Assert.Equal((null, null), (Of(Fight(4, false).Report(), "food"), Of(Fight(4, false).Report(), "potion")));
    }

    [Fact]
    public void AJobNobodyKnowsStillGetsItsUptimeAndWhatIsTrueForAll() {
        var report = new Log(99).Every(2.5, 0, 30, 34606).Every(2.5, 38, 80, 34606).Wipe(80).Report();
        Assert.NotNull(report.Uptime);
        Assert.NotNull(Of(report, "gap"));
    }

    // ---------------------------------------------------------------- the jobs' data

    public static TheoryData<uint> Jobs() => [.. JobBook.All.Select(j => j.JobId)];

    [Fact]
    public void EveryJobIsThere() {
        Assert.Equal(23, JobBook.All.Count);
        Assert.All(JobBook.All.SelectMany(j => j.Gauge), g => Assert.True(g.MinLevel > 0));
        Assert.All(JobBook.All.SelectMany(j => j.Cooldowns), c => Assert.True(c is { MinLevel: > 0, Recast: > 0, Charges: > 0 }));
        Assert.NotEmpty(JobBook.Of(36)!.IfUsed!.Dots);
        Assert.Empty(JobBook.Of(34)!.Combos); // Meikyo Shisui
    }

    /// <summary>Everything a job has, used and not used, at the cap and far below it.</summary>
    [Theory]
    [MemberData(nameof(Jobs))]
    public void EveryJobGetsAReport(uint id) {
        var job = JobBook.Of(id)!;
        uint[] actions = [34606, .. job.Cooldowns.Select(c => c.Action), .. job.Combos.SelectMany(c => c), .. job.Procs.SelectMany(p => p.Use), .. job.Dots.Select(d => d.Action), .. job.IfUsed?.Cooldowns.Select(c => c.Action) ?? []];
        foreach (var level in (int[])[100, 70, 20]) {
            foreach (var used in (uint[][])[actions, [34606]]) {
                var log = new Log(id, level).Every(2.5, 0, 200, used);
                foreach (var status in job.Buffs.Select(b => b.Status).Concat(job.Procs.Select(p => p.Status))) log.Status(10, status, 30).Status(30, status, 30).Lose(60, status);
                foreach (var dot in job.Dots.Concat(job.IfUsed?.Dots ?? [])) log.Status(10, dot.Status, 30, Boss).Lose(40, dot.Status, Boss);
                var report = log.Wipe(200).Report();
                Assert.NotNull(report.Uptime);
                Assert.InRange(report.Findings.Count, 1, 12);
                Assert.All(report.Findings, f => Assert.False(f.Title.Length == 0 || f.Detail.Length == 0 || f.Detail.EndsWith(' ')));
                Assert.Equal(report.Findings.Count, report.Findings.Select(f => f.Key).Distinct().Count());
                // Somebody whose level doesn't have it yet is never told off for it.
                var later = job.Cooldowns.Where(c => c.MinLevel > level).Select(c => $"cooldown.{c.Action}").Concat(job.Dots.Where(d => d.MinLevel > level).Select(d => $"dot.{d.Status}")).ToHashSet();
                Assert.DoesNotContain(report.Findings, f => later.Contains(f.Key));
            }
        }
    }

    /// <summary>Rows as they are in the game's Action sheet.</summary>
    [Theory]
    [InlineData(16137, 3, 58, 0, 25, 2500)] // Keen Edge
    [InlineData(16146, 3, 8, 58, 300, 2500)] // Gnashing Fang: 30 s of its own
    [InlineData(34620, 3, 15, 58, 400, 3000)] // Vicewinder
    [InlineData(24290, 2, 58, 0, 25, 1000)] // Eukrasia
    [InlineData(37002, 3, 58, 0, 15, 1500)] // Enchanted Moulinet Deux
    [InlineData(34647, 4, 9, 0, 1200, 0)] // Serpent's Ire: an ability
    [InlineData(203, 9, 0, 0, 0, 5100)] // Skyshard: a limit break
    public void TheSheetSaysHowLongAGcdIs(uint id, uint category, uint group, uint additional, int recast, int gcd) {
        var fact = ActionFact.Of(id, "", 0, category, group, additional, 0, recast);
        Assert.Equal((gcd, gcd > 0), (fact.Recast, fact.OnGcd));
    }

    [Fact]
    public void TheLastSecondsOfAWipeAreNobodysGap() {
        Assert.Null(Of(new Log(Viper).Every(2.5, 0, 50, 34606).Lose(58, 1).Wipe(58).Report(), "gap"));
        Assert.NotNull(Of(new Log(Viper).Every(2.5, 0, 30, 34606).Every(2.5, 38, 58, 34606).Wipe(58).Report(), "gap"));
    }

    /// <summary>The boss is gone after a wipe, and the log never says that the DoT on it ended. In the next pull there is another boss.</summary>
    [Fact]
    public void ADotOnTheBossOfTheLastPullIsNotUpInTheNext() {
        const uint dot = 2616; // Eukrasian Dosis III, 30 s
        var log = new Log(Sage).Status(1, dot, 30, Boss).Every(2.5, 0, 60, 24312).Wipe(60).Every(2.5, 100, 200, 24312).Use(110, 24314).Status(110, dot, 30, Add).Wipe(200);
        var pulls = log.Reports();
        Assert.Equal(2, pulls.Count);
        Assert.Equal([new(1, 32)], Lane(pulls[0]));
        Assert.Equal([new(10, 41)], Lane(pulls[1]));
        Assert.NotNull(Of(pulls[1], $"dot.{dot}"));

        static IReadOnlyList<RotationStretch> Lane(PullReport pull) => Assert.Single(pull.Rotation!.Lanes, l => l.Name.StartsWith("Eukrasian", StringComparison.Ordinal)).Up;
    }

    // ---------------------------------------------------------------- the time line

    private const uint Reaving = 34647; // Serpent's Ire: 120 s, one charge

    private static Rotation Timeline(double seconds, double[] uses, RotationStretch[]? away = null, double[]? earlier = null) => new(
        Viper, 100, seconds, [.. uses.Select(u => new RotationStep(Reaving, u, 0, 0, false))], [.. (earlier ?? []).Select(u => new RotationStep(Reaving, u, 0, 0, false))],
        [], away ?? [], [], new Dictionary<uint, RotationLabel> { [Reaving] = new("Serpent's Ire", 1) });

    [Fact]
    public void ACooldownWaitsFromWhenItIsBackUntilItIsUsed() {
        var lane = Assert.Single(Rotations.Cooldowns(Timeline(300, [5, 140])));
        Assert.Equal([5, 140], lane.Uses);
        Assert.Equal([new(125, 140), new(260, 300)], lane.Waiting); // nobody is blamed for the first five seconds
        Assert.Equal([new(5, 125), new(140, 260)], lane.Cooling);
    }

    [Fact]
    public void NothingWaitsWhileThereIsNothingToHitOrWhatWasUsedBeforeIsNotBack() {
        var lane = Assert.Single(Rotations.Cooldowns(Timeline(300, [5, 140], [new(120, 138.5), new(270, 280)], [])));
        Assert.Equal([new(260, 270), new(280, 300)], lane.Waiting);
        lane = Assert.Single(Rotations.Cooldowns(Timeline(200, [80], earlier: [-60])));
        Assert.Equal([new(60, 80)], lane.Waiting);
    }

    [Fact]
    public void TwoPullsAreComparedAsFarAsBothWent() {
        var use = Assert.Single(Rotations.Compare(Timeline(300, [5, 125, 245]), Timeline(150, [5])));
        Assert.Equal((2, 1), (use.Mine, use.Theirs));
    }

    [Fact]
    public void NothingInTheJobsDataLeadsOutOfTheGame() {
        using var file = typeof(JobBook).Assembly.GetManifestResourceStream("Analysis.jobs.json")!;
        Assert.DoesNotContain("http", new StreamReader(file).ReadToEnd(), StringComparison.OrdinalIgnoreCase);
    }

    // ---------------------------------------------------------------- on disk

    [Fact]
    public async Task ReportsAreKeptOnceAndADamagedFileIsSkipped() {
        var folder = Directory.CreateTempSubdirectory("reports").FullName;
        try {
            PullReport Pull(int minute) => new(Log.At(minute * 60), Log.At((minute + 1) * 60), 1, Viper, 97.5, 60, [new Finding("gap", Weight.Medium, "t", "d", 7, [1.5])]);
            var store = new ReportStore(folder, ex => Assert.Fail(ex.ToString()));
            await store.Written;
            Assert.Equal((0, 0L), (store.Entries.Count, store.Version));
            store.Save(Pull(10));
            store.Save(Pull(0));
            var version = store.Version;
            store.Save(Pull(10));
            Assert.Equal(version, store.Version);
            Assert.Same(store.Entries, store.Entries);
            Assert.Equal([Log.At(0), Log.At(600)], store.Entries.Select(r => r.StartUtc));
            await store.Written;
            Assert.Equal(2, Directory.GetFiles(folder).Length);

            File.WriteAllText(Path.Combine(folder, "20260101-000000-0000000.json"), "{\"StartUtc\":");
            File.WriteAllText(Path.Combine(folder, "20260101-000000-0000001.json"), "{}");
            var again = new ReportStore(folder, ex => Assert.Fail(ex.ToString()));
            await again.Written;
            Assert.Equal(2, again.Entries.Count);
            Assert.True(again.Version > 0);
            Assert.Equal(DateTimeKind.Utc, again.Entries[0].StartUtc.Kind);
            Assert.Equal((97.5, "gap", 1.5), (again.Entries[0].Uptime, again.Entries[0].Findings[0].Key, again.Entries[0].Findings[0].AtSeconds[0]));
            Assert.Equal([Log.At(600)], again.For(Log.At(300), Log.At(601)).Select(r => r.StartUtc));
            Assert.Empty(again.For(Log.At(60), Log.At(600)));
            again.Save(Pull(0)); // the same log read again
            await again.Written;
            Assert.Equal((2, 4), (again.Entries.Count, Directory.GetFiles(folder).Length));
        } finally {
            Directory.Delete(folder, true);
        }
    }
}
