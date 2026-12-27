using System.IO.Compression;
using System.Text.Json;

namespace NativeMeter.Callouts;

/// <summary>One of cactbot's trigger sets, as tools/callouts/build.sh found it. No zones = every zone.</summary>
/// <param name="LineTypes">The log lines its triggers and its timeline react to.</param>
/// <param name="Events">What it reads that is not a log line: the player's HP, the party, the combat flag, the combatants.</param>
public sealed record TriggerSet(
    string Id, string File, uint[] ZoneIds, string ZoneLabel, string Expansion, string Category,
    int Triggers, int TimelineTriggers, int[] LineTypes, string[] Events) {
    internal bool LooksUpCombatants => Events.Contains("getCombatants");

    /// <summary>Every type of log line it takes to run this set: without one of them, warnings would be missing.</summary>
    public IEnumerable<int> Needs => LooksUpCombatants ? LineTypes.Union(Combatants.LineTypes) : LineTypes;

    public bool AppliesTo(uint zone) => ZoneIds.Length == 0 || ZoneIds.Contains(zone);
}

/// <summary>Every trigger set that ships with the plugin (triggers.json), and the scripts themselves.</summary>
public static class TriggerSets {
    private static readonly Lazy<TriggerSet[]> Known = new(() => {
        using var stream = Resource("triggers.json");
        return JsonSerializer.Deserialize<TriggerSet[]>(stream, new JsonSerializerOptions(JsonSerializerDefaults.Web))!;
    });

    public static IReadOnlyList<TriggerSet> All => Known.Value;

    /// <summary>The sets out of <paramref name="on"/> that have something to say in this zone, in cactbot's order.</summary>
    public static TriggerSet[] For(uint zone, IReadOnlyCollection<string> on) =>
        on.Count == 0 ? [] : [.. Known.Value.Where(s => s.AppliesTo(zone) && on.Contains(s.Id))];

    internal static string Script(string file) {
        using var zip = new ZipArchive(Resource("triggers.zip"));
        var entry = zip.GetEntry(file) ?? throw new InvalidOperationException($"{file} is missing from the build.");
        using var reader = new StreamReader(entry.Open());
        return reader.ReadToEnd();
    }

    private static Stream Resource(string name) => typeof(TriggerSets).Assembly.GetManifestResourceStream(name)
        ?? throw new InvalidOperationException($"{name} is missing from the build.");
}
