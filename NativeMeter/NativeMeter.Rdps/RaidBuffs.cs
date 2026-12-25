using System.Collections.Frozen;

namespace NativeMeter.Rdps;

public enum BuffTarget
{
    Attacker,
    Enemy,
}

public enum BuffScope
{
    Party,
    SingleTarget,
}

/// <summary>
/// Nonzero bonuses identify which channels a status affects. A damage bonus of 0.05 means ×1.05.
/// An individual rate bonus of at least 1000 is a guaranteed-outcome marker.
/// </summary>
/// <param name="RequiredActionId">If set, only windows applied by this action have this interpretation.</param>
public sealed record RaidBuff(
    string Name,
    BuffTarget Target = BuffTarget.Attacker,
    BuffScope Scope = BuffScope.Party,
    double DamageBonus = 0,
    int CritRatePerMille = 0,
    int DhRatePerMille = 0,
    uint? RequiredActionId = null);

public static class RaidBuffs
{
    /// <summary>Ordinary Dawntrail PvE job buffs, keyed by game status ID.</summary>
    public static IReadOnlyDictionary<uint, RaidBuff> Dawntrail { get; } = new Dictionary<uint, RaidBuff>
    {
        [141] = new("Battle Voice", DhRatePerMille: 200),
        [638] = new("Mug", BuffTarget.Enemy, DamageBonus: 0.05, RequiredActionId: 2248),
        [786] = new("Battle Litany", CritRatePerMille: 100),
        [1185] = new("Brotherhood", DamageBonus: 0.05),
        [1221] = new("Chain Stratagem", BuffTarget.Enemy, CritRatePerMille: 100),
        [1297] = new("Embolden", DamageBonus: 0.05),
        [1821] = new("Standard Finish", Scope: BuffScope.SingleTarget, DamageBonus: 0.05),
        [1822] = new("Technical Finish", DamageBonus: 0.05),
        [1825] = new("Devilment", Scope: BuffScope.SingleTarget, CritRatePerMille: 200, DhRatePerMille: 200),
        [1878] = new("Divination", DamageBonus: 0.06),
        [2105] = new("Standard Finish", Scope: BuffScope.SingleTarget, DamageBonus: 0.05),
        [2216] = new("The Wanderer's Minuet", CritRatePerMille: 20),
        [2217] = new("Mage's Ballad", DamageBonus: 0.01),
        [2218] = new("Army's Paeon", DhRatePerMille: 30),
        [2599] = new("Arcane Circle", DamageBonus: 0.03),
        [2703] = new("Searing Light", DamageBonus: 0.05),
        [2964] = new("Radiant Finale", DamageBonus: 0.06),
        [3685] = new("Starry Muse", DamageBonus: 0.05),
        [3849] = new("Dokumori", BuffTarget.Enemy, DamageBonus: 0.05),
        [3887] = new("The Balance", Scope: BuffScope.SingleTarget, DamageBonus: 0.06),
        [3889] = new("The Spear", Scope: BuffScope.SingleTarget, DamageBonus: 0.06),
    }.ToFrozenDictionary();

    /// <summary>Resolve variable Dawntrail bonuses. Missing metadata uses the listed maximum.</summary>
    public static double DamageBonusFor(BuffWindow window, RaidBuff definition) => window.StatusId switch
    {
        1821 or 1822 or 2105 when window.Stacks == 0 => 0,
        1821 or 2105 when window.Stacks == 1 => 0.02,
        1822 when window.Stacks is >= 1 and <= 3 => window.Stacks.Value / 100.0,
        2964 when window.Stacks is >= 1 and <= 3 => window.Stacks.Value * 0.02,
        3887 when window.RecipientIsMeleeOrTank is false => definition.DamageBonus / 2,
        3889 when window.RecipientIsMeleeOrTank is true => definition.DamageBonus / 2,
        _ => definition.DamageBonus,
    };
}
