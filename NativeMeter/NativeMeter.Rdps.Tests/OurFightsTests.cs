using NativeMeter.Combat;
using NativeMeter.Data;
using NativeMeter.Live;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>Only fights that involve me, my party or my alliance count, whoever else is fighting nearby.</summary>
public class OurFightsTests {
    private const uint Me = 1, Mate = 2, Stranger = 21, OtherStranger = 22, Mob = 100, TheirMob = 101;

    private static Feed Field() {
        var f = new Feed();
        f.Zone(1, "Field");
        f.Seen(Me, "Me", CombatantKind.Player, party: true, group: 1);
        f.Seen(Mate, "Mate", CombatantKind.Player, party: true, group: 1);
        f.Seen(Stranger, "Stranger", CombatantKind.Player);
        f.Seen(OtherStranger, "Other Stranger", CombatantKind.Player);
        f.Seen(Mob, "My Mob", CombatantKind.Enemy);
        f.Seen(TheirMob, "Their Mob", CombatantKind.Enemy);
        return f;
    }

    private static void StrangersFight(Feed f, int seconds) {
        for (var s = 0; s < seconds; s++) {
            f.Hit(Stranger, TheirMob, 5000);
            f.Hit(TheirMob, OtherStranger, 100);
            f.Heal(OtherStranger, Stranger, 100);
            f.Dot(Stranger, TheirMob, 100);
            f.Advance(1);
            f.Tick();
        }
    }

    private static string[] Rows(EncounterSummary s, Feed f) =>
        [.. MeterModelBuilder.Build(s, null, f.Manager.Combatants, new NoText(), "", false, false, 0).Players.Select(p => p.Name).Order()];

    [Fact]
    public void StrangersNeverStartOne() {
        var f = Field();
        StrangersFight(f, 60);
        Assert.False(f.Manager.IsActive);
        Assert.Empty(f.Manager.History);
    }

    [Fact]
    public void TheClockStartsWithOurOwnFight() {
        var f = Field();
        StrangersFight(f, 120);
        f.Combat(true);
        for (var s = 0; s < 60; s++) {
            f.Hit(Me, Mob, 10_000);
            f.Hit(Stranger, Mob, 90_000); // on my mob, and still not my party
            f.Hit(Stranger, TheirMob, 90_000);
            f.Advance(1);
        }

        var c = f.Current;
        Assert.Equal(60, c.Duration.TotalSeconds);
        Assert.Equal(10_000, c.Combatants.Single(x => x.EntityId == Me).Dps);
        Assert.Equal("My Mob", c.PrimaryTarget);
        Assert.Equal(["Me"], Rows(c, f));
        Assert.DoesNotContain(f.Manager.SnapshotCurrent(f.Now, includeEvents: true)!.Events, e => e is DamageDone { OwnerId: Stranger });
    }

    [Fact]
    public void OursEndsWhileStrangersGoOn() {
        var f = Field();
        f.Hit(Me, Mob, 10);
        StrangersFight(f, 20); // longer than the idle limit
        Assert.False(f.Manager.IsActive);
        Assert.Single(f.Manager.History);
    }

    [Fact]
    public void PetsAndChocobosBelongToTheirOwner() {
        var f = Field();
        f.Seen(30, "Stranger's Pet", CombatantKind.Pet, owner: Stranger);
        f.Seen(31, "Stranger's Chocobo", CombatantKind.Chocobo, owner: Stranger);
        f.Seen(32, "My Pet", CombatantKind.Pet, owner: Me);
        f.Seen(33, "My Chocobo", CombatantKind.Chocobo, owner: Me);
        f.Hit(30, TheirMob, 10, owner: Stranger);
        f.Hit(31, TheirMob, 10, owner: Stranger);
        f.Hit(TheirMob, 30, 10);
        f.Hit(TheirMob, 31, 10);
        Assert.False(f.Manager.IsActive);

        f.Hit(Mob, 33, 7);
        Assert.True(f.Manager.IsActive);
        f.Hit(32, Mob, 500, owner: Me);
        f.Hit(33, Mob, 300, owner: Me);
        var me = f.Current.Combatants.Single();
        Assert.Equal((Me, 800L, 7L), (me.EntityId, me.Damage, me.DamageTaken));
    }

    /// <summary>The game reuses ids, so an old entry and a new one can name each other. Followed in circles, that would crash the game.</summary>
    [Fact]
    public void TwoThatOwnEachOtherAreNobodysPets() {
        var f = Field();
        f.Seen(40, "Gone Add", CombatantKind.Pet, owner: 41);
        f.Seen(41, "New Add", CombatantKind.Pet, owner: 40);
        f.Hit(TheirMob, 40, 10);
        Assert.False(f.Manager.IsActive);
    }

    [Fact]
    public void AnAllianceMemberIsOneOfUs() {
        var f = Field();
        f.Seen(40, "Party B", CombatantKind.Player, group: 2);
        f.Hit(40, Mob, 10);
        Assert.Equal(["Party B"], Rows(f.Current, f));
    }

    [Fact]
    public void TrustAndDutySupportMembersAreAParty() {
        var f = Field();
        f.Seen(50, "Alphinaud", CombatantKind.FriendlyNpc, party: true);
        f.Seen(51, "Alphinaud's Pet", CombatantKind.Pet, owner: 50);
        f.Hit(51, Mob, 5, owner: 50);
        f.Hit(50, Mob, 10);
        Assert.Equal(["Alphinaud"], Rows(f.Current, f));
        Assert.Equal(15, f.Current.Combatants.Single().Damage);
    }

    [Fact]
    public void OtherNpcsOnOurSideCountInOurFightsButStartNone() {
        var f = Field();
        f.Seen(60, "Guard", CombatantKind.FriendlyNpc);
        f.Hit(60, TheirMob, 10);
        f.Hit(TheirMob, 60, 10);
        Assert.False(f.Manager.IsActive);

        f.Hit(Me, Mob, 10);
        f.Hit(60, Mob, 30);
        Assert.Equal(["Guard", "Me"], Rows(f.Current, f));
        Assert.Equal(30, f.Current.Combatants.Single(c => c.EntityId == 60).Damage);
    }

    [Fact]
    public void WhoeverJoinsHalfwayCountsFromThenOn() {
        var f = Field();
        f.Hit(Me, Mob, 10);
        f.Hit(Stranger, Mob, 1000);
        f.Seen(Stranger, "Stranger", CombatantKind.Player, party: true, group: 1);
        f.Hit(Stranger, Mob, 40);
        Assert.Equal(["Me", "Stranger"], Rows(f.Current, f));
        Assert.Equal(40, f.Current.Combatants.Single(c => c.EntityId == Stranger).Damage);
    }

    [Fact]
    public void WhoeverLeavesHalfwayKeepsTheirRowInThatFightOnly() {
        var f = Field();
        f.Hit(Me, Mob, 10);
        f.Hit(Mate, Mob, 70);
        f.Seen(Mate, "Mate", CombatantKind.Player);
        f.Hit(Mate, Mob, 1000);
        Assert.Equal(["Mate", "Me"], Rows(f.Current, f));
        Assert.Equal(70, f.Current.Combatants.Single(c => c.EntityId == Mate).Damage);

        f.Zone(2);
        Assert.Equal(["Mate", "Me"], Rows(f.Manager.History.Single(), f));
        f.Hit(Mate, Mob, 1000);
        Assert.False(f.Manager.IsActive);
    }

    [Fact]
    public void AStrangerWhoHealsUsGetsNoRow() {
        var f = Field();
        f.Hit(Mob, Me, 10);
        f.Heal(Stranger, Me, 500);
        Assert.Equal(["Me"], Rows(f.Current, f));
    }

    internal sealed class NoText : IGameText {
        public string ActionName(uint actionId) => "";
        public uint ActionIcon(uint actionId) => 0;
        public string StatusName(uint statusId) => "";
        public uint StatusIcon(uint statusId) => 0;
        public string JobAbbreviation(uint classJobId) => "";
        public string JobName(uint classJobId) => "";
        public Role JobRole(uint classJobId) => Role.Dps;
        public bool? IsMeleeOrTank(uint classJobId) => null;
    }
}
