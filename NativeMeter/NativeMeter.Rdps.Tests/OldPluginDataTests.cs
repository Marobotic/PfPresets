using NativeMeter.Data;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>Bringing over what the separate plugin saved: everything arrives, nothing newer is overwritten, the originals stay.</summary>
public sealed class OldPluginDataTests : IDisposable {
    private readonly string root = Path.Combine(Path.GetTempPath(), "nm-old-" + Guid.NewGuid().ToString("N"));
    private string Old => Path.Combine(root, "NativeMeter");
    private string Mine => Path.Combine(root, "PfPresets");

    public void Dispose() {
        try { Directory.Delete(root, recursive: true); } catch (IOException) { }
    }

    private static string Write(string path, string text) {
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        File.WriteAllText(path, text);
        return path;
    }

    private void Copy(List<string>? leftOut = null) => OldPluginData.Copy(Old, Mine, "NewName", (file, _) => {
        Assert.NotNull(leftOut);
        leftOut.Add(Path.GetFileName(file));
    });

    private static string[] Files(string folder) =>
        [.. Directory.EnumerateFiles(folder, "*", SearchOption.AllDirectories).Select(f => Path.GetRelativePath(folder, f).Replace('\\', '/')).Order()];

    [Fact]
    public void BringsOverHistoryCalloutsAndTheWindowsPosition() {
        var saved = new HistoryStore(Path.Combine(Old, "history"));
        saved.Save("a", MeterSnapshot.Empty with { Title = "Raid", DurationSeconds = 60 }, new DateTime(2026, 12, 15, 20, 0, 0, DateTimeKind.Utc), "Cleared", "Me");
        Write(Path.Combine(Old, "callouts.json"), """{"scale":1.5}""");
        Write(Path.Combine(Old, "addonconfig.json"), """{"AddonConfigs":{"NativeMeterBattleRecord":{"Position":{"X":10,"Y":20},"Scale":1}}}""");
        var before = Files(Old).ToDictionary(f => f, f => File.ReadAllText(Path.Combine(Old, f)));

        Copy();

        Assert.Equal(Files(Old), Files(Mine)); // no leftovers either
        Assert.Equal("Raid", new HistoryStore(Path.Combine(Mine, "history")).Load("a")!.Title);
        Assert.Equal("""{"AddonConfigs":{"NewName":{"Position":{"X":10,"Y":20},"Scale":1}}}""", File.ReadAllText(Path.Combine(Mine, "addonconfig.json")));
        Assert.Equal(before, Files(Old).ToDictionary(f => f, f => File.ReadAllText(Path.Combine(Old, f))));
    }

    [Fact]
    public void KeepsWhatIsAlreadyThere() {
        Write(Path.Combine(Old, "callouts.json"), "old");
        Write(Path.Combine(Old, "history", "records", "a.json"), "old");
        Write(Path.Combine(Mine, "callouts.json"), "newer");
        Write(Path.Combine(Mine, "players.json"), "PF Analysis' own");

        Copy();
        Copy();

        Assert.Equal("newer", File.ReadAllText(Path.Combine(Mine, "callouts.json")));
        Assert.Equal("old", File.ReadAllText(Path.Combine(Mine, "history", "records", "a.json")));
        Assert.Equal("PF Analysis' own", File.ReadAllText(Path.Combine(Mine, "players.json")));
    }

    [Fact]
    public void AFileAnotherProgramHoldsIsLeftOutAndTheRestArrives() {
        var saved = new HistoryStore(Path.Combine(Old, "history"));
        foreach (var id in new[] { "a", "b", "c" }) saved.Save(id, MeterSnapshot.Empty with { Title = id, DurationSeconds = 60 }, DateTime.UnixEpoch, "Cleared", "Me");
        Write(Path.Combine(Old, "history", "records", "broken.json"), "{ not json");
        var leftOut = new List<string>();
        using (File.Open(Path.Combine(Old, "history", "records", "b.json"), FileMode.Open, FileAccess.Read, FileShare.None))
        using (File.Open(Path.Combine(Old, "history", "index.json"), FileMode.Open, FileAccess.Read, FileShare.None)) {
            Copy(leftOut);
        }

        Assert.Equal(["b.json", "index.json"], leftOut.Order());
        Assert.Equal(["a", "c"], new HistoryStore(Path.Combine(Mine, "history")).Entries.Select(e => e.Id).Order());
        Assert.Equal(["history/index.json", "history/records/a.json", "history/records/broken.json", "history/records/c.json"], Files(Mine)); // no half copies
    }

    [Fact]
    public void NothingToBringOver() {
        Copy();
        Assert.False(Directory.Exists(root)); // looking must not create the folder that says somebody had the old plugin
    }

    [Theory]
    [InlineData("""{"$type":"NativeMeter.Configuration, NativeMeter","Version":1,"ToggleHotkey":"Alt+M"}""", "Alt+M")]
    [InlineData("""{"Version":1,"ToggleHotkey":""}""", "")] // turned off is a choice, not a missing one
    [InlineData("""{"Version":1}""", null)]
    [InlineData("{", null)]
    [InlineData(null, null)]
    public void ReadsTheHotkey(string? json, string? expected) {
        var file = Path.Combine(root, "NativeMeter.json");
        if (json is not null) Write(file, json);
        Assert.Equal(expected, OldPluginData.Hotkey(file));
    }
}
