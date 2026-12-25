using System.Text;
using NativeMeter.Combat;
using NativeMeter.Data;
using NativeMeter.Logs;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>Writes a log as ACT and IINACT do. Everybody in it is made up.</summary>
internal sealed class FakeLog {
    public const string Me = "10FF0001", Mate = "10FF0002", Third = "10FF0003", Stranger = "10FF0009", Pet = "40000010", Boss = "40000100", Add = "40000101";
    private const string Hash = "0123456789abcdef";

    private readonly StringBuilder text = new();
    private readonly Dictionary<string, string> names = new() {
        [Me] = "Tini Poutini", [Mate] = "Potato Chippy", [Third] = "Tater Tot", [Stranger] = "Some Body", [Pet] = "Carbuncle", [Boss] = "Striking Dummy", [Add] = "Little Dummy",
    };
    private int sequence;

    /// <summary>A log's times are local, with the offset behind them.</summary>
    public DateTimeOffset Now { get; set; } = new(2026, 12, 15, 21, 0, 0, TimeSpan.FromHours(1));
    public override string ToString() => text.ToString();

    public FakeLog After(double seconds) {
        Now = Now.AddSeconds(seconds);
        return this;
    }

    public FakeLog Raw(string line) {
        text.Append(line).Append("\r\n");
        return this;
    }

    public FakeLog Line(int type, params object[] fields) => Raw($"{type:00}|{Now:yyyy-MM-ddTHH:mm:ss.fffffffzzz}|{string.Join('|', fields)}|{Hash}");

    /// <summary>What a log starts with: the zone, who is playing, who is there, the party.</summary>
    public FakeLog Start(string zone = "553") => Line(1, zone, "Some Duty").Line(2, Me, names[Me])
        .Seen(Me, job: 0x15).Seen(Mate, job: 0x1C).Seen(Third, job: 0x1F).Seen(Stranger, job: 0x13).Seen(Pet, owner: Mate).Seen(Boss).Seen(Add)
        .Line(11, 3, Me, Mate, Third);

    public FakeLog Seen(string id, int job = 0, string owner = "0000", int level = 100) =>
        Line(3, id, names[id], $"{job:X2}", $"{level:X}", owner, "28", "Jenova", 0, 0, 100000, 100000, 10000, 10000, "", "", "1.5", "-2", "0", "3.1");

    public FakeLog Combat(bool on) => Line(260, on ? 1 : 0, on ? 1 : 0, 1, 1);
    public FakeLog Director(string command) => Line(33, "8003F001", command, "00", "00", "00", "00");
    public FakeLog Wipe() => Director("40000005").After(0.1).Combat(false).After(10).Director("40000006");

    /// <param name="flags">Type, then crit (2000) and direct hit (4000): 3 is a plain hit, 6003 both, 4 a heal.</param>
    /// <param name="damage">As the log has it: the amount in the first four digits.</param>
    public FakeLog Hit(string source, string target, string flags, string damage, string action = "1F4", string owner = "0000", string second = "0|0") {
        var rest = string.Join('|', Enumerable.Repeat("0|0", 6));
        const string place = "|10000|10000|||1|2|0|3";
        return Line(21, source, names[source], action, "Some Action", target, names[target], flags, damage, second, rest,
            "90000|100000" + place, "90000|100000" + place, $"{++sequence:X8}", 0, 1, owner, "", "01", action, action, "0.600", "7FFF");
    }

    public FakeLog Tick(string target, string which, string amount, string source, string status = "0") =>
        Line(24, target, names[target], which, status, amount, "90000|100000|10000|10000|||1|2|0|3", source, names.GetValueOrDefault(source, ""), "FFFFFFFF", "1|1|1|1|||1|2|0|3");

    public FakeLog Dies(string id, string killer) => Line(25, id, names[id], killer, names[killer]);
    public FakeLog Gains(string target, string status, string source, double seconds, string stacks = "00") => Line(26, status, "Some Status", $"{seconds:0.00}", source, names[source], target, names[target], stacks, 100000, 100000);
    public FakeLog Loses(string target, string status, string source) => Line(30, status, "Some Status", "0.00", source, names[source], target, names[target], "00", 100000, 100000);
}

/// <summary>A log becomes the same battles the meter would have made of the fights itself.</summary>
public sealed class ActLogTests : IDisposable {
    private readonly string dir = Directory.CreateDirectory(Path.Combine(Path.GetTempPath(), "nm-log-" + Guid.NewGuid().ToString("N"))).FullName;

    public void Dispose() => Directory.Delete(dir, recursive: true);

    private static ZoneInfo Zone(uint id) => new(id, id == 0x553 ? 1100u : 0, id == 0x553 ? "Some Duty" : id == 0x81 ? "Some City" : "", id == 0x900);
    private static uint Category(uint action) => action switch { 0x100 => AutoHitTable.LimitBreakCategory, 0x1F4 => AutoHitTable.WeaponskillCategory, _ => 0 };

    private string Write(FakeLog log) {
        var path = Path.Combine(dir, "Network_30307_20261215.log");
        File.WriteAllText(path, log.ToString());
        return path;
    }

    private ActLogImport Import(FakeLog log, bool growing = false) {
        var import = new ActLogImport(new HistoryStore(dir), new OurFightsTests.NoText(), Zone, Category);
        import.Run(Write(log), growing, default);
        return import;
    }

    private IReadOnlyList<HistoryEntry> History => new HistoryStore(dir).Entries;
    private static MeterPlayer Of(MeterSnapshot battle, string name) => battle.Players.Single(p => p.Name == name);

    private static List<EncounterSummary> Fights(FakeLog log) {
        var (fights, sequence) = (new List<EncounterSummary>(), 0L);
        var encounters = new EncounterManager(() => ++sequence);
        encounters.EncounterFinished += fights.Add;
        var reader = new ActLogReader(Zone, Category, () => ++sequence) {
            Emit = e => {
                encounters.Tick(e.TimeUtc);
                encounters.Process(e);
            },
        };
        foreach (var line in log.ToString().Split('\n')) reader.Read(Encoding.UTF8.GetBytes(line));
        encounters.EndCurrent(EncounterEndReason.OutOfCombat, reader.Time);
        return fights;
    }

    private static FakeLog Pull(FakeLog? log = null) => (log ?? new FakeLog().Start().After(5))
        .Hit(FakeLog.Me, FakeLog.Boss, "3", "3E80000").After(0.8).Combat(true)        // 1000
        .Hit(FakeLog.Me, FakeLog.Boss, "6003", "7D00000").After(9.2)                  // 2000, critical and direct
        .Hit(FakeLog.Mate, FakeLog.Boss, "3", "423F400F").After(10)                   // 999999, one of the big ones
        .Hit(FakeLog.Pet, FakeLog.Boss, "3", "640000", owner: FakeLog.Mate)           // 100, for its owner
        .Hit(FakeLog.Stranger, FakeLog.Boss, "3", "3E80000")                          // not in the party
        .Hit(FakeLog.Boss, FakeLog.Third, "3", "1F40000").After(5)                    // 500 taken
        .Hit(FakeLog.Third, FakeLog.Third, "4", "C80000")                             // 200 healed
        .Tick(FakeLog.Boss, "DoT", "FA", FakeLog.Third).After(5)                      // 250
        .Dies(FakeLog.Third, FakeLog.Boss)
        .Hit(FakeLog.Me, FakeLog.Boss, "3", "4000000", action: "100").After(1);       // a limit break is nobody's

    [Fact]
    public void AFightIsWhatItWouldBeFromTheGame() {
        Assert.Equal(1, Import(Pull().Wipe()).Added);
        var entry = Assert.Single(History);
        Assert.Equal(("Some Duty", "Wiped", "Tini Poutini", HistoryEntry.FromLog, 3), (entry.Title, entry.Result, entry.Character, entry.Source, entry.Players));
        Assert.Equal(new DateTime(2026, 12, 15, 20, 0, 5, DateTimeKind.Utc), entry.StartUtc);
        Assert.Equal(30, entry.DurationSeconds, precision: 3);

        var battle = new HistoryStore(dir).Load(entry.Id)!;
        var (me, mate, third) = (Of(battle, "Tini Poutini"), Of(battle, "Potato Chippy"), Of(battle, "Tater Tot"));
        Assert.Equal((3000L, 50.0, 50.0, 21u, 100), (me.Damage, me.Crit, me.DirectHit, me.ClassJobId, me.Level));
        Assert.Equal((1_000_099L, 28u), (mate.Damage, mate.ClassJobId));
        Assert.Equal((250L, 200L, 500L, 1), (third.Damage, third.HealingDone, third.DamageTakenTotal, third.Deaths));
    }

    [Fact]
    public void ASingleBlowIsNoBattle() {
        var import = Import(Pull(new FakeLog().Start().Combat(false).Hit(FakeLog.Me, FakeLog.Add, "3", "3E80000").After(40)).Wipe());
        Assert.Equal((1, 0), (import.Added, import.Known));
    }

    [Fact]
    public void ALineThatIsBrokenOrNotFromALogChangesNothing() {
        var clean = Pull().Wipe().ToString().Split("\r\n");
        var whole = clean.First(l => l.StartsWith("21|"));
        string[] rubbish = [
            "", "|", "21", "21|", "Hello there", "\u0001\u0002|\u0003", "99999999999|2026", "21|" + new string('|', 300),
            whole[..^17], whole[..(whole.Length / 2)], whole[..60] + whole, whole.Replace("3E80000", "3E8xx00"), whole.Replace("10FF0001", "1zFF0001"),
            whole.Replace("2026-12-15T", "1970-01-01T"), whole.Replace("2026-12-15T", "9026-12-15T"), whole.Replace("2026-12-15T", "2026-19-15T"),
        ];
        var log = new FakeLog();
        for (var i = 0; i < clean.Length; i++) log.Raw(clean[i]).Raw(rubbish[i % rubbish.Length]);

        var (expected, actual) = (Assert.Single(Fights(Pull().Wipe())), Assert.Single(Fights(log)));
        Assert.Equal(expected.Duration, actual.Duration);
        Assert.Equal(expected.Combatants.Select(c => (c.EntityId, c.Damage, c.Healing, c.DamageTaken, c.Hits)), actual.Combatants.Select(c => (c.EntityId, c.Damage, c.Healing, c.DamageTaken, c.Hits)));
    }

    [Fact]
    public void TheSameLogAgainAddsNothing() {
        var log = Pull(Pull().Wipe().After(20)).Wipe();
        Assert.Equal((2, 0), (Import(log) is var first ? first.Added : 0, first.Known));
        var again = Import(log);
        Assert.Equal((0, 2), (again.Added, again.Known));
        Assert.Equal(2, History.Count);
    }

    [Theory]
    [InlineData(0, 30, "Some Duty", "Tini Poutini", false)]  // the same fight, by the meter's own capture
    [InlineData(-3, 33, "Some Duty", "Potato Chippy", false)]
    [InlineData(5, 8, "Some Duty", "Tini Poutini", false)]   // the meter was started halfway
    [InlineData(40, 60, "Some Duty", "Tini Poutini", true)]  // the next pull
    [InlineData(0, 30, "Another Duty", "Tini Poutini", true)]
    [InlineData(0, 30, "Some Duty", "Some Body", true)]      // another party in another copy of the duty
    public void AFightTheMeterHasRecordedItselfIsNotAddedAgain(int start, int seconds, string title, string player, bool added) {
        var row = new MeterPlayer {
            EntityId = 1, Name = player, Job = "", JobName = "", ClassJobId = 1, Role = Role.Tank, Level = 100, Dps = 1, RDps = 1, Given = 0, Received = 0,
            Hps = 0, Dtps = 0, Crit = 0, DirectHit = 0, Deaths = 0, Damage = 1, Actions = [], BuffsGiven = [], BuffsReceived = [],
        };
        var began = new DateTime(2026, 12, 15, 20, 0, 5, DateTimeKind.Utc).AddSeconds(start);
        new HistoryStore(dir).Save(HistoryStore.NewId(began), new MeterSnapshot { Title = title, DurationSeconds = seconds, Players = [row], PickerLabel = "" }, began, "Ended", player);
        Assert.Equal(added ? 1 : 0, Import(Pull().Wipe()).Added);
    }

    [Theory]
    [InlineData(true)]   // it came from this log
    [InlineData(false)]  // the meter had recorded it itself, by a clock two seconds off
    public void ABattleThatWasErasedDoesNotComeBack(bool fromLog) {
        var log = Pull(Pull().Wipe().After(20)).Wipe();
        if (fromLog) Import(log);
        else Import(Pull(new FakeLog { Now = new FakeLog().Now.AddSeconds(2) }.Start().After(5)).Wipe()); // stands in for it
        new HistoryStore(dir).Erase([History[0].Id]);

        var again = Import(log);
        Assert.Equal(fromLog ? (0, 2) : (1, 1), (again.Added, again.Known));
        Assert.Single(History);
    }

    [Fact]
    public void AFightStillGoingOnIsLeftForLater() {
        var log = Pull(Pull().Wipe().After(20));
        Assert.Equal(1, Import(log, growing: true).Added);
        var later = Import(log.Hit(FakeLog.Me, FakeLog.Boss, "3", "3E80000").Wipe());
        Assert.Equal((1, 1), (later.Added, later.Known));
        Assert.Equal(["Wiped", "Wiped"], History.Select(e => e.Result));
    }

    [Fact]
    public void WithoutTheCombatLinesAPauseInAFightDoesNotSplitIt() {
        static FakeLog Hits(FakeLog log) => log.Hit(FakeLog.Me, FakeLog.Boss, "3", "3E80000").After(1).Hit(FakeLog.Boss, FakeLog.Me, "3", "3E80000");
        var log = Hits(Hits(new FakeLog().Start()).After(46)); // the longest there is in one ultimate
        Assert.Single(Fights(log));
        Assert.Equal(2, Fights(Hits(log.After(90))).Count);
        Assert.Equal(3, Fights(Hits(log.After(5).Director("40000005").After(15))).Count);
    }

    [Fact]
    public void AZoneAndAClearEndAFight() {
        var log = Pull().Director("40000002").After(0.5).Director("40000003").After(30);
        log.Combat(false).Start("81");
        Pull(log).Line(1, "553", "Some Duty");
        Assert.Equal([EncounterEndReason.Cleared, EncounterEndReason.ZoneChange], Fights(log).Select(f => f.EndReason!.Value));
        Assert.Equal(["Some Duty", "Some City"], Fights(log).Select(f => f.DutyName));
        Assert.Equal("Some Duty", Fights(Pull(new FakeLog().Start("7FF"))).Single().DutyName); // a zone the game doesn't know: as the log calls it
    }

    [Fact]
    public void AGuaranteedCriticalHitIsKnownByWhatTheCasterHad() {
        const string reassembled = "353"; // 851
        var log = new FakeLog().Start().Combat(true)
            .Gains(FakeLog.Me, reassembled, FakeLog.Me, 5)
            .Hit(FakeLog.Me, FakeLog.Boss, "6003", "3E80000").Loses(FakeLog.Me, reassembled, FakeLog.Me).After(2.5)
            .Hit(FakeLog.Me, FakeLog.Boss, "6003", "3E80000");
        var hits = Assert.Single(Fights(log)).Events.OfType<DamageDone>().Select(d => (d.Flags & HitFlags.AutoCritical) != 0);
        Assert.Equal([true, false], hits);
    }

    [Fact]
    public void AnAllyWithAJobThatWeHitIsAnEnemyAfterAll() {
        var log = new FakeLog().Start().Seen(FakeLog.Add, job: 0x13);
        Assert.Single(Fights(log.Hit(FakeLog.Me, FakeLog.Add, "3", "3E80000").After(1).Hit(FakeLog.Add, FakeLog.Me, "3", "3E80000")));
    }

    [Fact]
    public void WhoHoldsABuffWhenSomebodyStartsToListenIsSaid() {
        var reader = new ActLogReader(Zone, Category, () => 1);
        var log = new FakeLog().Start().Gains(FakeLog.Boss, "4C5", FakeLog.Mate, 20).Gains(FakeLog.Me, "31", FakeLog.Me, 20).Loses(FakeLog.Me, "31", FakeLog.Me).Gains(FakeLog.Stranger, "31", FakeLog.Stranger, 20);
        foreach (var line in log.ToString().Split('\n')) reader.Read(Encoding.UTF8.GetBytes(line));
        Assert.Equal(0x10FF0001u, reader.PlayerId);
        Assert.Equal(7, reader.Present().OfType<CombatantSeen>().Count());
        Assert.Equal(0x4C5u, Assert.Single(reader.Present().OfType<StatusGained>()).StatusId);
    }

    [Fact]
    public void AFileThatGrowsWhileItIsReadGivesTheSameLines() {
        var log = Pull(Pull().Wipe().After(20)).Wipe();
        var whole = Encoding.UTF8.GetBytes(log.ToString());
        var path = Path.Combine(dir, "Network_growing.log");
        using var writer = new FileStream(path, FileMode.Append, FileAccess.Write, FileShare.ReadWrite);
        using var lines = new LogLines(path);
        var events = new List<CombatEvent>();
        var reader = new ActLogReader(Zone, Category, () => 0) { Emit = events.Add };
        var random = new Random(7);
        for (var at = 0; at < whole.Length;) { // IINACT flushes in the middle of lines, and of letters
            var next = Math.Min(random.Next(1, 700), whole.Length - at);
            writer.Write(whole, at, next);
            writer.Flush();
            at += next;
            while (lines.ReadOn((line, _) => reader.Read(line))) { }
        }
        var expected = new List<CombatEvent>();
        var atOnce = new ActLogReader(Zone, Category, () => 0) { Emit = expected.Add };
        foreach (var line in log.ToString().Split('\n')) atOnce.Read(Encoding.UTF8.GetBytes(line));
        Assert.Equal(expected.Select(e => (e.GetType(), e.TimeUtc)), events.Select(e => (e.GetType(), e.TimeUtc)));
        Assert.NotEmpty(events);
    }

    [Fact]
    public void AFileOfSomethingElseIsReadToItsEnd() {
        var path = Path.Combine(dir, "Network_notalog.log");
        File.WriteAllBytes(path, [.. new byte[3_000_000], .. "\n"u8, .. Encoding.UTF8.GetBytes(Pull().Wipe().ToString())]);
        var reader = new ActLogReader(Zone, Category, () => 0);
        using var lines = new LogLines(path);
        while (lines.ReadOn((line, _) => reader.Read(line))) { }
        Assert.Equal(8, reader.Actions); // what comes after three megabytes without a line break still counts
    }
}
