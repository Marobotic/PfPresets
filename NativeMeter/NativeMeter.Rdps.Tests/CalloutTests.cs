using System.Text;
using NativeMeter.Callouts;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>Dancing Mad callouts: a minute of a real pull (names changed) must give what cactbot's own overlay gives.</summary>
public class CalloutTests {
    private static CalloutEngine Loaded(long now = 0) {
        var engine = new CalloutEngine(File.ReadAllText("Fixtures/cactbot-settings.json"), [CalloutEngine.DancingMad]);
        engine.Zone(CalloutEngine.ZoneId, now);
        engine.Party([new PartyMember("10000001", "Test Player", 75, 3, true)], now);
        engine.Player("Test Player", 3, now);
        return engine;
    }

    [Fact]
    public void MatchesCactbotOnARealPull() {
        using var engine = Loaded();
        foreach (var l in File.ReadLines("Fixtures/dmu-p1.txt")) {
            var tab = l.IndexOf('\t');
            engine.Line(l[(tab + 1)..], long.Parse(l[..tab]));
        }
        engine.Advance(60_000);
        var fired = new List<Callout>();
        engine.Drain(fired);
        var actual = fired.Select(c => $"{c.AtMs}\t{c.Kind.ToString().ToLowerInvariant()}\t{c.DurationMs}\t{c.TriggerId}\t{c.Text}");
        Assert.Equal(File.ReadAllLines("Fixtures/dmu-p1.expected.txt"), actual);
    }

    [Fact]
    public void KeepsTheUsersStrategies() {
        using var engine = Loaded();
        Assert.Contains("\"forsaken\":\"kroxy-rinon\"", engine.Info());
        Assert.Contains("\"triggers\":148", engine.Info());
        Assert.Equal(string.Empty, engine.Messages());
    }

    [Fact]
    public void AWipeCancelsWhatWasStillPending() {
        using var engine = Loaded();
        engine.Combat(true, 0);
        engine.Line("26|0|13D6||5.00|E0000000||10000001|Test Player|00|||", 1000);
        engine.Line("26|0|13D6||5.00|E0000000||10000002|Alpha Tank|00|||", 1000);
        Assert.True(engine.NextDueMs > 1000);
        engine.Line("33|0|800375D2|4000000F|00|00|00|00|", 1050);
        Assert.Equal(-1, engine.NextDueMs);
    }

    /// <summary>The way the game capture goes: nothing but the log's lines into the sink, on another thread than the triggers'.</summary>
    [Fact]
    public void MatchesCactbotWithNothingButTheLogsLines() {
        long now = 0;
        var fired = new List<Callout>();
        using (var worker = new CalloutWorker(File.ReadAllText("Fixtures/cactbot-settings.json"), [CalloutEngine.DancingMad], CalloutEngine.ZoneId, (_, ex) => Assert.Null(ex), () => now)) {
            void Line(string l) => ((ILogLineSink)worker).Line(Encoding.UTF8.GetBytes(l), int.Parse(l[..l.IndexOf('|')]), DateTime.UtcNow);
            foreach (var l in (string[])["01|0|553|Dancing Mad|", "02|0|10000001|Test Player|", "03|0|10000001|Test Player|03|64|0000|4B|Malboro|0|0|1|1|10000|10000|||0|0|0|0|", "11|0|1|10000001|"]) Line(l);
            foreach (var l in File.ReadLines("Fixtures/dmu-p1.txt")) {
                var tab = l.IndexOf('\t');
                Volatile.Write(ref now, long.Parse(l[..tab]));
                Line(l[(tab + 1)..]);
            }
            Volatile.Write(ref now, 60_000);
            using var done = new ManualResetEventSlim();
            worker.Post((_, _) => { });
            worker.Post((_, _) => done.Set()); // what the one before it fired is out by now
            Assert.True(done.Wait(60_000));
            while (worker.TryTake(out var c)) fired.Add(c);
        }
        Assert.Equal(File.ReadAllLines("Fixtures/dmu-p1.expected.txt"), fired.Select(c => $"{c.AtMs}\t{c.Kind.ToString().ToLowerInvariant()}\t{c.DurationMs}\t{c.TriggerId}\t{c.Text}"));
    }

    /// <summary>Lines that come faster than the triggers read them end them, with a reason, before they fill the memory.</summary>
    [Fact]
    public void TheWorkerStopsWhenTooMuchIsWaiting() {
        var logged = new List<string>();
        using var busy = new ManualResetEventSlim();
        using var go = new ManualResetEventSlim();
        using var worker = new CalloutWorker("{}", [], 1, (message, _) => { lock (logged) logged.Add(message); });
        worker.Post((_, _) => { busy.Set(); go.Wait(); });
        Assert.True(busy.Wait(20_000));
        for (var i = 0; i < 50_000; i++) worker.Post((_, _) => { });
        Assert.Null(worker.Failure);
        for (var i = 0; i < 1_000; i++) worker.Post((_, _) => { });
        Assert.Equal("they can't keep up with the fight", worker.Failure);
        go.Set();
        Assert.True(worker.Ended.Wait(20_000));
        Assert.Equal("they can't keep up with the fight", worker.Failure);
        Assert.Contains("50000", Assert.Single(logged));
    }

    [Fact]
    public void TheWorkerFiresDelayedCalloutsByItself() {
        using var worker = new CalloutWorker("{}", [CalloutEngine.DancingMad], CalloutEngine.ZoneId, (_, ex) => Assert.Null(ex));
        worker.Post((e, at) => e.Player("Test Player", 3, at));
        Assert.True(SpinWait.SpinUntil(() => worker.Ready, 20_000));
        worker.Line("35|0|40000001|Graven Image|10000001|Test Player|0000|0000|002D|10000001|000F|0000|"u8, 35, DateTime.UtcNow); // called after 0.1 s
        worker.Line("20|0|40000001|Kefka|C622||40000001|Kefka|4.700|100.00|100.00|0.00|0.00|"u8, 20, DateTime.UtcNow);
        Callout? got = null;
        Assert.True(SpinWait.SpinUntil(() => worker.TryTake(out got!), 5_000));
        Assert.Equal("big AoE!", got!.Text, ignoreCase: true);
    }
}
