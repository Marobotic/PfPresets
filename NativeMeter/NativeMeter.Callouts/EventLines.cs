using System.Globalization;

namespace NativeMeter.Callouts;

/// <summary>
/// Writes game events in the network-log form cactbot's triggers read. Only the fields the triggers of the sets that
/// can run on <see cref="Types"/> use are filled in; the rest stay empty.
/// </summary>
public static class EventLines {
    public const uint NoTarget = 0xE0000000;

    /// <summary>
    /// The types of log line the game capture writes: the one place that decides which trigger sets can run. Not 33: of
    /// those there are only the two that end a fight.
    /// </summary>
    public static readonly IReadOnlySet<int> Types = new HashSet<int> { 3, 20, 21, 22, 26, 27, 30, 35, 261, 264, 271, 272, 273 };

    private static string T => DateTime.UtcNow.ToString("O", CultureInfo.InvariantCulture);

    public static string Cast(uint source, string sourceName, uint action, uint target, string targetName, float castTime,
        float x, float y, float height, float heading) =>
        Inv($"20|{T}|{source:X8}|{sourceName}|{action:X}||{target:X8}|{targetName}|{castTime:F3}|{x:F2}|{y:F2}|{height:F2}|{heading:F2}|");

    /// <param name="area">True when the action can hit several targets (line type 22, one line per target).</param>
    public static string Ability(bool area, uint source, string sourceName, uint action, uint target, string targetName,
        float x, float y, float height, float heading) =>
        Inv($"{(area ? 22 : 21)}|{T}|{source:X8}|{sourceName}|{action:X}||{target:X8}|{targetName}|{AbilityNumbers}{x:F2}|{y:F2}|{height:F2}|{heading:F2}|{AbilityTail}");

    public static string AbilityExtra(uint source, uint action, uint sequence, float heading, uint animationTarget) =>
        Inv($"264|{T}|{source:X8}|{action:X4}|{sequence:X8}|0||||{heading:F3}|{animationTarget:X8}|");

    public static string SetPosition(uint id, float heading, float x, float y, float height) =>
        Inv($"271|{T}|{id:X8}|{heading:F4}|00|00|{x:F4}|{y:F4}|{height:F4}|");

    public static string HeadMarker(uint target, string targetName, uint marker, uint data) =>
        Inv($"27|{T}|{target:X8}|{targetName}|0000|0000|{marker:X4}|{data:X8}|0000|0000|");

    public static string Tether(uint source, string sourceName, uint target, string targetName, uint tether) =>
        Inv($"35|{T}|{source:X8}|{sourceName}|{target:X8}|{targetName}|0000|0000|{tether:X4}|{target:X8}|000F|0000|");

    public static string ActorControl(uint id, uint category, uint p1, uint p2, uint p3, uint p4) =>
        Inv($"273|{T}|{id:X8}|{category:X4}|{p1:X}|{p2:X}|{p3:X}|{p4:X}|");

    /// <param name="duration">Seconds; 0 means permanent, which the log writes as 9999.</param>
    public static string StatusGained(uint status, float duration, uint source, string sourceName, uint target, string targetName, uint count) =>
        Inv($"26|{T}|{status:X}||{(duration == 0 ? 9999 : duration):F2}|{source:X8}|{sourceName}|{target:X8}|{targetName}|{count:X2}|||");

    public static string StatusLost(uint status, uint source, string sourceName, uint target, string targetName, uint count) =>
        Inv($"30|{T}|{status:X}||0.00|{source:X8}|{sourceName}|{target:X8}|{targetName}|{count:X2}|||");

    /// <summary>A combatant came into being ("Black Hole").</summary>
    public static string Added(uint id, string name, uint job, uint level, uint nameId, uint baseId, float x, float y, float height, float heading) =>
        Inv($"03|{T}|{id:X8}|{name}|{job:X2}|{level:X}|0000|00||{nameId}|{baseId}|0|0|0|0|||{x:F2}|{y:F2}|{height:F2}|{heading:F2}|");

    /// <summary>An event object came into being (crystals, trines).</summary>
    public static string ObjectAdded(uint id, uint baseId, float x, float y) =>
        Inv($"261|{T}|Add|{id:X8}|BNpcID|{baseId:X}|PosX|{x:F4}|PosY|{y:F4}|");

    public static string SpawnExtra(uint id, uint tetherTarget, uint tether, uint animationState) =>
        Inv($"272|{T}|{id:X8}|{tetherTarget:X8}|{tether:X4}|{animationState:X2}|");

    public static string Director(uint instance, uint command) =>
        Inv($"33|{T}|{instance:X8}|{command:X8}|00|00|00|00|");

    /// <summary>Same formulas as the game client.</summary>
    public static float Heading(ushort rotation) => (float)(rotation * 0.009587526 * 0.0099999998 - Math.PI);

    // What the hit did and how both sides are doing, before the place of who did it, and the rest after it.
    private static readonly string AbilityNumbers = new('|', 32), AbilityTail = new('|', 10);
    private static string Inv(FormattableString s) => s.ToString(CultureInfo.InvariantCulture);
}
