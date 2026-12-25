using Xunit;

namespace NativeMeter.Rdps.Tests;

public sealed class BuffTimelineTests
{
    private const uint Attacker = 1;
    private const uint Enemy = 900;

    [Theory]
    [InlineData(141, 0, 0, 200, false, false)]
    [InlineData(638, 0.05, 0, 0, true, false)]
    [InlineData(786, 0, 100, 0, false, false)]
    [InlineData(1185, 0.05, 0, 0, false, false)]
    [InlineData(1221, 0, 100, 0, true, false)]
    [InlineData(1297, 0.05, 0, 0, false, false)]
    [InlineData(1821, 0.05, 0, 0, false, true)]
    [InlineData(1822, 0.05, 0, 0, false, false)]
    [InlineData(1825, 0, 200, 200, false, true)]
    [InlineData(1878, 0.06, 0, 0, false, false)]
    [InlineData(2105, 0.05, 0, 0, false, true)]
    [InlineData(2216, 0, 20, 0, false, false)]
    [InlineData(2217, 0.01, 0, 0, false, false)]
    [InlineData(2218, 0, 0, 30, false, false)]
    [InlineData(2599, 0.03, 0, 0, false, false)]
    [InlineData(2703, 0.05, 0, 0, false, false)]
    [InlineData(2964, 0.06, 0, 0, false, false)]
    [InlineData(3685, 0.05, 0, 0, false, false)]
    [InlineData(3849, 0.05, 0, 0, true, false)]
    [InlineData(3887, 0.06, 0, 0, false, true)]
    [InlineData(3889, 0.06, 0, 0, false, true)]
    public void DawntrailBuffDefinitionsIncludeChannelAndScope(
        uint statusId, double damageBonus, int critBonus, int dhBonus, bool enemy, bool singleTarget)
    {
        var buff = RaidBuffs.Dawntrail[statusId];

        Assert.Equal(damageBonus, buff.DamageBonus);
        Assert.Equal(critBonus, buff.CritRatePerMille);
        Assert.Equal(dhBonus, buff.DhRatePerMille);
        Assert.Equal(enemy ? BuffTarget.Enemy : BuffTarget.Attacker, buff.Target);
        Assert.Equal(singleTarget ? BuffScope.SingleTarget : BuffScope.Party, buff.Scope);
    }

    [Theory]
    [InlineData(2964, 1, null, 0.02)]
    [InlineData(2964, 2, null, 0.04)]
    [InlineData(2964, 3, null, 0.06)]
    [InlineData(2964, null, null, 0.06)]
    [InlineData(1821, 1, null, 0.02)]
    [InlineData(2105, 2, null, 0.05)]
    [InlineData(1822, 1, null, 0.01)]
    [InlineData(1822, 2, null, 0.02)]
    [InlineData(1822, 3, null, 0.03)]
    [InlineData(1822, 4, null, 0.05)]
    [InlineData(3887, null, true, 0.06)]
    [InlineData(3887, null, false, 0.03)]
    [InlineData(3889, null, true, 0.03)]
    [InlineData(3889, null, false, 0.06)]
    public void VariableBuffPowerResolvesBeforeAllocation(uint statusId, int? stacks, bool? meleeOrTank, double bonus)
    {
        var players = new RdpsEngine().Calculate(
            [new(10, Attacker, Enemy, 100, 1000 * (1 + bonus))],
            [new(statusId, 2, Attacker, 10, 20, stacks, meleeOrTank)], TimeSpan.FromSeconds(10));

        Assert.Equal(1000 * bonus, players[Attacker].ReceivedByBuff[statusId], precision: 9);
    }

    [Fact]
    public void WindowsUseStartInclusiveEndExclusiveAndTheMatchingSide()
    {
        var result = new RdpsEngine().Calculate(
            [new(10, Attacker, Enemy, 100, 1050), new(20, Attacker, Enemy, 100, 1000)],
            [
                new(3849, 2, Enemy, 10, 20),
                new(1185, 3, Enemy, 10, 30),
                new(3849, 4, Attacker, 10, 30),
                new(3849, 5, 901, 10, 30),
                new(9999, 6, Attacker, 10, 30),
            ], TimeSpan.FromSeconds(2));

        Assert.Equal(50, result[Attacker].ReceivedByBuff[3849], precision: 9);
        Assert.Equal(1000, result[Attacker].Ndps, precision: 9);
        Assert.Equal(1025, result[Attacker].Adps, precision: 9);
        Assert.Equal(2, result.Count);
    }

    [Fact]
    public void SharedVulnerabilityStatusRequiresTheMugAction()
    {
        var result = new RdpsEngine().Calculate(
            [new(10, Attacker, Enemy, 100, 1050), new(20, Attacker, Enemy, 100, 1000)],
            [new(638, 2, Enemy, 0, 20, ApplicationActionId: 2248), new(638, 3, Enemy, 20, 30)],
            TimeSpan.FromSeconds(2));

        Assert.Equal(50, result[2].GivenByBuff[638], precision: 9);
        Assert.False(result.ContainsKey(3));
    }

    [Fact]
    public void LatestActiveCopyOfTheSameStatusSuppliesCredit()
    {
        var result = new RdpsEngine().Calculate(
            [new(6, Attacker, Enemy, 100, 1050), new(12, Attacker, Enemy, 100, 1050)],
            [new(1185, 2, Attacker, 0, 10), new(1185, 3, Attacker, 5, 15)], TimeSpan.FromSeconds(10));

        Assert.Equal(100, result[3].GivenByBuff[1185], precision: 9);
        Assert.False(result.ContainsKey(2));
    }

    [Fact]
    public void ZeroActiveTimeRetainsDamageAndCredit()
    {
        var result = new RdpsEngine().Calculate(
            [new(1, Attacker, Enemy, 100, 1050)], [new(1185, 2, Attacker, 0, 10)], TimeSpan.Zero);

        var player = result[Attacker];
        Assert.Equal(1050, player.Damage);
        Assert.Equal(50, player.ReceivedByBuff[1185], precision: 9);
        Assert.Equal(0, player.Dps);
        Assert.Equal(0, player.Rdps);
        Assert.Equal(0, player.Ndps);
        Assert.Equal(0, player.Adps);
    }
}
