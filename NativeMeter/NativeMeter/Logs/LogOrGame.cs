using System;

namespace NativeMeter.Logs;

/// <summary>
/// Decides, every frame, whether the numbers come from the log or from the game itself. It changes between two fights
/// only, so none is counted by both or cut in two. The one exception is a log that stops in the middle of a fight:
/// then the meter goes on with that same fight.
/// </summary>
public sealed class LogOrGame {
    /// <summary>After a fight, until its last lines are sure to have been written and read. They must not start another.</summary>
    private static readonly TimeSpan Settle = TimeSpan.FromSeconds(5);

    /// <summary>In a fight a log grows many times a second.</summary>
    private static readonly TimeSpan Quiet = TimeSpan.FromSeconds(5);

    /// <summary>ACT needs an update after most patches, and until then its log goes on without anything anybody does.</summary>
    private static readonly TimeSpan NoActions = TimeSpan.FromSeconds(15);

    private bool wasFighting;
    private DateTime fightSince, lastFight, uselessSince;

    public bool UsesLog { get; private set; }

    /// <param name="wanted">The player's setting.</param>
    /// <param name="fighting">The game says so, or the meter has a fight running.</param>
    /// <param name="log">When the log being written last grew, and when an action was last read from it. Null without one.</param>
    /// <returns><see cref="UsesLog"/>.</returns>
    public bool Decide(DateTime now, bool wanted, bool fighting, (DateTime Grew, DateTime Acted)? log) {
        if (fighting) {
            if (!wasFighting) fightSince = now;
            lastFight = now;
        }
        wasFighting = fighting;

        if (!UsesLog) {
            UsesLog = wanted && !fighting && now - lastFight >= Settle && log is { } l && l.Acted >= uselessSince;
        } else if (!fighting) {
            UsesLog = wanted && log is not null;
        } else if (log is not { } l) {
            UsesLog = false; // closed; the next one is as good as any
        } else if (now - (l.Grew > fightSince ? l.Grew : fightSince) > Quiet || (now - fightSince > NoActions && l.Acted < fightSince)) {
            UsesLog = false;
            uselessSince = now; // until it has actions again, or every fight would lose its start to it
        }
        return UsesLog;
    }
}
