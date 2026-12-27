using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading;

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
    /// <summary>"Cleared", "Killed", "Wiped" or "Ended".</summary>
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
/// <c>erased.txt</c> keeps the ids of erased battles, because a battle can turn up again long after: in another
/// client's list, in the old plugin's folder when that is imported again, or in a save that was still under way.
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
    private readonly string erasedPath;
    private readonly object gate = new(); // held while files are written, so the game's thread must not wait for it
    private readonly List<HistoryEntry> entries = [];
    private volatile IReadOnlyList<HistoryEntry> published = []; // what the outside sees of them
    private volatile BattleDays days = BattleDays.Empty;
    private readonly object cacheGate = new();
    private readonly Dictionary<string, MeterSnapshot> cache = [];
    private readonly Queue<string> cacheOrder = new();
    private const int CacheSize = 16;
    private readonly string tempSuffix = $".{Guid.NewGuid().ToString("N")[..8]}.tmp"; // our own: another client may be writing too
    private readonly HashSet<string> savedHere = []; // ids
    private DateTime indexTime; // of the index.json we last read or wrote; a different one is another client's
    private readonly HashSet<string> erased = []; // ids
    private readonly List<DateTime> erasedStarts = [];
    private long erasedRead; // how much of erased.txt is in the two above; it only ever grows

    public HistoryStore(string directory) {
        this.directory = directory;
        recordsDirectory = Path.Combine(directory, "records");
        indexPath = Path.Combine(directory, "index.json");
        erasedPath = Path.Combine(directory, "erased.txt");
        LoadIndex();
    }

    /// <summary>Changes whenever a record is added, replaced or erased.</summary>
    public long Version => Interlocked.Read(ref version);
    private long version;

    /// <summary>
    /// Anything shorter is no battle: a single blow, or what a fault of earlier versions made of the first hit after a
    /// wipe. It is not saved, and one that was is not shown. Its record stays where it is.
    /// </summary>
    public static bool IsTooShort(double seconds) => seconds < 1;

    /// <summary>All saved battles, oldest first. The same list until <see cref="Version"/> changes.</summary>
    public IReadOnlyList<HistoryEntry> Entries => published;

    /// <summary>The same battles by the player's own days. Sorted here, on the thread that saves: with thousands of battles that takes a while.</summary>
    public BattleDays Days => days;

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

        if (IsTooShort(entry.DurationSeconds)) return entry;
        lock (gate) {
            ReadErased();
            if (erased.Contains(id)) return entry; // erased while its rDPS was still being worked out
            Directory.CreateDirectory(recordsDirectory);
            WriteAtomic(RecordPath(id), JsonSerializer.Serialize(new HistoryRecord(entry, stored), Json));
            var at = entries.FindIndex(e => e.Id == id);
            if (at >= 0) entries[at] = entry;
            else entries.Add(entry);
            savedHere.Add(id);
            entries.Sort((a, b) => a.StartUtc.CompareTo(b.StartUtc));
            WriteIndex();
            lock (cacheGate) Remember(id, stored);
            Publish();
        }
        return entry;
    }

    /// <summary>
    /// Erases these battles for good: their records, their place in the list, and any way back. Whatever is not named
    /// stays, also a battle that is being saved right now. Throws an IOException, with nothing erased, when erased.txt
    /// cannot be written. Call it off the game's thread: every record is a file.
    /// </summary>
    public void Erase(IReadOnlyCollection<string> ids) {
        lock (gate) {
            Directory.CreateDirectory(directory);
            // Whoever erases every battle there is to see means the ones that are too short to be seen as well.
            var rest = entries.ExceptBy(ids, e => e.Id).ToList();
            if (rest.TrueForAll(e => IsTooShort(e.DurationSeconds))) ids = [.. ids, .. rest.Select(e => e.Id)];
            AppendErased(ids); // first, so that a crash after it cannot bring them back
            ReadErased();
            WriteIndex();
            Publish();
        }
        lock (cacheGate) foreach (var id in ids) cache.Remove(id);
        foreach (var id in ids) DeleteRecord(id);
    }

    /// <summary>Whether a battle that started at this time (within 5 seconds) was erased. For a battle that comes from elsewhere, under another id.</summary>
    public bool IsErased(DateTime startUtc) {
        lock (gate) {
            ReadErased();
            return erasedStarts.Any(start => (start - startUtc).Duration() <= TimeSpan.FromSeconds(5));
        }
    }

    /// <summary>Takes over what another client saved or erased since. Reads files, so call it off the game's thread.</summary>
    public void Refresh() {
        lock (gate) {
            try {
                var before = entries.Count;
                ReadErased();
                var changed = entries.Count != before;
                if (File.Exists(indexPath) && File.GetLastWriteTimeUtc(indexPath) != indexTime) {
                    ReadIndex();
                    changed = true;
                }
                if (changed) Publish();
            } catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or JsonException) {
                // next time
            }
        }
    }

    /// <summary>Whether the battle can be opened. A listed one may have lost its record, or another client has just erased it.</summary>
    public bool Has(string id) => File.Exists(RecordPath(id));

    /// <summary>The saved model for <paramref name="id"/>, or null when the record is missing or unreadable.</summary>
    public MeterSnapshot? Load(string id) {
        lock (cacheGate) {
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

    private void Publish() {
        published = [.. entries.Where(e => !IsTooShort(e.DurationSeconds))];
        days = new BattleDays(published, TimeZoneInfo.Local);
        Interlocked.Increment(ref version);
    }

    private void LoadIndex() {
        ReadErased();
        try {
            if (File.Exists(indexPath)) ReadIndex();
        } catch (Exception) {
            // Damaged or locked: everything is added from the record files below.
        }
        AddUnlisted();
        if (entries.Count > 0) Publish();
    }

    /// <summary>Takes over what index.json lists. Of a battle saved here ours is the newer entry, of any other that one.</summary>
    private void ReadIndex() {
        var time = File.GetLastWriteTimeUtc(indexPath);
        var text = File.ReadAllText(indexPath);
        indexTime = time; // seen, even if it turns out damaged: then ours replaces it
        var listed = JsonSerializer.Deserialize<List<HistoryEntry>>(text, Json) ?? [];
        List<HistoryEntry> merged = [.. entries.Where(e => savedHere.Contains(e.Id)).UnionBy(listed, e => e.Id).UnionBy(entries, e => e.Id)];
        entries.Clear();
        entries.AddRange(merged.Where(e => !erased.Contains(e.Id)).OrderBy(e => e.StartUtc));
    }

    /// <summary>
    /// Adds the ids to erased.txt, one per line. Added to the end by one writer at a time, never rewritten: so two
    /// clients erasing at once lose nothing of each other. The line break in front ends a line a crash cut short.
    /// </summary>
    private void AppendErased(IReadOnlyCollection<string> ids) {
        var lines = Encoding.UTF8.GetBytes("\n" + string.Join('\n', ids) + "\n");
        for (var attempt = 1; ; attempt++) {
            try {
                using var file = new FileStream(erasedPath, FileMode.Append, FileAccess.Write, FileShare.Read);
                file.Write(lines);
                return;
            } catch (IOException) when (attempt < 20) {
                Thread.Sleep(50); // another client is writing
            }
        }
    }

    /// <summary>Reads what is new in erased.txt and drops those battles from the list.</summary>
    private void ReadErased() {
        try {
            if (!File.Exists(erasedPath)) return;
            using var file = new FileStream(erasedPath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite);
            if (file.Length <= erasedRead) return;
            file.Position = erasedRead;
            var bytes = new byte[file.Length - erasedRead];
            file.ReadExactly(bytes);
            var end = Array.LastIndexOf(bytes, (byte)'\n') + 1; // the last line may still be being written
            erasedRead += end;
            var fresh = Encoding.UTF8.GetString(bytes, 0, end).Split('\n', StringSplitOptions.RemoveEmptyEntries).Where(erased.Add).ToList();
            foreach (var id in fresh) if (StartOf(id) is { } start) erasedStarts.Add(start);
            if (fresh.Count > 0) entries.RemoveAll(e => erased.Contains(e.Id));
        } catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) {
            // next time
        }
    }

    /// <summary>The start time at the front of an id (see <see cref="NewId"/>).</summary>
    private static DateTime? StartOf(string id) =>
        id.Length >= 15 && DateTime.TryParseExact(id.AsSpan(0, 15), "yyyyMMdd-HHmmss", CultureInfo.InvariantCulture,
            DateTimeStyles.AssumeUniversal | DateTimeStyles.AdjustToUniversal, out var start) ? start : null;

    /// <summary>One that cannot be deleted now is no longer listed all the same, and goes the next time the history opens.</summary>
    private void DeleteRecord(string id) {
        try {
            File.Delete(RecordPath(id));
        } catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) {
            // next time
        }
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
            var id = Path.GetFileNameWithoutExtension(path);
            if (known.Contains(id)) continue;
            if (erased.Contains(id)) {
                DeleteRecord(id); // copied here again from the old plugin, or it could not be deleted before
                continue;
            }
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
