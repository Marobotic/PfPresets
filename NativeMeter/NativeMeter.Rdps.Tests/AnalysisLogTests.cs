using System.Buffers.Text;
using System.Globalization;
using System.Text;
using System.Text.Json;
using NativeMeter.Analysis;
using NativeMeter.Logs;
using Xunit;
using Xunit.Abstractions;

namespace NativeMeter.Rdps.Tests;

/// <summary>What xivanalysis knows of the game, in place of the game's sheets (tools/analysis/facts.mjs writes it).</summary>
internal sealed class XivaFacts : IGameFacts {
    private readonly Dictionary<uint, ActionFact> actions;
    private readonly Dictionary<uint, StatusFact> statuses;

    public static readonly XivaFacts All = new();

    private XivaFacts() {
        var file = JsonSerializer.Deserialize<JsonElement>(File.ReadAllBytes(Environment.GetEnvironmentVariable("ANALYSIS_FACTS") is { Length: > 0 } other ? other // the game's own, say
            : Path.Combine(AppContext.BaseDirectory, "Fixtures", "xiva-facts.json")));
        actions = file.GetProperty("actions").EnumerateArray().Select(a => new ActionFact(a[0].GetUInt32(), a[1].GetString()!, a[2].GetUInt32(), a[3].GetInt32() == 1,
            a[4].GetInt32(), a[5].GetInt32(), (SpeedStat)a[8].GetInt32(), a[9].GetInt32() == 1)).ToDictionary(a => a.Id);
        statuses = file.GetProperty("statuses").EnumerateArray().Select(s => new StatusFact(s[0].GetUInt32(), s[1].GetString()!, s[2].GetUInt32(), false)).ToDictionary(s => s.Id);
        foreach (var id in file.GetProperty("unableToAct").EnumerateArray().Select(s => s.GetUInt32()))
            statuses[id] = statuses.TryGetValue(id, out var known) ? known with { StopsActing = true } : new StatusFact(id, "", 0, true);
    }

    public ActionFact? Action(uint id) => actions.GetValueOrDefault(id >= Happening.Item ? (id - Happening.Item) % 1_000_000 + 1_000_000 : id);
    public StatusFact? Status(uint id) => statuses.GetValueOrDefault(id);
    /// <summary>xivanalysis takes level 100's worth of speed at every level. ANALYSIS_THEIRS makes ours do the same, to compare everything else.</summary>
    private static readonly bool Theirs = Environment.GetEnvironmentVariable("ANALYSIS_THEIRS") is { Length: > 0 };
    public (int, int)? Speed(int level) => (Theirs ? 100 : level) switch { 100 => (420, 2780), 90 => (400, 1900), 80 => (380, 1300), 70 => (364, 900), _ => null };

    /// <summary>Every pull of a saved log.</summary>
    /// <param name="player">Somebody else in it, to be judged in place of whose log it is. Their stats aren't in it.</param>
    public static List<(PullReport Report, PullRecord Pull)> Judged(string path, string? player = null) {
        var pulls = new List<(PullReport, PullRecord)>();
        var errors = new List<Exception>();
        var now = DateTime.UnixEpoch;
        var analyzer = new PullAnalyzer(All, () => now, errors.Add);
        analyzer.Analysed += (report, pull) => pulls.Add((report, pull));
        using var log = new LogLines(path);
        while (log.ReadOn((line, _) => {
            if (!Utf8Parser.TryParse(line, out int type, out var used) || line.Length < used + 34 || !Utf8Parser.TryParse(line[(used + 1)..], out DateTimeOffset at, out var _, 'O')) return;
            now = at.UtcDateTime;
            if (player is not null && type == 12) return;
            if (player is not null && type == 2) line = Encoding.UTF8.GetBytes($"02|{at:O}|{player}|Somebody|0123456789abcdef");
            analyzer.Line(line, type, now);
        })) { }
        analyzer.End();
        Assert.Empty(errors);
        return pulls;
    }
}

/// <summary>Real logs. What comes out goes to ANALYSIS_OUT, a file for each log, when that is set: for tools/analysis/compare.mjs and to read.</summary>
public sealed class AnalysisRealLogTests(ITestOutputHelper output) {
    [RealLogTheory]
    [MemberData(nameof(RealLogTests.Files), MemberType = typeof(RealLogTests))]
    public void EveryPullOfARealLog(string file) {
        var pulls = XivaFacts.Judged(Path.Combine(RealLogTheoryAttribute.Folder, file));
        foreach (var (report, pull) in pulls) {
            Assert.Equal(pull.Start, new DateTimeOffset(report.StartUtc).ToUnixTimeMilliseconds()); // the log's own clock
            Assert.InRange(report.Findings.Count, 0, 12);
            Assert.InRange(report.Uptime ?? 0, 0, 100);
            Assert.Equal(report.Findings.Count, report.Findings.Select(f => f.Key).Distinct().Count());
            var rotation = report.Rotation!;
            Assert.True(rotation.IsWhole);
            Assert.Equal((pull.End - pull.Start) / 1000.0, rotation.Seconds, 2);
            Assert.All(rotation.Steps, s => Assert.InRange(s.At, -PullRecord.Before / 1000.0 - 5, rotation.Seconds));
            Assert.All(rotation.Away.Concat(rotation.Dead).Concat(rotation.Lanes.SelectMany(l => l.Up)), s => Assert.True(s.From <= s.To));
            foreach (var cd in Rotations.Cooldowns(rotation)) {
                // Nothing waits while it comes back, and nothing comes back after the pull.
                Assert.All(cd.Waiting, w => Assert.DoesNotContain(cd.Cooling, c => c.From < w.To - 0.01 && c.To > w.From + 0.01));
                Assert.All(cd.Waiting.Concat(cd.Cooling), s => Assert.True(s.From <= s.To && s.To <= rotation.Seconds + 0.01, $"{cd.Name} {s}"));
            }
            Assert.All(Rotations.Compare(rotation, rotation), u => Assert.Equal(u.Mine, u.Theirs));
            output.WriteLine($"{report.StartUtc:HH:mm:ss} {(report.EndUtc - report.StartUtc).TotalSeconds:0} s: job {report.JobId}, level {pull.Level}, {report.Uptime:0.0}% {report.Grade}, {report.Findings.Count} findings");
        }
        Write(file, pulls);
    }

    private static readonly JsonSerializerOptions Enums = new() { Converters = { new System.Text.Json.Serialization.JsonStringEnumConverter() } };

    /// <summary>Reading a saved log in the settings: every pull gets its report once, also when the meter was there itself with a clock that is off.</summary>
    [RealLogTheory]
    [MemberData(nameof(RealLogTests.Files), MemberType = typeof(RealLogTests))]
    public void ASavedLogGradesItsPullsOnce(string file) {
        var path = Path.Combine(RealLogTheoryAttribute.Folder, file);
        var folder = Directory.CreateTempSubdirectory("reports").FullName;
        try {
            var expected = XivaFacts.Judged(path).Select(p => p.Report).ToList();
            Assert.Equal(expected.Count, Read(new ReportStore(folder)));
            var again = new ReportStore(folder);
            again.Written.Wait(); // it reads what is there first
            Assert.Equal(expected.Select(r => (r.StartUtc, r.Uptime)), again.Entries.Select(r => (r.StartUtc, r.Uptime)));
            Assert.Equal(0, Read(again));

            var live = new ReportStore(Path.Combine(folder, "live"));
            var late = expected.Where(r => (r.EndUtc - r.StartUtc).TotalSeconds > 40).ToList();
            foreach (var r in late) live.Save(r with { StartUtc = r.StartUtc.AddSeconds(-17.5), EndUtc = r.EndUtc.AddSeconds(-17.5) });
            Assert.Equal(expected.Count - late.Count, Read(live));
            live.Written.Wait();
            Assert.All(live.Entries, r => Assert.True(live.HasRotation(r)));

            if (expected.Count == 0) return; // PvP, say

            // One from before there were rotations: reading the log again puts them there, and no second report.
            Directory.Delete(Path.Combine(folder, "rotations"), true);
            var wrong = Directory.GetFiles(folder, "*.json")[0];
            File.WriteAllText(wrong, JsonSerializer.Serialize(JsonSerializer.Deserialize<PullReport>(File.ReadAllText(wrong), Enums)! with { Uptime = 1, Findings = [], Version = 0 }, Enums));
            var older = new ReportStore(folder);
            older.Written.Wait();
            Assert.All(older.Entries, r => Assert.False(older.HasRotation(r)));
            Assert.Equal(0, Read(older));
            Assert.Equal(expected.Count, older.Entries.Count);
            Assert.Equal(expected.Select(r => (r.Uptime, r.Findings.Count)), older.Entries.Select(r => (r.Uptime, r.Findings.Count))); // and what was wrong is right again
            Assert.DoesNotContain("\"Uptime\":1,", File.ReadAllText(wrong));
            foreach (var r in expected) {
                var (was, now) = (r.Rotation!, older.RotationOf(r).Result!);
                Assert.Equal(was.Steps, now.Steps);
                Assert.Equal((was.Seconds, was.Lanes.Count, was.Actions.Count), (now.Seconds, now.Lanes.Count, now.Actions.Count));
            }
        } finally {
            Directory.Delete(folder, true);
        }

        int Read(ReportStore store) {
            var saved = new SavedLog(XivaFacts.All, store, ex => throw ex);
            using var log = new LogLines(path);
            while (log.ReadOn((line, _) => saved.Line(line))) { }
            saved.End();
            store.Written.Wait();
            return saved.Added;
        }
    }

    /// <summary>The others in a log: for jobs its own player doesn't have. Only when ANALYSIS_PARTY is set.</summary>
    [RealLogTheory]
    [MemberData(nameof(RealLogTests.Files), MemberType = typeof(RealLogTests))]
    public void EverybodyInARealLog(string file) {
        if (Environment.GetEnvironmentVariable("ANALYSIS_PARTY") is not { Length: > 0 }) return;
        var path = Path.Combine(RealLogTheoryAttribute.Folder, file);
        var party = File.ReadLines(path).Where(l => l.StartsWith("11|", StringComparison.Ordinal)).SelectMany(l => l.Split('|')[3..^1]).Distinct().ToList();
        if (party.Count > 9) return; // an alliance
        foreach (var player in party) Write($"{file}.{player}", XivaFacts.Judged(path, player));
    }

    private static void Write(string name, List<(PullReport Report, PullRecord Pull)> pulls) {
        if (Environment.GetEnvironmentVariable("ANALYSIS_OUT") is not { Length: > 0 } folder) return;
        Directory.CreateDirectory(folder);
        File.WriteAllLines(Path.Combine(folder, name + ".jsonl"), pulls.Select(p => JsonSerializer.Serialize(new {
            start = p.Pull.Start, end = p.Pull.End, me = p.Pull.Player.ToString("X8", CultureInfo.InvariantCulture), job = p.Pull.JobId, level = p.Pull.Level, skillSpeed = p.Pull.SkillSpeed, spellSpeed = p.Pull.SpellSpeed,
            speeds = new Casting(p.Pull, [], XivaFacts.All).Speeds,
            won = p.Pull.Won, territory = p.Report.Territory, uptime = p.Report.Uptime, active = p.Report.ActiveSeconds, grade = p.Report.Grade, findings = p.Report.Findings, foes = p.Pull.Foes.Select(f => f.ToString("X8", CultureInfo.InvariantCulture)),
            rotation = p.Report.Rotation,
            downtime = Downtime.Of(p.Pull, XivaFacts.All).Select(d => new[] { d.From - p.Pull.Start, d.To - p.Pull.Start }),
        })), new UTF8Encoding(false));
    }
}
