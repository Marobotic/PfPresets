using System.Diagnostics;
using NativeMeter.Analysis;
using NativeMeter.Logs;
using Xunit;
using Xunit.Abstractions;

namespace NativeMeter.Rdps.Tests;

/// <summary>Everybody of the party in one go, the bosses of a pull and whether their enrage ended it. On real logs.</summary>
public sealed class PartyRealLogTests(ITestOutputHelper output) {
    /// <summary>Each of the others comes out as if the log had been read for them alone.</summary>
    [RealLogTheory]
    [MemberData(nameof(RealLogTests.Files), MemberType = typeof(RealLogTests))]
    public void TheOthersAreJudgedAsIfTheLogWereTheirs(string file) {
        var path = Path.Combine(RealLogTheoryAttribute.Folder, file);
        if (new FileInfo(path).Length > 26 << 20) return; // the biggest say nothing that these don't, and take a minute
        var clock = Stopwatch.StartNew();
        var together = XivaFacts.Judged(path);
        var took = clock.ElapsedMilliseconds;
        var ids = File.ReadLines(path).Where(l => l.StartsWith("11|", StringComparison.Ordinal)).SelectMany(l => l.Split('|')[3..^1]).Distinct().Take(8).ToList();
        var names = File.ReadLines(path).Where(l => l.StartsWith("03|1", StringComparison.Ordinal) || l.StartsWith("03|", StringComparison.Ordinal)).Select(l => l.Split('|')).Where(f => ids.Contains(f[2])).GroupBy(f => f[2]).ToDictionary(g => g.Key, g => g.First()[3]);
        int same = 0, all = 0;
        foreach (var (id, name) in names) {
            var alone = XivaFacts.Judged(path, id).ToDictionary(p => p.Report.StartUtc, p => p.Report);
            foreach (var (report, pull) in together) {
                if (pull.Player == Convert.ToUInt32(id, 16) || report.Others.FirstOrDefault(o => o.Name == name)?.Report is not { } theirs || !alone.TryGetValue(report.StartUtc, out var one)) continue;
                all++;
                if (theirs.Uptime == one.Uptime && theirs.Findings.Select(f => (f.Key, f.Short)).SequenceEqual(one.Findings.Select(f => (f.Key, f.Short))) && theirs.Rotation!.Steps.SequenceEqual(one.Rotation!.Steps)) same++;
                else output.WriteLine($"{name} {report.StartUtc:HH:mm:ss}: {theirs.Uptime:0.00} / {one.Uptime:0.00}, steps {theirs.Rotation!.Steps.Count} / {one.Rotation!.Steps.Count}, {string.Join(' ', theirs.Findings.Select(f => f.Key + f.Short))} / {string.Join(' ', one.Findings.Select(f => f.Key + f.Short))}");
            }
        }
        output.WriteLine($"{same} of {all} the same, {together.Count} pulls in {took} ms");
        Assert.Equal(all, same);
    }

    /// <summary>A run in the middle of an evening's log: only its duty is read, and comes out as from a log of its own, with everybody in it.</summary>
    [RealLogTheory]
    [InlineData("20261223_038_2CF.log", 0)]
    [InlineData("20261219_071_4B9.log", 0)]
    [InlineData("20261219_071_4B9.log", -17.5)] // the meter's clock is not the server's
    [InlineData("20261223_057_309.log", -17.5)]
    [InlineData("20261223_057_309.log", 21)]
    public void AnOldRunIsReadOutOfItsLog(string file, double clock) {
        var part = Path.Combine(RealLogTheoryAttribute.Folder, file);
        if (!File.Exists(part)) return;
        var folder = Directory.CreateTempSubdirectory("old").FullName;
        try {
            var evening = Path.Combine(folder, "evening.log");
            using (var all = File.Create(evening)) {
                foreach (var one in (string[])["20261219_002_309.log", file, "20261225_002_4DD.log"]) {
                    using var from = File.OpenRead(Path.Combine(RealLogTheoryAttribute.Folder, one));
                    from.CopyTo(all);
                }
            }
            var expected = XivaFacts.Judged(part).Select(p => p.Report).Select(r => r with { StartUtc = r.StartUtc.AddSeconds(clock), EndUtc = r.EndUtc.AddSeconds(clock) }).ToList();
            var run = new FightRun("x", 1, [.. expected.Select(r => new RunPull(r.StartUtc, (r.EndUtc - r.StartUtc).TotalSeconds, "Ended", "1"))]);
            var log = new LogFile(evening, new FileInfo(evening).Length, DateTime.UtcNow, false);
            var store = new ReportStore(Path.Combine(folder, "reports"));
            store.Written.Wait();
            // One that an earlier version has judged.
            store.Save(expected[0] with { Version = 3, Party = [], Others = [], Rotation = null, Uptime = 1 });
            var old = new OldPulls(store, () => new SavedLog(XivaFacts.All, store, ex => throw ex) { Held = [] }, Path.Combine(folder, "reports", "read.txt"), ex => throw ex);
            Assert.True(old.Needs(run, [log]));
            Assert.False(old.Needs(run, []));
            old.Read(run, [log]);
            old.Done.Wait();
            store.Written.Wait();
            Assert.Equal(expected.Select(r => (r.StartUtc, r.Uptime, r.Party.Count, r.Phases.Count)), store.Entries.Select(r => (r.StartUtc, r.Uptime, r.Party.Count, r.Phases.Count)));
            Assert.False(old.Needs(run, [log]));
            Assert.False(new OldPulls(store, () => null!, Path.Combine(folder, "none.txt"), _ => { }).Needs(run, [log])); // everything has its report
            var more = run with { Pulls = [.. run.Pulls, new RunPull(run.EndUtc.AddSeconds(60), 90, "Ended", "2")] };
            Assert.True(new OldPulls(store, () => null!, Path.Combine(folder, "none.txt"), _ => { }).Needs(more, [log]));
            Assert.False(new OldPulls(store, () => null!, Path.Combine(folder, "reports", "read.txt"), _ => { }).Needs(more, [log])); // read once, also when the game is started again

            var again = new ReportStore(Path.Combine(folder, "reports"));
            again.Written.Wait();
            var others = again.PartyOf(again.Entries[0]).Result;
            Assert.Equal(expected[0].Others.Select(o => (o.Name, o.Report.Uptime, o.Report.Rotation!.Steps.Count)), others.Select(o => (o.Who, o.Uptime, o.Rotation!.Steps.Count)));
            Assert.NotEmpty(others);
        } finally {
            Directory.Delete(folder, true);
        }
    }

    [RealLogTheory]
    [MemberData(nameof(RealLogTests.Files), MemberType = typeof(RealLogTests))]
    public void EveryPullHasItsBosses(string file) {
        foreach (var (report, pull) in XivaFacts.Judged(Path.Combine(RealLogTheoryAttribute.Folder, file))) {
            output.WriteLine($"{report.StartUtc:HH:mm:ss} {(report.EndUtc - report.StartUtc).TotalSeconds:0} s {(pull.Won ? "won" : "lost")}: {string.Join(" > ", report.Phases.Select(p => $"{p.Name} {p.From:0}-{p.To:0} {p.PercentLeft:0.0}% {p.Uptime:0.0}"))}{(report.Enrage is { } e ? $"  ENRAGE {e.Ability} at {e.At}, {e.Needed} over {e.Mark}%" : "")} | {string.Join(' ', report.Party.Select(m => $"{m.JobId}:{m.Uptime:0.0}"))}");
            Assert.All(report.Phases, p => Assert.True(p.From <= p.To && p.Hp >= 0 && p.Hp <= p.MaxHp, $"{p}"));
            Assert.InRange(report.Party.Count, 1, 8);
            if (report.Phases.Count < 2) continue;
            foreach (var p in report.Phases) {
                Assert.All(p.Findings, f => Assert.All(f.Moments, m => Assert.InRange(m.From, p.From - 1, p.To + 1)));
                Assert.InRange(p.PausedSeconds, 0, p.To - p.From + 0.1);
            }
            // Nobody used more in the parts than in the whole, and the uptimes of the parts lie around that of the whole.
            foreach (var check in report.Checks.Where(c => c.Key.StartsWith("cooldown.", StringComparison.Ordinal)))
                Assert.True(report.Phases.Sum(p => p.Checks.Where(c => c.Key == check.Key).Sum(c => c.Did)) <= check.Did, check.Key);
            if (report.Uptime is { } whole && report.Phases.Where(p => p.Uptime is not null && p.To - p.From > 30).Select(p => p.Uptime!.Value).ToList() is { Count: > 1 } parts)
                Assert.InRange(whole, parts.Min() - 4, parts.Max() + 4);
        }
    }
}

public sealed class EnrageTests {
    [Fact]
    public void TheListKnowsDancingMad() {
        Assert.True(BossWatch.IsEnrage(1363, 0xBAE1));
        Assert.True(BossWatch.IsEnrage(777, 0x2B90));
        Assert.False(BossWatch.IsEnrage(1363, 0xC622)); // the same name, on the way
    }
}
