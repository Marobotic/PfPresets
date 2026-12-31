using System;

namespace NativeMeter.Logs;

/// <summary>
/// What the log says about who wrote it, all of it in this one place. Everything else in the log is as IINACT writes it;
/// this names us. FFLogs reads who a log is from, and these go up now: they must not say they are somebody else's.
/// </summary>
public static class LogIdentity {
    /// <summary>The number in the file's name.</summary>
    public static readonly Version FileVersion = new(3, 0, 3, 7);

    public const string Version = "This is PF Analysis, in the format of FFXIV_ACT_Plugin 3.0.3.7";

    public static string Settings(string language) =>
        $"Selected Language ID: {language}, Disable Damage Shield: False, Disable Combine Pets: False, Parse Filter: None, DoTCrits: False, RealDoTs: False";

    public static string Source(int process) =>
        $"Selected Process ID: {process}, Dump All Network Data: False, Disable Combat Log: False, Region: Global";

    public static string Process(int process, string gameVersion) =>
        $"Detected Process ID: {process}, Client Mode: FFXIV_64, IsAdmin: False, Game Version: {gameVersion}";

    /// <summary>The line types beyond ACT's own, with the names and versions OverlayPlugin registers them under.</summary>
    public static readonly (uint Type, string Name, uint Version)[] ExtraLines = [
        (256, "OverlayPlugin", 1), (257, "MapEffect", 1), (258, "FateDirector", 1), (259, "CEDirector", 1), (260, "InCombat", 1), (261, "CombatantMemory", 1),
        (262, "RSVData", 1), (263, "ActorCastExtra", 1), (264, "AbilityExtra", 1), (265, "ContentFinderSettings", 1), (266, "NpcYell", 1), (267, "BattleTalk2", 1),
        (268, "Countdown", 1), (269, "CountdownCancel", 1), (270, "ActorMove", 1), (271, "ActorSetPos", 1), (272, "NpcSpawnExtra", 1), (273, "ActorControlExtra", 1),
        (274, "ActorControlSelfExtra", 1),
    ];
}
