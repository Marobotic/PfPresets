using Xunit;

namespace NativeMeter.Rdps.Tests;

public sealed class RateEstimatorTests
{
    private const uint Attacker = 1;
    private static readonly TimeSpan Duration = TimeSpan.FromSeconds(10);
    private static readonly BuffWindow Litany = new(786, 2, Attacker, 0, 10);

    [Fact]
    public void MethodOfMomentsSubtractsRateBonusesAndExcludesAutoOutcomesIndependently()
    {
        HitEvent[] hits =
        [
            Hit(-1),
            Hit(1) with { IsCrit = true, IsDh = true },
            Hit(2) with { IsCrit = true },
            Hit(3) with { IsCrit = true, IsAutoCrit = true, IsDh = true },
            Hit(4) with { IsAutoDh = true, IsDh = true },
            Hit(5) with { Amount = 0 },
            Hit(6) with { IsCrit = true, IsDh = true, IsDot = true },
        ];
        BuffWindow[] buffs = [Litany with { SourceId = Attacker }, new(141, 3, Attacker, 0, 10)];

        var rates = Calculate(hits, buffs).Rates;

        // Crit observes 2 successes over 4 hits, three at +.10. DH observes 2 over 4, three at +.20.
        Equal(0.425, rates.Crit);
        Equal(0.35, rates.Dh);
    }

    [Fact]
    public void NoEligibleSamplesAndNegativeEstimatesUseZero()
    {
        var onlyAuto = Calculate([Hit(1) with { IsAutoCrit = true, IsAutoDh = true }], []).Rates;
        var noSuccesses = Calculate([Hit(1)], [Litany]).Rates;

        Assert.Equal(default, onlyAuto);
        Assert.Equal(default, noSuccesses);
        Equal(1.4, onlyAuto.CritMultiplier);
    }

    [Fact]
    public void OneThousandMarkersExcludeSamplesAndOnlyRealBonusesGetAutoCredit()
    {
        var catalog = new Dictionary<uint, RaidBuff>(RaidBuffs.Dawntrail)
        {
            [1] = new("Guaranteed", CritRatePerMille: 1000, DhRatePerMille: 1000),
        };
        var engine = new RdpsEngine(catalog);

        var player = engine.Calculate(
            [Hit(1) with { Amount = 1040, IsCrit = true, IsDh = true }],
            [Litany, new(1, 3, Attacker, 0, 10)], Duration)[Attacker];

        Assert.Equal(default, player.Rates);
        Assert.Single(player.ReceivedByBuff);
        Equal(40, player.ReceivedByBuff[786]);
    }

    [Fact]
    public void CombinedRateBonusesAtOneThousandExcludeTheSample()
    {
        var engine = new RdpsEngine(new Dictionary<uint, RaidBuff>
        {
            [1] = new("First", CritRatePerMille: 600),
            [2] = new("Second", CritRatePerMille: 400),
        });

        var rates = engine.Calculate(
            [Hit(-1) with { IsCrit = true }, Hit(1)],
            [new(1, 2, Attacker, 0, 10), new(2, 3, Attacker, 0, 10)], Duration)[Attacker].Rates;

        Equal(1, rates.Crit); // The guaranteed sample was omitted even though its outcome flag is false.
    }

    [Theory]
    [InlineData(44, 0.200)] // 44 + 256 - 100
    [InlineData(124, 0.280)] // 124 - 100 is below 50, so the byte wrapped
    [InlineData(150, 0.050)] // Exactly the floor, with no wrap
    [InlineData(210, 0.110)]
    public void DotByteUnwrapsAgainstSnapshottedCritBonus(byte lowByte, double expected)
    {
        var tick = Hit(20) with { IsDot = true, Snapshot = new(5, lowByte) };

        var rates = Calculate([Hit(-1), tick], [Litany]).Rates;

        Equal(expected, rates.Crit);
        Equal(0, rates.Dh);
        Equal(1.35 + expected, rates.CritMultiplier);
    }

    [Fact]
    public void DotWithoutByteDoesNotReplaceEstimator()
    {
        var tick = Hit(20) with { IsDot = true, Snapshot = new(5) };

        var rates = Calculate([Hit(-1) with { IsCrit = true }, tick], [Litany]).Rates;

        Equal(1, rates.Crit);
    }

    [Fact]
    public void DotBytePersistsUntilNextEligibleCritSampleAndPreservesEarlierCounts()
    {
        var early = Hit(-1);
        var tick = Hit(20) with { IsDot = true, Snapshot = new(5, 124) };
        var autoCrit = Hit(21) with { IsAutoCrit = true, IsCrit = true };
        var eligibleCrit = Hit(22) with { IsCrit = true };

        Equal(0.28, Calculate([autoCrit, tick, early], [Litany]).Rates.Crit);
        Equal(0.5, Calculate([eligibleCrit, autoCrit, early, tick], [Litany]).Rates.Crit);
    }

    [Fact]
    public void LatestRatesAreReappliedToPreviouslyObservedHits()
    {
        var crit = Hit(1) with { IsCrit = true, Amount = 1800 };
        var player = Calculate([Hit(20), crit], [Litany]);

        // Cs = (1 - .1) / 2 = .45, Mc = 1.80. The .10 / .55 attribution uses both samples.
        Equal(0.45, player.Rates.Crit);
        Equal(800.0 * 0.10 / 0.55, player.ReceivedByBuff[786]);
    }

    [Theory]
    [InlineData(420, 420, 0.050, 0.000)]
    [InlineData(2505, 1431, 0.200, 0.200)]
    [InlineData(2401, 1742, 0.192, 0.261)]
    public void Level100StatsUseFlooredPerMilleFormulas(int crit, int dh, double expectedCrit, double expectedDh)
    {
        var rates = HitRates.FromLevel100Stats(crit, dh);

        Equal(expectedCrit, rates.Crit);
        Equal(expectedDh, rates.Dh);
        Equal(1.4 + (expectedCrit - 0.05), rates.CritMultiplier);
        Equal(1.25, HitRates.DhMultiplier);
    }

    [Theory]
    [InlineData(100, false, 0.20, 0.20)]
    [InlineData(100, true, 0.28, 0)]
    [InlineData(90, false, 0.28, 0)]
    public void Level100UnsyncedLocalStatsTakePrecedenceOverDotByte(
        int level, bool synced, double expectedCrit, double expectedDh)
    {
        var tick = Hit(20) with { IsDot = true, Snapshot = new(5, 124) };
        var rates = Calculate([tick], [Litany], new(Attacker, 2505, 1431, level, synced)).Rates;

        Equal(expectedCrit, rates.Crit);
        Equal(expectedDh, rates.Dh);
    }

    private static HitEvent Hit(long time) => new(time, Attacker, 900, 100, 100);

    private static PlayerRdps Calculate(HitEvent[] hits, BuffWindow[] buffs, StatsHint? stats = null) =>
        new RdpsEngine().Calculate(hits, buffs, Duration, stats)[Attacker];

    private static void Equal(double expected, double actual) => Assert.Equal(expected, actual, precision: 9);
}
