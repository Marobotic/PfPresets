using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading;
using System.Threading.Tasks;

namespace NativeMeter.Analysis;

/// <summary>
/// Every pull's report, kept on disk: one small file each, named after the moment the pull began. So the same saved log read
/// again adds nothing. Thread-safe, and nobody who asks waits for a file. Two game clients may share the folder.
/// </summary>
public sealed class ReportStore {
    private static readonly JsonSerializerOptions Json = new() { Converters = { new JsonStringEnumConverter() } };

    private readonly string folder;
    private readonly Action<Exception> failed;
    private readonly string temp = $".{Guid.NewGuid().ToString("N")[..8]}.tmp"; // our own: another client may be writing too
    private readonly Lock gate = new();
    private readonly SortedDictionary<string, PullReport> reports = new(StringComparer.Ordinal);
    private readonly HashSet<string> rotations = new(StringComparer.Ordinal); // whose rotation is there too
    private volatile IReadOnlyList<PullReport> published = [];
    private Task writing;
    private long version;

    /// <summary>Reads what is there on another thread; until that is done there is nothing to see.</summary>
    /// <param name="failed">Told, on any thread, when a report could not be written.</param>
    public ReportStore(string folder, Action<Exception>? failed = null) {
        (this.folder, this.failed) = (folder, failed ?? (_ => { }));
        writing = Task.Run(Read);
    }

    /// <summary>Changes whenever there is a report more.</summary>
    public long Version => Interlocked.Read(ref version);

    /// <summary>All of them, oldest first. The same list until <see cref="Version"/> changes.</summary>
    public IReadOnlyList<PullReport> Entries => published;

    /// <summary>The pulls that lie at least partly in this time, oldest first.</summary>
    public IReadOnlyList<PullReport> For(DateTime from, DateTime to) => [.. published.Where(r => r.StartUtc < to && r.EndUtc > from)];

    /// <summary>Done once everything saved so far is on disk.</summary>
    public Task Written {
        get { lock (gate) return writing; }
    }

    /// <summary>To be seen at once, and written a little later on another thread.</summary>
    public void Save(PullReport report) {
        var id = Id(report);
        lock (gate) {
            if (!reports.TryAdd(id, report with { Rotation = null, Others = [] })) return;
            Publish();
            Later(() => Write(Path.Combine(folder, $"{id}.json"), file => JsonSerializer.Serialize(file, report, Json)));
        }
        // The one that has just ended is what somebody wants to see now: it doesn't wait for its files.
        newestPull = new Newest(id, report.Rotation, [.. report.Others.Select(o => Of(report, o.Name, o.Report, o.Report.Rotation))]);
        if (report.Rotation is { } rotation) SaveRotation(report, rotation);
        SaveParty(report, report.Others);
    }

    private sealed record Newest(string Id, Rotation? Rotation, IReadOnlyList<PullReport> Party);
    private volatile Newest? newestPull;

    /// <summary>What somebody else did, by the same clock as the player's own of that pull.</summary>
    private static PullReport Of(PullReport own, string name, PullReport theirs, Rotation? rotation) =>
        theirs with { Who = name, StartUtc = own.StartUtc, EndUtc = own.EndUtc, Others = [], Rotation = rotation is { IsWhole: true } ? rotation : null };

    /// <summary>A pull that was judged by an earlier version, judged again: what was found, and its rotation. It stays where it was in time.</summary>
    public void Renew(PullReport known, PullReport again) {
        var report = again with { StartUtc = known.StartUtc, EndUtc = known.EndUtc, Territory = known.Territory, JobId = known.JobId, Rotation = null, Others = [] };
        var id = Id(known);
        if (newestPull?.Id == id) newestPull = null; // from its files again
        lock (gate) {
            if (!reports.ContainsKey(id)) return;
            reports[id] = report;
            Publish();
            Later(() => Write(Path.Combine(folder, $"{id}.json"), file => JsonSerializer.Serialize(file, report, Json), over: true));
        }
        if (again.Rotation is { } rotation) SaveRotation(known, rotation, over: true);
        SaveParty(known, again.Others);
    }

    /// <summary>One file with everybody else of a pull. It is only read when somebody wants to see it.</summary>
    private sealed record Other(string Name, PullReport Report, Rotation? Rotation);

    private void SaveParty(PullReport report, IReadOnlyList<PartyPull> others) {
        if (others.Count == 0) return;
        lock (gate) Later(() => Write(PartyFile(Id(report)), file => {
            using var packed = new GZipStream(file, CompressionLevel.Optimal);
            JsonSerializer.Serialize(packed, others.Select(o => new Other(o.Name, o.Report with { Others = [] }, o.Report.Rotation)), Json);
        }, over: true));
    }

    /// <summary>What the others did in that pull, each with their rotation. Empty when there is no such file, or it can't be read.</summary>
    public Task<IReadOnlyList<PullReport>> PartyOf(PullReport report) => newestPull is { } now && now.Id == Id(report) ? Task.FromResult(now.Party) : Written.ContinueWith(IReadOnlyList<PullReport> (_) => {
        try {
            if (!File.Exists(PartyFile(Id(report)))) return [];
            using var file = new GZipStream(File.OpenRead(PartyFile(Id(report))), CompressionMode.Decompress);
            return [.. (JsonSerializer.Deserialize<List<Other>>(file, Json) ?? []).Where(o => o is { Name: not null, Report: not null })
                .Select(o => Of(report, o.Name, o.Report, o.Rotation))];
        } catch (Exception ex) when (ex is JsonException or IOException or InvalidDataException or UnauthorizedAccessException or NotSupportedException) {
            return [];
        }
    }, TaskScheduler.Default);

    private string PartyFile(string id) => Path.Combine(folder, "party", $"{id}.json.gz");

    /// <summary>For a report that has none.</summary>
    private void SaveRotation(PullReport report, Rotation rotation, bool over = false) {
        var id = Id(report);
        lock (gate) {
            if (!rotations.Add(id) && !over) return;
            Interlocked.Increment(ref version);
            Later(() => Write(RotationFile(id), file => {
                using var packed = new GZipStream(file, CompressionLevel.Optimal);
                JsonSerializer.Serialize(packed, rotation, Json);
            }, over));
        }
    }

    public bool HasRotation(PullReport report) {
        lock (gate) return rotations.Contains(Id(report));
    }

    /// <summary>What was used in that pull. Null when there is no such file, or it can't be read.</summary>
    public Task<Rotation?> RotationOf(PullReport report) => newestPull is { Rotation: { IsWhole: true } own } now && now.Id == Id(report) ? Task.FromResult<Rotation?>(own) : Written.ContinueWith(_ => {
        try {
            using var file = new GZipStream(File.OpenRead(RotationFile(Id(report))), CompressionMode.Decompress);
            return JsonSerializer.Deserialize<Rotation>(file, Json) is { IsWhole: true } rotation ? rotation : null;
        } catch (Exception ex) when (ex is JsonException or IOException or InvalidDataException or UnauthorizedAccessException or NotSupportedException) {
            return null;
        }
    }, TaskScheduler.Default);

    private string RotationFile(string id) => Path.Combine(folder, "rotations", $"{id}.json.gz");

    private void Later(Action write) => writing = writing.ContinueWith(_ => write(), CancellationToken.None, TaskContinuationOptions.None, TaskScheduler.Default);

    private static string Id(PullReport report) => $"{report.StartUtc:yyyyMMdd-HHmmss-fffffff}";

    private void Publish() {
        published = [.. reports.Values];
        Interlocked.Increment(ref version);
    }

    private void Write(string path, Action<Stream> content, bool over = false) {
        try {
            if (!over && File.Exists(path)) return;
            Directory.CreateDirectory(Path.GetDirectoryName(path)!);
            using (var file = File.Create(path + temp)) content(file);
            File.Move(path + temp, path, overwrite: true);
        } catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) {
            failed(ex);
        }
    }

    private void Read() {
        var found = new Dictionary<string, PullReport>();
        var with = new List<string>();
        try {
            if (!Directory.Exists(folder)) return;
            if (Directory.Exists(Path.Combine(folder, "rotations"))) with.AddRange(Directory.EnumerateFiles(Path.Combine(folder, "rotations"), "*.json.gz").Select(f => Path.GetFileName(f)[..^8]));
            foreach (var path in Directory.EnumerateFiles(folder, "*.json")) {
                try {
                    // A file can be whole and still say nothing.
                    if (JsonSerializer.Deserialize<PullReport>(File.ReadAllText(path), Json) is { Findings: not null, Checks: not null, Party: not null, Phases: not null } report && report.Findings.All(f => f is { AtSeconds: not null, Moments: not null })) {
                        found[Path.GetFileNameWithoutExtension(path)] = report;
                    }
                } catch (Exception ex) when (ex is JsonException or IOException or UnauthorizedAccessException or NotSupportedException) {
                    // damaged: skipped, not deleted
                }
            }
        } catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) {
            failed(ex);
        }
        if (found.Count == 0) return;
        lock (gate) {
            foreach (var (id, report) in found) reports.TryAdd(id, report);
            rotations.UnionWith(with);
            Publish();
        }
    }
}
