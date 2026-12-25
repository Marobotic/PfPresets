namespace NativeMeter.Rdps;

/// <summary>Effective damage attributed to one attacker and target. All event times share a millisecond clock.</summary>
/// <param name="Snapshot">
/// Optional application data for a DoT tick. A tick with no snapshot uses the buffs at its own timestamp.
/// </param>
public readonly record struct HitEvent(
    long Time,
    uint SourceId,
    uint TargetId,
    uint ActionId,
    double Amount,
    bool IsCrit = false,
    bool IsDh = false,
    bool IsAutoCrit = false,
    bool IsAutoDh = false,
    bool IsDot = false,
    DotSnapshot? Snapshot = null);

/// <summary>Application time and optional low eight bits of the buffed crit rate, in per-mille units.</summary>
/// <param name="SnapshotTarget">Set to false for ground effects that use target debuffs at tick time.</param>
public readonly record struct DotSnapshot(long AppliedAt, byte? CritRateLowByte = null, bool SnapshotTarget = true);

/// <summary>A status on a specific actor, active on the half-open interval [Start, End).</summary>
/// <param name="Stacks">Coda count for Radiant Finale or completed steps for a dance finish, when known.</param>
/// <param name="RecipientIsMeleeOrTank">Recipient role for Balance and Spear, when known.</param>
/// <param name="ApplicationActionId">Disambiguates shared status IDs, such as Mug's Vulnerability Up.</param>
public readonly record struct BuffWindow(
    uint StatusId,
    uint SourceId,
    uint TargetId,
    long Start,
    long End,
    int? Stacks = null,
    bool? RecipientIsMeleeOrTank = null,
    uint? ApplicationActionId = null);

/// <summary>Raw local player stats. Level 100, unsynced stats take precedence over observed rates.</summary>
public readonly record struct StatsHint(
    uint SourceId,
    int CriticalHit,
    int DirectHit,
    int Level = 100,
    bool IsLevelSynced = false);

public readonly record struct HitRates(double Crit, double Dh)
{
    public const double DhMultiplier = 1.25;

    public double CritMultiplier => 1.4 + Math.Max(0, Crit - 0.05);

    public static HitRates FromLevel100Stats(int criticalHit, int directHit) => new(
        Math.Floor(200 * (criticalHit - 420.0) / 2780 + 50) / 1000,
        Math.Floor(550 * (directHit - 420.0) / 2780) / 1000);
}

/// <summary>Damage totals and attribution for a single player. Buff totals are in damage units.</summary>
public sealed record PlayerRdps(
    uint PlayerId,
    double Damage,
    double Dps,
    double Rdps,
    double Ndps,
    double Adps,
    HitRates Rates,
    IReadOnlyDictionary<uint, double> GivenByBuff,
    IReadOnlyDictionary<uint, double> ReceivedByBuff,
    IReadOnlyDictionary<uint, IReadOnlyDictionary<uint, double>> GivenToByBuff);
