using NativeMeter.Analysis;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>Pulls out of FFLogs, as our server hands them out.</summary>
public class OtherPullTests {
    private const double Begin = 0, Action = 1, Gain = 2, Lose = 3, Death = 4, Boss = 20002;

    private static double[] At(double seconds, double what, double id, double on = 1) => [seconds * 1000, what, id, on, 1, 0];

    [Fact]
    public void WhatMakesASpellInstantWasStillThereForIt() {
        // Jolt is cast and gives Dualcast, and Verthunder is instant by it. FFLogs has the loss and the spell in the same millisecond.
        var events = new List<double[]>();
        for (var i = 0; i < 20; i++) {
            events.Add(At(i * 5, Begin, 7503, Boss));
            events.Add(At(i * 5 + 2, Action, 7503, Boss));
            events.Add(At(i * 5 + 2, Gain, 1249));
            events.Add(At(i * 5 + 2.5, Lose, 1249));
            events.Add(At(i * 5 + 2.5, Action, 7505, Boss));
        }
        var report = new OtherPull(35, 100, events).Report(XivaFacts.All, 1363, DateTime.UnixEpoch)!;
        Assert.All(report.Rotation!.Steps.Where(s => s.Action == 7505), s => Assert.Equal(0, s.Cast));
        Assert.InRange(report.Uptime!.Value, 95, 100);
    }

    [Theory]
    [InlineData(true, false)]
    [InlineData(false, true)]
    public void TheDeathAtTheEndOfAWipeIsNobodysMistake(bool won, bool good) {
        var events = Enumerable.Range(0, 38).Select(i => At(i * 2.5, Action, 16137, Boss)).Append(At(97, Death, 0)).ToList();
        var report = new OtherPull(37, 100, events) { Won = won }.Report(XivaFacts.All, 1363, DateTime.UnixEpoch)!;
        Assert.Equal(good, report.Checks.Single(c => c.Key == "death").Good);
    }
}
