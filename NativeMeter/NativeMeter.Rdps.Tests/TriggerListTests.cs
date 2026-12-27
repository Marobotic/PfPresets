using NativeMeter.Callouts;
using Xunit;

namespace NativeMeter.Rdps.Tests;

public class TriggerListTests {
    [Fact]
    public void TheListIsReadableAndNewestFirst() {
        var sets = TriggerList.All;
        Assert.Equal(sets.Count, sets.Select(s => s.Id).Distinct().Count());
        Assert.All(sets, s => Assert.NotEmpty(s.ZoneLabel));
        Assert.Equal(("Every duty", "General"), (sets[0].Expansion, sets[0].Category));
        Assert.Equal(("Dawntrail", "Ultimate"), (sets[1].Expansion, sets[1].Category));
        Assert.Equal(["Every duty", "Dawntrail", "Endwalker", "Shadowbringers", "Stormblood", "Heavensward", "A Realm Reborn"], sets.Select(s => s.Expansion).Distinct());
        Assert.Contains(sets, s => s.Id == "DancingMadUltimate");
        // Each expansion, and each kind within it, is in one piece: the page draws a heading where one starts.
        var groups = sets.Select(s => (s.Expansion, s.Category)).ToList();
        Assert.Equal(groups.Distinct().Count(), groups.Where((g, i) => i == 0 || groups[i - 1] != g).Count());
    }

    [Fact]
    public void SearchTakesWordsFromTheNameTheKindAndTheExpansion() {
        var set = new TriggerSet("x", "x.js", [1], "AAC Light-heavyweight M1 (Savage)", "Dawntrail", "Savage", 1, 0, [], []);
        Assert.True(set.Matches(""));
        Assert.True(set.Matches("dawntrail m1"));
        Assert.False(set.Matches("m1 ultimate"));
    }

    [Fact]
    public void NoSetIsOnUntilItIsSwitchedOnAndThenItStaysOn() {
        var folder = Directory.CreateTempSubdirectory().FullName;
        try {
            var config = Path.Combine(folder, "PfPresets");
            var settings = CalloutSettings.Load(config);
            Assert.Empty(settings.Sets);
            settings.Sets = ["DancingMadUltimate"];
            settings.Save();
            Assert.Equal(["DancingMadUltimate"], CalloutSettings.Load(config).Sets);
        } finally {
            Directory.Delete(folder, true);
        }
    }
}

public class CalloutLinesTests {
    [Fact]
    public void TwoOfAKindAtMostTheOldestGoesAndEachLeavesInItsTime() {
        var lines = new CalloutLines();
        lines.Show(CalloutKind.Info, "one", 1000, 0);
        lines.Show(CalloutKind.Info, "two", 5000, 0);
        lines.Show(CalloutKind.Alarm, "alarm", 5000, 0);
        lines.Show(CalloutKind.Info, "three", 5000, 10);
        Assert.Equal(["two", "alarm", "three"], lines.At(10).Select(l => l.Text));
        lines.Show(CalloutKind.Alert, "brief", 100, 20);
        Assert.DoesNotContain(lines.At(200), l => l.Text == "brief");
        lines.Clear();
        Assert.Empty(lines.At(200));
    }
}
