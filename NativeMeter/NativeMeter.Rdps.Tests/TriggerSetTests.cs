using System.Collections.Concurrent;
using System.Reflection;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using NativeMeter.Callouts;
using NativeMeter.Logs;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>All of cactbot's trigger sets: every one loads, and only what the player turned on runs, and only in its zone.</summary>
public class TriggerSetTests {
    private const uint Inn = 177;
    private const string General = "CactbotGeneral";

    private static uint ZoneOf(string set) => TriggerSets.All.Single(s => s.Id == set).ZoneIds[0];

    private static CalloutEngine Entered(uint zone, string settings, params string[] on) {
        var engine = new CalloutEngine(settings, on);
        engine.Zone(zone, 0);
        engine.Party([new PartyMember("10000001", "Test Player", 75, 19, true)], 0);
        engine.Player("Test Player", 19, 0);
        return engine;
    }

    private static List<Callout> Fired(CalloutEngine engine) {
        var fired = new List<Callout>();
        engine.Drain(fired);
        return fired;
    }

    [Fact]
    public void EverySetLoadsWithoutAWord() {
        var wrong = new ConcurrentBag<string>();
        Parallel.ForEach(TriggerSets.All, new ParallelOptions { MaxDegreeOfParallelism = 6 }, set => {
            try {
                using var engine = Entered(set.ZoneIds.FirstOrDefault(Inn), "{}", set.Id);
                using var info = JsonDocument.Parse(engine.Info());
                var triggers = info.RootElement.GetProperty("triggers").GetInt32();
                if (triggers != set.Triggers || engine.Messages().Length > 0) wrong.Add($"{set.Id}: {triggers} of {set.Triggers} triggers. {engine.Messages()}");
            } catch (Exception ex) {
                wrong.Add($"{set.Id}: {ex.Message}");
            }
        });
        Assert.Empty(wrong);
        Assert.True(TriggerSets.All.Count > 400);
    }

    [Fact]
    public void NothingRunsThatWasNotTurnedOn() {
        using var engine = Entered(CalloutEngine.ZoneId, "{}");
        Assert.Empty(engine.Loaded);
        Assert.False(engine.Ready);
        engine.Line("33|0|800375D2|4000000F|00|00|00|00|", 10);
        Assert.Equal(-1, engine.NextDueMs);
        Assert.Empty(Fired(engine));
    }

    [Fact]
    public void AZonesSetsComeAndGoAndTheGeneralOnesStay() {
        using var engine = Entered(CalloutEngine.ZoneId, "{}", General, CalloutEngine.DancingMad);
        Assert.Equal([General, CalloutEngine.DancingMad], engine.Loaded.Select(s => s.Id));
        engine.Zone(Inn, 1000);
        Assert.Equal([General], engine.Loaded.Select(s => s.Id));
        Assert.Contains("\"me\":\"Test Player\"", engine.Info()); // the new zone still knows who is playing
        engine.Zone(CalloutEngine.ZoneId, 2000);
        Assert.Contains("\"triggers\":158", engine.Info());
    }

    /// <summary>Tank busters in Titan (Extreme) come from the timeline, which starts with the fight.</summary>
    [Fact]
    public void TimelineTriggersRunWithoutATimeline() {
        using var engine = Entered(ZoneOf("TheNavelExtreme"), "{}", "TheNavelExtreme");
        engine.Combat(true, 1000);
        engine.Line("260|2026-12-24T19:53:36.1430000-05:00|1|1|1|1|0123456789abcdef", 1000);
        engine.Advance(30_000);
        var first = Fired(engine)[0];
        Assert.Equal("TitanEx Mountain Buster", first.TriggerId);
        Assert.InRange(first.AtMs, 16_000, 23_300);
        engine.Combat(false, 30_000);
        Assert.Equal(-1, engine.NextDueMs); // the timeline has stopped
    }

    [Fact]
    public void TheOptionsOfEverySetCount() {
        var line = "260|2026-12-24T19:53:36.1430000-05:00|1|1|1|1|0123456789abcdef";
        List<Callout> With(string settings) {
            using var engine = Entered(ZoneOf("TheNavelExtreme"), settings, "TheNavelExtreme");
            engine.Combat(true, 1000);
            engine.Line(line, 1000);
            engine.Advance(30_000);
            return Fired(engine);
        }
        Assert.Empty(With("""{"triggerSets":{"TheNavelExtreme":{"Output":"disabled"}}}"""));
        Assert.DoesNotContain(With("""{"triggers":{"TitanEx Mountain Buster":{"Output":"disabled"}}}"""), c => c.TriggerId == "TitanEx Mountain Buster");
        // The config page saves numbers as they were typed.
        Assert.Equal(7000, With("""{"triggers":{"TitanEx Mountain Buster":{"Duration":"7"}}}""")[0].DurationMs);
    }

    /// <summary>Quasar Setup throws when Sophia's copies stand where it doesn't know them.</summary>
    [Fact]
    public void ATriggerThatThrowsIsToldOnceAMinuteAndTheOthersCarryOn() {
        using var engine = Entered(ZoneOf("ContainmentBayP1T6Extreme"), "{}", "ContainmentBayP1T6Extreme");
        var failed = new List<string>();
        engine.TriggerFailed = (id, error) => failed.Add($"{id}: {error.Split('\n')[0]}");
        void Quasar(long at) => engine.Line($"21|0|40000001|Sophia|19A8||E0000000||{new string('|', 32)}1.00|50.00|0.00|0.00|{new string('|', 10)}", at);
        Quasar(1000);
        Quasar(10_000);
        Assert.StartsWith("SophiaEX Quasar Setup: ", Assert.Single(failed));
        engine.Line("20|0|40000001|Sophia|19B0||40000001|Sophia|3.000|0.00|0.00|0.00|0.00|", 11_000);
        Assert.Equal("SophiaEX Thunder 2", Assert.Single(Fired(engine)).TriggerId);
        Quasar(70_000);
        Assert.Equal(2, failed.Count);
    }

    /// <summary>The same trigger, with an error that never gets done being made.</summary>
    [Theory]
    [InlineData("while (true);")]
    [InlineData("for (let i = 0; ; i++) { const twice = i * 2; }")]
    [InlineData("const again = () => { [1, 2, 3].forEach((x) => x); }; do { again(); } while (true);")]
    public void ATriggerThatNeverEndsIsAnErrorAndTheOthersCarryOn(string forever) {
        using var engine = new CalloutEngine("{}", ["ContainmentBayP1T6Extreme"]) { Limit = TimeSpan.FromSeconds(0.3) };
        engine.Zone(ZoneOf("ContainmentBayP1T6Extreme"), 0);
        engine.Player("Test Player", 19, 0);
        var script = typeof(CalloutEngine).GetField("script", BindingFlags.NonPublic | BindingFlags.Instance)!.GetValue(engine)!;
        ((Jint.Engine)script.GetType().GetField("Js")!.GetValue(script)!).Execute(
            $"Object.setPrototypeOf(__shared['resources/not_reached'].UnreachableCode, function () {{ {forever} }});");
        var failed = new List<string>();
        engine.TriggerFailed = (id, error) => failed.Add($"{id}: {error.Split('\n')[0]}");
        engine.Line($"21|0|40000001|Sophia|19A8||E0000000||{new string('|', 32)}1.00|50.00|0.00|0.00|{new string('|', 10)}", 1000);
        Assert.StartsWith("SophiaEX Quasar Setup: Error: took longer than ", Assert.Single(failed));
        engine.Line("20|0|40000001|Sophia|19B0||40000001|Sophia|3.000|0.00|0.00|0.00|0.00|", 11_000);
        Assert.Equal("SophiaEX Thunder 2", Assert.Single(Fired(engine)).TriggerId);
    }

    /// <summary>The limit is for one line, not for all of them together, nor for the time between them.</summary>
    [Fact]
    public void AnEveningIsLongerThanTheLimitOfOneLine() {
        using var engine = new CalloutEngine("{}", ["TheNavelExtreme"]) { Limit = TimeSpan.FromSeconds(0.2) };
        engine.Zone(ZoneOf("TheNavelExtreme"), 0);
        engine.Player("Test Player", 19, 0);
        var failed = new List<string>();
        engine.TriggerFailed = (id, error) => failed.Add($"{id}: {error}");
        engine.Combat(true, 1000);
        Thread.Sleep(500);
        engine.Line("260|2026-12-24T19:53:36.1430000-05:00|1|1|1|1|0123456789abcdef", 1000);
        for (var at = 2_000; at <= 30_000; at += 1_000) {
            engine.Advance(at);
            Thread.Sleep(20);
        }
        Assert.Empty(failed);
        Assert.Contains(Fired(engine), c => c.TriggerId == "TitanEx Mountain Buster");
    }

    /// <summary>What the settings page offers: a set whose every type of line the game capture writes.</summary>
    [Fact]
    public void EverySetCanRunOnTheLinesThereAre() {
        Assert.Empty(TriggerSets.All.SelectMany(s => s.Needs).Except(LineBuilder.Types));
        Assert.Empty(CalloutEngine.LineTypesOf([]).Except(LineBuilder.Types));
        Assert.All(TriggerSets.All.Where(s => s.Events.Contains("getCombatants")), s => Assert.Empty(new[] { 24, 38, 39 }.Except(s.Needs)));
    }

    /// <summary>The zone, the player with their HP, the party and the fight: what OverlayPlugin tells beside the log.</summary>
    [Fact]
    public void WhatIsNotALineComesFromTheLogToo() {
        using var engine = new CalloutEngine("{}", [General]);
        string[] log = [
            "01|t|B1|Limsa Lominsa|h", "02|t|10000001|Test Player|h", "03|t|10000001|Test Player|13|64|0000|4B|Malboro|0|0|900|1000|10000|10000|||0|0|0|0|h",
            "11|t|2|10000001|10000002|h", "260|t|0|1|1|1|h",
        ];
        foreach (var l in log[..2]) engine.Line(l, 0);
        Assert.False(engine.Ready);
        foreach (var l in log[2..]) engine.Line(l, 0);
        Assert.True(engine.Ready);
        Assert.Equal(177u, engine.CurrentZone);
        Assert.Contains("\"me\":\"Test Player\",\"job\":\"PLD\"", engine.Info());
        engine.Line("12|t|21|1|1|1|1|1|1|1|1|1|1|1|1|1|1|1|0|h", 0);
        Assert.Contains("\"job\":\"WAR\"", engine.Info());
    }

    [Fact]
    public void WhoIsWhereComesFromTheLog() {
        var who = new Combatants();
        who.Line(3, "03|t|40000001|Suparna|00|46|0000|00||1645|8723|100|200|10000|10000|||100.04|92.75|-0.00|-1.50|0123456789abcdef");
        who.Line(271, "271|t|40000001|1.5705|00|00|119.5000|100.0000|0.0000|0123456789abcdef");
        who.Line(261, "261|t|Change|40000001|BNpcID|2213|CastDurationMax|NaN|ModelStatus|16384|0123456789abcdef");
        var suparna = JsonNode.Parse(who.Answer("""{"call":"getCombatants","ids":[1073741825]}"""))!["combatants"]!.AsArray().Single()!;
        Assert.Equal((119.5, 100, 1.5705), (suparna["PosX"]!.GetValue<double>(), suparna["PosY"]!.GetValue<double>(), suparna["Heading"]!.GetValue<double>()));
        Assert.Equal((1645, 0x2213, 16384), (suparna["BNpcNameID"]!.GetValue<double>(), suparna["BNpcID"]!.GetValue<double>(), suparna["ModelStatus"]!.GetValue<double>()));
        Assert.Contains("Suparna", who.Answer("""{"call":"getCombatants","names":["suparna"]}"""));
        who.Line(4, "04|t|40000001|Suparna|00|46|0000|00||1645|8723|100|200|10000|10000|||119.50|100.00|0.00|1.57|0123456789abcdef");
        Assert.Equal("""{"combatants":[]}""", who.Answer("""{"call":"getCombatants"}"""));
    }

    [Fact]
    public void TheWorkerTakesTheLogLineByLine() {
        using var worker = new CalloutWorker("{}", [CalloutEngine.DancingMad], Inn, (_, ex) => Assert.Null(ex));
        worker.Zone(CalloutEngine.ZoneId);
        worker.Post((e, at) => e.Player("Test Player", 19, at));
        ILogLineSink sink = worker;
        var line = "20|2026-12-24T19:53:36.1430000-05:00|40000001|Kefka|C622|Ultima|40000001|Kefka|4.700|100.00|100.00|0.00|0.00|0123456789abcdef";
        sink.Line(Encoding.UTF8.GetBytes(line), 20, DateTime.UtcNow);
        Callout? got = null;
        Assert.True(SpinWait.SpinUntil(() => worker.TryTake(out got!), 20_000));
        Assert.Equal("big AoE!", got!.Text, ignoreCase: true);
    }

    [Theory]
    [InlineData("""{"enabled":true,"cactbot":{}}""", CalloutEngine.DancingMad)] // from before there was a list
    [InlineData("""{"enabled":false,"cactbot":{}}""")]
    [InlineData("""{"enabled":true,"sets":[],"cactbot":{}}""")]
    [InlineData(null)]
    public void OnlyWhoHadDancingMadOnKeepsIt(string? saved, params string[] on) {
        var folder = Directory.CreateTempSubdirectory("callouts").FullName;
        var config = Path.Combine(folder, "PfPresets");
        try {
            Directory.CreateDirectory(config);
            if (saved is not null) File.WriteAllText(Path.Combine(config, "callouts.json"), saved);
            Assert.Equal(on, CalloutSettings.Load(config).Sets);
            Assert.Equal(on, CalloutSettings.Load(config).Sets); // and it is saved
        } finally {
            Directory.Delete(folder, true);
        }
    }

    [Fact]
    public void TheImportTakesEveryFightsOptions() {
        var folder = Directory.CreateTempSubdirectory("callouts").FullName;
        try {
            Directory.CreateDirectory(Path.Combine(folder, "IINACT"));
            File.WriteAllText(Path.Combine(folder, "IINACT", "RainbowMage.OverlayPlugin.config.json"), """
                {"EventSourceConfigs":{"CactbotESConfig":{"OverlayData":{"options":{"raidboss":{
                "TriggerSetConfig":{"DancingMadUltimate":{"boa":"lb3"},"TheOmegaProtocolUltimate":{"x":"y"}},
                "triggerSets":{"Everkeep":{"Output":"disabled"}},
                "triggers":{"TitanEx Tumult":{"Output":"disabled"}},"Debug":true}}}}}}
                """);
            var settings = CalloutSettings.Load(Path.Combine(folder, "PfPresets"));
            Assert.Equal("y", settings.Cactbot["TriggerSetConfig"]!["TheOmegaProtocolUltimate"]!["x"]!.GetValue<string>());
            Assert.NotNull(settings.Cactbot["triggerSets"]!["Everkeep"]);
            Assert.NotNull(settings.Cactbot["triggers"]!["TitanEx Tumult"]);
            Assert.Empty(settings.Sets); // options only; nothing gets turned on
        } finally {
            Directory.Delete(folder, true);
        }
    }
}
