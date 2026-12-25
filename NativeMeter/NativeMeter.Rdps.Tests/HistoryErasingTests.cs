using NativeMeter.Data;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>Erased means gone, whichever way a battle could come back; and nothing else goes with it.</summary>
public sealed class HistoryErasingTests : IDisposable {
    private readonly string dir = Path.Combine(Path.GetTempPath(), "nm-erase-" + Guid.NewGuid().ToString("N"));
    private static readonly DateTime T0 = new(2026, 12, 15, 20, 0, 0, DateTimeKind.Utc);

    public void Dispose() {
        try { Directory.Delete(dir, recursive: true); } catch (IOException) { }
    }

    private static MeterSnapshot S(string title) => new() {
        Title = title, DurationSeconds = 300, PickerLabel = "", Players = [new MeterPlayer {
            EntityId = 1, Name = "x", Job = "WAR", JobName = "Warrior", ClassJobId = 21, Role = Role.Tank, Level = 100, Dps = 1, RDps = 1, Given = 0,
            Received = 0, Hps = 0, Dtps = 0, Crit = 0, DirectHit = 0, Deaths = 0, Damage = 1, Actions = [], BuffsGiven = [], BuffsReceived = [],
        }],
    };

    /// <summary>Saves battles a minute apart, under ids as the meter makes them, and returns those.</summary>
    private static string[] Fill(HistoryStore store, int count) => [.. Enumerable.Range(0, count).Select(i => {
        var id = HistoryStore.NewId(T0.AddMinutes(i));
        store.Save(id, S($"Battle {i}"), T0.AddMinutes(i), "Wiped", "Me");
        return id;
    })];

    private static string[] Ids(HistoryStore store) => [.. store.Entries.Select(e => e.Id)];
    private string[] Records() => [.. Directory.EnumerateFiles(Path.Combine(dir, "records")).Select(f => Path.GetFileName(f)!.Replace(".json", "")).Order()];

    [Fact]
    public void AnErasedBattleIsGoneFromTheListTheDiskAndTheNextOpening() {
        var store = new HistoryStore(dir);
        var ids = Fill(store, 5);
        var version = store.Version;
        store.Erase([ids[1], ids[3]]);

        string[] left = [ids[0], ids[2], ids[4]];
        Assert.Equal(left, Ids(store));
        Assert.Equal(left, store.Days.Days.SelectMany(d => d.Battles).Select(e => e.Id));
        Assert.NotEqual(version, store.Version);
        Assert.Null(store.Load(ids[1]));
        Assert.NotNull(store.Load(ids[2]));
        Assert.Equal(left, Records());
        Assert.Equal(left, Ids(new HistoryStore(dir)));
        Assert.DoesNotContain(ids[1], File.ReadAllText(Path.Combine(dir, "index.json")));
    }

    [Fact]
    public void ItDoesNotComeBackFromAnotherClientsList() {
        var ids = Fill(new HistoryStore(dir), 3);
        var mine = new HistoryStore(dir);
        var other = new HistoryStore(dir); // still has all three in memory
        mine.Erase([ids[0], ids[2]]);

        other.Save("20261215-210000-aaaaaa", S("New"), T0.AddHours(1), "Cleared", "Other");
        Assert.Equal([ids[1], "20261215-210000-aaaaaa"], Ids(other));
        Assert.Equal([ids[1], "20261215-210000-aaaaaa"], Ids(new HistoryStore(dir)));
    }

    [Fact]
    public void AnotherClientSeesTheErasingWithoutSavingAnything() {
        var ids = Fill(new HistoryStore(dir), 3);
        var other = new HistoryStore(dir);
        new HistoryStore(dir).Erase(ids);
        Assert.False(other.Has(ids[0])); // still listed, but the arrows know to skip it
        other.Refresh();
        Assert.Empty(other.Entries);
    }

    [Fact]
    public void ItDoesNotComeBackFromTheRebuildOrFromImportingTheOldPluginsDataAgain() {
        var old = dir + "-old";
        try {
            var ids = Fill(new HistoryStore(Path.Combine(old, "history")), 4);
            void Import() => OldPluginData.Copy(old, dir, "NewName", (file, ex) => Assert.Fail($"{file}: {ex.Message}"));
            Import();
            var history = Path.Combine(dir, "history");
            new HistoryStore(history).Erase([ids[0], ids[1]]);

            Import();
            File.Delete(Path.Combine(history, "index.json")); // the list has to be rebuilt from the records
            Assert.Equal([ids[2], ids[3]], Ids(new HistoryStore(history)));
            Assert.Equal(2, Directory.GetFiles(Path.Combine(history, "records")).Length);

            File.Delete(Path.Combine(history, "index.json"));
            Import(); // now the old plugin's list comes along as well
            Assert.Equal([ids[2], ids[3]], Ids(new HistoryStore(history)));
        } finally {
            Directory.Delete(old, recursive: true);
        }
    }

    [Fact]
    public void TheSecondSaveOfAnErasedBattleDoesNotBringItBack() {
        var store = new HistoryStore(dir);
        var id = Fill(store, 1)[0];
        store.Erase([id]);
        store.Save(id, S("with rDPS"), T0, "Wiped", "Me");
        Assert.Empty(store.Entries);
        Assert.Empty(Records());
    }

    [Fact]
    public void ABattleSavedWhileOthersAreErasedStays() {
        var store = new HistoryStore(dir);
        var other = new HistoryStore(dir);
        var ids = Fill(store, 60);
        var late = new List<string>();
        Parallel.Invoke(
            () => { foreach (var part in ids.Chunk(20)) store.Erase(part); },
            () => { for (var i = 0; i < 20; i++) lock (late) { late.Add(HistoryStore.NewId(T0.AddHours(2).AddMinutes(i))); store.Save(late[^1], S("late"), T0.AddHours(2).AddMinutes(i), "Wiped", "Me"); } },
            () => { for (var i = 0; i < 20; i++) other.Save($"20261216-0000{i:00}-bbbbbb", S("late too"), T0.AddHours(9).AddMinutes(i), "Wiped", "Me"); });
        var reopened = new HistoryStore(dir);
        Assert.Equal(40, reopened.Entries.Count);
        Assert.Empty(Ids(reopened).Intersect(ids));
        Assert.Equal(40, Records().Length);
    }

    [Fact]
    public void TwoClientsErasingAtOnceLoseNothingOfEachOther() {
        var ids = Fill(new HistoryStore(dir), 80);
        HistoryStore[] clients = [new(dir), new(dir)];
        Parallel.For(0, 2, c => { foreach (var id in ids.Where((_, i) => i % 2 == c).Take(38)) clients[c].Erase([id]); });
        Assert.Equal(ids[^4..], Ids(new HistoryStore(dir)));
    }

    [Fact]
    public void AStartTimeWithinFiveSecondsOfAnErasedBattleCountsAsErased() {
        var store = new HistoryStore(dir);
        var ids = Fill(store, 2);
        var other = new HistoryStore(dir);
        store.Erase([ids[0]]);
        foreach (var asked in new[] { store, other, new HistoryStore(dir) }) {
            Assert.True(asked.IsErased(T0));
            Assert.True(asked.IsErased(T0.AddSeconds(5)));
            Assert.True(asked.IsErased(T0.AddSeconds(-5)));
            Assert.False(asked.IsErased(T0.AddSeconds(5.1)));
            Assert.False(asked.IsErased(T0.AddMinutes(1))); // still there
        }
    }

    [Fact]
    public void NothingIsErasedWhenThatCannotBeRemembered() {
        var store = new HistoryStore(dir);
        var ids = Fill(store, 2);
        using (File.Open(Path.Combine(dir, "erased.txt"), FileMode.Create, FileAccess.ReadWrite, FileShare.None)) {
            Assert.Throws<IOException>(() => store.Erase(ids));
        }
        Assert.Equal(ids, Ids(store));
        Assert.Equal(ids, Records());
    }

    [Fact]
    public void ARecordThatCouldNotBeDeletedGoesAtTheNextOpening() {
        var store = new HistoryStore(dir);
        var ids = Fill(store, 2);
        using (File.Open(Path.Combine(dir, "records", ids[0] + ".json"), FileMode.Open, FileAccess.Read, FileShare.None)) store.Erase([ids[0]]);
        Assert.Equal(ids, Records());
        Assert.Equal([ids[1]], Ids(new HistoryStore(dir)));
        Assert.Equal([ids[1]], Records());
    }
}
