using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using NativeMeter.Analysis;
using NativeMeter.Combat;
using NativeMeter.Data;
using NativeMeter.Live;
using NativeMeter.Rdps;

namespace NativeMeter.Logs;

/// <summary>
/// Puts the battles of one log into the history, each of them once. The log goes through the same splitter and the same
/// rDPS engine as the meter's own capture. Its pulls are graded on the way, if somebody wants that. Works on the thread it is called on, which must not be the game's.
/// </summary>
public sealed class ActLogImport(HistoryStore store, IGameText text, Func<uint, ZoneInfo> zoneOf, Func<uint, uint> categoryOf, SavedLog? grades = null) {
    private readonly RdpsEngine engine = new();

    /// <summary>How far it is, 0 to 1.</summary>
    public double Progress { get; private set; }
    public int Added { get; private set; }

    /// <summary>Battles that were there before, and ones the player has erased.</summary>
    public int Known { get; private set; }

    /// <summary>Pulls that have a grade now and had none before.</summary>
    public int Graded => grades?.Added ?? 0;

    /// <summary>Pulls that had a grade, and have been judged again.</summary>
    public int Filled => grades?.Filled ?? 0;

    /// <param name="growing">The log is still being written, so a fight that goes on at its end isn't over.</param>
    public void Run(string path, bool growing, CancellationToken stop) {
        long sequence = 0;
        var encounters = new EncounterManager(() => ++sequence, maxHistory: 1);
        var reader = new ActLogReader(zoneOf, categoryOf, () => ++sequence) {
            Emit = e => {
                encounters.Tick(e.TimeUtc);
                encounters.Process(e);
            },
        };
        encounters.EncounterFinished += fight => Keep(fight, encounters.Combatants, reader);

        using var lines = new LogLines(path);
        while (lines.ReadOn((line, _) => {
            reader.Read(line);
            grades?.Line(line);
        })) {
            stop.ThrowIfCancellationRequested();
            Progress = (double)lines.Position / lines.Length;
        }
        if (growing) encounters.Tick(reader.Time);
        else {
            encounters.EndCurrent(EncounterEndReason.OutOfCombat, reader.Time);
            grades?.End();
        }
    }

    private void Keep(EncounterSummary fight, IReadOnlyDictionary<uint, CombatantSeen> who, ActLogReader reader) {
        var model = MeterModelBuilder.Build(fight, null, who, text, string.Empty, false, false, 0);
        if (model.Players.Count == 0 || HistoryStore.IsTooShort(model.DurationSeconds)) return; // not a battle worth keeping
        if (IsKnown(fight, model)) {
            Known++;
            return;
        }

        if (!fight.IsPvP) {
            var run = RdpsAdapter.Run(engine, fight, who, reader.PlayerStats, text.IsMeleeOrTank);
            model = MeterModelBuilder.Build(fight, run, who, text, string.Empty, false, false, 0);
        }
        store.Save(HistoryStore.LogId(fight.StartUtc), model, fight.StartUtc, MeterModelBuilder.ResultOf(fight), reader.PlayerName,
            text.Duty(fight.ContentFinderConditionId), HistoryEntry.FromLog);
        Added++;
    }

    /// <summary>
    /// Whether the history has this fight, or had it until the player erased it: from a log, or because the meter was
    /// there itself. Then it is in the same duty, with one of the same players, and at the same time for at least half of
    /// the shorter of the two.
    /// </summary>
    // shortcut: goes by the computer's clock against the server's; one that is off by half a fight makes it a new battle.
    private bool IsKnown(EncounterSummary fight, MeterSnapshot model) => store.IsErased(fight.StartUtc) || store.Entries.Any(e => {
        if (e.Id == HistoryStore.LogId(fight.StartUtc)) return true;
        var from = e.StartUtc > fight.StartUtc ? e.StartUtc : fight.StartUtc;
        var to = e.StartUtc.AddSeconds(e.DurationSeconds) is var end && end < fight.EndUtc ? end : fight.EndUtc;
        return 2 * (to - from).TotalSeconds >= Math.Min(e.DurationSeconds, fight.Duration.TotalSeconds)
            && (e.Title == model.Title || (e.ContentId != 0 && e.ContentId == fight.ContentFinderConditionId))
            && store.Load(e.Id) is { } there && there.Players.Any(p => model.Players.Any(m => m.Name == p.Name));
    });
}
