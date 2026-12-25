using NativeMeter.Data;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>The on-disk battle history: round trips, replacing a record, order, reopening and rebuilding the index.</summary>
public sealed class HistoryTests : IDisposable {
    private readonly string dir = Path.Combine(Path.GetTempPath(), "nm-history-" + Guid.NewGuid().ToString("N"));

    public void Dispose() {
        try { Directory.Delete(dir, recursive: true); } catch (IOException) { }
    }

    private static MeterPlayer P(string name, int group = 1, int team = 0, int rdps = 100, long damage = 1000) => new() {
        EntityId = (uint)Math.Abs(name.GetHashCode()), Name = name, Job = "WAR", JobName = "Warrior", ClassJobId = 21, Role = Role.Tank, Level = 100,
        Dps = rdps, RDps = rdps, Given = 0, Received = 0, Hps = 0, Dtps = 0, Crit = 12.5, DirectHit = 0, Deaths = 1, Damage = damage,
        Actions = [new ActionLine("Fell Cleave", 259, 4, 900, 90.0)],
        BuffsGiven = [], BuffsReceived = [new BuffLine("Battle Litany", 2585, "Rolan", 12)],
        Group = group, Team = team, Kos = 2, HealingDone = 5, DamageTakenTotal = 7,
    };

    private static MeterSnapshot S(string title, bool pvp = false, params MeterPlayer[] players) => new() {
        Title = title, Subtitle = "Boss", DurationSeconds = 300, Players = players, PickerLabel = "3 / 9", IsPvP = pvp,
        IsActive = true, CanGoNext = true, Version = 42,
    };

    private static readonly DateTime T0 = new(2026, 12, 15, 20, 0, 0, DateTimeKind.Utc);

    [Fact]
    public void SavesAndLoadsAFinishedModel() {
        var store = new HistoryStore(dir);
        var entry = store.Save("a", S("Raid", players: [P("Tank", rdps: 150), P("Healer", rdps: 50)]), T0, "Cleared", "Me");

        Assert.Equal(BattleKind.Party, entry.Kind);
        Assert.Equal("rDPS 200", entry.Headline);
        var back = store.Load("a")!;
        Assert.Equal("Raid", back.Title);
        Assert.Equal("Boss", back.Subtitle);
        Assert.Equal(2, back.Players.Count);
        Assert.Equal("Fell Cleave", back.Players[0].Actions[0].Name);
        Assert.Equal("Battle Litany", back.Players[0].BuffsReceived[0].Name);
        Assert.Equal(12.5, back.Players[0].Crit);
        // Stored as a standalone, finished model: no picker label, not live.
        Assert.Equal("", back.PickerLabel);
        Assert.False(back.IsActive);
        Assert.False(back.CanGoNext);
    }

    [Fact]
    public void ABattleUnderASecondIsNeitherSavedNorShown() {
        var store = new HistoryStore(dir);
        store.Save("real", S("Raid", players: [P("x")]), T0, "Wiped", "Me");
        store.Save("blow", S("Raid", players: [P("x")]) with { DurationSeconds = 0.4 }, T0.AddMinutes(1), "Ended", "Me");
        store.Save("second", S("Raid", players: [P("x")]) with { DurationSeconds = 1 }, T0.AddMinutes(2), "Ended", "Me");
        Assert.False(File.Exists(Path.Combine(dir, "records", "blow.json")));
        Assert.Equal(["real", "second"], store.Entries.Select(e => e.Id));

        // One an earlier version has saved: still on the disk and in the list there, but nowhere to be seen.
        var index = Path.Combine(dir, "index.json");
        var old = File.ReadAllText(Path.Combine(dir, "records", "real.json")).Replace("\"real\"", "\"old\"").Replace("\"DurationSeconds\":300", "\"DurationSeconds\":0");
        File.WriteAllText(Path.Combine(dir, "records", "old.json"), old);
        store = new HistoryStore(dir);
        Assert.Equal(["real", "second"], store.Entries.Select(e => e.Id));
        Assert.Equal(2, store.Days.Count);
        Assert.Contains("\"old\"", File.ReadAllText(index));
        store.Save("next", S("Raid", players: [P("x")]), T0.AddHours(1), "Wiped", "Me");
        Assert.Contains("\"old\"", File.ReadAllText(index));
        Assert.True(File.Exists(Path.Combine(dir, "records", "old.json")));

        // Erasing some leaves it; erasing all there is to see takes it along.
        store.Erase(["next", "second"]);
        Assert.True(File.Exists(Path.Combine(dir, "records", "old.json")));
        store.Erase(["real"]);
        Assert.Empty(Directory.GetFiles(Path.Combine(dir, "records"), "*.json"));
    }

    [Fact]
    public void KindsAndHeadlines() {
        var store = new HistoryStore(dir);
        var alliance = store.Save("al", S("Alliance", players: [P("a", 1, rdps: 300), P("b", 2, rdps: 200)]), T0, "Cleared", "Me");
        var pvp = store.Save("pvp", S("CC", pvp: true, players: [P("me", team: 1, damage: 2_500_000), P("foe", 0, team: 2, damage: 9)]), T0.AddMinutes(1), "Ended", "Me");
        Assert.Equal(BattleKind.Alliance, alliance.Kind);
        Assert.Equal("rDPS 500", alliance.Headline);
        Assert.Equal(BattleKind.Pvp, pvp.Kind);
        Assert.Equal("Damage 2.50M", pvp.Headline);
        Assert.True(store.Load("pvp")!.IsPvP);
        Assert.Equal(2, store.Load("pvp")!.Players.Single(p => p.Name == "foe").Team);
    }

    [Fact]
    public void SavingTheSameIdReplacesItAndOrderIsByStart() {
        var store = new HistoryStore(dir);
        store.Save("late", S("Second", players: [P("x")]), T0.AddHours(1), "Wiped", "Me");
        store.Save("early", S("First", players: [P("x")]), T0, "Cleared", "Me");
        var v = store.Version;
        store.Save("late", S("Second (rDPS)", players: [P("x", rdps: 999)]), T0.AddHours(1), "Wiped", "Me");

        Assert.True(store.Version > v);
        Assert.Equal(["early", "late"], store.Entries.Select(e => e.Id));
        Assert.Equal("Second (rDPS)", store.Entries[1].Title);
        Assert.Equal(999, store.Load("late")!.Players[0].RDps);
    }

    [Fact]
    public void ReopensFromDisk() {
        new HistoryStore(dir).Save("a", S("Raid", players: [P("x")]), T0, "Cleared", "Me");
        var reopened = new HistoryStore(dir);
        Assert.Single(reopened.Entries);
        Assert.Equal("Cleared", reopened.Entries[0].Result);
        Assert.Equal("Me", reopened.Entries[0].Character);
        Assert.Equal("Raid", reopened.Load("a")!.Title);
    }

    [Fact]
    public void RebuildsADamagedIndexFromTheRecords() {
        var store = new HistoryStore(dir);
        store.Save("a", S("One", players: [P("x")]), T0, "Cleared", "Me");
        store.Save("b", S("Two", players: [P("x")]), T0.AddMinutes(5), "Wiped", "Me");
        File.WriteAllText(Path.Combine(dir, "index.json"), "{ not json");

        var reopened = new HistoryStore(dir);
        Assert.Equal(["a", "b"], reopened.Entries.Select(e => e.Id));
        // and the index was rewritten
        Assert.Equal(2, new HistoryStore(dir).Entries.Count);
    }

    private string[] ListOnDisk() =>
        [.. System.Text.Json.JsonDocument.Parse(File.ReadAllText(Path.Combine(dir, "index.json"))).RootElement.EnumerateArray().Select(e => e.GetProperty("Id").GetString()!).Order()];

    [Fact]
    public void ARecordTheListDoesNotHaveIsAddedWhenItOpens() {
        var store = new HistoryStore(dir);
        store.Save("a", S("One", players: [P("x")]), T0, "Cleared", "Me");
        var listWithA = File.ReadAllText(Path.Combine(dir, "index.json"));
        store.Save("b", S("Two", players: [P("x")]), T0.AddMinutes(-5), "Wiped", "Me");
        File.WriteAllText(Path.Combine(dir, "index.json"), listWithA); // as if the game had died before b was listed
        File.WriteAllText(Path.Combine(dir, "records", "broken.json"), "{ not json");

        var reopened = new HistoryStore(dir);
        Assert.Equal(["b", "a"], reopened.Entries.Select(e => e.Id)); // in their order
        Assert.Equal("Two", reopened.Load("b")!.Title);
        Assert.Equal(["a", "b"], ListOnDisk());
        Assert.True(File.Exists(Path.Combine(dir, "records", "broken.json")));
    }

    [Fact]
    public void TwoClientsKeepEachOthersBattles() {
        new HistoryStore(dir).Save("old", S("Before", players: [P("x")]), T0, "Cleared", "Me");
        var a = new HistoryStore(dir);
        var b = new HistoryStore(dir);
        for (var i = 1; i <= 3; i++) {
            a.Save($"a{i}", S("A", players: [P("x")]), T0.AddMinutes(i * 10), "Cleared", "A");
            b.Save($"b{i}", S("B", players: [P("x")]), T0.AddMinutes(i * 10 + 1), "Cleared", "B");
            // The second save of a fight. Two clients in one party come to it at the same time.
            a.Save($"a{i}", S("A (rDPS)", players: [P("x")]), T0.AddMinutes(i * 10), "Cleared", "A");
            b.Save($"b{i}", S("B (rDPS)", players: [P("x")]), T0.AddMinutes(i * 10 + 1), "Cleared", "B");
        }

        Assert.Equal(["a1", "a2", "a3", "b1", "b2", "b3", "old"], ListOnDisk()); // in the list itself, not only found again later
        Assert.Equal(["old", "a1", "b1", "a2", "b2", "a3", "b3"], a.Entries.Select(e => e.Id));
        Assert.All(new HistoryStore(dir).Entries.Skip(1), e => Assert.EndsWith("(rDPS)", e.Title));
    }

    [Fact]
    public void SavingAtTheSameMomentLosesNothing() {
        var clients = new[] { new HistoryStore(dir), new HistoryStore(dir) };
        Parallel.For(0, 2, c => {
            for (var i = 0; i < 40; i++) clients[c].Save($"{c}-{i}", S("x", players: [P("x")]), T0.AddMinutes(i), "Cleared", "Me");
        });
        Assert.Equal(80, new HistoryStore(dir).Entries.Count);
    }

    [Fact]
    public void AListAnotherProgramHasOpenDoesNotStopTheSave() {
        var store = new HistoryStore(dir);
        store.Save("a", S("One", players: [P("x")]), T0, "Cleared", "Me");
        using (File.Open(Path.Combine(dir, "index.json"), FileMode.Open, FileAccess.Read, FileShare.None)) {
            store.Save("b", S("Two", players: [P("x")]), T0.AddMinutes(1), "Cleared", "Me");
        }
        Assert.Equal(2, store.Entries.Count);
        Assert.Equal(2, new HistoryStore(dir).Entries.Count);
    }

    [Fact]
    public void MissingRecordLoadsAsNull() {
        var store = new HistoryStore(dir);
        Assert.Null(store.Load("nope"));
        Assert.Empty(store.Entries);
    }

    [Theory]
    [InlineData(2u, 2u, BattleKind.Party, DutyCategory.Dungeons)]     // Alexandria
    [InlineData(4u, 3u, BattleKind.Party, DutyCategory.Trials)]       // Sphene's Burden (Extreme)
    [InlineData(5u, 3u, BattleKind.Party, DutyCategory.Raids)]        // AAC Heavyweight M2 (Savage)
    [InlineData(28u, 3u, BattleKind.Party, DutyCategory.Raids)]       // Futures Rewritten (Ultimate)
    [InlineData(5u, 4u, BattleKind.Party, DutyCategory.Alliance)]     // Jeuno (member type 4), even before the alliance shows in the players
    [InlineData(5u, 3u, BattleKind.Alliance, DutyCategory.Alliance)]
    [InlineData(6u, 30u, BattleKind.Party, DutyCategory.Pvp)]         // Crystalline Conflict
    [InlineData(0u, 0u, BattleKind.Pvp, DutyCategory.Pvp)]
    [InlineData(0u, 0u, BattleKind.Party, DutyCategory.Other)]        // open world
    [InlineData(26u, 0u, BattleKind.Party, DutyCategory.Other)]       // Eureka
    public void DutyCategoriesFollowTheGameData(uint type, uint member, BattleKind kind, DutyCategory expected) =>
        Assert.Equal(expected, DutyCategories.Of(new DutyInfo(1, type, member, 0, 0), kind));

    [Fact]
    public void SavesDutyPictureAndIcon() {
        var store = new HistoryStore(dir);
        var duty = new DutyInfo(1071, 5, 3, 112640, 61802);
        store.Save("m2s", S("AAC Heavyweight M2 (Savage)", players: [P("x")]), T0, "Cleared", "Me", duty);
        var e = new HistoryStore(dir).Entries.Single();
        Assert.Equal(1071u, e.ContentId);
        Assert.Equal(DutyCategory.Raids, e.Category);
        Assert.Equal(112640u, e.ImageId);
        Assert.Equal(61802u, e.EffectiveIcon);
    }

    [Fact]
    public void OldRecordsWithoutDutyDataFallBackToTheirKind() {
        var store = new HistoryStore(dir);
        var pvp = store.Save("p", S("CC", pvp: true, players: [P("me", team: 1)]), T0, "Ended", "Me");
        var party = store.Save("q", S("Somewhere", players: [P("x")]), T0, "Ended", "Me");
        Assert.Equal(DutyCategory.Pvp, pvp.EffectiveCategory);
        Assert.Equal(DutyCategories.PvpIcon, pvp.EffectiveIcon);
        Assert.Equal(DutyCategory.Other, party.EffectiveCategory);
        Assert.Equal(DutyCategories.OtherIcon, party.EffectiveIcon);
    }
}
