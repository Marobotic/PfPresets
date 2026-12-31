using System.Collections.Generic;

namespace NativeMeter.Analysis;

public enum SpeedStat : byte { None, SkillSpeed, SpellSpeed }

/// <summary>What the game says of an action. Times in milliseconds and before any speed.</summary>
/// <param name="OnGcd">It starts the global cooldown: that is the action's own cooldown group (58), or its additional one.</param>
/// <param name="Recast">How long the global cooldown is after it: 2500 for nearly all, also for one that has a longer cooldown of its own. 0 when it isn't on it.</param>
/// <param name="Speed">Which stat shortens it: spells spell speed, weaponskills skill speed.</param>
public sealed record ActionFact(uint Id, string Name, uint IconId, bool OnGcd, int Cast, int Recast, SpeedStat Speed, bool IsAutoAttack) {
    private const uint Gcd = 58; // a cooldown group
    private const uint AutoAttack = 1, Spell = 2, Weaponskill = 3; // rows of ActionCategory

    /// <summary>
    /// Whose global cooldown is another one than the Action sheet says, by real logs: it only has an action's own cooldown there,
    /// or the one it had before a status changed it.
    /// </summary>
    private static readonly Dictionary<uint, int> Recasts = new() {
        [24290] = 1000,                                 // Eukrasia
        [2259] = 500, [2261] = 500, [2263] = 500,       // Ten, Chi, Jin
        [24395] = 1500, [24396] = 1500, [24397] = 1500, // Void, Cross and Grim Reaping
        [7410] = 1500, [36978] = 1500, [16497] = 1500,  // Heat Blast, Blazing Shot, Auto Crossbow
        [34620] = 3000, [34623] = 3000,                 // Vicewinder, Vicepit
        [15997] = 1500, [15998] = 1500,                 // Standard and Technical Step
        [15999] = 1000, [16000] = 1000, [16001] = 1000, [16002] = 1000, // the steps themselves
        [16003] = 1500, [16191] = 1500, [16192] = 1500, // Standard Finish
        [16004] = 1500, [16193] = 1500, [16194] = 1500, [16195] = 1500, [16196] = 1500, // Technical Finish
        [23288] = 2500, [34581] = 2500,                 // Phantom Flurry, Apokalypsis: nothing else can be used either
        // Limit breaks: how long nothing else can be done, after xivanalysis.
        [197] = 1_930, // Shield Wall
        [198] = 3_860, [199] = 3_860, [4240] = 3_860, [4241] = 3_860, [17105] = 3_860, // Stronghold, Last Bastion, Land Waker, Dark Force, Gunmetal Soul
        [206] = 4_100, // Healing Wind
        [4238] = 5_100, [203] = 5_100, // Big Shot, Skyshard
        [200] = 5_860, // Braver
        [4239] = 6_100, // Desperado
        [201] = 6_860, // Bladedance
        [207] = 7_130, // Breath of the Earth
        [204] = 8_100, // Starstorm
        [202] = 8_200, [4242] = 8_200, [4243] = 8_200, [7861] = 8_200, [24858] = 8_200, [34866] = 8_200, [4244] = 8_200, [4245] = 8_200, [17106] = 8_200, // Final Heaven, Dragonsong Dive, Chimatsuri, Doom of the Living, the End, World-swallower, Sagittarius Arrow, Satellite Beam, Crimson Lotus
        [208] = 10_100, [4247] = 10_100, [4248] = 10_100, [24859] = 10_100, // Pulse of Life, Angel Feathers, Astral Stasis, Techne Makre
        [205] = 12_600, [4246] = 12_600, [7862] = 12_600, [34867] = 12_600, // Meteor, Teraflare, Vermilion Scourge, Chromatic Fantasy
    };

    /// <summary>From a row of the Action sheet, whose times are in tenths of a second.</summary>
    public static ActionFact Of(uint id, string name, uint icon, uint category, uint cooldownGroup, uint additionalGroup, int cast100, int recast100) {
        // One with a cooldown of its own that starts the global one as well doesn't say how long that is. It is the usual one.
        var recast = Recasts.TryGetValue(id, out var known) ? known
            : cooldownGroup == Gcd ? recast100 * 100
            : additionalGroup == Gcd ? Casting.BaseGcd : 0;
        return new ActionFact(id, name, icon, recast > 0, cast100 * 100, recast,
            category switch { Spell => SpeedStat.SpellSpeed, Weaponskill => SpeedStat.SkillSpeed, _ => SpeedStat.None }, category == AutoAttack);
    }
}

/// <param name="StopsActing">Whoever has it can do nothing (the sheet's LockActions or LockControl): a stun, for one.</param>
public sealed record StatusFact(uint Id, string Name, uint IconId, bool StopsActing);

/// <summary>What the analysis has to know of the game. Asked from the log's thread, so the answers must not need the game's own.</summary>
public interface IGameFacts {
    ActionFact? Action(uint id);
    StatusFact? Status(uint id);

    /// <summary>What speed is worth at a level: the stat without any gear and the divisor (the ParamGrow sheet's BaseSpeed and LevelModifier). Null when not known.</summary>
    (int Base, int Divisor)? Speed(int level);
}
