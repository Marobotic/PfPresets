using System.Collections.Immutable;
using NativeMeter.Combat;
using NativeMeter.Data;
using NativeMeter.Logs;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>The game's one tick for all DoTs, handed out to those whose they are.</summary>
public sealed class DotSharesTests {
    private const uint Sage = 0x10000001, Gunbreaker = 0x10000002, Boss = 0x40000001, Add = 0x40000002;
    private const uint Dosis = 24312, EukrasianDosis = 2616, SonicBreak = 1837, SonicBreakHit = 16153;
    private static readonly DateTime Zero = new(2026, 12, 28, 20, 0, 0, DateTimeKind.Utc);

    private readonly DotShares shares = new();
    private static DateTime At(double s) => Zero.AddSeconds(s);
    private void Hit(uint who, uint action, long amount, HitFlags flags = 0) => shares.Hit(new DamageDone(1, At(0), who, who, Boss, action, ActionKind.Action, 1, amount, flags, 0, []), 100);
    private List<(uint Who, uint Status, long Amount)> Tick(double at, long amount, uint target = Boss, uint status = 0) =>
        [.. shares.Split(new PeriodicTick(1, At(at), target, Gunbreaker, Gunbreaker, status, PeriodicKind.Dot, amount, 0, 0, 0, 0, []), _ => 100).Select(t => (t.OwnerId, t.StatusId, t.Amount))];

    [Fact]
    public void EverybodyGetsTheirPotencyTimesTheirStrength() {
        Hit(Sage, Dosis, 38_000);           // 100 a potency
        Hit(Gunbreaker, SonicBreakHit, 68_000); // 200 a potency: under No Mercy, say
        shares.Gained(Boss, EukrasianDosis, Sage, Sage, At(0), 30);
        shares.Gained(Boss, SonicBreak, Gunbreaker, Gunbreaker, At(0), 15);
        // 90 x 100 to 120 x 200
        Assert.Equal([(Sage, EukrasianDosis, 9_000), (Gunbreaker, SonicBreak, 24_000)], Tick(3, 33_000).OrderBy(t => t.Who));
        Assert.Equal(33_001, Tick(3, 33_001).Sum(t => t.Amount)); // nothing is lost or made up
        Assert.Equal([(Sage, EukrasianDosis, 9_000)], Tick(18, 9_000)); // the other has run out, although nobody said so
        shares.Lost(Boss, EukrasianDosis, Sage);
        Assert.Equal([(Gunbreaker, 0u, 5L)], Tick(19, 5)); // nothing known on it: as the game says
    }

    [Fact]
    public void LuckAndOtherEnemiesDontCount() {
        Hit(Sage, Dosis, 38_000);
        Hit(Sage, Dosis, 76_000, HitFlags.Critical | HitFlags.DirectHit);
        Hit(Gunbreaker, SonicBreakHit, 34_000);
        shares.Gained(Boss, EukrasianDosis, Sage, Sage, At(0), 30);
        shares.Gained(Boss, SonicBreak, Gunbreaker, Gunbreaker, At(0), 15);
        shares.Gained(Add, EukrasianDosis, Sage, Sage, At(0), 30);
        Assert.Equal([(Sage, EukrasianDosis, 9_000), (Gunbreaker, SonicBreak, 12_000)], Tick(3, 21_000).OrderBy(t => t.Who));
        Assert.Equal([(Sage, EukrasianDosis, 700)], Tick(3, 700, Add));
    }

    [Fact]
    public void ATickThatSaysWhatItIsStaysAsItIs() {
        shares.Gained(Boss, EukrasianDosis, Sage, Sage, At(0), 30);
        Assert.Equal([(Gunbreaker, 861u, 500L)], Tick(3, 500, status: 861)); // Wildfire
    }

    private static readonly HashSet<uint> LimitBreaks = [.. Enumerable.Range(197, 12).Concat(Enumerable.Range(4238, 11)).Concat([7861, 7862, 17105, 17106, 24858, 24859, 34866, 34867]).Select(i => (uint)i)];

    /// <summary>For comparing with FFLogs: the battles of the logs in ACT_SAMPLE_LOGS go to METER_OUT when that is set.</summary>
    [RealLogTheory]
    [MemberData(nameof(RealLogTests.Files), MemberType = typeof(RealLogTests))]
    public void TheBattlesOfARealLog(string file) {
        if (Environment.GetEnvironmentVariable("METER_OUT") is not { Length: > 0 } folder) return;
        new ActLogImport(new HistoryStore(folder), new OurFightsTests.NoText(), id => new ZoneInfo(id, 0, ""), id => LimitBreaks.Contains(id) ? AutoHitTable.LimitBreakCategory : 0).Run(Path.Combine(RealLogTheoryAttribute.Folder, file), false, default);
    }
}
