using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text.Json;
using NativeMeter.Combat;
using NativeMeter.Logs;

namespace NativeMeter.Analysis;

/// <summary>A stretch of a pull with the same boss, or the same two at once.</summary>
/// <param name="Hp">What they had left the last time the log said so. 0 when they died.</param>
public sealed record BossPhase(string Name, double From, double To, long Hp, long MaxHp) {
    /// <summary>The player's casting uptime in it, like that of the whole pull.</summary>
    public double? Uptime { get; init; }

    /// <summary>What there was to do in it, and what went wrong, when the pull has more than one. Times are the pull's.</summary>
    public IReadOnlyList<Check> Checks { get; init; } = [];
    public IReadOnlyList<Finding> Findings { get; init; } = [];

    /// <summary>How long there was nothing to hit in it, or the player could do nothing.</summary>
    public double PausedSeconds { get; init; }

    /// <summary>0 to 100.</summary>
    public double PercentLeft => MaxHp > 0 ? 100.0 * Hp / MaxHp : 0;
}

/// <summary>The boss ran out of patience: its ability for that ended the pull.</summary>
/// <param name="Needed">The HP that were too many. Not all there were where the boss only has to be brought below a mark.</param>
/// <param name="Mark">That mark in percent, 0 for a boss that has to die.</param>
public sealed record Enrage(string Ability, double At, long Needed, int Mark);

/// <summary>
/// Keeps an eye on the enemies of a pull: who was fought when, what they had left, and whether it was their enrage that
/// ended it. An enemy is told by its number and not by its name: Kefka is somebody else in every phase.
/// </summary>
internal sealed class BossWatch {
    /// <summary>Of the biggest one's HP. Less, and it is an add.</summary>
    private const double BossShare = 0.3, NamedShare = 0.6;

    /// <summary>Two that follow each other overlap a little: a DoT ticks on, and somebody is always early.</summary>
    private const long Overlap = 5_000;

    /// <summary>No boss is over that fast. Enemies that are belong to one pack, whoever of them was hit first.</summary>
    private const long ShortestPhase = 20_000;

    /// <summary>From the beginning of the cast until everybody is dead.</summary>
    private const long EnrageTakes = 25_000;

    private sealed class Foe {
        public long Hp, MaxHp, First, Last;
        public bool Dead;
    }

    private readonly Dictionary<uint, Foe> foes = [];
    private readonly List<(uint Id, long At)> deaths = [];
    private (string Name, uint Id, long At)? enrage;

    private static readonly Lazy<Dictionary<uint, HashSet<uint>>> Enrages = new(() => {
        using var file = typeof(BossWatch).Assembly.GetManifestResourceStream("Analysis.enrage.json");
        var read = file is null ? null : JsonSerializer.Deserialize<Dictionary<string, string[]>>(file);
        return (read ?? []).ToDictionary(z => uint.Parse(z.Key, CultureInfo.InvariantCulture), z => z.Value.Select(a => uint.Parse(a, NumberStyles.HexNumber, CultureInfo.InvariantCulture)).ToHashSet());
    });

    public static bool IsEnrage(uint territory, uint action) => Enrages.Value.TryGetValue(territory, out var known) && known.Contains(action);

    public void Clear() {
        foes.Clear();
        deaths.Clear();
        enrage = null;
    }

    public void Hp(uint id, long hp, long maxHp) {
        if (!foes.TryGetValue(id, out var foe)) return;
        if (maxHp > 0) foe.MaxHp = maxHp;
        foe.Hp = hp;
    }

    public void Struck(uint id, long at, long hp, long maxHp) {
        if (!foes.TryGetValue(id, out var foe)) foes[id] = foe = new Foe { First = at };
        foe.Last = Math.Max(foe.Last, at);
        if (maxHp > 0) (foe.Hp, foe.MaxHp) = (hp, maxHp);
    }

    public void Died(uint id, long at) {
        if (foes.TryGetValue(id, out var foe)) (foe.Dead, foe.Hp) = (true, 0);
        else if (id >> 28 == 1) deaths.Add((id, at));
    }

    /// <summary>One of the abilities of <see cref="IsEnrage"/> begins, or lands without a cast.</summary>
    public void Rage(string name, uint id, long at) {
        if (enrage is not { } last || last.Id != id || at - last.At > EnrageTakes) enrage = (name, id, at);
    }

    /// <param name="won">Then there is nothing left of the last one, whatever the log said last.</param>
    public List<BossPhase> Phases(long start, long end, bool won, IReadOnlyDictionary<uint, CombatantSeen> who) {
        var fought = foes.Where(f => f.Value.MaxHp > 0 && f.Value.Last >= start && who.TryGetValue(f.Key, out var c) && c.Kind == CombatantKind.Enemy)
            .Select(f => (Id: f.Key, Foe: f.Value, who[f.Key].Name)).ToList();
        if (fought.Count == 0) return [];
        var most = fought.Max(f => f.Foe.MaxHp);
        var groups = new List<List<(uint Id, Foe Foe, string Name)>>();
        long until = 0;
        foreach (var next in fought.Where(f => f.Foe.MaxHp >= most * BossShare).OrderBy(f => f.Foe.First)) {
            if (groups.Count == 0 || next.Foe.First > until - Overlap) groups.Add([]);
            groups[^1].Add(next);
            until = groups[^1].Count == 1 ? next.Foe.Last : Math.Max(until, next.Foe.Last);
        }
        if (groups.SkipLast(1).Any(g => g.Max(f => f.Foe.Last) - g.Min(f => f.Foe.First) < ShortestPhase)) groups = [[.. groups.SelectMany(g => g)]];
        return [.. groups.Select((group, i) => {
            var named = group.Where(f => f.Foe.MaxHp >= group.Max(g => g.Foe.MaxHp) * NamedShare).OrderByDescending(f => f.Foe.MaxHp).ToList();
            var from = i == 0 ? start : Math.Max(start, group.Min(f => f.Foe.First));
            var to = i == groups.Count - 1 ? end : Math.Min(end, group.Max(f => f.Foe.Last));
            return new BossPhase(string.Join(" and ", named.Select(f => f.Name).Where(n => n.Length > 0).Distinct().Take(2)), At(from), At(to),
                won && i == groups.Count - 1 ? 0 : named.Sum(f => f.Foe.Hp), named.Sum(f => f.Foe.MaxHp));
        })];

        double At(long at) => Math.Round((at - start) / 1000.0, 1);
    }

    /// <summary>
    /// Null when it was anything else. The same abilities are also used on the way in some fights, so it counts only when
    /// at least half of the party was still there for it and nobody was left after it.
    /// </summary>
    public Enrage? Ended(long start, long end, uint territory, IReadOnlyList<uint> party, IReadOnlyList<BossPhase> phases) {
        if (enrage is not { } last || last.At < start || end - last.At > EnrageTakes || phases is not [.., { Hp: > 0 } boss]) return null;
        // Whoever was raised in time died once more.
        var deaths = this.deaths.Where(d => d.At >= start).ToList();
        var there = party.Count(p => deaths.Exists(d => d.Id == p && d.At >= last.At) || !deaths.Exists(d => d.Id == p));
        var fell = party.Count(p => deaths.Exists(d => d.Id == p && d.At >= last.At));
        if (party.Count == 0 || there * 2 < party.Count || fell * 2 < there) return null;
        var mark = Mark(territory, last.Id, phases.Count);
        return new Enrage(last.Name, Math.Round((last.At - start) / 1000.0, 1), Math.Max(1, boss.Hp - boss.MaxHp * mark / 100), mark);
    }

    /// <summary>Dancing Mad's first and fourth phase are over at 15 % and 20 %, as cactbot's timeline has it.</summary>
    private static int Mark(uint territory, uint action, int phase) => (territory, action) == (1363, 0xBABB) ? phase == 1 ? 15 : 20 : 0;
}
