using PfPresets;
using Xunit;

namespace PfPresets.PartyCompositionTests;

public sealed class PartyCompositionTests
{
    private static readonly CompositionRole[] Standard =
    [
        CompositionRole.Tank, CompositionRole.Tank,
        CompositionRole.PureHealer, CompositionRole.BarrierHealer,
        CompositionRole.MeleeDps, CompositionRole.MeleeDps,
        CompositionRole.PhysicalRangedDps, CompositionRole.MagicalRangedDps,
    ];

    private static ulong AllDps => JobMasks.ToGameMask(
        JobMasks.GetRoleMask(RoleType.MeleeDPS) | JobMasks.GetRoleMask(RoleType.PhysRangedDPS) | JobMasks.GetRoleMask(RoleType.MagicRangedDPS));

    private static ulong DoubleCaster => JobMasks.ToGameMask(
        JobMasks.GetRoleMask(RoleType.MeleeDPS) | JobMasks.GetRoleMask(RoleType.MagicRangedDPS));

    private static ulong Locked(uint jobId)
        => 1UL << JobMasks.GetGameJobBitIndex(jobId);

    private static CompositionRole[] PresentExcept(int index) => Standard.Where((_, i) => i != index).ToArray();

    [Fact]
    public void VacatedHealerSeatWithAllDpsMaskFailsAndIsCorrectedToHealerMask()
    {
        var present = PresentExcept(2);
        var wrong = new[] { new VacantCompositionSeat(2, AllDps, CompositionRole.PureHealer) };
        Assert.False(PartyComposition.ValidateSeats(Standard, present, wrong, null));

        var changes = PartyComposition.PlanOpenSeats(Standard, present, wrong, null);
        Assert.NotNull(changes);
        Assert.Contains(changes!, c => c.Index == 2 && c.Mask == PartyComposition.MaskForRole(CompositionRole.PureHealer));
        var corrected = new[] { new VacantCompositionSeat(2, PartyComposition.MaskForRole(CompositionRole.PureHealer), CompositionRole.PureHealer) };
        Assert.True(PartyComposition.ValidateSeats(Standard, present, corrected, null));
    }

    [Fact]
    public void DoubleCasterSeatIsRestoredToItsExactPostedMask()
    {
        ulong[] intended = [
            PartyComposition.MaskForRole(CompositionRole.Tank),
            PartyComposition.MaskForRole(CompositionRole.Tank),
            PartyComposition.MaskForRole(CompositionRole.PureHealer),
            PartyComposition.MaskForRole(CompositionRole.BarrierHealer),
            PartyComposition.MaskForRole(CompositionRole.MeleeDps),
            DoubleCaster,
            PartyComposition.MaskForRole(CompositionRole.PhysicalRangedDps),
            PartyComposition.MaskForRole(CompositionRole.MagicalRangedDps),
        ];
        var seat = new[] { new VacantCompositionSeat(5, Locked(21)) };

        var changes = PartyComposition.PlanOpenSeats(Standard, PresentExcept(5), seat, intended);

        Assert.Equal(DoubleCaster, Assert.Single(changes!).Mask);
        var restored = new[] { seat[0] with { CurrentMask = DoubleCaster } };
        Assert.True(PartyComposition.ValidateSeats(Standard, PresentExcept(5), restored, intended));
    }

    [Fact]
    public void TwoTanksPresentAfterTwoHealersLeaveRequiresTwoHealerSeats()
    {
        var present = new[] { CompositionRole.Tank, CompositionRole.Tank };
        var needed = PartyComposition.NeededRoles(Standard, present);
        Assert.Equal(1, needed.Count(r => r == CompositionRole.PureHealer));
        Assert.Equal(1, needed.Count(r => r == CompositionRole.BarrierHealer));

        var seats = new[]
        {
            new VacantCompositionSeat(2, AllDps, CompositionRole.PureHealer),
            new VacantCompositionSeat(3, AllDps, CompositionRole.BarrierHealer),
            new VacantCompositionSeat(4, Locked(20)),
            new VacantCompositionSeat(5, Locked(22)),
            new VacantCompositionSeat(6, Locked(23)),
            new VacantCompositionSeat(7, Locked(25)),
        };
        var changes = PartyComposition.PlanOpenSeats(Standard, present, seats, null);
        Assert.Contains(changes!, c => c.Index == 2 && c.Mask == PartyComposition.MaskForRole(CompositionRole.PureHealer));
        Assert.Contains(changes!, c => c.Index == 3 && c.Mask == PartyComposition.MaskForRole(CompositionRole.BarrierHealer));
    }

    [Fact]
    public void SageAndDancerLeavingTogetherRestoreBarrierAndPhysicalRanged()
    {
        var present = new[] { CompositionRole.Tank, CompositionRole.Tank, CompositionRole.PureHealer, CompositionRole.MeleeDps, CompositionRole.MeleeDps, CompositionRole.MagicalRangedDps };
        var seats = new[]
        {
            new VacantCompositionSeat(3, Locked(40), CompositionRole.BarrierHealer),
            new VacantCompositionSeat(6, Locked(38), CompositionRole.PhysicalRangedDps),
        };

        var changes = PartyComposition.PlanOpenSeats(Standard, present, seats, null);

        Assert.Equal(2, changes!.Count);
        Assert.Contains(changes, c => c.Index == 3 && c.Mask == PartyComposition.MaskForRole(CompositionRole.BarrierHealer));
        Assert.Contains(changes, c => c.Index == 6 && c.Mask == PartyComposition.MaskForRole(CompositionRole.PhysicalRangedDps));
    }

    [Fact]
    public void OmittedSeatIsNeverWritten()
    {
        ulong[] intended = [
            PartyComposition.MaskForRole(CompositionRole.Tank),
            PartyComposition.MaskForRole(CompositionRole.Tank),
            PartyComposition.MaskForRole(CompositionRole.PureHealer),
            PartyComposition.MaskForRole(CompositionRole.BarrierHealer),
            PartyComposition.MaskForRole(CompositionRole.MeleeDps),
            PartyComposition.MaskForRole(CompositionRole.MeleeDps),
            PartyComposition.MaskForRole(CompositionRole.PhysicalRangedDps),
            0,
        ];
        var seat = new[] { new VacantCompositionSeat(6, Locked(23)) };
        var changes = PartyComposition.PlanOpenSeats(Standard.Take(7).ToArray(), Standard.Take(6), seat, intended);
        Assert.DoesNotContain(changes!, c => c.Index == 7);
        Assert.Empty(PartyComposition.RoleForMask(0));
    }

    [Fact]
    public void GenericHealerAndDpsMasksAreRecognized()
    {
        ulong healer = JobMasks.ToGameMask(JobMasks.GetRoleMask(RoleType.Healer));
        Assert.Contains(CompositionRole.PureHealer, PartyComposition.RoleForMask(healer));
        Assert.Contains(CompositionRole.BarrierHealer, PartyComposition.RoleForMask(healer));
        Assert.Contains(CompositionRole.MagicalRangedDps, PartyComposition.RoleForMask(AllDps));
        Assert.Contains(CompositionRole.PhysicalRangedDps, PartyComposition.RoleForMask(AllDps));
    }

    [Fact]
    public void BroadHealerMaskAlreadyAcceptingDepartedRoleIsLeftAlone()
    {
        ulong healer = JobMasks.ToGameMask(JobMasks.GetRoleMask(RoleType.Healer));
        var seat = new[] { new VacantCompositionSeat(3, healer, CompositionRole.BarrierHealer) };

        var changes = PartyComposition.PlanOpenSeats(Standard, PresentExcept(3), seat, null);

        Assert.Empty(changes!);
    }

    [Fact]
    public void ThreeDeparturesAreCalculatedTogether()
    {
        var present = new[] { CompositionRole.Tank, CompositionRole.Tank, CompositionRole.PureHealer, CompositionRole.MeleeDps, CompositionRole.MagicalRangedDps };
        Assert.Equal(3, PartyComposition.NeededRoles(Standard, present).Count);
        var seats = new[]
        {
            new VacantCompositionSeat(3, Locked(40), CompositionRole.BarrierHealer),
            new VacantCompositionSeat(5, Locked(22), CompositionRole.MeleeDps),
            new VacantCompositionSeat(6, Locked(23), CompositionRole.PhysicalRangedDps),
        };
        Assert.Equal(3, PartyComposition.PlanOpenSeats(Standard, present, seats, null)!.Count);
    }

    [Fact]
    public void MemberJobSwapDoesNotChangeRememberedJoinedJobOrSeatRole()
    {
        var roster = new PartyComposition();
        roster.Observe([new CompositionMember("Maro Botic@Sargatanas", 40, CompositionRole.BarrierHealer, 3)]);
        roster.Observe([new CompositionMember("Maro Botic@Sargatanas", 38, CompositionRole.PhysicalRangedDps, 6)]);

        var leavers = roster.Observe([]);
        Assert.Single(leavers);
        Assert.Equal((uint)40, leavers[0].JoinedJobId);
        Assert.Equal(CompositionRole.BarrierHealer, leavers[0].SlotRole);
        Assert.Equal(3, leavers[0].SlotIndex);
    }
}

