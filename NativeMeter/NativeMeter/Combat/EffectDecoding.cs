namespace NativeMeter.Combat;

/// <summary>
/// Effect type byte of an ActionEffect entry (ActionEffectHandler.Effect.Type).
/// Values from the cactbot LogGuide "Effect Types" section (rightmost byte of the flags).
/// </summary>
public enum EffectType : byte {
    Nothing = 0x00,
    Miss = 0x01,
    FullResist = 0x02,
    Damage = 0x03,
    Heal = 0x04,
    BlockedDamage = 0x05,
    ParriedDamage = 0x06,
    Invulnerable = 0x07,
    NoEffectText = 0x08,
    MpLoss = 0x0A,
    MpGain = 0x0B,
    StatusOnTarget = 0x0E,
    StatusOnSource = 0x0F,
    StatusRemoved = 0x10,
    StatusNoEffect = 0x14,
    Aggro = 0x18,
    /// <summary>Marker: the next damage effect is reflected damage.</summary>
    ReflectMarker = 0x1D,
    InstantDeath = 0x33,
}

/// <summary>
/// Raw 8-byte effect, mirroring ActionEffectHandler.Effect so decoding stays testable without the game.
/// ACT's "flags" dword = Type | Param0&lt;&lt;8 | Param1&lt;&lt;16 | Param2&lt;&lt;24;
/// "damage" dword = Param3 | Param4&lt;&lt;8 | Value&lt;&lt;16.
/// </summary>
public readonly record struct RawEffect(byte Type, byte Param0, byte Param1, byte Param2, byte Param3, byte Param4, ushort Value);

/// <summary>Pure decoding rules for one effect.</summary>
public static class EffectDecoding {
    // Damage severity (Param0) and heal severity (Param1).
    private const byte CritBit = 0x20;
    private const byte DirectHitBit = 0x40;
    // Param4 bits (byte 1 of the damage dword).
    private const byte BigValueBit = 0x40;   // 0x4000: "a lot" of damage, Param3 is the high byte
    private const byte NoDamageBit = 0x01;   // 0x0100: hallowed / no damage
    private const byte OnSourceBit = 0x80;   // 0x8000: effect lands on the caster (self-heal, self-status)

    public static bool IsDamage(byte type) =>
        type is (byte)EffectType.Damage or (byte)EffectType.BlockedDamage or (byte)EffectType.ParriedDamage;

    /// <summary>Full amount: Value, plus Param3 as the third byte when the big-value bit is set.</summary>
    public static long Amount(in RawEffect e) {
        long amount = e.Value;
        if ((e.Param4 & BigValueBit) != 0) amount += (long)e.Param3 << 16;
        return amount;
    }

    /// <summary>Crit/DH/block/parry/no-damage flags of a damage effect (auto flags are added elsewhere).</summary>
    public static HitFlags DamageFlags(in RawEffect e) {
        var flags = HitFlags.None;
        if ((e.Param0 & CritBit) != 0) flags |= HitFlags.Critical;
        if ((e.Param0 & DirectHitBit) != 0) flags |= HitFlags.DirectHit;
        if (e.Type == (byte)EffectType.BlockedDamage) flags |= HitFlags.Blocked;
        if (e.Type == (byte)EffectType.ParriedDamage) flags |= HitFlags.Parried;
        if ((e.Param4 & NoDamageBit) != 0) flags |= HitFlags.NoDamage;
        return flags;
    }

    public static bool IsCriticalHeal(in RawEffect e) => (e.Param1 & CritBit) != 0;

    /// <summary>Param2 as signed: combo/positional bonus %, or the block/parry reduction (negative).</summary>
    public static sbyte BonusPercent(in RawEffect e) => unchecked((sbyte)e.Param2);

    /// <summary>The effect lands on the caster instead of the listed target (e.g. Bloodbath's heal). From LogGuide examples; unverified in game.</summary>
    public static bool LandsOnSource(in RawEffect e) => (e.Param4 & OnSourceBit) != 0;
}

/// <summary>What a DoT or HoT tick says. The status is 0 when it is one sum for every effect on the target.</summary>
public readonly record struct TickData(PeriodicKind Kind, uint StatusId, uint Amount, uint SourceId, uint DamageType);

/// <summary>
/// The actor controls that are ticks. The server sends them in two forms, and the game handles both with one function:
/// category 23 says in its second argument whether it is damage or healing; 1540 is always healing and 1541 always damage,
/// and there everything after the status moves up by one.
/// </summary>
public static class TickDecoding {
    private const uint Either = 23, Healing = 1540, Damage = 1541;

    public static TickData? Decode(uint category, uint arg1, uint arg2, uint arg3, uint arg4, uint arg5) => category switch {
        Either when arg2 is (uint)PeriodicKind.Dot or (uint)PeriodicKind.Hot => new((PeriodicKind)arg2, arg1, arg3, arg4, arg5),
        Healing => new(PeriodicKind.Hot, arg1, arg2, arg3, arg4),
        Damage => new(PeriodicKind.Dot, arg1, arg2, arg3, arg4),
        _ => null,
    };
}

/// <summary>
/// Stat → rate formulas (community-documented FFXIV formulas). Level modifiers are only filled in
/// for the levels below; other levels give NaN.
/// </summary>
public static class StatMath {
    private readonly record struct LevelMod(int Main, int Sub, int Div);

    private static LevelMod? Mod(byte level) => level switch {
        100 => new LevelMod(440, 420, 2780),
        90 => new LevelMod(390, 400, 1900),
        80 => new LevelMod(340, 380, 1300),
        70 => new LevelMod(292, 364, 900),
        _ => null,
    };

    public static double CritRate(int crit, byte level) =>
        Mod(level) is { } m ? System.Math.Floor(200.0 * (crit - m.Sub) / m.Div + 50) / 1000.0 : double.NaN;

    public static double CritMultiplier(int crit, byte level) =>
        Mod(level) is { } m ? System.Math.Floor(200.0 * (crit - m.Sub) / m.Div + 1400) / 1000.0 : double.NaN;

    public static double DirectHitRate(int dh, byte level) =>
        Mod(level) is { } m ? System.Math.Floor(550.0 * (dh - m.Sub) / m.Div) / 1000.0 : double.NaN;

    public static double DeterminationMultiplier(int det, byte level) =>
        Mod(level) is { } m ? 1.0 + System.Math.Floor(140.0 * (det - m.Main) / m.Div) / 1000.0 : double.NaN;
}
