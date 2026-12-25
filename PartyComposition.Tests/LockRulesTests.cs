using PfPresets.Clipping;
using Xunit;

namespace PfPresets.PartyCompositionTests;

public sealed class LockRulesTests
{
    /// <summary>How long the player is locked in all, from using an action: the wait for the answer,
    /// then the lock left in place once it is in. Seconds, like the game's own.</summary>
    private static float LockedFor(float real, float recorded, float rtt, float average, float simulated)
        => rtt + LockRules.Adjust(recorded + simulated - rtt, real - recorded, rtt, average, simulated).Lock;

    [Theory]
    [InlineData(0.040f)]
    [InlineData(0.060f)]
    [InlineData(0.250f)]
    public void SteadyPingOfAnySizeIsReplacedByTheSimulatedOne(float rtt)
        => Assert.Equal(0.608f, LockedFor(0.6f, 0.6f, rtt, rtt, 0.008f), 4);

    [Fact]
    public void AnActionWithAnUnknownLockIsCorrectedToItsRealLength()
        => Assert.Equal(0.708f, LockedFor(0.7f, 0.5f, 0.060f, 0.060f, 0.008f), 4);

    [Fact]
    public void AnAnswerSlowerThanAverageAddsOnlyItsShareOfTheSimulatedPing()
    {
        Assert.Equal(1f, LockRules.Adjust(0.488f, 0, 0.120f, 0.060f, 0.008f).Variation, 4);
        Assert.Equal(0.616f, LockedFor(0.6f, 0.6f, 0.120f, 0.060f, 0.008f), 4);
    }

    [Fact]
    public void AnAnswerFasterThanAverageTakesNothingOff()
        => Assert.Equal(0.608f, LockedFor(0.6f, 0.6f, 0.030f, 0.060f, 0.008f), 4);

    [Fact]
    public void TheLockIsNeverNegative()
        => Assert.Equal(0f, LockRules.Adjust(0f, -0.1f, 0.608f, 0.608f, 0.008f).Lock);

    private static readonly LockRival[] Others =
    [
        new("loaded and on", Loaded: true, On: true),
        new("loaded and off", Loaded: true, On: false),
        new("not loaded", Loaded: false, On: true),
    ];

    [Fact]
    public void WhileOnOnlyALoadedPluginThatIsOnIsInTheWay()
        => Assert.Equal("loaded and on", Assert.Single(LockRules.InTheWay(true, Others)).Name);

    [Fact]
    public void WhileOffTheOthersAreLeftAlone()
        => Assert.Empty(LockRules.InTheWay(false, Others));
}
