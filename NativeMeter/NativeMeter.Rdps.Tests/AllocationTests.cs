using Xunit;

namespace NativeMeter.Rdps.Tests;

public sealed class AllocationTests
{
    private const uint Attacker = 1;
    private const uint Enemy = 900;
    private static readonly TimeSpan Duration = TimeSpan.FromSeconds(10);
    private static readonly StatsHint KnownRates = new(Attacker, 2505, 1431); // Cs = Ds = .20, Mc = 1.55

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void NormalHitUsesLogRatios(bool useRoundedBonus)
    {
        var small = useRoundedBonus ? 0.0488 : Math.Sqrt(1.10) - 1;
        var engine = new RdpsEngine(new Dictionary<uint, RaidBuff>
        {
            [1] = new("First", DamageBonus: small),
            [2] = new("Second", DamageBonus: small),
            [3] = new("Third", DamageBonus: 0.10),
        });

        var damage = 1000 * 1.10 * (1 + small) * (1 + small);
        var result = engine.Calculate([Hit(damage)], [Buff(1, 2), Buff(2, 3), Buff(3, 4)], Duration);

        var gain = damage - 1000;
        var precision = useRoundedBonus ? 4 : 9;
        Assert.Equal(0.25, result[Attacker].ReceivedByBuff[1] / gain, precision);
        Assert.Equal(0.25, result[Attacker].ReceivedByBuff[2] / gain, precision);
        Assert.Equal(0.50, result[Attacker].ReceivedByBuff[3] / gain, precision);
        Equal(100, result[Attacker].Ndps);
    }

    [Fact]
    public void CritUsesStatMultiplierAndLitanyLikelihood()
    {
        var player = Calculate(Hit(1550, crit: true), [Buff(786, 2)])[Attacker];

        // One third of the crits are from Litany, and a 1550 crit exceeds its 1000 base by 550.
        Equal(550.0 / 3, player.ReceivedByBuff[786]);
    }

    [Fact]
    public void DirectHitUsesBattleVoiceLikelihood()
    {
        var player = Calculate(Hit(1250, dh: true), [Buff(141, 2)])[Attacker];

        // Half of observed DHs are from Battle Voice, at 250 gain each.
        Equal(125, player.ReceivedByBuff[141]);
    }

    [Fact]
    public void CritDirectHitSplitsFourWaysUnderOverlappingBuffs()
    {
        var player = Calculate(Hit(2034.375, crit: true, dh: true),
            [Buff(786, 2), Buff(141, 3), Buff(1185, 4)])[Attacker];

        // Normal, crit-only, DH-only, and both parts are 678.125, 339.0625, 678.125, 339.0625.
        // Their multiplier sets are {1.05}, {1.05, 1.55}, {1.05, 1.25}, {1.05, 1.55, 1.25}.
        Equal(86.1999629294715, player.ReceivedByBuff[1185]);
        Equal(224.0181252537915, player.ReceivedByBuff[786]);
        Equal(186.65691181673708, player.ReceivedByBuff[141]);
    }

    [Fact]
    public void AutoCritGetsOnlyLitanyDamageBonus()
    {
        var player = Calculate(Hit(1055, crit: true) with { IsAutoCrit = true }, [Buff(786, 2)])[Attacker];

        // A = (1 + .55 * .10) / 1 = 1.055.
        Equal(55, player.ReceivedByBuff[786]);
    }

    [Fact]
    public void AutoCritDividesOutSelfRateBonusThenCreditsExternalSourcesByRate()
    {
        var player = Calculate(Hit(1220, crit: true) with { IsAutoCrit = true },
            [Buff(786, Attacker), Buff(1825, 2), Buff(1221, 3, Enemy)])[Attacker];

        // A = (1 + .55 * .40) / (1 + .55 * .10) = 1.22 / 1.055.
        // Of the 165 external damage, Devilment supplies .20 and Stratagem .10 of the extra rate.
        Equal(110, player.ReceivedByBuff[1825]);
        Equal(55, player.ReceivedByBuff[1221]);
        Assert.False(player.ReceivedByBuff.ContainsKey(786));
    }

    [Fact]
    public void AutoDirectHitDividesOutSelfRateBonus()
    {
        var player = Calculate(Hit(1107.5, dh: true) with { IsAutoDh = true },
            [Buff(2218, Attacker), Buff(141, 2), Buff(1825, 3)])[Attacker];

        // 1107.5 / A = 1007.5, with two equal rate buffs.
        Equal(50, player.ReceivedByBuff[141]);
        Equal(50, player.ReceivedByBuff[1825]);
        Assert.False(player.ReceivedByBuff.ContainsKey(2218));
    }

    [Fact]
    public void AutoCritBonusStacksWithNaturallyDirectHitAllocation()
    {
        var player = Calculate(Hit(1318.75, crit: true, dh: true) with { IsAutoCrit = true },
            [Buff(786, 2), Buff(141, 3)])[Attacker];

        // Half uses {1.055}. The other half uses {1.055, 1.25}.
        Equal(65.21541691760778, player.ReceivedByBuff[786]);
        Equal(128.5345830823922, player.ReceivedByBuff[141]);
    }

    [Fact]
    public void DoubleAutoUsesBothDamageBonusesAndSplitsThemByLogRatio()
    {
        var player = Calculate(Hit(1107.75, crit: true, dh: true) with { IsAutoCrit = true, IsAutoDh = true },
            [Buff(786, 2), Buff(141, 3)])[Attacker];

        // 1.055 × 1.05 = 1.10775, so both buffs divide a gain of 107.75.
        Equal(107.75 * Math.Log(1.055) / Math.Log(1.10775), player.ReceivedByBuff[786]);
        Equal(107.75 * Math.Log(1.05) / Math.Log(1.10775), player.ReceivedByBuff[141]);
    }

    [Fact]
    public void DotUsesDamageWeightedOutcomesAndSnapshotsBothSidesAtApplication()
    {
        var hit = Hit(1345.575, crit: true, dh: true) with { Time = 20, IsDot = true, Snapshot = new(5) };
        var player = Calculate(hit,
            [Buff(786, 2), Buff(141, 3), Buff(3849, 4, Enemy), Buff(1825, 5) with { Start = 15, End = 30 }])[Attacker];

        // From 1050 × (1 + .30 × .55) × (1 + .40 × .25).
        // After likelihood splits, normal, crit-only, DH-only, and both weigh 901.425, 138.3375, 265.125, 40.6875.
        Equal(61.015212453411074, player.ReceivedByBuff[3849]);
        Equal(60.7605536765848, player.ReceivedByBuff[786]);
        Equal(58.2992338700042, player.ReceivedByBuff[141]);
        Assert.False(player.ReceivedByBuff.ContainsKey(1825));
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void DotCanUseLatestTargetDebuff(bool includeApplicationTime)
    {
        var hit = Hit(1050) with
        {
            Time = 20,
            IsDot = true,
            Snapshot = includeApplicationTime ? new DotSnapshot(5, SnapshotTarget: false) : null,
        };
        var currentDebuff = Buff(3849, 2, Enemy) with { Start = 15, End = 30 };

        Equal(50, Calculate(hit, [currentDebuff])[Attacker].ReceivedByBuff[3849]);
    }

    [Fact]
    public void DotOutcomeProbabilitiesStayBoundedWithAnEarlyOneHundredPercentEstimate()
    {
        var result = new RdpsEngine().Calculate(
            [Hit(100, crit: true) with { Time = -1 }, Hit(2350) with { IsDot = true, Snapshot = new(0) }],
            [Buff(786, 2)], Duration);

        // The observed Cs = 1 implies a 2.35 multiplier. This tick is all crits after the probability cap.
        Equal(1350.0 / 11, result[Attacker].ReceivedByBuff[786]);
    }

    [Fact]
    public void SelfLitanyKeepsAllDamageAndDoesNotCreateCredits()
    {
        var player = Calculate(Hit(1550, crit: true), [Buff(786, Attacker), Buff(1185, Attacker)])[Attacker];

        Equal(155, player.Rdps);
        Equal(155, player.Ndps);
        Equal(155, player.Adps);
        Assert.Empty(player.ReceivedByBuff);
        Assert.Empty(player.GivenByBuff);
    }

    [Fact]
    public void SelfLitanyRaisesNaturalCritRateAgainstAnExternalBonus()
    {
        var player = Calculate(Hit(1550, crit: true),
            [Buff(786, Attacker), Buff(1221, 2, Enemy)])[Attacker];

        // Cu = .20 + .10, Cb = .10, so the external likelihood is 1/4.
        Equal(137.5, player.ReceivedByBuff[1221]);
        Assert.Single(player.ReceivedByBuff);
    }

    [Fact]
    public void SelfDevilmentRaisesNaturalDirectHitRateAgainstAnExternalBonus()
    {
        var player = Calculate(Hit(1250, dh: true), [Buff(1825, Attacker), Buff(141, 2)])[Attacker];

        Equal(250.0 / 3, player.ReceivedByBuff[141]);
        Assert.Single(player.ReceivedByBuff);
    }

    [Fact]
    public void RaidAccountingIsConservedAndAdpsRemovesOnlySingleTargetBuffs()
    {
        var result = new RdpsEngine().Calculate(
            [Hit(1113), Hit(1050) with { SourceId = 4 }, Hit(500) with { SourceId = 2 }],
            [Buff(1878, 2), Buff(1821, 3), Buff(1821, 3, 4)], Duration);

        var singleTargetCredit = 113 * Math.Log(1.05) / Math.Log(1.113);
        Equal(1113, result[Attacker].Damage);
        Equal(111.3, result[Attacker].Dps);
        Equal(100, result[Attacker].Ndps);
        Equal(100, result[Attacker].Rdps);
        Equal((1113 - singleTargetCredit) / 10, result[Attacker].Adps);
        Equal(50 + (113 - singleTargetCredit) / 10, result[2].Rdps);
        Equal(singleTargetCredit + 50, result[3].GivenByBuff[1821]);
        Equal(singleTargetCredit, result[3].GivenToByBuff[1821][Attacker]);
        Equal(50, result[3].GivenToByBuff[1821][4]);
        Equal(result.Values.Sum(player => player.Dps), result.Values.Sum(player => player.Rdps));
    }

    private static HitEvent Hit(double amount, bool crit = false, bool dh = false) =>
        new(5, Attacker, Enemy, 100, amount, IsCrit: crit, IsDh: dh);

    private static BuffWindow Buff(uint statusId, uint sourceId, uint targetId = Attacker) =>
        new(statusId, sourceId, targetId, 0, 10);

    private static IReadOnlyDictionary<uint, PlayerRdps> Calculate(HitEvent hit, BuffWindow[] buffs) =>
        new RdpsEngine().Calculate([hit], buffs, Duration, KnownRates);

    private static void Equal(double expected, double actual) => Assert.Equal(expected, actual, precision: 9);
}
