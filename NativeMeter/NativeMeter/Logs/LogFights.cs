using System;
using System.Collections.Generic;
using System.Buffers.Text;
using System.Threading;
using NativeMeter.Combat;
using NativeMeter.Data;
using NativeMeter.Live;

namespace NativeMeter.Logs;

/// <summary>One fight in a log, for the list to choose from.</summary>
public sealed record LogFight(DateTime StartUtc, double Seconds, string Boss, string Result);

/// <summary>
/// One stay in a duty, with everything the log says from going in to going somewhere else. Where that is, is given in
/// bytes. The header is the start of the session it belongs to: which program wrote the log.
/// </summary>
public sealed record LogDuty(string Name, (long From, long To) Header, (long From, long To) Lines, IReadOnlyList<LogFight> Fights);

/// <summary>Finds the duties in a log and the fights in them, by the meter's own rules for when a fight starts and ends.</summary>
public static class LogFights {
    /// <param name="growing">The log is still being written, so a fight that goes on at its end isn't over.</param>
    /// <returns>The duties that have fights, oldest first.</returns>
    public static List<LogDuty> Find(string path, bool growing, Action<double> progress, CancellationToken stop) {
        var duties = new List<LogDuty>();
        var fights = new List<LogFight>();
        long sequence = 0, header = -1, headerEnd = -1, start = -1, settings = -1, end = 0;
        string name = string.Empty;
        string? entered = null;

        var encounters = new EncounterManager(() => ++sequence, maxHistory: 1);
        encounters.EncounterFinished += fight => {
            if (fight.Combatants.Length > 0 && !HistoryStore.IsTooShort(fight.Duration.TotalSeconds))
                fights.Add(new LogFight(fight.StartUtc, fight.Duration.TotalSeconds, fight.PrimaryTarget ?? string.Empty, MeterModelBuilder.ResultOf(fight)));
        };
        // The log's own names for places will do, and whose limit break it was doesn't matter here.
        var reader = new ActLogReader(id => new ZoneInfo(id, 0, string.Empty), _ => 0, () => ++sequence) {
            Emit = e => {
                encounters.Tick(e.TimeUtc);
                encounters.Process(e);
                if (e is TerritoryChanged zone) entered = zone.DutyName;
            },
        };

        using var lines = new LogLines(path);
        while (lines.ReadOn(OnLine)) {
            stop.ThrowIfCancellationRequested();
            progress((double)lines.Position / lines.Length);
        }
        if (growing) encounters.Tick(reader.Time);
        else encounters.EndCurrent(EncounterEndReason.OutOfCombat, reader.Time);
        Leave(end);
        return duties;

        void OnLine(ReadOnlySpan<byte> line, long at) {
            if (!Utf8Parser.TryParse(line, out uint type, out _)) type = 0;
            // ACT or IINACT has been started again. ACT writes two lines about its settings (249) before the one that
            // says so, IINACT after it.
            if (type == 253) {
                encounters.EndCurrent(EncounterEndReason.OutOfCombat, reader.Time);
                Leave(settings >= 0 ? settings : at);
                (header, headerEnd) = (at, -1);
            } else if (header >= 0 && headerEnd < 0 && type is < 249 or > 256) { // its settings, debug lines and own line types
                headerEnd = at;
            }
            settings = type != 249 ? -1 : settings >= 0 ? settings : at;

            reader.Read(line);
            end = at + line.Length + 1;
            if (entered is null) return;
            Leave(at); // after the line is read: it ends the fight that was going on there
            (start, name, entered) = (at, entered, null);
        }

        void Leave(long to) {
            if (start >= 0 && fights.Count > 0) duties.Add(new LogDuty(name, (header, headerEnd), (start, to), [.. fights]));
            fights.Clear();
            start = -1;
        }
    }
}
