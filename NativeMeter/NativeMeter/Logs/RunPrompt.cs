using System;

namespace NativeMeter.Logs;

/// <summary>What the small window over the game asks.</summary>
public enum RunQuestion { None, GoLive, Upload }

/// <summary>What <see cref="RunPrompt"/> goes by, each frame.</summary>
/// <param name="Territory">The duty the player is in, or 0 outside of one, and in one nobody uploads.</param>
/// <param name="Busy">In combat, in a cutscene or between two places: no time for a question.</param>
/// <param name="LogGrows">ACT or IINACT is writing a log.</param>
/// <param name="Live">This run goes up already.</param>
/// <param name="WalkedIn">
/// The player was seen coming in from somewhere else. Not so when the plugin, or the game, came up with them inside: then
/// nobody knows how far the run is, and "go live?" after the boss has died is no question.
/// </param>
public readonly record struct RunMoment(uint Territory, bool InCombat, bool Busy, bool LogGrows, bool Live, bool AskLive, bool AskUpload, bool WalkedIn = true);

/// <summary>
/// When to ask whether a run is to go up: going in, before the first pull, and coming out, if it wasn't live. Each once a
/// run, never without a log, and never in the way of a fight. A question nobody answers goes away by itself.
/// </summary>
public sealed class RunPrompt {
    public static readonly TimeSpan Stays = TimeSpan.FromSeconds(30);

    private uint territory;
    private bool wasInCombat, asked, wasLive, hadLog;
    private DateTime shownSince, left;

    public RunQuestion Question { get; private set; }

    /// <summary>The run the question is about, or that is going on: where, since when, how many pulls so far.</summary>
    public uint Territory { get; private set; }
    public DateTime Since { get; private set; }
    public DateTime Until { get; private set; }
    public int Pulls { get; private set; }

    /// <summary>How much of its time a question has left, 1 to 0.</summary>
    public float Left(DateTime now) => (float)Math.Clamp(1 - (now - shownSince) / Stays, 0, 1);

    public void Update(DateTime now, RunMoment m) {
        if (m.Territory != territory) {
            // One that was still waiting to be asked about the last run is about that one no longer.
            Question = RunQuestion.None;
            if (m.Territory != 0) {
                (Territory, Since, Pulls) = (m.Territory, now, 0);
                (asked, wasLive, hadLog, wasInCombat) = (!m.WalkedIn, false, false, false);
                left = default;
            } else {
                (left, Until) = (now, now);
                asked = wasLive || !hadLog || Pulls == 0;
            }
            territory = m.Territory;
        }

        if (territory != 0) {
            wasLive = m.Live; // one that failed is asked about again
            hadLog |= m.LogGrows;
            if (m.InCombat && !wasInCombat) Pulls++;
            wasInCombat = m.InCombat;
        }

        if (Question != RunQuestion.None) {
            var over = now - shownSince > Stays || m.InCombat || (Question == RunQuestion.GoLive ? !m.AskLive || m.Live : !m.AskUpload);
            if (over) Question = RunQuestion.None;
            return;
        }
        if (asked || m.Busy || m.InCombat) return;

        if (territory != 0) {
            // After the first pull it is too late: what happened is in the log, and leaving asks about all of it.
            if (m.AskLive && m.LogGrows && !m.Live && Pulls == 0) Ask(RunQuestion.GoLive, now);
        } else if (left != default) {
            if (m.AskUpload) Ask(RunQuestion.Upload, now);
        }
    }

    /// <summary>It has been answered, whatever the answer was.</summary>
    public void Answer() => Question = RunQuestion.None;

    /// <summary>It couldn't be shown yet, something else has the place it shows in. Its time begins when it is seen.</summary>
    public void NotYetSeen(DateTime now) {
        if (Question != RunQuestion.None) shownSince = now;
    }

    private void Ask(RunQuestion question, DateTime now) {
        (Question, shownSince) = (question, now);
        asked = true;
    }
}
