using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json.Serialization;
using System.Threading.Tasks;

namespace NativeMeter.Data;

public enum Role { Tank, Healer, Dps }

/// <summary>List tabs. PvE shows Damage, Healing, Taken, Contribution; PvP swaps Contribution for KOs.</summary>
public enum MeterTab { Damage, Healing, Taken, Contribution, Kos }

/// <summary>A slice of the players the list shows: one alliance party, a PvP team, or everyone.</summary>
public sealed record MeterView(string Label, Func<MeterPlayer, bool> Includes) {
    public static MeterView All(string label) => new(label, _ => true);
}

public sealed record ActionLine(string Name, uint IconId, int Hits, long Total, double Share);

/// <summary>Buff line. <see cref="Amount"/> is rDPS (damage per second of the encounter).</summary>
public sealed record BuffLine(string Name, uint IconId, string Source, int Amount);

/// <summary>One player row, already in display units (per-second values rounded to int).</summary>
public sealed record MeterPlayer {
    public required uint EntityId { get; init; }
    public required string Name { get; init; }
    public required string Job { get; init; }
    public required string JobName { get; init; }
    public required uint ClassJobId { get; init; }
    public required Role Role { get; init; }
    public required int Level { get; init; }
    public required int Dps { get; init; }
    public required int RDps { get; init; }
    public required int Given { get; init; }
    public required int Received { get; init; }
    public required int Hps { get; init; }
    public required int Dtps { get; init; }
    public required double Crit { get; init; }
    public required double DirectHit { get; init; }
    public required int Deaths { get; init; }
    public required long Damage { get; init; }
    public required IReadOnlyList<ActionLine> Actions { get; init; }
    public required IReadOnlyList<BuffLine> BuffsGiven { get; init; }
    public required IReadOnlyList<BuffLine> BuffsReceived { get; init; }

    /// <summary>Alliance party: 0 = none, 1 = mine, 2+ = another party.</summary>
    public int Group { get; init; }
    /// <summary>PvP team: 0 = PvE, 1 = mine, 2 = enemy.</summary>
    public int Team { get; init; }
    [JsonIgnore] public bool IsEnemy => Team >= 2;
    /// <summary>Players of the other team killed (PvP).</summary>
    public int Kos { get; init; }
    /// <summary>Encounter totals (PvP shows totals, not per-second).</summary>
    public long HealingDone { get; init; }
    public long DamageTakenTotal { get; init; }

    /// <summary>Framed job icon, the set the party list uses (062100 + ClassJob id).</summary>
    [JsonIgnore] public uint FramedJobIcon => 62100 + ClassJobId;
}

/// <summary>Everything the window, party list and info bar show. Immutable; replaced as a whole.</summary>
public sealed record MeterSnapshot {
    public required string Title { get; init; }
    /// <summary>Boss or target under the duty name ("Athena"); empty when there is none or the title already names it.</summary>
    public string Subtitle { get; init; } = "";
    public required double DurationSeconds { get; init; }
    public required IReadOnlyList<MeterPlayer> Players { get; init; }
    /// <summary>"3 / 12": which of its day's battles is shown; empty before the first pull.</summary>
    public required string PickerLabel { get; init; }
    /// <summary>"Today", "Dec 24": the day of the battle shown.</summary>
    [JsonIgnore] public string PickerDay { get; init; } = "";
    /// <summary>A PvP match: both teams are in <see cref="Players"/>, values are match totals, no rDPS.</summary>
    public bool IsPvP { get; init; }
    /// <summary>True while the encounter shown is still running.</summary>
    public bool IsActive { get; init; }
    /// <summary>True until the first rDPS run for this encounter finishes (rDPS shows DPS meanwhile).</summary>
    public bool RdpsPending { get; init; }
    public bool CanGoPrevious { get; init; }
    public bool CanGoNext { get; init; }
    /// <summary>Changes whenever the content changes, so views only redraw then.</summary>
    public long Version { get; init; }

    public static MeterSnapshot Empty { get; } = new() {
        Title = "No encounter yet",
        DurationSeconds = 0,
        Players = [],
        PickerLabel = string.Empty,
    };

    [JsonIgnore] public string Timer {
        get {
            var s = (int)Math.Max(0, DurationSeconds);
            return $"{s / 60:00}:{s % 60:00}";
        }
    }

    /// <summary>The info bar number: my party's rDPS (PvE) or my team's DPS (PvP).</summary>
    [JsonIgnore] public int PartyRDps => Players.Where(p => IsPvP ? !p.IsEnemy : p.Group <= 1).Sum(p => p.RDps);

    [JsonIgnore] public IReadOnlyList<MeterTab> Tabs => IsPvP
        ? [MeterTab.Damage, MeterTab.Healing, MeterTab.Taken, MeterTab.Kos]
        : [MeterTab.Damage, MeterTab.Healing, MeterTab.Taken, MeterTab.Contribution];

    /// <summary>
    /// What the group switch offers. PvP: My Team / Enemies / All. Alliance (players in 2+ parties): My Party,
    /// Party 2, Party 3 and All, or My Party / Alliance / All when there are more than three parties (4-player
    /// groups). One entry (no switch) otherwise.
    /// </summary>
    [JsonIgnore] public IReadOnlyList<MeterView> Views {
        get {
            if (IsPvP) return [new("My Team", p => !p.IsEnemy), new("Enemies", p => p.IsEnemy), MeterView.All("All")];
            var groups = Players.Select(p => p.Group).Where(g => g >= 2).Distinct().OrderBy(g => g).ToList();
            if (groups.Count == 0) return [MeterView.All("Party Members")];
            var views = new List<MeterView> { new("My Party", p => p.Group <= 1) };
            if (groups.Count <= 2) views.AddRange(groups.Select(g => new MeterView($"Party {g}", p => p.Group == g)));
            else views.Add(new("Alliance", p => p.Group >= 2));
            views.Add(MeterView.All("All"));
            return views;
        }
    }

    /// <summary>The number a tab ranks by: per second in PvE (rDPS, HPS, DTPS, rDPS given), match totals in PvP.</summary>
    public int Value(MeterPlayer p, MeterTab tab) => IsPvP
        ? tab switch {
            MeterTab.Damage => Clamp(p.Damage),
            MeterTab.Healing => Clamp(p.HealingDone),
            MeterTab.Taken => Clamp(p.DamageTakenTotal),
            MeterTab.Kos => p.Kos,
            _ => 0,
        }
        : PveValue(p, tab);

    private static int Clamp(long v) => (int)Math.Clamp(v, 0, int.MaxValue);

    public IReadOnlyList<MeterPlayer> Sorted(MeterTab tab, MeterView? view = null)
        => Players.Where(p => view?.Includes(p) ?? true)
            .OrderByDescending(p => Value(p, tab)).ThenBy(p => p.Name, StringComparer.Ordinal).ToList();

    public long Total(MeterTab tab, MeterView? view = null) => Players.Where(p => view?.Includes(p) ?? true).Sum(p => (long)Value(p, tab));

    /// <summary>Share of the view's total (the whole list when no view).</summary>
    public double Share(MeterPlayer p, MeterTab tab, MeterView? view = null) {
        var total = Total(tab, view);
        return total <= 0 ? 0 : Value(p, tab) / (double)total * 100.0;
    }

    public static int PveValue(MeterPlayer p, MeterTab tab) => tab switch {
        MeterTab.Damage => p.RDps,
        MeterTab.Healing => p.Hps,
        MeterTab.Taken => p.Dtps,
        MeterTab.Contribution => p.Given,
        _ => 0,
    };


    public static string Short(int value) => value >= 1_000_000 ? $"{value / 1_000_000.0:0.00}M" : value >= 1000 ? $"{value / 1000.0:0.0}k" : value.ToString("N0");
}

/// <summary>What the Battle Record window reads: the snapshot to show, and the encounter picker.</summary>
public interface IMeterSource {
    MeterSnapshot Current { get; }
    void Previous();
    void Next();

    /// <summary>Every saved battle, by the player's own days, and a number that changes when the list does.</summary>
    BattleDays Days => BattleDays.Empty;
    long HistoryVersion => 0;

    /// <summary>Takes over what another game client saved or erased since. Works in the background.</summary>
    void RefreshHistory() { }

    /// <summary>Erases saved battles for good, in the background. A task that fails has erased nothing.</summary>
    Task Erase(IReadOnlyCollection<string> ids) => Task.CompletedTask;

    /// <summary>The saved battle the window currently shows, if any.</summary>
    string? ShownHistoryId => null;

    /// <summary>Shows a saved battle.</summary>
    void ShowHistory(string id) { }
}
