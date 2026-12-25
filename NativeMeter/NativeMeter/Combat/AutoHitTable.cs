using System.Collections.Generic;

namespace NativeMeter.Combat;

/// <summary>
/// Guaranteed crit / direct hit sources. The ActionEffect packet has no "auto" bit, so like
/// ACT/FFLogs we decide from tables: actions that always crit+DH, and statuses on the caster that
/// guarantee the next weaponskill. Every id and rule was checked against the game's own action and
/// status descriptions on 2026-12-25; look there again after a patch that changes jobs.
/// </summary>
public static class AutoHitTable {
    public readonly record struct Guarantee(bool Crit, bool DirectHit);

    /// <summary>Actions that always land as critical hits, most of them as direct hits too.</summary>
    public static readonly IReadOnlyDictionary<uint, Guarantee> Actions = new Dictionary<uint, Guarantee> {
        [16463] = new(true, true), // Chaotic Cyclone (WAR)
        [16465] = new(true, true), // Inner Chaos (WAR)
        [25753] = new(true, true), // Primal Rend (WAR)
        [36925] = new(true, true), // Primal Ruination (WAR)
        [25792] = new(true, true), // Starfall Dance (DNC)
        [36982] = new(true, true), // Full Metal Field (MCH)
        [34678] = new(true, true), // Hammer Stamp (PCT)
        [34679] = new(true, true), // Hammer Brush (PCT)
        [34680] = new(true, true), // Polishing Hammer (PCT)
        [7487] = new(true, false),  // Midare Setsugekka (SAM)
        [16486] = new(true, false), // Kaeshi: Setsugekka (SAM)
        [25781] = new(true, false), // Ogi Namikiri (SAM)
        [25782] = new(true, false), // Kaeshi: Namikiri (SAM)
        [36966] = new(true, false), // Tendo Setsugekka (SAM)
        [36968] = new(true, false), // Tendo Kaeshi Setsugekka (SAM)
    };

    /// <summary>
    /// Caster statuses that guarantee an outcome. <see cref="Rule.ActionIds"/> null = any weaponskill
    /// (ActionCategory 3). A status only counts when the hit actually has that outcome, because the
    /// status is consumed by the one hit it guarantees.
    /// </summary>
    public sealed record Rule(Guarantee Guarantee, IReadOnlySet<uint>? ActionIds);

    public static readonly IReadOnlyDictionary<uint, Rule> Statuses = new Dictionary<uint, Rule> {
        [86] = new(new(true, true), null),                               // Berserk → any weaponskill (WAR synced below 70)
        [1177] = new(new(true, true), new HashSet<uint> { 3549, 3550 }), // Inner Release → Fell Cleave, Decimate (WAR)
        [851] = new(new(true, true), null),                              // Reassembled → next weaponskill (MCH)
        [116] = new(new(true, false), null),                             // Life Surge → next weaponskill (DRG)
        [107] = new(new(true, false), new HashSet<uint> { 53, 25767, 36945 }), // Opo-opo Form → Bootshine, Shadow of the Destroyer, Leaping Opo (MNK)
    };

    // ActionCategory rows.
    public const uint WeaponskillCategory = 3;
    public const uint LimitBreakCategory = 9; // every PvE limit break; PvP's, which are the player's own, are 15

    /// <summary>
    /// Works out guaranteed flags for one damage hit. <paramref name="isWeaponskill"/> comes from
    /// the Action sheet's ActionCategory.
    /// </summary>
    public static HitFlags Resolve(uint actionId, bool isWeaponskill, HitFlags observed, IEnumerable<StatusSnapshot> casterStatuses) {
        var crit = (observed & HitFlags.Critical) != 0;
        var dh = (observed & HitFlags.DirectHit) != 0;
        var result = HitFlags.None;

        if (Actions.TryGetValue(actionId, out var always)) {
            if (always.Crit && crit) result |= HitFlags.AutoCritical;
            if (always.DirectHit && dh) result |= HitFlags.AutoDirectHit;
            return result;
        }

        foreach (var status in casterStatuses) {
            if (!Statuses.TryGetValue(status.StatusId, out var rule)) continue;
            var applies = rule.ActionIds?.Contains(actionId) ?? isWeaponskill;
            if (!applies) continue;
            // Require the outcome the status guarantees; otherwise it was not consumed by this hit.
            if ((rule.Guarantee.Crit && !crit) || (rule.Guarantee.DirectHit && !dh)) continue;
            if (rule.Guarantee.Crit) result |= HitFlags.AutoCritical;
            if (rule.Guarantee.DirectHit) result |= HitFlags.AutoDirectHit;
        }
        return result;
    }
}
