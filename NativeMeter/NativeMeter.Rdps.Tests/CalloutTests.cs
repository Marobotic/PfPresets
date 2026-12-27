using NativeMeter.Callouts;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>Dancing Mad callouts: a minute of a real pull (names changed) must give what cactbot's own overlay gives.</summary>
public class CalloutTests {
    private static CalloutEngine Loaded(long now = 0) {
        var engine = new CalloutEngine(File.ReadAllText("Fixtures/cactbot-settings.json"), [CalloutEngine.DancingMad]);
        engine.Zone(CalloutEngine.ZoneId, now);
        engine.Party([new PartyMember("10000001", "Test Player", 75, 3, true)], now);
        engine.Player("Test Player", 3, now);
        return engine;
    }

    [Fact]
    public void MatchesCactbotOnARealPull() {
        using var engine = Loaded();
        foreach (var l in File.ReadLines("Fixtures/dmu-p1.txt")) {
            var tab = l.IndexOf('\t');
            engine.Line(l[(tab + 1)..], long.Parse(l[..tab]));
        }
        engine.Advance(60_000);
        var fired = new List<Callout>();
        engine.Drain(fired);
        var actual = fired.Select(c => $"{c.AtMs}\t{c.Kind.ToString().ToLowerInvariant()}\t{c.DurationMs}\t{c.TriggerId}\t{c.Text}");
        Assert.Equal(File.ReadAllLines("Fixtures/dmu-p1.expected.txt"), actual);
    }

    [Fact]
    public void KeepsTheUsersStrategies() {
        using var engine = Loaded();
        Assert.Contains("\"forsaken\":\"kroxy-rinon\"", engine.Info());
        Assert.Contains("\"triggers\":148", engine.Info());
        Assert.Equal(string.Empty, engine.Messages());
    }

    [Fact]
    public void AWipeCancelsWhatWasStillPending() {
        using var engine = Loaded();
        engine.Combat(true, 0);
        engine.Line(EventLines.StatusGained(0x13D6, 5, EventLines.NoTarget, "", 0x10000001, "Test Player", 0), 1000);
        engine.Line(EventLines.StatusGained(0x13D6, 5, EventLines.NoTarget, "", 0x10000002, "Alpha Tank", 0), 1000);
        Assert.True(engine.NextDueMs > 1000);
        engine.Line(EventLines.Director(0x800375D2, 0x4000000F), 1050);
        Assert.Equal(-1, engine.NextDueMs);
    }

    [Fact]
    public void FilterComesFromTheTriggers() {
        using var engine = Loaded();
        var filter = engine.Filter()!;
        Assert.True(filter.Wants(20, 0xC24C));
        Assert.False(filter.Wants(20, 0x1234));
        Assert.True(filter.Wants(271, 0x40000001));
        Assert.False(filter.Wants(99, 1));
    }

    [Fact]
    public void PermanentStatusesAreWrittenLikeTheNetworkLog() =>
        Assert.Contains("||9999.00|", EventLines.StatusGained(0xBBC, 0, 1, "", 2, "", 0));

    [Fact]
    public void TheWorkerFiresDelayedCalloutsByItself() {
        using var worker = new CalloutWorker("{}", [CalloutEngine.DancingMad], CalloutEngine.ZoneId, (_, ex) => Assert.Null(ex));
        worker.Post((e, at) => e.Player("Test Player", 3, at));
        Assert.True(SpinWait.SpinUntil(() => worker.Filter is not null, 20_000));
        worker.PostLine(EventLines.Tether(0x40000001, "Graven Image", 0x10000001, "Test Player", 0x2D)); // called after 0.1 s
        worker.PostLine(EventLines.Cast(0x40000001, "Kefka", 0xC622, 0x40000001, "Kefka", 4.7f, 100, 100, 0, 0));
        Callout? got = null;
        Assert.True(SpinWait.SpinUntil(() => worker.TryTake(out got!), 5_000));
        Assert.Equal("big AoE!", got!.Text, ignoreCase: true);
    }
}
