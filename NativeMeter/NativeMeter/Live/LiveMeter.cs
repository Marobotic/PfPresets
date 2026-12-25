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
    private readonly ConcurrentDictionary<string, bool> saved = new(); // the ids among them that have been in the history
    private Task lastSave = Task.CompletedTask, lastErase = Task.CompletedTask;
    private BattleDays days = BattleDays.Empty;
    private long daysVersion = -1;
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
    public bool ShowBar => tracker.Encounters.IsActive || (showLatest && LatestEncounter()?.Id == tracker.Encounters.History[^1].Id);

    /// <summary>True once anything (live or past) has been shown since the last zone change.</summary>
    public bool HasData => tracker.Encounters.IsActive || tracker.Encounters.History.Count > 0;


    // ------------------------------------------------------------- history

    public long HistoryVersion => store?.Version ?? 0;

    /// <summary>Every saved battle (all sessions), by local day. Framework thread.</summary>
    public BattleDays Days {
        get {
            var now = HistoryVersion;
            if (store is not null && now != daysVersion) {
                days = new BattleDays(store.Entries, TimeZoneInfo.Local);
                daysVersion = now;
            }
            return days;
        }
    }

    /// <summary>The saved battle the window shows: the picked one, or the latest (null while live).</summary>
    public string? ShownHistoryId => selectedRecordId ?? (tracker.Encounters.IsActive ? null : LatestId());

    /// <summary>Shows a saved battle in the window (its own layout: party, alliance or PvP).</summary>
    public void ShowHistory(string id) => Select(id);

    public void RefreshHistory() => Task.Run(() => store?.Refresh());

    public Task Erase(IReadOnlyCollection<string> ids) => lastErase = Task.Run(() => {
        store?.Erase(ids);
        nextModel = DateTime.MinValue;
    });

    /// <summary>The last fight of this session, unless it was erased (here or in another game client): then the one before it.</summary>
    private EncounterSummary? LatestEncounter() {
        var history = tracker.Encounters.History;
        for (var i = history.Count - 1; i >= 0; i--) {
            var id = recordIdByEncounter.GetValueOrDefault(history[i].Id, string.Empty);
            if (!saved.ContainsKey(id) || Days.Find(id) is not null) return history[i];
        }
        return null;
    }

    /// <summary>The saved battle that "latest" stands for while no fight runs.</summary>
    private string? LatestId() => LatestEncounter() is { } e && recordIdByEncounter.TryGetValue(e.Id, out var id) ? id : Days.Newest?.Id;

    /// <summary>The latest one while nothing runs is not picked but followed: the next fight then shows by itself.</summary>
    private void Select(string? id) {
        selectedRecordId = !tracker.Encounters.IsActive && id == LatestId() ? null : id;
        nextModel = DateTime.MinValue;
    }

    /// <summary>Last live-run timings, for diagnostics.</summary>
    public (TimeSpan Adapter, TimeSpan Engine, int Hits, int Buffs)? LastTimings { get; private set; }

    /// <summary>Waits until the last fight is worked out and on disk, and what was erased is gone. For stopping in the middle of it, before <see cref="Dispose"/>.</summary>
    public async Task FinishAsync() {
        await lastErase.ContinueWith(_ => { }); // the window has said so if it failed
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
                nextModel = DateTime.MinValue;
                break;
            case TerritoryChanged:
                showLatest = false;
                nextModel = DateTime.MinValue;
                break;
        }
    }

    /// <summary>One battle back or on, from one day into the next. The running fight comes after every saved one.</summary>
    private void Step(int direction) {
        if (ShownHistoryId is not { } from) {
            if (direction < 0) Select(Days.Newest?.Id);
            return;
        }
        var next = Days.Beside(from, direction);
        while (next is not null && store?.Has(next.Id) == false) next = Days.Beside(next.Id, direction); // erased by another client, say
        if (next is not null) Select(next.Id);
        else if (direction > 0) GoLive();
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
        Current = selectedRecordId is { } picked ? BuildStored(picked) ?? BuildModel(nowUtc) : BuildModel(nowUtc);
        // The bar always follows the live/latest encounter, even while the window browses history.
        BarSnapshot = selectedRecordId is null ? Current : BuildModel(nowUtc);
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
            recordIdByEncounter[summary.Id] = HistoryStore.NewId(summary.StartUtc);
            lastSave = SaveRecord(summary, run: null, CopyCombatants(), characterName());
        }

        StartFinalRun(summary, stats);
        nextModel = DateTime.MinValue;
    }

    private readonly ConcurrentDictionary<int, string> characterByEncounter = new();

    /// <summary>Builds the finished model for <paramref name="summary"/> and writes it to the history (thread pool).</summary>
    private Task SaveRecord(EncounterSummary summary, RdpsRun? run, Dictionary<uint, CombatantSeen> who, string? character = null) {
        if (store is null || !recordIdByEncounter.TryGetValue(summary.Id, out var id)) return Task.CompletedTask;
        if (character is not null) characterByEncounter[summary.Id] = character;
        var who2 = who;
        return Task.Run(() => {
            try {
                var model = MeterModelBuilder.Build(summary, run, who2, text, string.Empty, false, false, 0);
                if (model.Players.Count == 0) return; // nothing a player did: not a battle worth keeping
                var result = summary.EndReason switch {
                    EncounterEndReason.Cleared => "Cleared",
                    EncounterEndReason.Wipe => "Wiped",
                    _ => "Ended",
                };
                var duty = text.Duty(summary.ContentFinderConditionId);
                lock (saveGate) store.Save(id, model, summary.StartUtc, result, characterByEncounter.GetValueOrDefault(summary.Id, string.Empty), duty);
                saved[id] = true;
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
    /// The live encounter while one runs, else the latest finished one of this session, else the newest saved
    /// battle (so the window still has the last fight after a restart).
    /// </summary>
    private MeterSnapshot BuildModel(DateTime nowUtc) {
        var encounters = tracker.Encounters;

        EncounterSummary? shown;
        RdpsRun? run;
        if (encounters.IsActive) {
            shown = encounters.SnapshotCurrent(nowUtc);
            run = liveRun is { } lr && lr.EncounterId == shown?.Id ? lr : null;
        } else if (LatestEncounter() is { } latest) {
            shown = latest;
            run = FinalRunFor(shown);
        } else {
            return Days.Newest is { } newest && BuildStored(newest.Id) is { } stored ? stored : MeterSnapshot.Empty with { Version = ++version };
        }

        if (shown is null) return MeterSnapshot.Empty with { Version = ++version };

        var model = MeterModelBuilder.Build(shown, run, encounters.Combatants, text, string.Empty, canGoPrevious: false, canGoNext: false, version: ++version);
        return Placed(model, encounters.IsActive ? null : recordIdByEncounter.GetValueOrDefault(shown.Id), shown.StartUtc);
    }

    /// <summary>
    /// Adds the picker: the battle's day, its place among that day's battles, and whether one comes before and after it.
    /// The running fight, and one that is not saved yet, come after every saved one.
    /// </summary>
    private MeterSnapshot Placed(MeterSnapshot model, string? id, DateTime startUtc) {
        var today = DateOnly.FromDateTime(DateTime.Now);
        if (id is not null && Days.Find(id) is var (day, place)) {
            return model with {
                PickerDay = BattleDays.ShortName(day.Date, today),
                PickerLabel = $"{place + 1:N0} / {day.Battles.Count:N0}",
                CanGoPrevious = Days.Beside(id, -1) is not null,
                CanGoNext = Days.Beside(id, +1) is not null || tracker.Encounters.IsActive,
            };
        }
        var date = BattleDays.DayOf(startUtc, TimeZoneInfo.Local);
        var count = 1 + (Days.Days.LastOrDefault(d => d.Date == date)?.Battles.Count ?? 0);
        return model with { PickerDay = BattleDays.ShortName(date, today), PickerLabel = $"{count:N0} / {count:N0}", CanGoPrevious = Days.Count > 0, CanGoNext = false };
    }

    /// <summary>A saved battle as the window shows it; null if it can't be read, and then it is not the picked one any more.</summary>
    private MeterSnapshot? BuildStored(string id) {
        if (Days.Find(id) is var (day, place) && store?.Load(id) is { } snapshot) return Placed(snapshot with { Version = ++version }, id, day.Battles[place].StartUtc);
        if (selectedRecordId == id) selectedRecordId = null;
        return null;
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
        var now = DateTime.UtcNow;
        EncounterSummary? summary = null;

        var picked = selectedRecordId is { } rid ? recordIdByEncounter.FirstOrDefault(kv => kv.Value == rid).Key : 0;
        if (selectedRecordId is not null && IndexOf(encounters.History, picked) is var i and >= 0) {
            if (!encounters.KeepsRawEvents(i)) return Task.FromException<string>(new InvalidOperationException($"Only the last {EncounterManager.RawEventsKept} fights keep their raw events; of an older one only the results are left."));
            summary = encounters.History[i];
        }
        else if (selectedRecordId is not null) return Task.FromException<string>(new InvalidOperationException("That battle is from an earlier session; only its results were kept, not the raw events."));
        else if (encounters.IsActive) summary = encounters.SnapshotCurrent(now, includeEvents: true);
        else summary = LatestEncounter();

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
