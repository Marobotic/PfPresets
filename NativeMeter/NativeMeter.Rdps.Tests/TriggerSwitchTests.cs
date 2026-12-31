using System.Text.Json.Nodes;
using NativeMeter.Callouts;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>A switch for every trigger: how it is saved, what it silences, and what the settings page lists and finds.</summary>
public class TriggerSwitchTests {
    private const string General = TriggerList.General;
    private const string Silenced = "DMU P1 Mystery Magic Ice and Fire";

    private static void InFolder(Action<string> test) {
        var folder = Directory.CreateTempSubdirectory("switches").FullName;
        try {
            test(Path.Combine(folder, "PfPresets"));
        } finally {
            Directory.Delete(folder, true);
        }
    }

    private static string[] AllOf(string set) => [.. TriggerSets.Names.Result[set].Select(t => t.Id)];

    [Fact]
    public void OffAndOnAgainKeepsWhatElseIsSavedForATrigger() => InFolder(config => {
        var settings = CalloutSettings.Load(config);
        settings.Cactbot = JsonNode.Parse("""{"TriggerSetConfig":{"x":{"y":"z"}},"triggers":{"A":{"OutputStrings":{"text":"mine"},"Duration":7}}}""")!.AsObject();
        var before = settings.Cactbot.ToJsonString();
        var read = settings.Cactbot; // whoever holds it keeps what they had

        settings.SwitchTriggers(["A", "B"], false);
        Assert.Equal(["A", "B"], settings.OffTriggers().Order());
        Assert.Equal("disabled", settings.Cactbot["triggers"]!["A"]!["Output"]!.GetValue<string>());
        Assert.Equal("mine", settings.Cactbot["triggers"]!["A"]!["OutputStrings"]!["text"]!.GetValue<string>());
        Assert.Equal(before, read.ToJsonString());
        settings.Save();
        Assert.Equal(["A", "B"], CalloutSettings.Load(config).OffTriggers().Order());

        settings.SwitchTriggers(["A", "B"], true);
        Assert.Empty(settings.OffTriggers());
        Assert.Equal(before, settings.Cactbot.ToJsonString()); // and nothing is left of B, which had nothing else
    });

    [Fact]
    public void ADutySwitchedOnIsOnWhateverWasImported() => InFolder(config => {
        var settings = CalloutSettings.Load(config);
        settings.Cactbot = JsonNode.Parse("""{"triggerSets":{"X":{"Output":"disabled","Duration":3},"Y":{"Output":"disabled"}}}""")!.AsObject();
        settings.SwitchSet("X", true);
        Assert.Equal(["X"], settings.Sets);
        Assert.Equal("""{"triggerSets":{"X":{"Duration":3},"Y":{"Output":"disabled"}}}""", settings.Cactbot.ToJsonString());
        settings.SwitchSet("X", false);
        Assert.Empty(settings.Sets);
    });

    [Fact]
    public void TheFirstTankActionTurnsItsSetOnWithTheOthersOffAndTheLastTurnsItOff() => InFolder(config => {
        var settings = CalloutSettings.Load(config);
        var all = TriggerList.GeneralTriggers;
        settings.SwitchInSet(General, ["General Shirk"], true, all);
        Assert.Equal([General], settings.Sets);
        Assert.Equal(all.Where(id => id != "General Shirk").Order(), settings.OffTriggers().Order());
        settings.SwitchInSet(General, ["General Provoke", "General Frog Legs"], true, all);
        Assert.DoesNotContain("General Provoke", settings.OffTriggers());
        Assert.DoesNotContain("General Shirk", settings.OffTriggers());
        settings.SwitchInSet(General, ["General Shirk"], false, all);
        Assert.Equal([General], settings.Sets);
        settings.SwitchInSet(General, ["General Provoke", "General Frog Legs"], false, all);
        Assert.Empty(settings.Sets);
    });

    private static IEnumerable<string> Replayed(string settings, Action<CalloutEngine, long>? before = null) {
        using var engine = new CalloutEngine(settings, [CalloutEngine.DancingMad]);
        engine.Zone(CalloutEngine.ZoneId, 0);
        engine.Party([new PartyMember("10000001", "Test Player", 75, 3, true)], 0);
        engine.Player("Test Player", 3, 0);
        foreach (var l in File.ReadLines("Fixtures/dmu-p1.txt")) {
            var tab = l.IndexOf('\t');
            var at = long.Parse(l[..tab]);
            before?.Invoke(engine, at);
            engine.Line(l[(tab + 1)..], at);
        }
        engine.Advance(60_000);
        var fired = new List<Callout>();
        engine.Drain(fired);
        return fired.Select(c => $"{c.AtMs}\t{c.Kind.ToString().ToLowerInvariant()}\t{c.DurationMs}\t{c.TriggerId}\t{c.Text}");
    }

    [Fact]
    public void ATriggerSwitchedOffIsSilentAndItsNeighboursAreNot() => InFolder(config => {
        var settings = CalloutSettings.Load(config);
        settings.Cactbot = JsonNode.Parse(File.ReadAllText("Fixtures/cactbot-settings.json"))!.AsObject();
        var all = File.ReadAllLines("Fixtures/dmu-p1.expected.txt");
        var without = all.Where(l => !l.Contains(Silenced)).ToArray();
        Assert.Equal(all.Length - 1, without.Length);
        settings.SwitchTriggers([Silenced], false);
        Assert.Equal(without, Replayed(settings.Cactbot.ToJsonString()));
        settings.SwitchTriggers([Silenced], true);
        Assert.Equal(all, Replayed(settings.Cactbot.ToJsonString())); // the custom texts are still there
    });

    /// <summary>Switched while the fight goes on: told to the running triggers, which keep what they have collected.</summary>
    [Fact]
    public void ASwitchCountsAtOnceInAFightThatIsOn() => InFolder(config => {
        var settings = CalloutSettings.Load(config);
        settings.Cactbot = JsonNode.Parse(File.ReadAllText("Fixtures/cactbot-settings.json"))!.AsObject();
        var on = settings.Cactbot.ToJsonString();
        settings.SwitchTriggers([Silenced], false);
        var off = settings.Cactbot.ToJsonString();
        var all = File.ReadAllLines("Fixtures/dmu-p1.expected.txt");
        var at = long.Parse(all.Single(l => l.Contains(Silenced)).Split('\t')[0]);

        IEnumerable<string> Switched(string first, string then, long when) {
            var done = false;
            return Replayed(first, (engine, now) => {
                if (done || now < when) return;
                done = true;
                engine.Switches(then);
            });
        }
        Assert.Equal(all.Where(l => !l.Contains(Silenced)), Switched(on, off, at - 1));
        Assert.Equal(all, Switched(off, on, at - 1));
        Assert.Equal(all, Switched(on, off, at + 1)); // what it said before stays said
    });

    /// <summary>A line of an action a tank used on the boss, as the game writes it.</summary>
    private static string Used(string action) => $"21|0|10000001|Test Player|{action}|Action|40000001|Boss|{new string('|', 32)}1.00|50.00|0.00|0.00|{new string('|', 10)}";

    private static readonly string[] TankLines = [
        Used("1D6D"), Used("1D71"), Used("2B"), Used("1E"), Used("3F18"), Used("E36"),
        "26|0|32B|Walking Dead|10.00|10000001|Test Player|10000001|Test Player|00|1000|1000|",
    ];

    [Fact]
    public void WithOnlyProvokeOnTheOtherTankActionsSayNothing() => InFolder(config => {
        var settings = CalloutSettings.Load(config);
        settings.SwitchInSet(General, TriggerList.TankActions[0].Triggers, true, TriggerList.GeneralTriggers);
        using var engine = new CalloutEngine(settings.Cactbot.ToJsonString(), settings.Sets);
        engine.Zone(177, 0);
        engine.Party([new PartyMember("10000001", "Test Player", 75, 19, true)], 0);
        engine.Player("Test Player", 19, 0);
        List<string> Say(long at) {
            foreach (var line in TankLines) engine.Line(line, at);
            var fired = new List<Callout>();
            engine.Drain(fired);
            return [.. fired.Select(c => c.TriggerId)];
        }
        Assert.Equal(["General Provoke"], Say(1000));
        // All of them on: each line says its own, so none was silent above for a wrong line.
        foreach (var (_, ids) in TriggerList.TankActions) settings.SwitchInSet(General, ids, true, TriggerList.GeneralTriggers);
        engine.Switches(settings.Cactbot.ToJsonString());
        Assert.Equal(TriggerList.TankActions.Select(a => a.Triggers[0]), Say(5000));
    });

    [Fact]
    public void AnEditIsSavedAsCactbotDoesAndLeavesTheRestAlone() => InFolder(config => {
        var settings = CalloutSettings.Load(config);
        settings.Cactbot = JsonNode.Parse("""{"triggers":{"A":{"Output":"disabled","OutputStrings":{"one":"mine","blank":""}}}}""")!.AsObject();
        var before = settings.Cactbot.ToJsonString();
        Assert.Equal(("mine", null, null), (settings.TextOf("A", "one"), settings.TextOf("A", "blank"), settings.TextOf("B", "one")));
        Assert.True(settings.IsEdited("A"));

        settings.SetText("A", "two", "${player} runs");
        settings.SetSeconds("A", 7);
        settings.SetText("B", "one", "x");
        settings.SetOption("Duty", "strategy", "clockwise");
        settings.SetOption("Duty", "uptime", true);
        settings.Save();
        settings = CalloutSettings.Load(config);
        Assert.Equal(("mine", "${player} runs", 7d), (settings.TextOf("A", "one"), settings.TextOf("A", "two"), settings.SecondsOf("A")));
        Assert.Equal("""{"Duty":{"strategy":"clockwise","uptime":true}}""", settings.Cactbot["TriggerSetConfig"]!.ToJsonString());

        settings.SetText("A", "two", " ");
        settings.SetSeconds("A", null);
        settings.SetText("B", "one", null);
        settings.SetOption("Duty", "strategy", null);
        settings.SetOption("Duty", "uptime", null);
        settings.Cactbot.Remove("TriggerSetConfig"); // empty by now
        Assert.Equal(before, settings.Cactbot.ToJsonString());

        settings.ResetEdit("A");
        Assert.False(settings.IsEdited("A"));
        Assert.Contains("A", settings.OffTriggers()); // its switch is another thing
    });

    /// <summary>The player's own text and time, from the start, written while the triggers run, and taken back.</summary>
    [Fact]
    public void WhatAPlayerWritesIsWhatItSaysAtOnce() => InFolder(config => {
        var settings = CalloutSettings.Load(config);
        settings.SwitchInSet(General, ["General Provoke"], true, TriggerList.GeneralTriggers);
        settings.SetText("General Provoke", "text", "${player} has it");
        using var engine = new CalloutEngine(settings.Cactbot.ToJsonString(), settings.Sets);
        engine.Zone(177, 0);
        engine.Party([new PartyMember("10000001", "Test Player", 75, 19, true)], 0);
        engine.Player("Test Player", 19, 0);
        Callout Say(long at) {
            engine.Line(Used("1D6D"), at);
            var fired = new List<Callout>();
            engine.Drain(fired);
            return Assert.Single(fired);
        }
        var normal = Say(1000);
        Assert.Equal("Test has it", normal.Text);
        settings.SetText("General Provoke", "text", "Voke ${player}!");
        settings.SetSeconds("General Provoke", 11);
        engine.Switches(settings.Cactbot.ToJsonString());
        var mine = Say(5000);
        Assert.Equal(("Voke Test!", 11_000), (mine.Text, mine.DurationMs));
        settings.ResetEdit("General Provoke");
        engine.Switches(settings.Cactbot.ToJsonString());
        var again = Say(9000);
        Assert.Equal(("Provoke: Test", normal.DurationMs), (again.Text, again.DurationMs));
    });

    [Fact]
    public void NearlyEveryTriggerHasItsTextsToEdit() {
        var (names, texts) = (TriggerSets.Names.Result, TriggerSets.Texts.Result);
        Assert.Equal(names.Keys.Order(), texts.Keys.Order());
        Assert.InRange(names.Sum(set => set.Value.Count(t => !(texts[set.Key].Triggers.GetValueOrDefault(t.Id)?.Texts.Count > 0))), 0, 5);
        Assert.Equal("Provoke: ${player}", texts[General].Triggers["General Provoke"].Texts["text"]);
        // Everything somebody could have edited in cactbot has its field here: these are Maro's.
        var saved = JsonNode.Parse(File.ReadAllText("Fixtures/cactbot-settings.json"))!;
        var dancing = texts["DancingMadUltimate"];
        foreach (var (trigger, edit) in saved["triggers"]!.AsObject())
            foreach (var (key, _) in edit!["OutputStrings"]!.AsObject()) Assert.Contains(key, dancing.Triggers[trigger].Texts.Keys);
        foreach (var (option, chosen) in saved["TriggerSetConfig"]!["DancingMadUltimate"]!.AsObject())
            Assert.Contains(dancing.Options.Single(o => o.Id == option).Choices!, c => c[1].ToString() == chosen!.ToString());
    }

    [Fact]
    public void EveryTriggerThatShowsTextIsListedByName() {
        var names = TriggerSets.Names.Result;
        Assert.Equal(TriggerSets.All.Select(s => s.Id).Order(), names.Keys.Order());
        Assert.All(TriggerSets.All, set => {
            var listed = names[set.Id];
            Assert.InRange(listed.Length, 0, set.Triggers + set.TimelineTriggers);
            Assert.Equal(listed.Length, listed.Select(t => t.Id).Distinct().Count());
            Assert.All(listed, t => Assert.False(string.IsNullOrWhiteSpace(t.Name)));
        });
        Assert.True(names.Values.Sum(t => t.Length) > 7000);
        // Ready Check only makes a sound. A new general trigger of cactbot's shows up here: it needs a place on the page.
        Assert.Equal(TriggerList.GeneralTriggers.Order(), AllOf(General).Order());
        Assert.Contains(TriggerList.FallingAsleep, names[General]);
        var buster = names["AacLightHeavyweightM1Savage"].Single(t => t.Id == "R1S Biscuit Maker");
        Assert.Equal(("Biscuit Maker", (CalloutKind?)null, "tankbuster"), (buster.Name, buster.Kind, buster.Topic));
    }

    [Fact]
    public void SearchFindsTriggersByNameAndTopic() {
        var names = TriggerSets.Names.Result;
        TriggerName[] In(string set, string search) => TriggerList.All.Single(s => s.Id == set).Hits(names[set], search);
        Assert.Equal(["Provoke"], In(General, "provoke").Select(t => t.Name));
        Assert.Contains(In("AacLightHeavyweightM1Savage", "tankbuster"), t => t.Id == "R1S Biscuit Maker"); // by what it is about
        Assert.NotEmpty(In("DancingMadUltimate", "dancing wave")); // one word the duty's, one the trigger's
        Assert.Empty(In("DancingMadUltimate", "savage wave"));
        Assert.Empty(In("DancingMadUltimate", "dancing mad")); // the duty's words alone find the duty, not triggers
        Assert.Empty(In("DancingMadUltimate", "wa"));
        Assert.True(TriggerList.All.Count(s => s.Hits(names[s.Id], "stack").Length > 0) > 100);
    }
}
