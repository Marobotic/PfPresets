using NativeMeter.Combat;
using NativeMeter.Live;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>In PvE a limit break is the party's, whoever presses it. In PvP it is the player's own (the tracker doesn't mark those).</summary>
public class LimitBreakTests {
    private static Feed Raid() {
        var f = new Feed();
        f.Zone(1, "Raid");
        f.Seen(1, "Me", CombatantKind.Player, party: true, group: 1);
        f.Seen(2, "Mate", CombatantKind.Player, party: true, group: 1);
        f.Seen(100, "Boss", CombatantKind.Enemy);
        f.Seen(101, "Add", CombatantKind.Enemy);
        return f;
    }

    [Fact]
    public void ItIsNotTheirDamageNorTheirRdps() {
        var f = Raid();
        f.Hit(1, 101, 300);
        f.Hit(1, 100, 1000);
        f.Hit(1, 100, 3_000_000, HitFlags.LimitBreak);
        f.Advance(10);

        var s = f.Manager.SnapshotCurrent(f.Now, includeEvents: true)!;
        var me = s.Combatants.Single();
        Assert.Equal((1300L, 2), (me.Damage, me.Hits));
        Assert.Single(me.DamageActions);
        Assert.Equal("Boss", s.PrimaryTarget); // the boss still took it
        Assert.Equal(130, RdpsAdapter.Run(new RdpsEngine(), s, f.Manager.Combatants, null, _ => null).Players[1].Rdps);
    }

    [Fact]
    public void NorThatOfSomebodyWhoJoinedOrLeftHalfway() {
        var f = Raid();
        f.Hit(1, 100, 10);
        f.Hit(2, 100, 20);
        f.Hit(2, 100, 3_000_000, HitFlags.LimitBreak);
        f.Seen(2, "Mate", CombatantKind.Player);
        f.Seen(3, "Replacement", CombatantKind.Player, party: true, group: 1);
        f.Hit(3, 100, 30);
        f.Hit(3, 100, 3_000_000, HitFlags.LimitBreak);
        Assert.Equal([30L, 20, 10], f.Current.Combatants.Select(c => c.Damage));
    }
}
