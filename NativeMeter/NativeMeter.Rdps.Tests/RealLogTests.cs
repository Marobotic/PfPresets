using System.Security.Cryptography;
using System.Text;
using NativeMeter.Logs;
using Xunit;
using Xunit.Abstractions;

namespace NativeMeter.Rdps.Tests;

/// <summary>Skipped where the private sample logs aren't there. They are never copied, and their text never reaches the output.</summary>
public sealed class RealLogTheoryAttribute : TheoryAttribute {
    public static readonly string Folder = Environment.GetEnvironmentVariable("ACT_SAMPLE_LOGS")
        ?? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "cactbot-research", "logs");

    public RealLogTheoryAttribute() {
        if (!Directory.Exists(Folder)) Skip = $"No sample logs in {Folder} (set ACT_SAMPLE_LOGS).";
    }
}

/// <summary>Real IINACT logs in, the same bytes out.</summary>
public sealed class RealLogTests(ITestOutputHelper output) {
    private const int LongestGap = 400_000;

    public static TheoryData<string> Files() {
        var files = new TheoryData<string>();
        foreach (var f in (Directory.Exists(RealLogTheoryAttribute.Folder) ? Directory.GetFiles(RealLogTheoryAttribute.Folder, "*_*") : []).Where(f => Path.GetExtension(f) is "" or ".log").Order()) files.Add(Path.GetFileName(f));
        return files;
    }

    [RealLogTheory]
    [MemberData(nameof(Files))]
    public void EveryLineComesOutByteForByte(string file) {
        var log = File.ReadAllBytes(Path.Combine(RealLogTheoryAttribute.Folder, file)).AsSpan();
        var lineList = new LineList();
        var written = lineList.Written;
        var writer = new NetworkLog(lineList);
        var perType = new SortedDictionary<int, int>();
        var wrong = new List<string>();
        int lines = 0, unaided = 0;

        while (log.Length > 0) {
            var end = log.IndexOf((byte)'\n') + 1;
            if (end == 0) end = log.Length;
            var original = log[..end];
            log = log[end..];
            lines++;

            var text = original.TrimEnd("\r\n"u8);
            var bar = text.LastIndexOf((byte)'|');
            var fields = Encoding.UTF8.GetString(text[..bar]).Split('|');

            if (fields[0] == "42") { // what blue mage spells a player has chosen: not written
                writer.Number++;
                continue;
            }

            // Some of these files are extracts: lines of other types and zones were cut out, which leaves holes in the numbering.
            // The original hash tells how many lines are missing; the writer is moved on by that many and by nothing else.
            var next = fields[0] == "01" ? 1 : writer.Number + 1;
            var number = NumberOf(text[..(bar + 1)], text[(bar + 1)..], fields[0] is "01" or "02" ? 1 : next);
            if (number == next) unaided++;
            else writer.Number = number - 1;

            written.SetLength(0);
            if (!LogRewrite.Line(writer, fields)) wrong.Add($"line {lines}: type {fields[0]} is not supported");
            else if (!written.GetBuffer().AsSpan(0, (int)written.Length).SequenceEqual(original)) wrong.Add($"line {lines}: type {fields[0]}, {FirstDifference(fields, written)}");
            var type = int.Parse(fields[0]);
            perType[type] = perType.GetValueOrDefault(type) + 1;
        }

        output.WriteLine($"{file}: {lines} lines rewritten, {wrong.Count} differ. {unaided} followed on without help with the numbering.");
        output.WriteLine("Lines per type: " + string.Join(", ", perType.Select(t => $"{t.Key:00}={t.Value}")));
        Assert.True(lines > 0);
        Assert.True(wrong.Count == 0, $"{wrong.Count} of {lines} lines differ, first ones:\n" + string.Join("\n", wrong.Take(15)));
    }

    /// <summary>Which number the original writer gave this line, found by trying them against its hash.</summary>
    private static long NumberOf(ReadOnlySpan<byte> body, ReadOnlySpan<byte> hash, long from) {
        Span<byte> input = stackalloc byte[body.Length + 20], digest = stackalloc byte[32], hex = stackalloc byte[16];
        body.CopyTo(input);
        for (var n = from; n < from + LongestGap; n++) {
            n.TryFormat(input[body.Length..], out var digits);
            SHA256.HashData(input[..(body.Length + digits)], digest);
            Convert.TryToHexStringLower(digest[..8], hex, out _);
            if (hex.SequenceEqual(hash)) return n;
        }
        return -1;
    }

    /// <summary>Says where two lines part without repeating what they say.</summary>
    private static string FirstDifference(string[] fields, MemoryStream written) {
        var got = Encoding.UTF8.GetString(written.GetBuffer(), 0, (int)written.Length).TrimEnd('\r', '\n').Split('|');
        if (got.Length != fields.Length + 1) return $"{got.Length} fields instead of {fields.Length + 1}";
        for (var i = 0; i < fields.Length; i++) {
            if (got[i] != fields[i]) return $"field {i}";
        }
        return "only the hash";
    }

    /// <summary>
    /// 26 and 30 have no packet of their own. These follow a status list (38) or an effect result (37), which say all there
    /// is to know, so the rules in <see cref="StatusTable"/> must find exactly the ones the real log has after them.
    /// </summary>
    [RealLogTheory]
    [MemberData(nameof(Files))]
    public void StatusesAreGainedAndLostWhereTheRealLogSaysSo(string file) {
        var table = new StatusTable();
        var lines = File.ReadLines(Path.Combine(RealLogTheoryAttribute.Folder, file)).Where(l => l.Length > 3 && l[..3] is "01|" or "04|" or "03|" or "26|" or "30|" or "37|" or "38|")
            .Select(l => l.Split('|')).ToList();
        int right = 0, missing = 0, extra = 0, order = 0;
        var examples = new List<string>();
        for (var i = 0; i < lines.Count; i++) {
            var f = lines[i];
            var at = DateTimeOffset.Parse(f[1]).ToUnixTimeMilliseconds();
            if (f[0] == "01") table.Clear();
            if (f[0] == "04") table.Forget(H(f[2]));
            if (f[0] is "26" or "30") { // by itself: the server said only this, or the actor had it on coming into view
                var alone = new LogStatus(H(f[2]), H(f[9]), f[4] == "9999.00" ? 0 : float.Parse(f[4]), H(f[5]));
                if (f[0] == "30") table.Lose(H(f[7]), alone.Id, alone.Source, out _);
                else if (!table.Stacks(H(f[7]), alone.Id, alone.Stacks, out _)) table.Known(H(f[7]), alone, 60, at);
            }
            if (f[0] is not ("37" or "38") || f[3].Length == 0) continue; // ACT hadn't seen the actor yet

            var actor = H(f[2]);
            var ours = new List<string>();
            void Say(bool gained, in LogStatus s) => ours.Add($"{(gained ? "26" : "30")} {s.Id:X2} {s.Source:X8}");
            if (f[0] == "38") {
                var slots = new LogStatus[60];
                for (int w = 18, slot = 0; w + 2 < f.Length - 1; w += 3, slot++) slots[slot] = new LogStatus(H(f[w]) & 0xFFFF, H(f[w]) >> 16, BitConverter.UInt32BitsToSingle(H(f[w + 1])), H(f[w + 2]));
                table.List(actor, slots, at, CompanyBuffs.Contains, Say);
            } else {
                for (var w = 19; w + 3 < f.Length - 1 + 0; w += 4) {
                    var s = new LogStatus(H(f[w]) & 0xFFFF, H(f[w + 1]) & 0xFFFF, BitConverter.UInt32BitsToSingle(H(f[w + 2])), H(f[w + 3]));
                    if (s.Id != 0 && table.Result(actor, s, (int)(H(f[w]) >> 24), at)) Say(true, s);
                }
            }
            var real = new List<string>();
            for (var j = i + 1; j < lines.Count && lines[j][0] is "26" or "30" && lines[j][1] == f[1] && lines[j][7] == f[2]; j++) real.Add($"{lines[j][0]} {lines[j][2]} {lines[j][5]}");
            // One that the server announced by itself in the same millisecond stays for the next round.
            var also = real.Except(ours).ToList();
            i += real.Count;
            foreach (var a in also) {
                if (a.Split(' ') is ["30", var id, var from]) table.Lose(actor, H(id), H(from), out _);
            }
            right += ours.Intersect(real).Count();
            if (f[0] == "37") also.RemoveAll(a => a[0] == '3'); // no result takes a status away: the server said that by itself
            missing += also.Count;
            var tooMany = ours.Except(real).ToList();
            extra += tooMany.Count;
            if (!ours.Intersect(real).SequenceEqual(real.Intersect(ours))) order++;
            if ((also.Count > 0 || tooMany.Count > 0) && examples.Count < 12) examples.Add($"{f[1][11..23]} {f[0]} {f[2]}: missing [{string.Join(", ", also)}] extra [{string.Join(", ", tooMany)}]");
        }
        output.WriteLine($"{file}: {right} right, {missing} missing, {extra} extra, {order} in another order\n" + string.Join("\n", examples));
        Assert.True(missing + extra + order <= right * 0.02 + 5, $"{right} right, {missing} missing, {extra} extra, {order} in another order\n" + string.Join("\n", examples));
    }

    private static readonly HashSet<uint> CompanyBuffs = [0x161, 0x162, 0x163, 0x164, 0x165, 0x168, 0x169, 0x16A, 0x16C, 0x16D, 0x16E, 0x16F, 0x170, 0x19D, 0x19E, 0x386, 0xB74];

    private static uint H(string s) => uint.Parse(s, System.Globalization.NumberStyles.HexNumber);
}
