using System;
using System.Collections.Generic;
using System.Linq;

namespace NativeMeter.Callouts;

/// <summary>Every trigger set there is, in the order the settings page shows them.</summary>
public static class TriggerList {
    private const string EveryDuty = "Every duty";
    private static readonly string[] Expansions = [EveryDuty, "Dawntrail", "Endwalker", "Shadowbringers", "Stormblood", "Heavensward", "A Realm Reborn"];
    /// <summary>What triggers.json calls a kind of duty, and what the page does.</summary>
    private static readonly (string Category, string Name)[] Kinds = [
        ("Ultimate", "Ultimate"), ("Savage", "Savage"), ("Extreme", "Extreme and Unreal"), ("Raid", "Raids"), ("Trial", "Trials"),
        ("Alliance", "Alliance raids"), ("Criterion", "Variant and Criterion"), ("Dungeon", "Dungeons"), ("Deep Dungeon", "Deep dungeons"),
        ("Field", "Open world"), ("General", "General"), ("Other", "Other"),
    ];

    /// <summary>The ones for every duty, then newest expansion first, by kind, and in the order the duties came out (their zone ids).</summary>
    public static IReadOnlyList<TriggerSet> All { get; } =
        [.. TriggerSets.All.Select(set => set with { Expansion = set.ZoneIds.Length == 0 ? EveryDuty : set.Expansion, Category = Kinds.FirstOrDefault(k => k.Category == set.Category).Name ?? set.Category })
            .OrderBy(set => Place(Expansions, set.Expansion)).ThenBy(set => set.Expansion, StringComparer.Ordinal)
            .ThenBy(set => Place([.. Kinds.Select(k => k.Name)], set.Category)).ThenBy(set => set.Category, StringComparer.Ordinal)
            .ThenBy(set => set.ZoneIds.FirstOrDefault()).ThenByDescending(set => set.ZoneIds.Length)]; // "All Floors" before the first ten

    /// <summary>cactbot's set for every duty. It has no switch of its own on the page: its triggers have theirs.</summary>
    public const string General = "CactbotGeneral";

    /// <summary>Those of <see cref="General"/> that are about tank actions, with a section of their own. Frog Legs is the Blue Mage's Provoke.</summary>
    public static IReadOnlyList<(string Name, string[] Triggers)> TankActions { get; } = [
        ("Provoke", ["General Provoke", "General Frog Legs"]), ("Shirk", ["General Shirk"]), ("Holmgang", ["General Holmgang"]),
        ("Hallowed Ground", ["General Hallowed"]), ("Superbolide", ["General Superbolide"]), ("Living Dead", ["General Living"]),
        ("Walking Dead", ["General Walking"]),
    ];

    /// <summary>The one other trigger of <see cref="General"/> that shows text.</summary>
    public static TriggerName FallingAsleep { get; } = new("General Falling Asleep", "Falling Asleep", CalloutKind.Alarm);

    /// <summary>Everything of <see cref="General"/> that shows text: named here, so its switches need no list read.</summary>
    public static IReadOnlyList<string> GeneralTriggers { get; } = [.. TankActions.SelectMany(action => action.Triggers), FallingAsleep.Id];

    // One this list doesn't know goes after the ones it does.
    private static int Place(string[] order, string name) => Array.IndexOf(order, name) is var at && at < 0 ? order.Length : at;

    /// <summary>Every word typed is somewhere in the duty's name, its kind or its expansion.</summary>
    public static bool Matches(this TriggerSet set, string search) {
        if (string.IsNullOrWhiteSpace(search)) return true; // asked of every set on every frame
        var all = $"{set.ZoneLabel} {set.Category} {set.Expansion}";
        return Words(search).All(word => Has(all, word));
    }

    /// <summary>
    /// The triggers of this set that are searched for: every word is in the trigger's name or what it is about, or else in the
    /// duty's own line, and at least one is the trigger's. So "stack" finds stacks, and "m1 stack" those of M1.
    /// </summary>
    public static TriggerName[] Hits(this TriggerSet set, IReadOnlyList<TriggerName> triggers, string search) {
        var words = Words(search);
        if (words.Length == 0 || search.Trim().Length < 3) return []; // a first letter or two would open every duty
        var duty = $"{set.ZoneLabel} {set.Category} {set.Expansion}";
        return [.. triggers.Where(t => {
            var theirs = false;
            foreach (var word in words) {
                if (Has(t.Name, word) || t.Topic is { } topic && Has(topic, word)) theirs = true;
                else if (!Has(duty, word)) return false;
            }
            return theirs;
        })];
    }

    private static string[] Words(string search) => search.Split(' ', StringSplitOptions.RemoveEmptyEntries);

    private static bool Has(string text, string word) => text.Contains(word, StringComparison.OrdinalIgnoreCase);
}

/// <summary>Why a set can't run: in a word or two, and in a sentence.</summary>
public sealed record CantRun(string Tag, string Reason);

/// <summary>One warning on screen, until its time (Environment.TickCount64).</summary>
public sealed record CalloutLine(CalloutKind Kind, string Text, long From, long Until);

/// <summary>
/// What is on screen, arranged as cactbot's overlay does it: at most two of a kind, the newest at the bottom.
/// The game's thread adds, the drawing thread reads.
/// </summary>
public sealed class CalloutLines {
    private const int Rows = 2;
    private readonly List<CalloutLine> lines = [];

    public void Show(CalloutKind kind, string text, int durationMs, long now) {
        lock (lines) {
            lines.RemoveAll(line => line.Until <= now);
            if (lines.Count(line => line.Kind == kind) >= Rows) lines.Remove(lines.First(line => line.Kind == kind));
            lines.Add(new CalloutLine(kind, text, now, now + durationMs));
        }
    }

    public void Clear() {
        lock (lines) lines.Clear();
    }

    public IReadOnlyList<CalloutLine> At(long now) {
        lock (lines) {
            lines.RemoveAll(line => line.Until <= now);
            return [.. lines];
        }
    }
}

/// <summary>What the Triggers settings page and the text on screen can read and change. Safe to call from the drawing thread.</summary>
public interface ITriggerSettings {
    /// <summary>The master switch.</summary>
    bool Show { get; set; }
    bool IsOn(string id);
    int OnCount(IReadOnlyList<TriggerSet> sets);
    /// <summary>Null for a set that can run, as nearly all can. One that can't is not to be switched on.</summary>
    CantRun? WhyNot(TriggerSet set);
    void SetOn(string id, bool on);
    /// <summary>A single trigger's own switch, whatever its set's says.</summary>
    bool IsSwitchedOff(string trigger);
    void Switch(string trigger, bool on);

    /// <summary>What the player has written instead of one of a trigger's texts, or null.</summary>
    string? TextOf(string trigger, string key);
    double? SecondsOf(string trigger);
    bool IsEdited(string trigger);
    /// <summary>Counts at once, in the middle of a fight too. Empty is the trigger's own text again.</summary>
    void SetText(string trigger, string key, string? text);
    void SetSeconds(string trigger, double? seconds);
    void ResetEdit(string trigger);
    /// <summary>What is chosen in a duty, or null for its default. A change counts from the next pull.</summary>
    System.Text.Json.Nodes.JsonNode? OptionOf(string set, string option);
    void SetOption(string set, string option, System.Text.Json.Nodes.JsonNode? value);
    /// <summary>Shows a text where it would be in a fight.</summary>
    void Preview(CalloutKind kind, string text);

    /// <summary>A switch for some triggers of <see cref="TriggerList.General"/>: see <see cref="CalloutSettings.SwitchInSet"/>.</summary>
    void SwitchGeneral(IReadOnlyCollection<string> triggers, bool on);
    int SizePercent { get; set; }
    /// <summary>The middle of the text and its top, as shares of the screen.</summary>
    (float CenterX, float Top) Place { get; }
    void MoveTo(float centerX, float top);
    void ResetPlace();
    /// <summary>Samples are up, to be dragged.</summary>
    bool Moving { get; }
    void Move(bool on);
    void Sample();
    IReadOnlyList<CalloutLine> Lines { get; }
    /// <summary>A fight's triggers are being read.</summary>
    bool Running { get; }
    bool Cutscene { get; }
}
