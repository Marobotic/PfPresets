using NativeMeter.Combat;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>Hits the game guarantees: read as such, or they pass for luck and credit other people's crit buffs with them.</summary>
public class AutoHitTableTests {
    private const HitFlags Crit = HitFlags.Critical, Both = HitFlags.Critical | HitFlags.DirectHit;
    private const HitFlags SureCrit = HitFlags.AutoCritical, SureBoth = HitFlags.AutoCritical | HitFlags.AutoDirectHit;

    private static HitFlags Resolve(uint action, HitFlags seen, uint status = 0, bool weaponskill = true) =>
        AutoHitTable.Resolve(action, weaponskill, seen, status == 0 ? [] : [new StatusSnapshot(status, 1, 0, 5)]);

    [Theory]
    [InlineData(34678u)] // Hammer Stamp
    [InlineData(34679u)] // Hammer Brush
    [InlineData(34680u)] // Polishing Hammer
    public void PictomancersHammersAreCriticalDirectHits(uint action) => Assert.Equal(SureBoth, Resolve(action, Both, weaponskill: false));

    [Theory]
    [InlineData(7487u)]  // Midare Setsugekka
    [InlineData(16486u)] // Kaeshi: Setsugekka
    [InlineData(25781u)] // Ogi Namikiri
    [InlineData(25782u)] // Kaeshi: Namikiri
    [InlineData(36966u)] // Tendo Setsugekka
    [InlineData(36968u)] // Tendo Kaeshi Setsugekka
    public void SamuraisBigHitsAreCriticalAndTheirDirectHitsAreLuck(uint action) {
        Assert.Equal(SureCrit, Resolve(action, Crit));
        Assert.Equal(SureCrit, Resolve(action, Both));
    }

    [Theory]
    [InlineData(53u)]    // Bootshine
    [InlineData(25767u)] // Shadow of the Destroyer
    [InlineData(36945u)] // Leaping Opo
    public void MonksOpoOpoHitsAreCriticalInThatFormOnly(uint action) {
        Assert.Equal(SureCrit, Resolve(action, Crit, status: 107));
        Assert.Equal(HitFlags.None, Resolve(action, Crit));
    }

    [Fact]
    public void BerserkCoversWeaponskillsOnly() {
        Assert.Equal(SureBoth, Resolve(31, Both, status: 86));
        Assert.Equal(HitFlags.None, Resolve(7, Both, status: 86, weaponskill: false)); // an auto-attack
    }

    [Fact]
    public void AnOrdinaryCritIsLuck() => Assert.Equal(HitFlags.None, Resolve(7477, Both));
}
