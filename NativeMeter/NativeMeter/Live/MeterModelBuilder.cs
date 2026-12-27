using System;
using System.Collections.Generic;
using System.Linq;
using NativeMeter.Combat;
using NativeMeter.Data;
using NativeMeter.Rdps;

namespace NativeMeter.Live;

/// <summary>Names and icons from game data. The plugin implements this with Lumina; tests can fake it.</summary>
public interface IGameText {
    string ActionName(uint actionId);
    uint ActionIcon(uint actionId);
    string StatusName(uint statusId);
    uint StatusIcon(uint statusId);
    string JobAbbreviation(uint classJobId);
    string JobName(uint classJobId);
    Role JobRole(uint classJobId);
    /// <summary>True for tanks and melee DPS (The Balance/The Spear); null when unknown.</summary>
    bool? IsMeleeOrTank(uint classJobId);
    /// <summary>The duty's type, member type, Duty Finder picture and type icon (all zero for 0 / unknown).</summary>
    DutyInfo Duty(uint contentFinderConditionId) => default;
}

/// <summary>Builds the view model from an encounter snapshot and (optionally) an rDPS run.</summary>
public static class MeterModelBuilder {
    public const int MaxActionLines = 8;

    /// <summary>How a fight ended, as the history says it. "Cleared" is the duty's own word and comes once; a boss before the last is "Killed".</summary>
    public static string ResultOf(EncounterSummary encounter) => encounter.EndReason switch {
        EncounterEndReason.Cleared => "Cleared",
        EncounterEndReason.Wipe => "Wiped",
        _ => encounter.Killed ? "Killed" : "Ended",
    };

    public static MeterSnapshot Build(
        EncounterSummary encounter,
        RdpsRun? rdps,
        IReadOnlyDictionary<uint, CombatantSeen> combatants,
        IGameText text,
        string pickerLabel,
        bool canGoPrevious,
        bool canGoNext,
        long version) {
        var seconds = Math.Max(1.0, encounter.Duration.TotalSeconds);
        var rdpsPlayers = rdps?.Players;

        // PvP: every player of both teams. PvE: the party and the rest of the alliance (plus Trust/NPC allies).
        var people = encounter.Combatants.Where(c => c.Kind is CombatantKind.Player or CombatantKind.FriendlyNpc).ToList();
        if (!encounter.IsPvP) {
            people = people.Where(c => c.IsPartyMember || c.Group > 0 || c.Kind == CombatantKind.FriendlyNpc).ToList();
        }

        string NameOf(uint id) =>
            combatants.TryGetValue(id, out var c) ? c.Name : encounter.Combatants.FirstOrDefault(x => x.EntityId == id)?.Name ?? $"#{id:X8}";

        var players = new List<MeterPlayer>(people.Count);
        foreach (var c in people) {
            PlayerRdps? r = null;
            rdpsPlayers?.TryGetValue(c.EntityId, out r);

            // Damage figures all come from the same engine run when there is one, so rDPS = DPS - received + given holds.
            var dps = r is not null ? r.Dps : c.Dps;
            var rDps = r is not null ? r.Rdps : c.Dps;
            var given = r is not null ? r.GivenByBuff.Values.Sum() / seconds : 0;
            var received = r is not null ? r.ReceivedByBuff.Values.Sum() / seconds : 0;
            var damage = r is not null ? (long)Math.Round(r.Damage) : c.Damage;

            combatants.TryGetValue(c.EntityId, out var seen);
            var job = c.ClassJobId;

            players.Add(new MeterPlayer {
                EntityId = c.EntityId,
                Name = c.Name,
                Job = text.JobAbbreviation(job),
                JobName = text.JobName(job),
                ClassJobId = job,
                Role = text.JobRole(job),
                Level = seen?.Level ?? 0,
                Dps = Round(dps),
                RDps = Round(rDps),
                Given = Round(given),
                Received = Round(received),
                Hps = Round(c.Hps),
                Dtps = Round(c.DamageTaken / seconds),
                Crit = c.CritPercent,
                DirectHit = c.DirectHitPercent,
                Deaths = c.Deaths,
                Damage = damage,
                Actions = ActionLines(c, text),
                BuffsGiven = r is null ? [] : GivenLines(r, c.Name, seconds, text),
                BuffsReceived = rdpsPlayers is null ? [] : ReceivedLines(c.EntityId, rdpsPlayers, seconds, text, NameOf),
                Group = c.Group > 0 ? c.Group : c.IsPartyMember ? 1 : 0,
                Team = c.Team,
                Kos = c.Kos,
                HealingDone = c.Healing,
                DamageTakenTotal = c.DamageTaken,
            });
        }

        // Duty on the first header line, boss under it (the window has room for both; one line overflowed).
        var title = encounter.DutyName.Length > 0 ? encounter.DutyName : encounter.PrimaryTarget ?? "Encounter";
        var subtitle = encounter.DutyName.Length > 0 && encounter.PrimaryTarget is { Length: > 0 } target && !encounter.DutyName.Contains(target, StringComparison.OrdinalIgnoreCase)
            ? target
            : string.Empty;

        return new MeterSnapshot {
            Title = title,
            Subtitle = subtitle,
            DurationSeconds = encounter.Duration.TotalSeconds,
            Players = players,
            PickerLabel = pickerLabel,
            IsActive = encounter.IsActive,
            IsPvP = encounter.IsPvP,
            RdpsPending = rdps is null && !encounter.IsPvP,
            CanGoPrevious = canGoPrevious,
            CanGoNext = canGoNext,
            Version = version,
        };
    }

    private static int Round(double v) => double.IsFinite(v) ? (int)Math.Round(v) : 0;

    private static IReadOnlyList<ActionLine> ActionLines(CombatantTotals c, IGameText text) {
        if (c.Damage <= 0) return [];
        return c.DamageActions
            .Take(MaxActionLines)
            .Select(a => {
                var (name, icon) = a.Key.Kind switch {
                    ActionKeyKind.Action => (text.ActionName(a.Key.Id), text.ActionIcon(a.Key.Id)),
                    ActionKeyKind.DotTick when a.Key.Id == 0 => ("Damage over time", 0u),
                    _ => ($"{text.StatusName(a.Key.Id)} (DoT)", text.StatusIcon(a.Key.Id)),
                };
                return new ActionLine(name, icon, a.Hits, a.Total, 100.0 * a.Total / c.Damage);
            })
            .ToList();
    }

    private static IReadOnlyList<BuffLine> GivenLines(PlayerRdps r, string name, double seconds, IGameText text) =>
        r.GivenByBuff
            .Where(kv => kv.Value > 0)
            .OrderByDescending(kv => kv.Value)
            .Select(kv => new BuffLine(text.StatusName(kv.Key), text.StatusIcon(kv.Key), name, Round(kv.Value / seconds)))
            .ToList();

    /// <summary>Received buffs per source, read from every other player's given-to breakdown.</summary>
    private static IReadOnlyList<BuffLine> ReceivedLines(
        uint me, IReadOnlyDictionary<uint, PlayerRdps> all, double seconds, IGameText text, Func<uint, string> nameOf) {
        var lines = new List<BuffLine>();
        foreach (var (giverId, giver) in all) {
            if (giverId == me) continue;
            foreach (var (status, recipients) in giver.GivenToByBuff) {
                if (recipients.TryGetValue(me, out var amount) && amount > 0) {
                    lines.Add(new BuffLine(text.StatusName(status), text.StatusIcon(status), nameOf(giverId), Round(amount / seconds)));
                }
            }
        }
        return lines.OrderByDescending(l => l.Amount).ToList();
    }
}
