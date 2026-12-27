using System.Collections.Immutable;
using NativeMeter.Combat;
using NativeMeter.Data;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>Builds event streams for <see cref="EncounterManager"/> tests.</summary>
internal sealed class Feed {
    private long seq;
    private DateTime now = new(2026, 12, 15, 20, 0, 0, DateTimeKind.Utc);
    public EncounterManager Manager { get; }

    public Feed(EncounterManager? manager = null) => Manager = manager ?? new EncounterManager(() => ++seq);

    public DateTime Now => now;
    public void Advance(double seconds) => now = now.AddSeconds(seconds);

    public void Send(CombatEvent e) => Manager.Process(e);

    public void Zone(uint territory, string duty = "Test Duty", bool pvp = false) =>
        Send(new TerritoryChanged(++seq, now, territory, 0, duty) { IsPvP = pvp });

    public void Seen(uint id, string name, CombatantKind kind, bool party = false, uint owner = 0, int team = 0, int group = 0) =>
        Send(new CombatantSeen(++seq, now, id, owner == 0 ? id : owner, name, kind, 19, 100, 0, false, party, 100000) { Team = team, Group = group });

    public void Combat(bool on) => Send(new CombatStateChanged(++seq, now, on));

    public void Hit(uint source, uint target, long amount, HitFlags flags = HitFlags.None, uint action = 1, uint owner = 0) =>
        Send(new DamageDone(++seq, now, source, owner == 0 ? source : owner, target, action, ActionKind.Action, (uint)seq, amount, flags, 0, []));

    public void Dot(uint owner, uint target, long amount) =>
        Send(new PeriodicTick(++seq, now, target, owner, owner, 0, PeriodicKind.Dot, amount, 0, 0, 0, 0, []));

    public void Heal(uint source, uint target, long amount) =>
        Send(new HealDone(++seq, now, source, source, target, 2, ActionKind.Action, (uint)seq, amount, false, 0, 0));

    public void Die(uint target, uint killer = 0) => Send(new Death(++seq, now, target, killer));

    public void Duty(DutySignal s) => Send(new DutyStateChanged(++seq, now, s));

    public void Tick() => Manager.Tick(now);

    public EncounterSummary Current => Manager.SnapshotCurrent(now) ?? throw new InvalidOperationException("no encounter");
}

/// <summary>PvE behaviour of the encounter splitter (written before the PvP/alliance work, so it must not change).</summary>
public class EncounterPveTests {
    private static Feed Party() {
        var f = new Feed();
        f.Zone(1, "Raid");
        f.Seen(1, "Tank", CombatantKind.Player, party: true);
        f.Seen(2, "Healer", CombatantKind.Player, party: true);
        f.Seen(3, "Pet", CombatantKind.Pet, owner: 2);
        f.Seen(100, "Boss", CombatantKind.Enemy);
        return f;
    }

    [Fact]
    public void FirstHitOnAnEnemyStartsTheEncounter() {
        var f = Party();
        Assert.False(f.Manager.IsActive);
        f.Hit(1, 100, 500);
        Assert.True(f.Manager.IsActive);
        Assert.Equal("Boss", f.Current.PrimaryTarget);
    }

    [Fact]
    public void TheFirstHitAfterAWipeBelongsToItsPull() {
        var f = Party();
        f.Combat(true);
        f.Hit(1, 100, 500);
        f.Duty(DutySignal.Wiped);
        f.Combat(false);
        f.Advance(30);

        f.Hit(1, 100, 700); // the game says "in combat" a moment later
        f.Tick();
        f.Advance(1);
        f.Combat(true);
        f.Hit(1, 100, 300);
        Assert.Equal(1000, f.Current.Combatants.Single(c => c.EntityId == 1).Damage);
        Assert.Single(f.Manager.History);
    }

    [Fact]
    public void DamageHealingTakenAndDeathsAreCounted() {
        var f = Party();
        f.Hit(1, 100, 500, HitFlags.Critical);
        f.Hit(1, 100, 300, HitFlags.DirectHit);
        f.Hit(100, 1, 700);
        f.Hit(100, 3, 50);          // the pet's hit taken counts against its owner
        f.Heal(2, 1, 400);
        f.Heal(2, 100, 999);        // healing an enemy is ignored
        f.Die(1);
        f.Die(100);                 // enemy deaths are not counted

        var s = f.Current;
        var tank = s.Combatants.Single(c => c.EntityId == 1);
        var healer = s.Combatants.Single(c => c.EntityId == 2);
        Assert.Equal(800, tank.Damage);
        Assert.Equal(2, tank.Hits);
        Assert.Equal(1, tank.Crits);
        Assert.Equal(1, tank.DirectHits);
        Assert.Equal(700, tank.DamageTaken);
        Assert.Equal(1, tank.Deaths);
        Assert.Equal(400, healer.Healing);
        Assert.Equal(50, healer.DamageTaken);
        Assert.DoesNotContain(s.Combatants, c => c.EntityId == 100);
    }

    [Fact]
    public void FriendlyFireIsNotDamage() {
        var f = Party();
        f.Hit(1, 100, 10);
        f.Hit(1, 2, 999);
        Assert.Equal(10, f.Current.Combatants.Single(c => c.EntityId == 1).Damage);
        Assert.Equal(0, f.Current.Combatants.SingleOrDefault(c => c.EntityId == 2)?.DamageTaken ?? 0);
    }

    [Fact]
    public void EndsAfterTheOutOfCombatGrace() {
        var f = Party();
        f.Combat(true);
        f.Hit(1, 100, 10);
        f.Combat(false);
        f.Advance(4); f.Tick();
        Assert.True(f.Manager.IsActive);
        f.Advance(2); f.Tick();
        Assert.False(f.Manager.IsActive);
        Assert.Equal(EncounterEndReason.OutOfCombat, f.Manager.History.Single().EndReason);
    }

    /// <summary>A pull ended by the out-of-combat grace, and what the history says of it.</summary>
    private static string ResultAfter(Action<Feed> fight) {
        var f = Party();
        f.Seen(101, "Add", CombatantKind.Enemy);
        f.Combat(true);
        fight(f);
        f.Combat(false);
        f.Advance(6); f.Tick();
        return Live.MeterModelBuilder.ResultOf(f.Manager.History.Single());
    }

    /// <summary>A duty with three bosses is completed once. The two before are kills all the same, and a pull that only stopped is not.</summary>
    [Fact]
    public void APullWhoseBossDiedIsAKill() {
        Assert.Equal("Killed", ResultAfter(f => { f.Hit(1, 100, 900); f.Hit(100, 1, 50); f.Advance(60); f.Hit(1, 100, 900); f.Die(100, 1); }));
        // Its last cast lands as it falls.
        Assert.Equal("Killed", ResultAfter(f => { f.Hit(1, 100, 900); f.Advance(60); f.Die(100, 1); f.Advance(2); f.Hit(100, 1, 50); }));
        // The boss lived: we died, or walked away.
        Assert.Equal("Ended", ResultAfter(f => { f.Hit(1, 100, 900); f.Hit(100, 1, 50); f.Advance(60); f.Die(1); f.Die(2); }));
        // Only its add died.
        Assert.Equal("Ended", ResultAfter(f => { f.Hit(1, 100, 900); f.Hit(1, 101, 100); f.Die(101, 1); f.Advance(60); f.Hit(100, 1, 50); }));
        // One of a pack died, and the rest went on to finish us.
        Assert.Equal("Ended", ResultAfter(f => { f.Hit(1, 101, 900); f.Hit(1, 100, 100); f.Die(101, 1); f.Advance(60); f.Hit(100, 1, 50); f.Die(1); }));
    }

    [Fact]
    public void TheDutysOwnEndStaysTheClear() {
        var f = Party();
        f.Combat(true);
        f.Hit(1, 100, 900);
        f.Die(100, 1);
        f.Duty(DutySignal.Completed);
        Assert.Equal("Cleared", Live.MeterModelBuilder.ResultOf(f.Manager.History.Single()));

        f.Hit(1, 100, 900);
        f.Die(100, 1);
        f.Duty(DutySignal.Wiped);
        Assert.Equal("Wiped", Live.MeterModelBuilder.ResultOf(f.Manager.History[^1]));
    }

    [Fact]
    public void WipeAndZoneChangeEndIt() {
        var f = Party();
        f.Hit(1, 100, 10);
        f.Duty(DutySignal.Wiped);
        Assert.Equal(EncounterEndReason.Wipe, f.Manager.History.Last().EndReason);
        f.Hit(1, 100, 10);
        f.Zone(2);
        Assert.Equal(EncounterEndReason.ZoneChange, f.Manager.History.Last().EndReason);
        Assert.Equal(2, f.Manager.History.Count);
    }
}

/// <summary>DoTs outlive the fight they were put on in.</summary>
public class LeftoverTickTests {
    private static Feed Pull() {
        var f = new Feed();
        f.Zone(1, "Raid");
        f.Seen(1, "Me", CombatantKind.Player, party: true);
        f.Seen(100, "Boss", CombatantKind.Enemy);
        f.Combat(true);
        f.Hit(1, 100, 500);
        f.Dot(1, 100, 50);
        f.Advance(30);
        return f;
    }

    [Fact]
    public void AfterAWipeTheyStartNothingAndTheNextPullDoes() {
        var f = Pull();
        f.Die(1);
        f.Duty(DutySignal.Wiped);
        for (var i = 0; i < 4; i++) { f.Dot(1, 100, 50); f.Advance(3); f.Tick(); }
        f.Combat(false);
        f.Dot(1, 100, 50);
        Assert.False(f.Manager.IsActive);
        var wipe = f.Manager.History.Single(); // what the window, the info bar and the party list go on showing
        Assert.Equal((EncounterEndReason.Wipe, 550L), (wipe.EndReason, wipe.Combatants.Single().Damage));

        f.Duty(DutySignal.Recommenced);
        f.Combat(true);
        f.Hit(1, 100, 7);
        Assert.Equal(7, f.Current.Combatants.Single().Damage);
    }

    [Fact]
    public void OnAMobWeLeftTheyStartNothingEither() {
        var f = Pull();
        f.Combat(false);
        for (var i = 0; i < 10; i++) { f.Advance(3); f.Tick(); f.Dot(1, 100, 50); }
        Assert.False(f.Manager.IsActive);
        Assert.Single(f.Manager.History);
    }

    [Fact]
    public void DuringAFightTheyCount() {
        var f = Pull();
        f.Dot(1, 100, 50);
        Assert.Equal(600, f.Current.Combatants.Single().Damage);
    }
}

/// <summary>What stays in memory of the fights of an evening.</summary>
public class EncounterMemoryTests {
    [Fact]
    public void OnlyTheLastFiveFightsKeepTheirRawEvents() {
        var f = new Feed();
        f.Zone(1);
        f.Seen(1, "Me", CombatantKind.Player, party: true);
        f.Seen(100, "Boss", CombatantKind.Enemy);
        for (var i = 1; i <= 8; i++) {
            f.Hit(1, 100, i);
            f.Zone(1);
        }

        var past = f.Manager.History;
        Assert.Equal([false, false, false, true, true, true, true, true], past.Select(p => !p.Events.IsEmpty));
        Assert.Equal(past.Select(p => !p.Events.IsEmpty), past.Select((_, i) => f.Manager.KeepsRawEvents(i)));
        Assert.Equal([1L, 2, 3, 4, 5, 6, 7, 8], past.Select(p => p.Combatants.Single().Damage)); // the results stay
    }
}

/// <summary>PvP: both teams get rows, a match is one encounter, KOs are credited.</summary>
public class EncounterPvpTests {
    private static Feed Match() {
        var f = new Feed();
        f.Zone(250, "Crystalline Conflict", pvp: true);
        f.Seen(1, "Me", CombatantKind.Player, party: true, team: 1, group: 1);
        f.Seen(2, "Mate", CombatantKind.Player, party: true, team: 1, group: 1);
        f.Seen(10, "Foe", CombatantKind.Player, team: 2);
        f.Seen(11, "Foe Pet", CombatantKind.Pet, owner: 10, team: 2);
        f.Seen(12, "Foe Two", CombatantKind.Player, team: 2);
        return f;
    }

    [Fact]
    public void DamageCountsBothWays() {
        var f = Match();
        f.Hit(1, 10, 1000);
        f.Hit(10, 1, 400);
        f.Hit(11, 2, 50);   // pet hits are its owner's (the event's owner id is the pet here; taken still lands on Mate)
        f.Hit(10, 12, 999); // enemy team friendly fire: ignored
        f.Hit(1, 2, 999);   // our friendly fire: ignored

        var s = f.Current;
        Assert.True(s.IsPvP);
        Assert.Null(s.PrimaryTarget);
        var me = s.Combatants.Single(c => c.EntityId == 1);
        var foe = s.Combatants.Single(c => c.EntityId == 10);
        Assert.Equal(1000, me.Damage);
        Assert.Equal(400, me.DamageTaken);
        Assert.Equal(400, foe.Damage);
        Assert.Equal(1000, foe.DamageTaken);
        Assert.Equal(1, me.Team);
        Assert.Equal(2, foe.Team);
        Assert.Equal(50, s.Combatants.Single(c => c.EntityId == 2).DamageTaken);
    }

    [Fact]
    public void HealingOwnTeamCountsHealingTheOtherDoesNot() {
        var f = Match();
        f.Hit(1, 10, 1);
        f.Heal(2, 1, 300);
        f.Heal(2, 10, 999);
        f.Heal(12, 10, 200);
        var s = f.Current;
        Assert.Equal(300, s.Combatants.Single(c => c.EntityId == 2).Healing);
        Assert.Equal(200, s.Combatants.Single(c => c.EntityId == 12).Healing);
    }

    [Fact]
    public void KoCreditFromPacketOrLastHit() {
        var f = Match();
        f.Hit(1, 10, 100);
        f.Die(10, killer: 1);                 // packet names the killer
        f.Hit(2, 12, 100);
        f.Advance(5);
        f.Die(12);                            // no killer: last hit within 15 s (Mate)
        f.Hit(10, 1, 100);
        f.Advance(20);
        f.Die(1);                             // last hit too old: nobody
        f.Die(2, killer: 1);                  // a teammate is never credited

        var s = f.Current;
        Assert.Equal(1, s.Combatants.Single(c => c.EntityId == 1).Kos);
        Assert.Equal(1, s.Combatants.Single(c => c.EntityId == 2).Kos);
        Assert.Equal(0, s.Combatants.Single(c => c.EntityId == 10).Kos);
        Assert.Equal(1, s.Combatants.Single(c => c.EntityId == 10).Deaths);
        Assert.Equal(1, s.Combatants.Single(c => c.EntityId == 1).Deaths);
    }

    [Fact]
    public void AMatchIsOneEncounterUntilTheZoneChanges() {
        var f = Match();
        f.Combat(true);
        f.Hit(1, 10, 100);
        f.Combat(false);
        f.Advance(60); f.Tick();             // dead and waiting, out of combat for a minute
        f.Duty(DutySignal.Wiped);
        Assert.True(f.Manager.IsActive);
        f.Combat(true);
        f.Hit(1, 10, 100);
        Assert.Equal(200, f.Current.Combatants.Single(c => c.EntityId == 1).Damage);
        f.Zone(1, "Wolves' Den");
        var done = f.Manager.History.Single();
        Assert.Equal(EncounterEndReason.ZoneChange, done.EndReason);
        Assert.True(done.IsPvP);
        Assert.Empty(done.Events);
    }

    [Fact]
    public void AllianceGroupIsKept() {
        var f = new Feed();
        f.Zone(2, "Alliance Raid");
        f.Seen(1, "Me", CombatantKind.Player, party: true, group: 1);
        f.Seen(20, "Other Party", CombatantKind.Player, group: 2);
        f.Seen(100, "Boss", CombatantKind.Enemy);
        f.Hit(1, 100, 10);
        f.Hit(20, 100, 30);
        var s = f.Current;
        Assert.Equal(2, s.Combatants.Single(c => c.EntityId == 20).Group);
        Assert.Equal(30, s.Combatants.Single(c => c.EntityId == 20).Damage);
        f.Zone(3);
        Assert.NotEmpty(f.Manager.History.Single().Events); // PvE still keeps events (rDPS)
    }
}

/// <summary>The view model's group switch, PvP values and the info bar scope.</summary>
public class MeterViewTests {
    private static MeterPlayer P(string name, int group = 1, int team = 0, int rdps = 100, long damage = 1000, int kos = 0) => new() {
        EntityId = (uint)name.GetHashCode(), Name = name, Job = "WAR", JobName = "Warrior", ClassJobId = 21, Role = Role.Tank, Level = 100,
        Dps = rdps, RDps = rdps, Given = 0, Received = 0, Hps = 0, Dtps = 0, Crit = 0, DirectHit = 0, Deaths = 0, Damage = damage,
        Actions = [], BuffsGiven = [], BuffsReceived = [], Group = group, Team = team, Kos = kos,
    };

    private static MeterSnapshot S(bool pvp, params MeterPlayer[] players) => new() {
        Title = "t", DurationSeconds = 60, Players = players, PickerLabel = "", IsPvP = pvp,
    };

    [Fact]
    public void PartyOnlyHasNoSwitch() {
        var s = S(false, P("a"), P("b"));
        Assert.Single(s.Views);
        Assert.Equal("Party Members", s.Views[0].Label);
    }

    [Fact]
    public void AllianceListsEachPartyThenAll() {
        var s = S(false, P("a", 1, rdps: 300), P("b", 2, rdps: 200), P("c", 3, rdps: 100));
        Assert.Equal(["My Party", "Party 2", "Party 3", "All"], s.Views.Select(v => v.Label));
        Assert.Equal(["b"], s.Sorted(MeterTab.Damage, s.Views[1]).Select(p => p.Name));
        Assert.Equal(3, s.Sorted(MeterTab.Damage, s.Views[3]).Count);
        Assert.Equal(300, s.PartyRDps);                 // info bar: my party only
        Assert.Equal(50.0, s.Share(s.Players[0], MeterTab.Damage), 1);
        Assert.Equal(100.0, s.Share(s.Players[1], MeterTab.Damage, s.Views[1]), 1);
    }

    [Fact]
    public void ManySmallPartiesCollapseIntoAlliance() {
        var s = S(false, P("a", 1), P("b", 2), P("c", 3), P("d", 4), P("e", 5));
        Assert.Equal(["My Party", "Alliance", "All"], s.Views.Select(v => v.Label));
        Assert.Equal(4, s.Sorted(MeterTab.Damage, s.Views[1]).Count);
    }

    [Fact]
    public void PvpRanksByMatchTotalsAndSplitsTeams() {
        var s = S(true, P("me", team: 1, rdps: 10, damage: 5000, kos: 2), P("foe", group: 0, team: 2, rdps: 99, damage: 7000, kos: 3));
        Assert.Equal(["My Team", "Enemies", "All"], s.Views.Select(v => v.Label));
        Assert.Equal(MeterTab.Kos, s.Tabs[3]);
        Assert.Equal(5000, s.Value(s.Players[0], MeterTab.Damage));
        Assert.Equal(3, s.Value(s.Players[1], MeterTab.Kos));
        Assert.Equal(["foe", "me"], s.Sorted(MeterTab.Damage, s.Views[2]).Select(p => p.Name));
        Assert.Equal(["foe"], s.Sorted(MeterTab.Damage, s.Views[1]).Select(p => p.Name));
        Assert.Equal(10, s.PartyRDps);                  // info bar: my team only
    }

    [Fact]
    public void ShortHandlesMillions() {
        Assert.Equal("1.23M", MeterSnapshot.Short(1_234_567));
        Assert.Equal("903.8k", MeterSnapshot.Short(903_800));
        Assert.Equal("999", MeterSnapshot.Short(999));
    }
}
