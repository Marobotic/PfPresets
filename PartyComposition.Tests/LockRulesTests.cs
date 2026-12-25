using PfPresets.Clipping;
using Xunit;

namespace PfPresets.PartyCompositionTests;

public sealed class LockRulesTests
{
    // ── The lock ──────────────────────────────────────────────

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

    // ── Who is in charge of it ────────────────────────────────

    private const long Later = LockPriority.PatienceMs;

    private readonly LockPriority priority = new();

    [Fact]
    public void AloneAndOnItIsInChargeAtOnce()
    {
        Assert.Empty(priority.Settle(true, ["SomethingElse"], 0));
        Assert.True(priority.InCharge);
    }

    [Fact]
    public void WhileOffTheOthersAreLeftAlone()
    {
        Assert.Empty(priority.Settle(false, LockPriority.Others, 0));
        Assert.False(priority.InCharge);
    }

    [Fact]
    public void TheOthersAreToldOnceAndItWaitsUntilTheyHaveLeft()
    {
        Assert.Equal(LockPriority.Others, priority.Settle(true, LockPriority.Others, 0));
        Assert.Empty(priority.Settle(true, LockPriority.Others, 1));

        // Unloading: gone from the list, its hooks still in the game.
        Assert.Empty(priority.Settle(true, [], 2));
        Assert.False(priority.InCharge);

        priority.Left("NoClippy");
        priority.Settle(true, [], 3);
        Assert.False(priority.InCharge);

        priority.Left("ExtremeClipping");
        priority.Settle(true, [], 4);
        Assert.True(priority.InCharge);
        Assert.Null(priority.StillHere);
    }

    [Fact]
    public void OneThatStaysIsNamedAndNeverSharesTheLock()
    {
        priority.Settle(true, ["NoClippy"], 0);
        Assert.Null(priority.StillHere);

        Assert.Empty(priority.Settle(true, ["NoClippy"], Later));
        Assert.Equal("NoClippy", priority.StillHere);
        Assert.False(priority.InCharge);

        priority.Left("NoClippy");
        priority.Settle(true, [], Later + 1);
        Assert.True(priority.InCharge);
    }

    [Fact]
    public void OneThatGoesWithoutAWordIsNotWaitedForForever()
    {
        priority.Settle(true, ["NoClippy"], 0);
        priority.Settle(true, [], Later);
        Assert.True(priority.InCharge);
    }

    [Fact]
    public void OneThatComesBackIsTurnedOffAgain()
    {
        priority.Settle(true, ["NoClippy"], 0);
        priority.Left("NoClippy");
        priority.Settle(true, [], 1);

        Assert.Equal(["NoClippy"], priority.Settle(true, ["NoClippy"], 2));
        Assert.False(priority.InCharge);
    }

    [Fact]
    public void SwitchingOffForgetsWhoWasTold()
    {
        priority.Settle(true, ["NoClippy"], 0);
        priority.Settle(false, ["NoClippy"], 1);
        Assert.Equal(["NoClippy"], priority.Settle(true, ["NoClippy"], 2));
    }
}
