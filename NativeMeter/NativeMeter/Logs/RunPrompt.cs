using System;

namespace NativeMeter.Logs;

/// <summary>What the small window over the game asks.</summary>
public enum RunQuestion { None, GoLive, Analysis, Upload }

/// <summary>What happens on going into a raid or trial: ask, go live by itself where FFLogs ranks and leave the rest alone, or nothing.</summary>
public enum LiveLogs { Ask, HighEnd, Never }

/// <summary>What <see cref="RunPrompt"/> goes by, each frame.</summary>
/// <param name="Territory">The duty the player is in, or 0 outside of one, and in one nobody uploads.</param>
/// <param name="Busy">In combat, in a cutscene or between two places: no time for a question.</param>
/// <param name="LogGrows">A log is being written.</param>
/// <param name="Live">This run goes up already.</param>
/// <param name="WalkedIn">
/// The player was seen coming in from somewhere else. Not so when the plugin, or the game, came up with them inside: then
/// nobody knows how far the run is, and "go live?" after the boss has died is no question.
/// </param>
/// <param name="CanLog">None is, but the meter begins one when a run is to go live.</param>
/// <param name="GoesLive">This duty goes live without a question.</param>
/// <param name="HasAnalysis">What the player did in the run that has just ended has been worked out.</param>
public readonly record struct RunMoment(uint Territory, bool InCombat, bool Busy, bool LogGrows, bool Live, bool AskLive, bool AskUpload, bool WalkedIn = true,
    bool CanLog = false, bool GoesLive = false, bool AskAnalysis = false, bool HasAnalysis = false);

/// <summary>
/// When to ask whether a run is to go up: going in, before the first pull, and coming out, if it wasn't live; and coming out,
/// before that, whether the player wants to read how they did. Each once a run, never without what it is about, and never in
/// the way of a fight. A question nobody answers goes away by itself.
/// </summary>
public sealed class RunPrompt {
    public static readonly TimeSpan Stays = TimeSpan.FromSeconds(30);
    /// <summary>The last pull ends with the player's leaving, and is worked out a moment after that.</summary>
    private static readonly TimeSpan AnalysisComesIn = TimeSpan.FromSeconds(4);

    private uint territory;
    private bool wasInCombat, asked, analysed, starts, wasLive, hadLog;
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
            (starts, analysed) = (false, true);
            if (m.Territory != 0) {
                (Territory, Since, Pulls) = (m.Territory, now, 0);
                (asked, wasLive, hadLog, wasInCombat) = (!m.WalkedIn, false, false, false);
                left = default;
            } else {
                (left, Until) = (now, now);
                asked = wasLive || !hadLog || Pulls == 0;
                analysed = Pulls == 0;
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
            var over = now - shownSince > Stays || m.InCombat || Question switch {
                RunQuestion.GoLive => !m.AskLive || m.Live,
                RunQuestion.Analysis => !m.AskAnalysis,
                _ => !m.AskUpload,
            };
            if (over) Question = RunQuestion.None;
            return;
        }
        if (m.Busy || m.InCombat) return;

        if (territory != 0) {
            // After the first pull it is too late: what happened is in the log, and leaving asks about all of it.
            if (asked || m.Live || Pulls > 0 || !(m.LogGrows || m.CanLog)) return;
            if (m.GoesLive) asked = starts = true;
            else if (m.AskLive) Ask(RunQuestion.GoLive, now);
        } else if (left != default) {
            if (!analysed && m.AskAnalysis) {
                if (m.HasAnalysis) {
                    analysed = true;
                    (Question, shownSince) = (RunQuestion.Analysis, now);
                    return;
                }
                if (now - left < AnalysisComesIn) return;
            }
            analysed = true;
            if (!asked && m.AskUpload) Ask(RunQuestion.Upload, now);
        }
    }

    /// <summary>True once, when this run is to go live and nobody has to be asked.</summary>
    public bool TakeStart() {
        var now = starts;
        starts = false;
        return now;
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
