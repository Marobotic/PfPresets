using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Numerics;
using System.Text.Json;

namespace NativeMeter.Callouts;

/// <summary>One line of triggers.json: the triggers of one duty, or a general set. The file says more; this is what the page shows.</summary>
public sealed record TriggerInfo(string Id, uint[] ZoneIds, string ZoneLabel, string Expansion, string Category) {
    /// <summary>Every word typed is somewhere in the duty's name, its kind or its expansion.</summary>
    public bool Matches(string search) {
        var all = $"{ZoneLabel} {Category} {Expansion}";
        return search.Split(' ', StringSplitOptions.RemoveEmptyEntries).All(word => all.Contains(word, StringComparison.OrdinalIgnoreCase));
    }
}

/// <summary>Every trigger set there is, in the order the settings page shows them.</summary>
public static class TriggerList {
    private static readonly string[] Expansions = ["Dawntrail", "Endwalker", "Shadowbringers", "Stormblood", "Heavensward", "A Realm Reborn"];
    private static readonly string[] Categories = ["Ultimate", "Savage", "Extreme", "Raid", "Trial", "Dungeon", "Alliance", "Criterion", "Deep Dungeon", "Field", "General", "Other"];

    private static IReadOnlyList<TriggerInfo>? all;

    public static IReadOnlyList<TriggerInfo> All => all ??= Read();

    /// <summary>Newest expansion first, then by kind, then in the order the duties came out (their zone ids).</summary>
    public static IReadOnlyList<TriggerInfo> Parse(string json) =>
        [.. JsonSerializer.Deserialize<List<TriggerInfo>>(json, new JsonSerializerOptions(JsonSerializerDefaults.Web))!
            .OrderBy(set => Place(Expansions, set.Expansion)).ThenBy(set => set.Expansion, StringComparer.Ordinal)
            .ThenBy(set => Place(Categories, set.Category)).ThenBy(set => set.Category, StringComparer.Ordinal)
            .ThenBy(set => set.ZoneIds.FirstOrDefault())];

    // One this list doesn't know goes after the ones it does.
    private static int Place(string[] order, string name) => Array.IndexOf(order, name) is var at && at < 0 ? order.Length : at;

    private static IReadOnlyList<TriggerInfo> Read() {
        using var stream = typeof(TriggerList).Assembly.GetManifestResourceStream("triggers.json")
            ?? throw new InvalidOperationException("triggers.json missing from the assembly.");
        using var reader = new StreamReader(stream);
        return Parse(reader.ReadToEnd());
    }
}

/// <summary>What the Triggers settings page can read and change. Safe to call from the drawing thread.</summary>
public interface ITriggerSettings {
    /// <summary>The master switch.</summary>
    bool Show { get; set; }
    bool IsOn(string id);
    int OnCount(IReadOnlyList<TriggerInfo> sets);
    void SetOn(string id, bool on);
    int SizePercent { get; set; }
    /// <summary>The text is up with samples, to be dragged.</summary>
    bool Moving { get; }
    void Move(bool on);
    void ResetPlace();
    void Sample();
    /// <summary>Screen pixels: the middle of the text's foot and its head, where a button can stand clear of it.</summary>
    (Vector2 Head, Vector2 Foot) Edges { get; }
}
