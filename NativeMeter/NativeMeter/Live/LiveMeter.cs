using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Dalamud.Plugin.Services;
using NativeMeter.Combat;
using NativeMeter.Data;
using NativeMeter.Rdps;

namespace NativeMeter.Live;

/// <summary>
/// Glue between the CombatTracker, the rDPS engine and the UI. Call <see cref="Tick"/> on the
/// framework thread every frame. rDPS runs on the thread pool about once a second during a fight
/// and once more when the encounter ends; the UI reads <see cref="Current"/>.
/// </summary>
public sealed class LiveMeter : IMeterSource, IDisposable {
    private static readonly TimeSpan RecomputeInterval = TimeSpan.FromSeconds(1);
    private static readonly TimeSpan ModelInterval = TimeSpan.FromSeconds(0.5);

    private readonly CombatTracker tracker;
    private readonly IGameText text;
    private readonly IPluginLog log;
    private readonly string dumpDirectory;
    private readonly RdpsEngine engine = new();

    // Final runs for finished encounters, and the latest run for the live one.
    private readonly ConcurrentDictionary<int, RdpsRun> finalRuns = new();
    private readonly ConcurrentDictionary<int, Task> pendingFinal = new();
    private readonly Dictionary<int, PlayerStatsChanged?> statsByEncounter = [];
    private RdpsRun? liveRun;
    private Task? liveTask;

    // null = live / latest; else a saved battle from the history (any session).
    private string? selectedRecordId;
    private readonly HistoryStore? store;
    private readonly Func<string> characterName;
    // Session encounter -> its history record (saved when it ends, replaced when its rDPS lands).
    private readonly ConcurrentDictionary<int, string> recordIdByEncounter = new();
    private readonly object saveGate = new();
    private Task lastSave = Task.CompletedTask;
    private DateTime nextRecompute, nextModel;
    private long version;
    private bool showLatest; // an encounter started since the last zone change
    private volatile bool disposed;

    public LiveMeter(CombatTracker tracker, IGameText text, IPluginLog log, string dumpDirectory, HistoryStore? store = null, Func<string>? characterName = null) {
        this.store = store;
        this.characterName = characterName ?? (() => string.Empty);
        this.tracker = tracker;
        this.text = text;
        this.log = log;
        this.dumpDirectory = dumpDirectory;
        tracker.Encounters.EncounterFinished += OnEncounterFinished;
        tracker.EventReceived += OnTrackerEvent;
    }

    /// <summary>What the window shows (live, latest, or the picked past encounter). Framework thread.</summary>
    public MeterSnapshot Current { get; private set; } = MeterSnapshot.Empty;

    /// <summary>
    /// Live or latest encounter, regardless of what the window picker shows (server info bar, party list).
    /// Framework thread.
    /// </summary>
    public MeterSnapshot BarSnapshot { get; private set; } = MeterSnapshot.Empty;

    /// <summary>True while a live encounter is running.</summary>
    public bool InEncounter => tracker.Encounters.IsActive;

    /// <summary>
    /// Whether the info bar and party list show <see cref="BarSnapshot"/>: while a fight
    /// runs, and after it until the next pull replaces it or the zone changes.
    /// </summary>
    public bool ShowBar => tracker.Encounters.IsActive || showLatest;

    /// <summary>True once anything (live or past) has been shown since the last zone change.</summary>
    public bool HasData => tracker.Encounters.IsActive || tracker.Encounters.History.Count > 0;


    // ------------------------------------------------------------- history

    /// <summary>Every saved battle (all sessions), oldest first.</summary>
    public IReadOnlyList<HistoryEntry> History => store?.Entries ?? [];

    public long HistoryVersion => store?.Version ?? 0;

    /// <summary>The saved battle the window shows: the picked one, or the newest when showing the latest (null while live).</summary>
    public string? ShownHistoryId {
        get {
            if (selectedRecordId is not null) return selectedRecordId;
            if (tracker.Encounters.IsActive) return null;
            var entries = History;
            return entries.Count > 0 ? entries[^1].Id : null;
        }
    }

    /// <summary>Shows a saved battle in the window (its own layout: party, alliance or PvP).</summary>
    public void ShowHistory(string id) {
        var entries = History;
        // The newest one while nothing runs is the same battle as "latest": keep following new fights.
        selectedRecordId = !tracker.Encounters.IsActive && entries.Count > 0 && entries[^1].Id == id ? null : id;
        nextModel = DateTime.MinValue;
    }

    /// <summary>Last live-run timings, for diagnostics.</summary>
    public (TimeSpan Adapter, TimeSpan Engine, int Hits, int Buffs)? LastTimings { get; private set; }

    /// <summary>Waits until the last fight is worked out and on disk. For stopping in the middle of one, before <see cref="Dispose"/>.</summary>
    public async Task FinishAsync() {
        await lastSave;
        await Task.WhenAll(pendingFinal.Values);
    }

    public void Dispose() {
        if (disposed) return;
        disposed = true;
        tracker.Encounters.EncounterFinished -= OnEncounterFinished;
        tracker.EventReceived -= OnTrackerEvent;
        // In-flight runs are pure computations; their results are dropped (see the disposed checks).
    }

    // ------------------------------------------------------------- picker

    public void Previous() => Step(-1);
    public void Next() => Step(+1);

    /// <summary>Jumps the window to the live (or latest) encounter.</summary>
    public void GoLive() {
        selectedRecordId = null;
        nextModel = DateTime.MinValue;
    }

    /// <summary>
    /// Bar visibility follows the tracker's ordered event stream: a pull starting shows it, a zone
    /// change blanks it until the next pull (same rule for the info bar and the party list).
    /// </summary>
    private void OnTrackerEvent(CombatEvent e) {
        switch (e) {
            case EncounterStarted:
                showLatest = true;
                nextModel = nextRecompute = DateTime.MinValue; // the clock may be a log's now, and earlier than before
                break;
            case TerritoryChanged:
                showLatest = false;
                nextModel = DateTime.MinValue;
                break;
        }
    }

    private void Step(int direction) {
        var entries = History;
        var active = tracker.Encounters.IsActive;
        // Positions: 0..N-1 = saved battles (oldest first); N = the running fight (only while one runs).
        var last = active ? entries.Count : entries.Count - 1;
        if (last < 0) return;
        var pos = selectedRecordId is { } id ? IndexOfRecord(entries, id) : last;
        if (pos < 0) pos = last;
        pos = Math.Clamp(pos + direction, 0, last);
        selectedRecordId = pos == last ? null : entries[pos].Id;
        nextModel = DateTime.MinValue;
    }

    private static int IndexOfRecord(IReadOnlyList<HistoryEntry> entries, string id) {
        for (var i = 0; i < entries.Count; i++) if (entries[i].Id == id) return i;
        return -1;
    }

    private static int IndexOf(IReadOnlyList<EncounterSummary> history, int id) {
        for (var i = 0; i < history.Count; i++) if (history[i].Id == id) return i;
        return -1;
    }

    // ------------------------------------------------------------- per frame

    public void Tick(DateTime nowUtc) {
        if (disposed) return;

        var encounters = tracker.Encounters;
        if (encounters.IsActive && nowUtc >= nextRecompute && liveTask is null or { IsCompleted: true }) {
            nextRecompute = nowUtc + RecomputeInterval;
            StartLiveRun(nowUtc);
        }

        if (nowUtc < nextModel) return;
        nextModel = nowUtc + ModelInterval;
        Current = selectedRecordId is { } picked ? BuildStored(picked) ?? BuildModel(nowUtc, null) : BuildModel(nowUtc, null);
        // The bar always follows the live/latest encounter, even while the window browses history.
        BarSnapshot = selectedRecordId is null ? Current : BuildModel(nowUtc, null);
    }

    private void StartLiveRun(DateTime nowUtc) {
        var snap = tracker.Encounters.SnapshotCurrent(nowUtc, includeEvents: true);
        if (snap is null || snap.IsPvP) return; // no rDPS in PvP (no raid buffs; plain damage is the number)
        if (!statsByEncounter.ContainsKey(snap.Id)) statsByEncounter[snap.Id] = tracker.LocalPlayerStats;
        var stats = statsByEncounter[snap.Id];
        var who = CopyCombatants();

        liveTask = Task.Run(() => {
            try {
                var run = RdpsAdapter.Run(engine, snap, who, stats, text.IsMeleeOrTank);
                if (disposed) return;
                liveRun = run;
                LastTimings = (run.AdapterTime, run.EngineTime, run.Input.Hits.Count, run.Input.Buffs.Count);
            } catch (Exception ex) {
                log.Error(ex, "[NativeMeter] Live rDPS run failed");
            }
        });
    }

    private void OnEncounterFinished(EncounterSummary summary) {
        if (disposed) return;
        statsByEncounter.TryGetValue(summary.Id, out var stats);
        stats ??= tracker.LocalPlayerStats;
        statsByEncounter.Remove(summary.Id);

        // Saved right away (DPS), and saved again with rDPS when the final run lands (PvP has none).
        if (store is not null) {
            recordIdByEncounter[summary.Id] = tracker.FightFromLog ? HistoryStore.LogId(summary.StartUtc) : HistoryStore.NewId(summary.StartUtc);
            fromLogByEncounter[summary.Id] = tracker.FightFromLog;
            lastSave = SaveRecord(summary, run: null, CopyCombatants(), characterName());
        }

        StartFinalRun(summary, stats);
        nextModel = DateTime.MinValue;
    }

    private readonly ConcurrentDictionary<int, string> characterByEncounter = new();
    private readonly ConcurrentDictionary<int, bool> fromLogByEncounter = new();

    /// <summary>Builds the finished model for <paramref name="summary"/> and writes it to the history (thread pool).</summary>
    private Task SaveRecord(EncounterSummary summary, RdpsRun? run, Dictionary<uint, CombatantSeen> who, string? character = null) {
        if (store is null || !recordIdByEncounter.TryGetValue(summary.Id, out var id)) return Task.CompletedTask;
        if (character is not null) characterByEncounter[summary.Id] = character;
        var who2 = who;
        return Task.Run(() => {
            try {
                var model = MeterModelBuilder.Build(summary, run, who2, text, string.Empty, false, false, 0);
                if (model.Players.Count == 0) return; // nothing a player did: not a battle worth keeping
                var duty = text.Duty(summary.ContentFinderConditionId);
                var source = fromLogByEncounter.GetValueOrDefault(summary.Id) ? HistoryEntry.FromLog : string.Empty;
                lock (saveGate) store.Save(id, model, summary.StartUtc, MeterModelBuilder.ResultOf(summary), characterByEncounter.GetValueOrDefault(summary.Id, string.Empty), duty, source);
                nextModel = DateTime.MinValue;
            } catch (Exception ex) {
                log.Error(ex, $"[NativeMeter] Saving encounter {summary.Id} to the history failed");
            }
        });
    }

    private void StartFinalRun(EncounterSummary summary, PlayerStatsChanged? stats) {
        if (summary.IsPvP) return;
        if (finalRuns.ContainsKey(summary.Id) || pendingFinal.ContainsKey(summary.Id)) return;
        var who = CopyCombatants();
        pendingFinal[summary.Id] = Task.Run(async () => {
            try {
                var run = RdpsAdapter.Run(engine, summary, who, stats, text.IsMeleeOrTank);
                if (disposed) return;
                finalRuns[summary.Id] = run;
                TrimFinalRuns();
                await SaveRecord(summary, run, who);
                log.Debug($"[NativeMeter] rDPS for encounter {summary.Id}: {run.Input.Hits.Count} hits, {run.Input.Buffs.Count} buff windows, "
                    + $"adapter {run.AdapterTime.TotalMilliseconds:0.0} ms, engine {run.EngineTime.TotalMilliseconds:0.0} ms, "
                    + $"unattributed DoT {run.Input.UnattributedDotDamage:N0} in {run.Input.UnattributedDotTicks} ticks");
            } catch (Exception ex) {
                log.Error(ex, $"[NativeMeter] Final rDPS run failed for encounter {summary.Id}");
            } finally {
                pendingFinal.TryRemove(summary.Id, out _);
            }
        });
    }

    private void TrimFinalRuns() {
        var keep = tracker.Encounters.History.Select(h => h.Id).ToHashSet();
        foreach (var id in finalRuns.Keys) if (!keep.Contains(id) && finalRuns.Count > 60) finalRuns.TryRemove(id, out _);
    }

    private Dictionary<uint, CombatantSeen> CopyCombatants() => new(tracker.Encounters.Combatants);

    /// <summary>
    /// Builds the model for history entry <paramref name="encounterId"/>, or for null the live
    /// encounter while one runs, else the latest finished one. If the window's selected entry has
    /// dropped out of history, the selection falls back to live/latest.
    /// </summary>
    /// <summary>
    /// The live encounter while one runs, else the latest finished one of this session, else the newest saved
    /// battle (so the window still has the last fight after a restart). The picker counts every saved battle.
    /// </summary>
    private MeterSnapshot BuildModel(DateTime nowUtc, int? encounterId) {
        var encounters = tracker.Encounters;
        var history = encounters.History;
        var saved = History.Count;

        EncounterSummary? shown;
        RdpsRun? run;
        if (encounters.IsActive) {
            shown = encounters.SnapshotCurrent(nowUtc);
            run = liveRun is { } lr && lr.EncounterId == shown?.Id ? lr : null;
        } else if (history.Count > 0) {
            shown = history[^1];
            run = FinalRunFor(shown);
        } else {
            return saved > 0 && BuildStored(History[^1].Id) is { } newest ? newest : MeterSnapshot.Empty with { Version = ++version };
        }

        if (shown is null) return MeterSnapshot.Empty with { Version = ++version };

        // Latest position: after every saved battle while live, else the newest saved one (this fight, once saved).
        var total = encounters.IsActive ? saved + 1 : Math.Max(saved, 1);
        var picker = $"{total} / {total}";
        return MeterModelBuilder.Build(shown, run, encounters.Combatants, text, picker,
            canGoPrevious: total > 1, canGoNext: false, version: ++version);
    }

    /// <summary>A saved battle as the window shows it, with its place in the history; null if it can't be read.</summary>
    private MeterSnapshot? BuildStored(string id) {
        var entries = History;
        var index = IndexOfRecord(entries, id);
        var snapshot = index < 0 ? null : store?.Load(id);
        if (snapshot is null) {
            if (selectedRecordId == id) selectedRecordId = null;
            return null;
        }
        var total = entries.Count + (tracker.Encounters.IsActive ? 1 : 0);
        return snapshot with {
            PickerLabel = $"{index + 1} / {total}",
            CanGoPrevious = index > 0,
            CanGoNext = index < total - 1,
            Version = ++version,
        };
    }

    private RdpsRun? FinalRunFor(EncounterSummary summary) {
        if (summary.IsPvP) return null;
        if (finalRuns.TryGetValue(summary.Id, out var run)) return run;
        // Not computed yet (just ended, or evicted): compute it in the background.
        StartFinalRun(summary, tracker.LocalPlayerStats);
        return null;
    }

    // ------------------------------------------------------------- dump

    /// <summary>
    /// Writes the shown (or current, or last) encounter's raw events and rDPS results as JSON to the
    /// plugin config folder. Call on the framework thread; the work runs on the thread pool.
    /// </summary>
    public Task<string> DumpAsync() {
        var encounters = tracker.Encounters;
        var now = tracker.Now;
        EncounterSummary? summary = null;

        var picked = selectedRecordId is { } rid ? recordIdByEncounter.FirstOrDefault(kv => kv.Value == rid).Key : 0;
        if (selectedRecordId is not null && IndexOf(encounters.History, picked) is var i and >= 0) {
            if (!encounters.KeepsRawEvents(i)) return Task.FromException<string>(new InvalidOperationException($"Only the last {EncounterManager.RawEventsKept} fights keep their raw events; of an older one only the results are left."));
            summary = encounters.History[i];
        }
        else if (selectedRecordId is not null) return Task.FromException<string>(new InvalidOperationException("That battle is from an earlier session; only its results were kept, not the raw events."));
        else if (encounters.IsActive) summary = encounters.SnapshotCurrent(now, includeEvents: true);
        else if (encounters.History.Count > 0) summary = encounters.History[^1];

        if (summary is null) return Task.FromException<string>(new InvalidOperationException("No encounter recorded yet."));

        var who = CopyCombatants();
        var stats = statsByEncounter.TryGetValue(summary.Id, out var s) ? s : tracker.LocalPlayerStats;
        var dir = dumpDirectory;
        return Task.Run(() => {
            // Always recompute for the dump so inputs and results match exactly.
            var run = RdpsAdapter.Run(engine, summary, who, stats, text.IsMeleeOrTank);
            Directory.CreateDirectory(dir);
            var path = Path.Combine(dir, $"encounter-{summary.StartUtc.ToLocalTime():yyyyMMdd-HHmmss}-{summary.Id}.json");
            EncounterDump.Write(path, summary, who, stats, run, text);
            return path;
        });
    }
}
