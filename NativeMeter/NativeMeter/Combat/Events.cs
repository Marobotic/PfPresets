using System;
using System.Collections.Immutable;

namespace NativeMeter.Combat;

// Normalized, immutable combat events. No Dalamud or FFXIVClientStructs types on purpose: the
// rDPS engine, the encounter aggregator and tests can use these without the game.
//
// Ids are game entity ids (uint, 0xE0000000 = none). Every event carries the time it was
// captured (UTC) and a process-wide sequence number, so consumers can order events exactly even
// when two share a timestamp.

/// <summary>Base for every captured event.</summary>
public abstract record CombatEvent(long Sequence, DateTime TimeUtc);

/// <summary>Entity id helpers.</summary>
public static class EntityIds {
    public const uint Invalid = 0xE0000000;
    public static bool IsValid(uint id) => id != 0 && id != Invalid;
}

public enum CombatantKind : byte {
    Other = 0,
    /// <summary>A player character (any player, party member or not).</summary>
    Player = 1,
    /// <summary>Pet, summon, ground object (Earthly Star, Liturgy...), or anything else with an owner.</summary>
    Pet = 2,
    /// <summary>Chocobo companion (BattleNpc sub-kind Buddy).</summary>
    Chocobo = 3,
    /// <summary>Hostile battle NPC.</summary>
    Enemy = 4,
    /// <summary>Friendly NPC fighting with the party (Trust/Duty Support members, quest allies).</summary>
    FriendlyNpc = 5,
}

/// <summary>
/// First sight of an entity, or a change to its name/job/owner. Always enqueued before the first
/// event that references the entity, so consumers can keep their own registry.
/// </summary>
public sealed record CombatantSeen(
    long Sequence, DateTime TimeUtc,
    uint EntityId,
    // Resolved owner for pets/chocobos/summons (owner's owner followed), else <see cref="EntityId"/>.
    uint OwnerEntityId,
    string Name,
    CombatantKind Kind,
    uint ClassJobId,
    byte Level,
    // BNpcBase row (BaseId/DataId) for NPCs, 0 for players.
    uint BaseId,
    bool IsLocalPlayer,
    bool IsPartyMember,
    uint MaxHp) : CombatEvent(Sequence, TimeUtc) {
    /// <summary>PvP team: 0 = none (PvE), 1 = the local player's team, 2+ = an enemy team. Pets take their owner's.</summary>
    public int Team { get; init; }
    /// <summary>A player's home world, when it is known.</summary>
    public string World { get; init; } = "";

    /// <summary>Party within the alliance: 0 = none, 1 = the local player's party, 2+ = another alliance party.</summary>
    public int Group { get; init; }
}

/// <summary>Status on an actor at the instant of a hit (before the game applied the result).</summary>
public readonly record struct StatusSnapshot(uint StatusId, uint SourceId, ushort Param, float RemainingSeconds);

/// <summary>ActionType byte of the effect header; values match FFXIVClientStructs <c>ActionType</c>.</summary>
public enum ActionKind : byte {
    None = 0,
    Action = 1,
    Item = 2,
    EventItem = 3,
    EventAction = 4,
    GeneralAction = 5,
    BuddyAction = 6,
    PetAction = 11,
    Mount = 13,
    PvPAction = 14,
}

/// <summary>
/// One action resolution (one ActionEffect packet): emitted once, before the per-target
/// <see cref="DamageDone"/>/<see cref="HealDone"/>/<see cref="StatusApplied"/> events with the same
/// <see cref="GlobalSequence"/>. Carries the caster's statuses at that instant for rDPS.
/// </summary>
public sealed record ActionResolved(
    long Sequence, DateTime TimeUtc,
    uint SourceId,
    uint OwnerId,
    uint ActionId,
    ActionKind ActionKind,
    uint GlobalSequence,
    ImmutableArray<uint> TargetIds,
    // Caster's statuses read just before the game processed the result (Reassemble etc. still present).
    ImmutableArray<StatusSnapshot> SourceStatuses) : CombatEvent(Sequence, TimeUtc);

[Flags]
public enum HitFlags : ushort {
    None = 0,
    Critical = 1 << 0,
    DirectHit = 1 << 1,
    Blocked = 1 << 2,
    Parried = 1 << 3,
    /// <summary>Crit was guaranteed (action always crits, or Reassembled/Inner Release/Life Surge...). See <see cref="AutoHitTable"/>.</summary>
    AutoCritical = 1 << 4,
    /// <summary>Direct hit was guaranteed. See <see cref="AutoHitTable"/>.</summary>
    AutoDirectHit = 1 << 5,
    /// <summary>Effect was preceded by a reflect marker (type 0x1D): reflected damage.</summary>
    Reflected = 1 << 6,
    /// <summary>"Hallowed" / no damage flag (0x0100 in the damage dword).</summary>
    NoDamage = 1 << 7,
    /// <summary>Damage from a DoT tick (ActorControl), not an action.</summary>
    Periodic = 1 << 8,
    /// <summary>Damage/heal that is an instant-death effect (type 0x33).</summary>
    InstantDeath = 1 << 9,
    /// <summary>A PvE limit break. The whole party fills the gauge, so its damage is not credited to whoever pressed it.</summary>
    LimitBreak = 1 << 10,
}

/// <summary>Damage from an action to one target.</summary>
public sealed record DamageDone(
    long Sequence, DateTime TimeUtc,
    uint SourceId,
    uint OwnerId,
    uint TargetId,
    uint ActionId,
    ActionKind ActionKind,
    uint GlobalSequence,
    // Full amount, including the high byte for values above 65535.
    long Amount,
    HitFlags Flags,
    // Positional/combo bonus share in % (bonus / total); for block/parry this is the reduction (negative).
    sbyte BonusPercent,
    // Target's statuses (enemy debuffs such as Chain Stratagem, Dokumori, Mug) at the hit.
    ImmutableArray<StatusSnapshot> TargetStatuses) : CombatEvent(Sequence, TimeUtc) {
    public bool IsCritical => (Flags & HitFlags.Critical) != 0;
    public bool IsDirectHit => (Flags & HitFlags.DirectHit) != 0;
}

public enum AvoidKind : byte { Miss = 1, FullResist = 2, Invulnerable = 7, NoEffect = 8 }

/// <summary>An action that did nothing to its target (miss, full resist, invulnerable).</summary>
public sealed record DamageAvoided(
    long Sequence, DateTime TimeUtc,
    uint SourceId, uint OwnerId, uint TargetId,
    uint ActionId, ActionKind ActionKind, uint GlobalSequence,
    AvoidKind Kind) : CombatEvent(Sequence, TimeUtc);

/// <summary>Healing from an action. Overheal is not known at capture time (HP lands later).</summary>
public sealed record HealDone(
    long Sequence, DateTime TimeUtc,
    uint SourceId, uint OwnerId, uint TargetId,
    uint ActionId, ActionKind ActionKind, uint GlobalSequence,
    long Amount,
    bool IsCritical,
    // Target HP/max HP read when the packet arrived (before this heal landed).
    uint TargetHpBefore, uint TargetMaxHp) : CombatEvent(Sequence, TimeUtc);

public enum PeriodicKind : byte { Dot = 3, Hot = 4 }

/// <summary>
/// DoT/HoT tick (ActorControl categories 23, 1540 and 1541, see <see cref="TickDecoding"/>). For most DoTs the server sends one aggregated tick
/// per target covering every DoT on it: <see cref="StatusId"/> is then 0 and
/// <see cref="SourceId"/> may be invalid; the engine has to split it (see cactbot LogGuide, line 24).
/// Ground-effect DoTs have their own packets and carry the status id.
/// </summary>
public sealed record PeriodicTick(
    long Sequence, DateTime TimeUtc,
    uint TargetId,
    // Source as sent by the server (often <see cref="EntityIds.Invalid"/>).
    uint SourceId,
    uint OwnerId,
    uint StatusId,
    PeriodicKind Kind,
    long Amount,
    // ActorControl arg5..arg8 as sent; meaning not confirmed (may carry damage type / crit for some ticks).
    uint RawArg5, uint RawArg6, uint RawArg7, uint RawArg8,
    ImmutableArray<StatusSnapshot> TargetStatuses) : CombatEvent(Sequence, TimeUtc);

/// <summary>
/// A status put on a target by an action effect (effect type 0x0E = on target, 0x0F = on caster).
/// For DoTs/HoTs the flags carry the snapshot bytes the ACT plugin exposes: one is a damage
/// low byte, one is a crit-rate low byte in tenths of a percent (200 = 20%, overflows at 25.6%).
/// Which of Param0/Param1 is which is not confirmed in game: both are kept raw.
/// </summary>
public sealed record StatusApplied(
    long Sequence, DateTime TimeUtc,
    uint SourceId, uint OwnerId, uint TargetId,
    uint ActionId, uint GlobalSequence,
    uint StatusId,
    bool OnCaster,
    byte Param0, byte Param1, byte Param2,
    byte Param3, byte Param4) : CombatEvent(Sequence, TimeUtc) {
    /// <summary>Best guess per LogGuide ordering ("damage lowbyte and crit lowbyte" in the middle flag bytes): Param0.</summary>
    public byte CritRateLowByteGuess => Param0;
    /// <summary>Best guess: Param1.</summary>
    public byte DamageLowByteGuess => Param1;
}

/// <summary>Status appeared on an actor (status-list poll).</summary>
public sealed record StatusGained(
    long Sequence, DateTime TimeUtc,
    uint TargetId, uint SourceId, uint SourceOwnerId,
    uint StatusId, ushort Stacks, float DurationSeconds) : CombatEvent(Sequence, TimeUtc);

/// <summary>Status refreshed or its stack count changed (status-list poll).</summary>
public sealed record StatusRefreshed(
    long Sequence, DateTime TimeUtc,
    uint TargetId, uint SourceId, uint SourceOwnerId,
    uint StatusId, ushort Stacks, float DurationSeconds) : CombatEvent(Sequence, TimeUtc);

public enum StatusLossReason : byte { Removed = 0, ActorGone = 1 }

/// <summary>Status disappeared from an actor (status-list poll).</summary>
public sealed record StatusLost(
    long Sequence, DateTime TimeUtc,
    uint TargetId, uint SourceId, uint SourceOwnerId,
    uint StatusId, StatusLossReason Reason) : CombatEvent(Sequence, TimeUtc);

/// <summary>An actor died (ActorControl category 6). <see cref="KillerId"/> is the packet's arg (unconfirmed meaning).</summary>
public sealed record Death(
    long Sequence, DateTime TimeUtc,
    uint TargetId, uint KillerId) : CombatEvent(Sequence, TimeUtc);

/// <summary>
/// Local player's real stats from PlayerState (emitted when they change). <c>Level</c> is the effective (synced) level. Rates are computed
/// with the level-modifier table in <see cref="StatMath"/> and are NaN when the level is not in it.
/// </summary>
public sealed record PlayerStatsChanged(
    long Sequence, DateTime TimeUtc,
    uint EntityId, uint ClassJobId, byte Level, bool IsLevelSynced,
    int Strength, int Dexterity, int Vitality, int Intelligence, int Mind, int Piety,
    int AttackPower, int AttackMagicPotency, int HealingMagicPotency,
    int CriticalHit, int DirectHit, int Determination, int SkillSpeed, int SpellSpeed, int Tenacity,
    double CritRate, double CritMultiplier, double DirectHitRate, double DeterminationMultiplier) : CombatEvent(Sequence, TimeUtc);

/// <summary>Party combat state changed (local Condition.InCombat or any party member's InCombat flag).</summary>
public sealed record CombatStateChanged(
    long Sequence, DateTime TimeUtc, bool InCombat) : CombatEvent(Sequence, TimeUtc);

public enum DutySignal : byte { Started, Wiped, Recommenced, Completed }

/// <summary>Duty lifecycle signal (IDutyState).</summary>
public sealed record DutyStateChanged(
    long Sequence, DateTime TimeUtc, DutySignal Signal) : CombatEvent(Sequence, TimeUtc);

/// <summary>Zone change; ends any running encounter.</summary>
public sealed record TerritoryChanged(
    long Sequence, DateTime TimeUtc, uint TerritoryId, uint ContentFinderConditionId, string DutyName) : CombatEvent(Sequence, TimeUtc) {
    /// <summary>A PvP match zone (Crystalline Conflict, Frontline, Rival Wings; not the Wolves' Den lobby).</summary>
    public bool IsPvP { get; init; }
}

public enum EncounterEndReason : byte { OutOfCombat, Wipe, Cleared, ZoneChange, Reset, Disposed }

/// <summary>Emitted by the encounter manager (not the hooks) when an encounter starts.</summary>
public sealed record EncounterStarted(
    long Sequence, DateTime TimeUtc, int EncounterId, string DutyName) : CombatEvent(Sequence, TimeUtc);

/// <summary>Emitted by the encounter manager when an encounter ends.</summary>
public sealed record EncounterEnded(
    long Sequence, DateTime TimeUtc, int EncounterId, EncounterEndReason Reason) : CombatEvent(Sequence, TimeUtc);
