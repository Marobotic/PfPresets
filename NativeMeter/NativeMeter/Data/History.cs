using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace NativeMeter.Data;

/// <summary>What kind of battle a record is; it decides the layout (party list, alliance tabs, PvP teams) and the history filter.</summary>
public enum BattleKind { Party, Alliance, Pvp }

/// <summary>Party Finder-style duty categories for the history tabs.</summary>
public enum DutyCategory { Other, Dungeons, Trials, Raids, Alliance, Pvp }

/// <summary>Game data about the duty a battle was in (ContentFinderCondition); all zero in the open world.</summary>
public readonly record struct DutyInfo(uint ContentId, uint ContentTypeId, uint ContentMemberTypeId, uint ImageId, uint TypeIconId);

/// <summary>Category rules and the game's icons for them (ContentType icons, as the Duty and Party Finder use).</summary>
public static class DutyCategories {
    public const uint DungeonsIcon = 61801, RaidsIcon = 61802, TrialsIcon = 61804, PvpIcon = 61806, AllianceIcon = 61850, OtherIcon = 61809;

    // ContentType rows: 2 Dungeons, 4 Trials, 5 Raids, 6 PvP, 21 Deep Dungeons, 28 Ultimate Raids, 30 V&C, 37 Chaotic Alliance Raid.
    // ContentMemberType 4 = a 24-player alliance.
    public static DutyCategory Of(DutyInfo duty, BattleKind kind) {
        if (kind == BattleKind.Pvp || duty.ContentTypeId == 6) return DutyCategory.Pvp;
        if (kind == BattleKind.Alliance || duty.ContentMemberTypeId == 4 || duty.ContentTypeId == 37) return DutyCategory.Alliance;
        return duty.ContentTypeId switch {
            2 or 21 or 30 => DutyCategory.Dungeons,
            4 => DutyCategory.Trials,
            5 or 28 => DutyCategory.Raids,
            _ => DutyCategory.Other,
        };
    }

    public static uint Icon(DutyCategory category) => category switch {
        DutyCategory.Dungeons => DungeonsIcon,
        DutyCategory.Trials => TrialsIcon,
        DutyCategory.Raids => RaidsIcon,
        DutyCategory.Alliance => AllianceIcon,
        DutyCategory.Pvp => PvpIcon,
        _ => OtherIcon,
    };

    public static string Label(DutyCategory category) => category switch {
        DutyCategory.Dungeons => "Dungeons",
        DutyCategory.Trials => "Trials",
        DutyCategory.Raids => "Raids",
        DutyCategory.Alliance => "Alliance Raids",
        DutyCategory.Pvp => "PvP",
        _ => "Other",
    };
}

/// <summary>One saved battle in the history list (the full model is in its own file, see <see cref="HistoryStore.Load"/>).</summary>
public sealed record HistoryEntry {
    public required string Id { get; init; }
    public required DateTime StartUtc { get; init; }
    public required double DurationSeconds { get; init; }
    public required string Title { get; init; }
    public string Subtitle { get; init; } = "";
    public required BattleKind Kind { get; init; }
    /// <summary>"Cleared", "Wiped" or "Ended".</summary>
    public string Result { get; init; } = "";
    /// <summary>The character that recorded it.</summary>
    public string Character { get; init; } = "";
    public int Players { get; init; }
    /// <summary>The number the list shows on the right: "rDPS 194.0k", "Damage 3.09M".</summary>
    public string Headline { get; init; } = "";

    /// <summary>ContentFinderCondition row (0 in the open world), the duty's category, its type icon and Duty Finder picture.</summary>
    public uint ContentId { get; init; }
    public DutyCategory Category { get; init; }
    public uint TypeIconId { get; init; }
    public uint ImageId { get; init; }

    /// <summary>Where the numbers come from: <see cref="FromLog"/>, or empty for the meter's own capture.</summary>
    public string Source { get; init; } = "";
    public const string FromLog = "log";

    /// <summary>The category, also for records saved before categories existed (from the layout kind).</summary>
    [JsonIgnore] public DutyCategory EffectiveCategory => Category != DutyCategory.Other || ContentId != 0 ? Category
        : Kind switch { BattleKind.Pvp => DutyCategory.Pvp, BattleKind.Alliance => DutyCategory.Alliance, _ => DutyCategory.Other };

    /// <summary>
    /// The icon to show: the duty's own type icon (Ultimate, Deep Dungeon...), else the category's. Alliance raids
    /// are "Raids" in the game data, so they use the alliance icon to match their tab.
    /// </summary>
    [JsonIgnore] public uint EffectiveIcon => EffectiveCategory == DutyCategory.Alliance ? DutyCategories.AllianceIcon
        : TypeIconId != 0 ? TypeIconId : DutyCategories.Icon(EffectiveCategory);
}

/// <summary>A record file: the list entry plus the full model, so the index can be rebuilt from the records alone.</summary>
public sealed record HistoryRecord(HistoryEntry Entry, MeterSnapshot Snapshot);

/// <summary>
/// Every finished battle, kept on disk for good: <c>index.json</c> lists them (oldest first) and
/// <c>records/&lt;id&gt;.json</c> holds each one's final view model. Saving the same id again replaces it
/// (the rDPS result lands a moment after the fight ends). Thread-safe; file writes are atomic (temp + move).
/// Two game clients may share the folder: neither drops the other's battles.
/// </summary>
public sealed class HistoryStore {
    private static readonly JsonSerializerOptions Json = new() {
        WriteIndented = false,
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
        Converters = { new JsonStringEnumConverter() },
    };

    private readonly string directory;
    private readonly string recordsDirectory;
    private readonly string indexPath;
    private readonly object gate = new();
    private readonly List<HistoryEntry> entries = [];
    private readonly Dictionary<string, MeterSnapshot> cache = [];
    private readonly Queue<string> cacheOrder = new();
    private const int CacheSize = 16;
    private readonly string tempSuffix = $".{Guid.NewGuid().ToString("N")[..8]}.tmp"; // our own: another client may be writing too
    private readonly HashSet<string> savedHere = []; // ids
    private DateTime indexTime; // of the index.json we last read or wrote; a different one is another client's

    public HistoryStore(string directory) {
        this.directory = directory;
        recordsDirectory = Path.Combine(directory, "records");
        indexPath = Path.Combine(directory, "index.json");
        LoadIndex();
    }

    /// <summary>Changes whenever a record is added or replaced.</summary>
    public long Version { get; private set; }

    /// <summary>All saved battles, oldest first (a copy).</summary>
    public IReadOnlyList<HistoryEntry> Entries {
        get { lock (gate) return [.. entries]; }
    }

    public static BattleKind KindOf(MeterSnapshot s) =>
        s.IsPvP ? BattleKind.Pvp : s.Players.Any(p => p.Group >= 2) ? BattleKind.Alliance : BattleKind.Party;

    public static string NewId(DateTime startUtc) => $"{startUtc:yyyyMMdd-HHmmss}-{Guid.NewGuid().ToString("N")[..6]}";

    /// <summary>
    /// The id of a battle that comes from a log. The same battle always has the same one, with the rest of the second
    /// where <see cref="NewId"/> is random: a log has the game server's time for every hit. So one that is read again is
    /// known, and one that was erased stays erased.
    /// </summary>
    public static string LogId(DateTime startUtc) => $"{startUtc:yyyyMMdd-HHmmss}-{startUtc.Ticks % TimeSpan.TicksPerSecond:x6}";

    /// <summary>Saves (or replaces) a battle. <paramref name="snapshot"/> is stored as a finished, standalone model.</summary>
    public HistoryEntry Save(string id, MeterSnapshot snapshot, DateTime startUtc, string result, string character, DutyInfo duty = default, string source = "") {
        var stored = snapshot with {
            PickerLabel = string.Empty, IsActive = false, CanGoPrevious = false, CanGoNext = false, Version = 0,
        };
        var entry = new HistoryEntry {
            Id = id,
            StartUtc = startUtc,
            DurationSeconds = snapshot.DurationSeconds,
            Title = snapshot.Title,
            Subtitle = snapshot.Subtitle,
            Kind = KindOf(snapshot),
            Result = result,
            Character = character,
            Players = snapshot.Players.Count,
            Headline = Headline(stored),
            ContentId = duty.ContentId,
            Category = DutyCategories.Of(duty, KindOf(snapshot)),
            TypeIconId = duty.TypeIconId,
            ImageId = duty.ImageId,
            Source = source,
        };

        lock (gate) {
            Directory.CreateDirectory(recordsDirectory);
            WriteAtomic(RecordPath(id), JsonSerializer.Serialize(new HistoryRecord(entry, stored), Json));
            var at = entries.FindIndex(e => e.Id == id);
            if (at >= 0) entries[at] = entry;
            else entries.Add(entry);
            savedHere.Add(id);
            entries.Sort((a, b) => a.StartUtc.CompareTo(b.StartUtc));
            WriteIndex();
            Remember(id, stored);
            Version++;
        }
        return entry;
    }

    /// <summary>The saved model for <paramref name="id"/>, or null when the record is missing or unreadable.</summary>
    public MeterSnapshot? Load(string id) {
        lock (gate) {
            if (cache.TryGetValue(id, out var hit)) return hit;
            try {
                var path = RecordPath(id);
                if (!File.Exists(path)) return null;
                var snapshot = JsonSerializer.Deserialize<HistoryRecord>(File.ReadAllText(path), Json)?.Snapshot;
                if (snapshot is not null) Remember(id, snapshot);
                return snapshot;
            } catch (Exception) {
                return null;
            }
        }
    }

    /// <summary>"rDPS 194.0k" (the party, or the whole alliance in an alliance raid), "Damage 3.09M" (PvP: my team). The row's icon says which.</summary>
    public static string Headline(MeterSnapshot s) {
        if (s.Players.Count == 0) return string.Empty;
        if (s.IsPvP) {
            var team = s.Players.Where(p => !p.IsEnemy).Sum(p => p.Damage);
            return $"Damage {MeterSnapshot.Short((int)Math.Min(team, int.MaxValue))}";
        }
        var label = s.RdpsPending ? "DPS" : "rDPS";
        return KindOf(s) == BattleKind.Alliance
            ? $"{label} {MeterSnapshot.Short(s.Players.Sum(p => p.RDps))}"
            : $"{label} {MeterSnapshot.Short(s.PartyRDps)}";
    }

    private string RecordPath(string id) => Path.Combine(recordsDirectory, $"{id}.json");

    private void Remember(string id, MeterSnapshot snapshot) {
        if (!cache.ContainsKey(id)) cacheOrder.Enqueue(id);
        cache[id] = snapshot;
        while (cacheOrder.Count > CacheSize) cache.Remove(cacheOrder.Dequeue());
    }

    private void LoadIndex() {
        try {
            if (File.Exists(indexPath)) ReadIndex();
        } catch (Exception) {
            // Damaged or locked: everything is added from the record files below.
        }
        AddUnlisted();
        if (entries.Count > 0) Version++;
    }

    /// <summary>Takes over what index.json lists. Of a battle saved here ours is the newer entry, of any other that one.</summary>
    private void ReadIndex() {
        var time = File.GetLastWriteTimeUtc(indexPath);
        var text = File.ReadAllText(indexPath);
        indexTime = time; // seen, even if it turns out damaged: then ours replaces it
        var listed = JsonSerializer.Deserialize<List<HistoryEntry>>(text, Json) ?? [];
        List<HistoryEntry> merged = [.. entries.Where(e => savedHere.Contains(e.Id)).UnionBy(listed, e => e.Id).UnionBy(entries, e => e.Id)];
        entries.Clear();
        entries.AddRange(merged.OrderBy(e => e.StartUtc));
    }

    /// <summary>
    /// Adds the battles that have a record but are not in the list: it was damaged, or a crash or another client came
    /// between writing the two. Unreadable records are skipped, not deleted.
    /// </summary>
    private void AddUnlisted() {
        if (!Directory.Exists(recordsDirectory)) return;
        var known = entries.Select(e => e.Id).ToHashSet();
        var listed = entries.Count;
        foreach (var path in Directory.EnumerateFiles(recordsDirectory, "*.json")) {
            if (known.Contains(Path.GetFileNameWithoutExtension(path))) continue;
            try {
                var record = JsonSerializer.Deserialize<HistoryRecord>(File.ReadAllText(path), Json);
                if (record?.Entry is { } e && known.Add(e.Id)) entries.Add(e);
            } catch (Exception) {
                // skip
            }
        }
        if (entries.Count == listed) return;
        entries.Sort((a, b) => a.StartUtc.CompareTo(b.StartUtc));
        WriteIndex();
    }

    /// <summary>
    /// Writes the list, with what another client added to it since we last looked. If that one has the file open this
    /// very moment ours has to wait for the next battle, or for the next opening: the battle's own record is saved.
    /// </summary>
    private void WriteIndex() {
        try {
            if (File.Exists(indexPath) && File.GetLastWriteTimeUtc(indexPath) != indexTime) ReadIndex();
            indexTime = WriteAtomic(indexPath, JsonSerializer.Serialize(entries, Json));
        } catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or JsonException) {
            // next time
        }
    }

    /// <returns>The time the new file carries.</returns>
    private DateTime WriteAtomic(string path, string content) {
        var temp = path + tempSuffix;
        File.WriteAllText(temp, content);
        var time = File.GetLastWriteTimeUtc(temp);
        File.Move(temp, path, overwrite: true);
        return time;
    }
}
