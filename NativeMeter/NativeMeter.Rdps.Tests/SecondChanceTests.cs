using NativeMeter.Logs;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>One passing error doesn't end the log; one that stays does, instead of being tried and written down for ever.</summary>
public class SecondChanceTests {
    [Fact]
    public void AnErrorIsLetPassOnceAMinute() {
        var chance = new SecondChance();
        Assert.False(chance.Waiting(0));
        Assert.True(chance.Failed(1_000));
        Assert.True(chance.Waiting(1_000));
        Assert.True(chance.Waiting(5_999));
        Assert.False(chance.Waiting(6_000));
        Assert.False(chance.Failed(6_000)); // the same again: that was it
        Assert.False(chance.Failed(66_000));
        Assert.True(chance.Failed(126_001)); // more than a minute later it is another one
    }
}
