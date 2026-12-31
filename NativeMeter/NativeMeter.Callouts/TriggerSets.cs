using System.IO.Compression;
using System.Text.Json;
using System.Text.Json.Serialization;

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

/// <summary>A trigger that can put text on screen, as the settings page lists it (names.json).</summary>
/// <param name="Id">cactbot's id, under which its options are saved.</param>
/// <param name="Name">The id without the words that only say which duty it is.</param>
/// <param name="Kind">Null where it can be more than one, or isn't known.</param>
/// <param name="Topic">What it is about ("stack", "tankbuster"), where that is certain.</param>
public sealed record TriggerName(string Id, string Name, CalloutKind? Kind = null, string? Topic = null);

/// <summary>What a trigger says, before anybody has edited it (texts.json).</summary>
/// <param name="Texts">Its texts by cactbot's names for them. "${player}" is filled in in the fight.</param>
/// <param name="Seconds">How long it stays up, or null where that depends.</param>
public sealed record TriggerTexts(Dictionary<string, string> Texts, double? Seconds = null);

/// <summary>Something a duty lets its player choose, mostly the strategy it is done by.</summary>
/// <param name="Type">select, checkbox or string.</param>
/// <param name="Choices">Of a select: what each is called, and what is saved for it.</param>
public sealed record TriggerOption(string Id, string Name, string Type, JsonElement Default, JsonElement[][]? Choices = null);

public sealed record TriggerSetTexts(TriggerOption[] Options, Dictionary<string, TriggerTexts> Triggers);

/// <summary>Every trigger set that ships with the plugin (triggers.json), and the scripts themselves.</summary>
public static class TriggerSets {
    private static readonly Lazy<TriggerSet[]> Known = new(() => {
        using var stream = Resource("triggers.json");
        return JsonSerializer.Deserialize<TriggerSet[]>(stream, new JsonSerializerOptions(JsonSerializerDefaults.Web))!;
    });

    public static IReadOnlyList<TriggerSet> All => Known.Value;

    // Thousands of them: read when the settings page first opens a duty or searches, never for a fight.
    private static readonly Lazy<Task<Dictionary<string, TriggerName[]>>> Listed = new(() => Task.Run(() =>
        JsonSerializer.Deserialize<Dictionary<string, TriggerName[]>>(Script("names.json"),
            new JsonSerializerOptions(JsonSerializerDefaults.Web) { Converters = { new JsonStringEnumConverter(JsonNamingPolicy.CamelCase) } })!));

    /// <summary>Each set's triggers that show text, by set id. The first call starts reading them.</summary>
    public static Task<Dictionary<string, TriggerName[]>> Names => Listed.Value;

    private static readonly Lazy<Task<Dictionary<string, TriggerSetTexts>>> Said = new(() => Task.Run(() =>
        JsonSerializer.Deserialize<Dictionary<string, TriggerSetTexts>>(Script("texts.json"), new JsonSerializerOptions(JsonSerializerDefaults.Web))!));

    /// <summary>What each set's triggers say and what it lets its player choose, by set id. The first call starts reading them.</summary>
    public static Task<Dictionary<string, TriggerSetTexts>> Texts => Said.Value;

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
