using NativeMeter.Data;
using NativeMeter.Logs;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>Which battles are one run, and when the small window asks about it.</summary>
public sealed class FightRunsTests {
    private static readonly DateTime Eight = new(2026, 12, 25, 20, 0, 0, DateTimeKind.Utc);

    private static HistoryEntry Battle(double minute, string result = "Wiped", uint duty = 1094, string character = "Me", DutyCategory category = DutyCategory.Raids, double seconds = 60) => new() {
        Id = $"{minute}", StartUtc = Eight.AddMinutes(minute), DurationSeconds = seconds, Title = $"Duty {duty}", Kind = BattleKind.Party,
        Result = result, Character = character, ContentId = duty, Category = category, ImageId = duty + 1,
    };

    [Fact]
    public void PullsInOneDutyAreOneRunTheNewestFirst() {
        var runs = FightRuns.From([Battle(0), Battle(5, seconds: 400), Battle(15), Battle(30, duty: 7), Battle(40, "Cleared", 7), Battle(45, duty: 7)]);
        Assert.Equal([1, 2, 3], runs.Select(r => r.Pulls.Count)); // after a clear the same duty is another run
        Assert.Equal(["45", "30", "0"], runs.Select(r => r.Pulls[0].Record));
        Assert.Equal((1, false, 1095u), (runs[2].Best, runs[2].Cleared, runs[2].ImageId)); // the longest pull
        Assert.Equal((1, true), (runs[1].Best, runs[1].Cleared));
        Assert.Equal((Eight, Eight.AddMinutes(16)), (runs[2].StartUtc, runs[2].EndUtc));
    }

    /// <summary>Three bosses in one duty: the first two are kills, and the run goes on until the duty says it is done.</summary>
    [Fact]
    public void ABossKilledOnTheWayDoesNotEndTheRun() {
        var run = Assert.Single(FightRuns.From([Battle(0), Battle(5, "Killed"), Battle(15, "Killed"), Battle(25, "Cleared")]));
        Assert.Equal((4, true), (run.Pulls.Count, run.Cleared));
        Assert.False(Assert.Single(FightRuns.From([Battle(0), Battle(5, "Killed")])).Cleared); // they left after the first boss
    }

    [Fact]
    public void ALongPauseOrAnotherCharacterIsAnotherRunAndTheOpenWorldAndPvpAreNone() {
        Assert.Equal(2, FightRuns.From([Battle(0), Battle(40)]).Count);
        Assert.Equal(2, FightRuns.From([Battle(0), Battle(5, character: "Alt")]).Count);
        Assert.Empty(FightRuns.From([Battle(0, duty: 0), Battle(1, category: DutyCategory.Pvp)]));
    }

    private static readonly RunMoment Inside = new(1327, false, false, true, false, true, true), Outside = Inside with { Territory = 0 };

    private static RunPrompt After(params (double Second, RunMoment Moment)[] steps) {
        var prompt = new RunPrompt();
        foreach (var (second, moment) in steps) prompt.Update(Eight.AddSeconds(second), moment);
        return prompt;
    }

    /// <summary>The banner has one slot. A question behind a clear's line waits there, and has all of its time when it comes.</summary>
    [Fact]
    public void AQuestionsTimeBeginsWhenItIsSeen() {
        var prompt = After((0, Outside), (1, Inside));
        Assert.Equal(RunQuestion.GoLive, prompt.Question);
        for (var second = 2; second <= 20; second++) {
            prompt.NotYetSeen(Eight.AddSeconds(second));
            prompt.Update(Eight.AddSeconds(second), Inside);
        }
        Assert.Equal(1f, prompt.Left(Eight.AddSeconds(20)));
        prompt.Update(Eight.AddSeconds(45), Inside); // 25 seconds after it was seen
        Assert.Equal(RunQuestion.GoLive, prompt.Question);
        prompt.Update(Eight.AddSeconds(51), Inside);
        Assert.Equal(RunQuestion.None, prompt.Question);

        // With nothing asked there is nothing to hold back.
        prompt.NotYetSeen(Eight.AddSeconds(60));
        Assert.Equal(RunQuestion.None, prompt.Question);
    }

    [Fact]
    public void ItAsksGoingInAndComingOut() {
        var prompt = After((0, Outside), (1, Inside with { Busy = true }));
        Assert.Equal(RunQuestion.None, prompt.Question); // still loading
        prompt.Update(Eight.AddSeconds(5), Inside);
        Assert.Equal(RunQuestion.GoLive, prompt.Question);
        prompt.Answer();
        prompt.Update(Eight.AddSeconds(6), Inside);
        Assert.Equal(RunQuestion.None, prompt.Question); // once is enough

        foreach (var (second, fighting) in new[] { (10, true), (11, true), (12, false), (20, true), (30, false) }) prompt.Update(Eight.AddSeconds(second), Inside with { InCombat = fighting });
        prompt.Update(Eight.AddSeconds(40), Outside with { Busy = true });
        Assert.Equal(RunQuestion.None, prompt.Question);
        prompt.Update(Eight.AddSeconds(45), Outside);
        Assert.Equal((RunQuestion.Upload, 1327u, 2, Eight.AddSeconds(1), Eight.AddSeconds(40)), (prompt.Question, prompt.Territory, prompt.Pulls, prompt.Since, prompt.Until));
        Assert.InRange(prompt.Left(Eight.AddSeconds(60)), 0.49f, 0.51f);
        prompt.Update(Eight.AddSeconds(76), Outside);
        Assert.Equal(RunQuestion.None, prompt.Question); // nobody answered
        prompt.Update(Eight.AddSeconds(80), Outside);
        Assert.Equal(RunQuestion.None, prompt.Question);
    }

    /// <summary>Without ACT the meter writes the log, as soon as somebody says yes.</summary>
    [Fact]
    public void ItAsksWithoutALogWhenTheMeterCanWriteOne() {
        Assert.Equal(RunQuestion.GoLive, After((0, Outside), (1, Inside with { LogGrows = false, CanLog = true })).Question);
    }

    [Fact]
    public void AHighEndDutyGoesLiveByItselfOnceAndNothingIsAsked() {
        var always = Inside with { AskLive = false, GoesLive = true };
        var prompt = After((0, Outside), (1, always with { Busy = true }));
        Assert.False(prompt.TakeStart()); // still loading
        prompt.Update(Eight.AddSeconds(2), always);
        Assert.Equal(RunQuestion.None, prompt.Question);
        Assert.True(prompt.TakeStart());
        prompt.Update(Eight.AddSeconds(3), always); // it failed, say: not again and again
        Assert.False(prompt.TakeStart());

        Assert.False(After((0, Outside), (1, Inside with { AskLive = false })).TakeStart()); // any other duty is left alone
        Assert.False(After((0, always with { WalkedIn = false }), (1, always with { WalkedIn = false })).TakeStart());
        Assert.False(After((0, always), (1, Outside)).TakeStart()); // and has left before anybody took it up
    }

    [Fact]
    public void TheAnalysisComesBeforeTheUploadAndWaitsAMomentToBeReady() {
        var outside = Outside with { AskAnalysis = true };
        RunPrompt Left(params (double, RunMoment)[] after) => After([(0, Inside), (1, Inside with { InCombat = true }), (9, Inside), .. after]);

        var prompt = Left((10, outside), (11, outside));
        Assert.Equal(RunQuestion.None, prompt.Question);
        prompt.Update(Eight.AddSeconds(12), outside with { HasAnalysis = true });
        Assert.Equal((RunQuestion.Analysis, 1327u), (prompt.Question, prompt.Territory));
        prompt.Answer();
        prompt.Update(Eight.AddSeconds(13), outside with { HasAnalysis = true });
        Assert.Equal(RunQuestion.Upload, prompt.Question);
        prompt.Answer();
        prompt.Update(Eight.AddSeconds(14), outside with { HasAnalysis = true });
        Assert.Equal(RunQuestion.None, prompt.Question);

        Assert.Equal(RunQuestion.Upload, Left((10, outside), (15, outside)).Question); // there is none
        Assert.Equal(RunQuestion.Upload, Left((10, Outside with { HasAnalysis = true })).Question); // nobody wants it
        // A run that was live has nothing to upload, and can be read about all the same.
        var live = After((0, Inside with { Live = true }), (1, Inside with { Live = true, InCombat = true }), (9, Inside with { Live = true }), (10, outside with { HasAnalysis = true }));
        Assert.Equal(RunQuestion.Analysis, live.Question);
        live.Answer();
        live.Update(Eight.AddSeconds(11), outside with { HasAnalysis = true });
        Assert.Equal(RunQuestion.None, live.Question);
        Assert.Equal(RunQuestion.None, After((0, Inside), (10, outside with { HasAnalysis = true })).Question); // nobody pulled
    }

    [Fact]
    public void ItNeverAsksInAFightNorWithoutALogNorWhenTurnedOff() {
        Assert.Equal(RunQuestion.None, After((0, Inside), (1, Inside with { InCombat = true })).Question); // goes away as the pull starts
        Assert.Equal(RunQuestion.None, After((0, Inside with { InCombat = true }), (9, Inside)).Question); // came in late
        Assert.Equal(RunQuestion.None, After((0, Inside with { LogGrows = false })).Question);
        Assert.Equal(RunQuestion.GoLive, After((0, Inside with { LogGrows = false }), (9, Inside)).Question); // ACT was started late
        Assert.Equal(RunQuestion.None, After((0, Inside with { AskLive = false })).Question);

        // The plugin came up with the player inside, after the boss had died for all it knows: no "go live?".
        var late = Inside with { WalkedIn = false };
        Assert.Equal(RunQuestion.None, After((0, late), (5, late)).Question);
        Assert.Equal(RunQuestion.Upload, After((0, late), (1, late with { InCombat = true }), (9, late), (10, Outside), (11, Outside)).Question); // what it saw of it can still go up
        Assert.Equal(RunQuestion.GoLive, After((0, late), (10, Outside), (20, Inside)).Question); // the next one they walk into

        RunPrompt Left(RunMoment inside, RunMoment outside) => After((0, inside), (1, inside with { InCombat = true }), (9, inside), (10, outside), (11, outside));
        Assert.Equal(RunQuestion.Upload, Left(Inside, Outside).Question);
        Assert.Equal(RunQuestion.None, Left(Inside with { Live = true }, Outside).Question); // is up already
        Assert.Equal(RunQuestion.None, Left(Inside with { LogGrows = false }, Outside).Question);
        Assert.Equal(RunQuestion.None, Left(Inside, Outside with { AskUpload = false }).Question);
        Assert.Equal(RunQuestion.None, After((0, Inside), (10, Outside), (11, Outside)).Question); // nobody pulled
        Assert.Equal(RunQuestion.GoLive, After((0, Inside), (1, Inside with { InCombat = true }), (9, Inside), (10, Outside), (11, Inside with { Territory = 9 })).Question); // straight into the next
    }
}
