using System.Diagnostics;
using System.Security.Cryptography;
using System.Text;
using NativeMeter.Callouts;
using NativeMeter.Logs;
using Xunit;
using Xunit.Abstractions;

namespace NativeMeter.Rdps.Tests;

/// <summary>A whole log from our own values, checked by a separate reader, plus the cost of writing it.</summary>
public sealed class NetworkLogTests(ITestOutputHelper output) {
    private static readonly DateTimeOffset At = new(2026, 12, 24, 20, 0, 0, 125, TimeSpan.FromHours(-5));

    [Fact]
    public void AFreshLogIsNumberedAndHashedFromItsFirstLine() {
        var written = new LineList();
        var log = new NetworkLog(written);
        log.Header(At, 249, "settings");
        log.Header(At, 253, "version");      // numbering starts again
        log.LineRegistered(At, 257, "OverlayPlugin", "MapEffect", 1);
        log.Zone(At, 0x553, "Some Duty");    // and again
        log.PrimaryPlayer(At, 0x10FF0001, "Tini Poutini");
        log.Death(At, 0x4000016E, "Garm", 0x10FF0001, "Tini Poutini");

        var text = written.Text;
        Assert.EndsWith("\r\n", text);
        long[] numbers = [1, 1, 2, 1, 2, 3];
        var lines = text.Split("\r\n")[..^1];
        Assert.Equal(numbers.Length, lines.Length);
        for (var i = 0; i < lines.Length; i++) {
            var bar = lines[i].LastIndexOf('|');
            var expected = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes($"{lines[i][..bar]}|{numbers[i]}")))[..16].ToLowerInvariant();
            Assert.Equal(expected, lines[i][(bar + 1)..]);
        }
        Assert.StartsWith("01|2026-12-24T20:00:00.1250000-05:00|553|Some Duty|", lines[3]);
    }

    [Fact]
    public void BarsAndLineBreaksInTextCannotMoveFields() {
        var written = new LineList();
        new NetworkLog(written).PrimaryPlayer(At, 1, "a|b\r\nc");
        Assert.Equal(5, written.Text.Split('|').Length);
        Assert.Equal(1, written.Written.ToArray().Count(b => b == '\n'));
    }

    /// <summary>The first two from a real log that has the same number as raw bits in its line 38.</summary>
    [Theory]
    [InlineData(0.955f, "0.96")]
    [InlineData(14.955f, "14.96")]
    [InlineData(9999f, "9999.00")]
    [InlineData(-0.001f, "-0.00")]
    public void NumbersAreRoundedLikeActRoundsThem(float seconds, string text) {
        var written = new LineList();
        new NetworkLog(written).StatusGained(At, 0x30, "Well Fed", seconds, 1, "", 1, "", 0, 0, null);
        Assert.Equal(text, written.Text.Split('|')[4]);
    }

    [Theory]
    [InlineData("3.0.3.5", "2026-11-23", "Network_30305_20261123.log")]
    [InlineData("3.0.3.7", "2026-12-02", "Network_30307_20261202.log")]
    [InlineData("2.2.0.9", "2021-08-01", "Network_22009_20210801.log")]
    public void FilesAreNamedLikeActNamesThem(string version, string date, string name) =>
        Assert.Equal(name, NetworkLog.FileName(new Version(version), DateTime.Parse(date)));

    private sealed class Nowhere : ILogLineSink {
        public void Line(ReadOnlySpan<byte> utf8Line, int type, DateTime serverTimeUtc) { }
    }

    [Fact]
    public void WritingALineAllocatesNothing() {
        var log = new NetworkLog(new Nowhere());
        var place = new Place(99.95f, 101.32f, -0.01f, 3.14f);
        var vitals = new Vitals(205207, 205207, 10000, 10000, place);
        var use = new AbilityUse(0x10FF0001, "Tini Poutini", 0x6509, "Broil IV", 0x9B74, 1, 0, "", 1, 0x6509, 0.6f, 0x7FFF, vitals);
        ulong[] effects = [0x4B40000000750003, 0x0000000E, 0, 0, 0, 0, 0, 0];
        void Write(int count) {
            for (var i = 0; i < count; i++) log.Ability(At, use, false, 0x4000016E, "Garm", 0, effects, vitals);
        }

        Write(20_000);
        var before = GC.GetAllocatedBytesForCurrentThread();
        var clock = Stopwatch.StartNew();
        Write(200_000);
        var took = clock.Elapsed;
        var allocated = GC.GetAllocatedBytesForCurrentThread() - before;
        output.WriteLine($"{took.TotalMicroseconds / 200_000:0.00} µs per ability line (the longest common type), {allocated} bytes allocated.");
        Assert.True(allocated < 1024, $"{allocated} bytes allocated");
    }
}

/// <summary>Skipped where cactbot's published example log isn't there.</summary>
public sealed class PublicLogFactAttribute : FactAttribute {
    public static readonly string File = Environment.GetEnvironmentVariable("ACT_PUBLIC_LOG")
        ?? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "cactbot-research", "cactbot", "docs", "logs", "TheAbyssalFractureExtreme.log");

    public PublicLogFactAttribute() {
        if (!System.IO.File.Exists(File)) Skip = $"No {File} (set ACT_PUBLIC_LOG).";
    }
}

/// <summary>Published lines, most of them made by ACT itself, for the hash and for the line types the real extracts don't have.</summary>
public sealed class NetworkLogExampleTests(ITestOutputHelper output) {
    // The version line is a test case of nari-act (MIT). The rest is cactbot's docs/LogGuide.md (Apache-2.0): lines
    // without names, which cactbot had no reason to change, so their hashes still hold.
    [Theory]
    [InlineData(1, "253|2022-02-09T20:09:52.6303877-06:00|FFXIV_ACT_Plugin Version: 2.6.4.1 (50BCD605C50A749F)|5401dc333f466389")]
    [InlineData(7, "256|2022-10-02T10:15:31.5635165-07:00|257|OverlayPlugin|MapEffect|1|594b867ee2199369")]
    [InlineData(8, "256|2022-10-02T10:15:31.5645159-07:00|258|OverlayPlugin|FateDirector|1|102a238b2495bfd0")]
    [InlineData(9, "256|2022-10-02T10:15:31.5655143-07:00|259|OverlayPlugin|CEDirector|1|35546b48906c41b2")]
    [InlineData(98, "41|2022-02-18T22:03:00.5130000-08:00|1B01EA|2EE|C2BD6401|758A|45D530|9efb90e26e3b41c3")]
    public void PublishedLinesComeOutWithTheirHash(int number, string line) {
        var written = new LineList();
        var writer = new NetworkLog(written) { Number = number - 1 };
        Assert.True(LogRewrite.Line(writer, line.Split('|')[..^1]));
        Assert.Equal(line + "\r\n", written.Text);
    }

    // Names and ids in these were replaced by cactbot, so only the text before the hash can be compared.
    [Theory]
    [InlineData("23|2021-07-27T13:04:39.0930000-04:00|40000132|Garm|D10|The Dragon's Voice|Interrupted|")]
    [InlineData("24|2023-07-05T20:05:55.9400000-07:00|4001AAAF|Pandæmonium|DoT|0|1D1B|43502881|43656896|10000|10000|||100.00|65.00|0.00|0.00|10FF0003|Papas Fritas|FFFFFFFF|77094|77094|9200|10000|||100.16|99.85|0.00|-2.84|")]
    [InlineData("29|2021-06-10T20:15:15.1000000-04:00|Delete|0|10FF0001|Tini Poutini|4000641D||")]
    [InlineData("37|2023-10-31T10:08:51.4080000-07:00|10FF0001|Tini Poutini|0000003A|117941|117941|10000|10000|0||-660.17|-842.23|29.75|-1.61|1500|0|0|01|5B|0|0|10755CA3|")]
    [InlineData("37|2023-10-31T22:11:04.8350000-07:00|10FF0002|Potato Chippy|00005AE1|0|88095|0|10000|0||8.61|15.22|0.00|2.69|1E00|0|0|01|0400002C|0|0|E0000000|")]
    [InlineData("37|2023-10-31T22:10:49.5860000-07:00|4000C5B2|Ketuduke|00005AD6|7452804||||||-0.02|-0.02|0.00|1.98|")]
    public void PublishedLinesKeepTheirFormat(string line) => Assert.Equal(line, WithoutHash(line.Split('|')[..^1]));

    // Types the extracts lack. Fields from the second number on were blanked by cactbot's anonymiser and are not compared.
    private static readonly Dictionary<string, int> Types = new() {
        ["24"] = 99, ["25"] = 99, ["28"] = 99, ["34"] = 99, ["36"] = 99, ["37"] = 22, ["38"] = 18, ["39"] = 99, ["40"] = 99, ["41"] = 99,
        ["249"] = 99, ["250"] = 99, ["253"] = 99, ["256"] = 99, ["257"] = 5,
    };

    [PublicLogFact]
    public void TypesTheExtractsLackKeepTheirFormat() {
        var perType = new SortedDictionary<int, int>();
        var wrong = new List<string>();
        foreach (var line in File.ReadLines(PublicLogFactAttribute.File)) {
            var fields = line.Split('|')[..^1];
            if (fields.Length < 2 || !Types.TryGetValue(fields[0], out var known)) continue;
            var got = WithoutHash(fields).Split('|')[..^1];
            var type = int.Parse(fields[0]);
            perType[type] = perType.GetValueOrDefault(type) + 1;
            var differs = Enumerable.Range(0, Math.Min(known, Math.Max(got.Length, fields.Length))).FirstOrDefault(i => got.ElementAtOrDefault(i) != fields.ElementAtOrDefault(i), -1);
            if (differs >= 0) wrong.Add($"type {fields[0]} field {differs}");
        }
        output.WriteLine($"{perType.Values.Sum()} lines, {wrong.Count} differ. " + string.Join(", ", perType.Select(t => $"{t.Key:00}={t.Value}")));
        Assert.Equal(Types.Count, perType.Count);
        Assert.True(wrong.Count == 0, string.Join("\n", wrong.GroupBy(w => w).Select(g => $"{g.Key} ×{g.Count()}")));
    }

    private static string WithoutHash(string[] fields) {
        var written = new LineList();
        Assert.True(LogRewrite.Line(new NetworkLog(written), fields), $"type {fields[0]} is not supported");
        return written.Text[..^18];
    }
}
