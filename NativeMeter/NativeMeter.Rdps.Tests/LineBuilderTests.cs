using System.Runtime.InteropServices;
using NativeMeter.Logs;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>
/// From what the game hands over to the line. The bytes are packets of an evening in town, with other ids; the lines are
/// what IINACT 2.10.4.1 wrote for them, without the time.
/// </summary>
public sealed unsafe class LineBuilderTests {
    private const uint Me = 0x10000001, Other = 0x10000002;
    private const long At = 1_798_357_873_990;

    private sealed class Names : ILogNames {
        public string Action(uint id) => id == 0x5AF8 ? "Phantom Flurry" : string.Empty;
        public string Status(uint id) => id == 0x9C6 ? "Phantom Flurry" : id == 0x30 ? "Well Fed" : string.Empty;
        public string World(uint id) => "Malboro";
        public string Zone(uint territory) => "Limsa Lominsa Lower Decks";
        public (string Region, string Place, string SubPlace) Map(uint id) => ("La Noscea", "Limsa Lominsa Lower Decks", "");
        public bool IsCompanyBuff(uint status) => status == 0x16D;
        public string Language => "en";
    }

    private readonly LineList written = new();
    private readonly LineBuilder builder;

    public LineBuilderTests() => builder = new LineBuilder(new NetworkLog(written), new Names());

    /// <summary>The new lines of these types, without time and hash.</summary>
    private string[] Lines(params string[] types) {
        var lines = written.Text.Split("\r\n", StringSplitOptions.RemoveEmptyEntries).Select(l => l.Split('|')).Where(f => types.Contains(f[0]))
            .Select(f => string.Join('|', f.Where((_, i) => i != 1 && i != f.Length - 1))).ToArray();
        written.Written.SetLength(0);
        return lines;
    }

    private void Packet(PacketKind kind, uint actor, string hex) =>
        builder.Take(new FeedHeader { Kind = FeedKind.Packet, Packet = kind, Actor = actor, At = At }, Convert.FromHexString(hex));

    private void Control(uint actor, uint category, uint p1, uint p2, uint p3, uint p4) =>
        builder.Take(new FeedHeader { Kind = FeedKind.Control, Actor = actor, At = At }, MemoryMarshal.AsBytes(new ReadOnlySpan<ControlData>(
            [new ControlData { Category = category, P1 = p1, P2 = p2, P3 = p3, P4 = p4, Target = 0xE0000000 }])));

    private void Frame(params ActorData[] actors) => Frame(new FrameData { IsScan = 1 }, actors);

    private void Frame(FrameData state, params ActorData[] actors) {
        (state.Zone, state.Map, state.Player, state.Job, state.Actors) = (0x81, 12, Me, 3, actors.Length);
        builder.Take(new FeedHeader { Kind = FeedKind.Frame, Actor = Me, At = At }, (byte[])[.. MemoryMarshal.AsBytes(new ReadOnlySpan<FrameData>([state])), .. MemoryMarshal.AsBytes(actors.AsSpan())]);
    }

    private static ActorData Actor(uint id, string name, byte level = 80, ushort? slot = null, byte kind = 1) {
        var a = new ActorData {
            Id = id, Slot = slot ?? (ushort)(id - Me), Owner = 0xE0000000, Kind = kind, Job = 0x24, Level = level, HomeWorld = 75, CurrentWorld = 75, Hp = 28288, MaxHp = 28288, Mp = 10000, MaxMp = 10000,
            X = -108.26f, Y = 18.04f, Z = 6.82f, Heading = -1.46f, CastTarget = 0xE0000000, NpcTarget = 0xE0000000,
        };
        System.Text.Encoding.UTF8.GetBytes(name).CopyTo(new Span<byte>(a.Name, 64));
        return a;
    }

    [Fact]
    public void TheFirstLookWritesTheZoneThePlayerAndEverybody() {
        Frame(Actor(Me, "Tini Poutini"), Actor(Other, "Potato Chippy"));
        Assert.Equal([
            "01|81|Limsa Lominsa Lower Decks", "40|12|La Noscea|Limsa Lominsa Lower Decks|", "02|10000001|Tini Poutini",
            "03|10000001|Tini Poutini|24|50|0000|4B|Malboro|0|0|28288|28288|10000|10000|||-108.26|6.82|18.04|-1.46",
            "03|10000002|Potato Chippy|24|50|0000|4B|Malboro|0|0|28288|28288|10000|10000|||-108.26|6.82|18.04|-1.46",
        ], Lines("01", "02", "03", "04", "40"));
        Frame(Actor(Me, "Tini Poutini"), Actor(Other, "Potato Chippy", level: 81));
        Assert.Equal(["03|10000002|Potato Chippy|24|51|0000|4B|Malboro|0|0|28288|28288|10000|10000|||-108.26|6.82|18.04|-1.46"], Lines("03", "04"));
        Frame(Actor(Me, "Tini Poutini"));
        Assert.StartsWith("04|10000002|Potato Chippy|", Assert.Single(Lines("03", "04")));
    }

    /// <summary>As IINACT did among a hundred actors, the most the game shows: whoever leaves is replaced at once, and has no 04.</summary>
    [Fact]
    public void LeavingIsOnlySaidWhenTheSlotIsEmpty() {
        const uint a = 0x40000001, b = 0x40000002, c = 0x40000003, d = 0x40000004;
        string[] Who() => [.. Lines("03", "04").Select(l => l[..11])];
        Frame(Actor(Me, "Me"), Actor(a, "A", slot: 2, kind: 2), Actor(b, "B", slot: 4, kind: 2), Actor(c, "C", slot: 6, kind: 2));
        Lines();
        // One has gone, another is in the next one's slot; slot by slot
        Frame(Actor(Me, "Me"), Actor(d, "D", slot: 4, kind: 2), Actor(c, "C", slot: 6, kind: 2));
        Assert.Equal(["04|40000001", "03|40000004"], Who());
        // Nothing is known any more of the one whose slot was taken. Back again, it is new.
        Packet(PacketKind.Vitals, b, "0100000010270000");
        Assert.Equal("39|40000002||", Assert.Single(Lines("39"))[..13]);
        Frame(Actor(Me, "Me"), Actor(b, "B", slot: 2, kind: 2), Actor(d, "D", slot: 4, kind: 2), Actor(c, "C", slot: 6, kind: 2));
        Assert.Equal(["03|40000002"], Who());
        // In another slot at the next look: new there, and gone where it was, but still known
        Frame(Actor(Me, "Me"), Actor(b, "B", slot: 2, kind: 2), Actor(c, "C", slot: 4, kind: 2));
        Assert.Equal(["03|40000003", "04|40000003"], Who());
        Packet(PacketKind.Vitals, c, "0100000010270000");
        Assert.StartsWith("39|40000003|C|", Assert.Single(Lines("39")));
        // Something that isn't a fighter is nobody
        Frame(Actor(Me, "Me"), Actor(a, "A", slot: 2, kind: 3), Actor(c, "C", slot: 4, kind: 2));
        Assert.Equal(["04|40000002"], Who());
    }

    /// <summary>The parser's looks are frames apart, and what changes between two of them must not be lost.</summary>
    [Fact]
    public void WhatChangesBetweenTwoLooksIsStillSaid() {
        Frame(Actor(Me, "Tini Poutini"));
        Lines();
        var changed = new FrameData { Waymarks = 1 };
        (changed.Stats[0], changed.WaymarkAt[0], changed.WaymarkAt[2]) = (25, 100_000, 93_380);
        Frame(changed, Actor(Me, "Tini Poutini"));
        Assert.Equal(["28|Add|0|10000001|Tini Poutini|100.00|93.38|0.00"], Lines("12", "28"));
        changed.IsScan = 1;
        Frame(changed, Actor(Me, "Tini Poutini"));
        Assert.Equal(["12|3|25|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0"], Lines("12", "28"));
        changed.Waymarks = 0;
        Frame(changed, Actor(Me, "Tini Poutini"));
        Assert.Equal(["28|Delete|0|10000001|Tini Poutini|100.00|93.38|0.00"], Lines("12", "28"));
    }

    [Fact]
    public void AnActionItsResultAndItsStatusBecomeTheirLines() {
        Frame(Actor(Other, "Potato Chippy"));
        Lines();
        Packet(PacketKind.Action, Other, "0200001000000000f85a0000b9a403009a99193f000000e0b7168644f85a0001000100000000000000000f3806000080c6091b0000000080f85a"
            + new string('0', 96 + 12) + "0200001000000000");
        Assert.Equal([
            "21|10000002|Potato Chippy|5AF8|Phantom Flurry|10000002|Potato Chippy|6380F|9C68000|1B|5AF88000|0|0|0|0|0|0|0|0|0|0|0|0|28288|28288|10000|10000|||-108.26|6.82|18.04|-1.46"
                + "|28288|28288|10000|10000|||-108.26|6.82|18.04|-1.46|0003A4B9|0|1|00||01|5AF8|5AF8|0.600|4486",
            "264|10000002|5AF8|0003A4B9|0||||-1.460|10000002",
        ], Lines("21", "22", "264"));

        var result = "01000000b9a4030002000010806e0000806e0000e4250024000100000000c609000000000000a04002000010" + new string('0', 104);
        Packet(PacketKind.EffectResult, Other, result);
        Packet(PacketKind.EffectResult, Other, result); // the same again is no news
        const string landed = "37|10000002|Potato Chippy|0003A4B9|28288|28288|9700|10000|0||-108.26|6.82|18.04|-1.46|2400|0|0|01|09C6|0|40A00000|10000002";
        Assert.Equal([landed, "26|9C6|Phantom Flurry|5.00|10000002|Potato Chippy|10000002|Potato Chippy|00|28288|28288", landed], Lines("37", "26", "30"));
        // A hit that kills has no words of its own
        Packet(PacketKind.EffectResult, Other, "01000000b9a403000200001000000000806e0000" + new string('0', 144));
        Assert.Equal(["37|10000002|Potato Chippy|0003A4B9|0|28288|0|10000|0||-108.26|6.82|18.04|-1.46"], Lines("37"));
    }

    [Fact]
    public void AStatusListSaysWhatIsGoneAndWhatIsNew() {
        Frame(Actor(Other, "Potato Chippy"));
        const string head = "24505000806e0000806e0000102710270000" + "0000", none = "0000000000000000000000e0", fed = "3000ce292cfaf34302000010", company = "6d010a000000f041000000e0";
        Lines();
        Packet(PacketKind.StatusList, Other, head + none + company + fed + string.Concat(Enumerable.Repeat(none, 27)) + "00000000");
        Assert.Equal([
            "38|10000002|Potato Chippy|00505024|28288|28288|10000|10000|0||-108.26|6.82|18.04|-1.46|0|0|0|0|0|0|0A016D|41F00000|E0000000|29CE0030|43F3FA2C|10000002",
            "26|30|Well Fed|487.95|10000002|Potato Chippy|10000002|Potato Chippy|29CE|28288|28288",
        ], Lines("38", "26", "30"));
        Packet(PacketKind.StatusList, Other, head + string.Concat(Enumerable.Repeat(none, 30)) + "00000000");
        Assert.Equal(["30|30|Well Fed|0.00|10000002|Potato Chippy|10000002|Potato Chippy|29CE|28288|28288"], Lines("26", "30"));
        // Somebody who has changed is announced again, with what is known of them. Out of view, it is forgotten.
        Packet(PacketKind.StatusList, Other, head + fed + string.Concat(Enumerable.Repeat(none, 29)) + "00000000");
        Lines();
        Frame(Actor(Other, "Potato Chippy", level: 81));
        Assert.Equal(["26|30|Well Fed|487.95|10000002|Potato Chippy|10000002|Potato Chippy|29CE|28288|28288"], Lines("26", "30"));
        // A source nobody knows has no HP the first time, and 0 when it is said again.
        Packet(PacketKind.StatusList, Other, head + "30000000000000000" + "00000e0" + string.Concat(Enumerable.Repeat(none, 29)) + "00000000");
        Assert.Equal("26|30|Well Fed|9999.00|E0000000||10000002|Potato Chippy|00|28288|", Lines("26").Single());
        Frame(Actor(Other, "Potato Chippy", level: 82));
        Assert.Equal("26|30|Well Fed|9999.00|E0000000||10000002|Potato Chippy|00|28288|0", Lines("26").Single());
        Frame();
        Frame(Actor(Other, "Potato Chippy", level: 82));
        Assert.Empty(Lines("26", "30"));
        // Somebody ACT hasn't seen has a line of the list, and nothing more.
        Packet(PacketKind.StatusList, 0x10000009, head + fed + string.Concat(Enumerable.Repeat(none, 29)) + "00000000");
        Assert.Equal(["38|10000009||00505024|28288|28288|10000|10000|0||||||0|0|0|29CE0030|43F3FA2C|10000002"], Lines("38", "26"));
    }

    [Fact]
    public void TicksComeInTwoForms() {
        Frame(Actor(Other, "Potato Chippy"));
        Lines();
        Control(Other, 1540, 0, 0x7E0, Other, 0);
        Control(Other, 1541, 0, 0x7E1, 0xE0000000, uint.MaxValue);
        Control(Other, 23, 0, 4, 0x7E2, Other);
        const string here = "28288|28288|10000|10000|||-108.26|6.82|18.04|-1.46";
        Assert.Equal([
            $"24|10000002|Potato Chippy|HoT|0|7E0|{here}|10000002|Potato Chippy|0|{here}", $"24|10000002|Potato Chippy|DoT|0|7E1|{here}|E0000000||FFFFFFFF||||||||||",
            $"24|10000002|Potato Chippy|HoT|0|7E2|{here}|10000002|Potato Chippy|0|{here}",
        ], Lines("24"));
    }

    /// <summary>The types every trigger set together needs.</summary>
    [Fact]
    public void WhatTheTriggersNeedIsWritten() {
        int[] needed = [0, 3, 4, .. Enumerable.Range(20, 8), 30, 33, 34, 35, 37, 38, 39, 41, 257, 260, 261, 263, 264, .. Enumerable.Range(266, 9)];
        Assert.Empty(needed.Except(LineBuilder.Types));
        Assert.All([42, 251, 259], t => Assert.DoesNotContain(t, LineBuilder.Types));
    }

    [Fact]
    public void TheFeedGivesBackWhatWasPutIn() {
        var feed = new Logs.Feed();
        for (byte i = 0; i < 3; i++) feed.Add(new FeedHeader { Kind = FeedKind.Packet, Actor = i, At = 7 }, [i, i], new byte[1 << 19]);
        var rest = feed.Take(TimeSpan.Zero);
        for (byte i = 0; i < 3; i++) {
            Assert.True(Logs.Feed.Next(ref rest, out var header, out var data));
            Assert.Equal((i, 7L, 2 + (1 << 19), i), (header.Actor, header.At, data.Length, data[1]));
        }
        Assert.False(Logs.Feed.Next(ref rest, out _, out _));
        Assert.Equal(0, feed.Take(TimeSpan.Zero).Length);
        Assert.False(feed.Overflowed);
    }
}
