using System;
using System.Collections.Generic;
using System.Linq;

namespace PfPresets
{
    /// <summary>Party Finder's six distinct composition categories.</summary>
    public enum CompositionRole
    {
        Tank,
        PureHealer,
        BarrierHealer,
        MeleeDps,
        PhysicalRangedDps,
        MagicalRangedDps,
    }

    /// <summary>A game-independent member identity and the role/job with which they took a seat.</summary>
    public readonly record struct CompositionMember(string Identity, uint JoinedJobId, CompositionRole SlotRole, int SlotIndex = -1);

    /// <summary>An unoccupied listing slot and the composition categories its mask accepts.</summary>
    public readonly record struct CompositionSlot(int Index, IReadOnlyCollection<CompositionRole> AcceptedRoles);

    /// <summary>A vacant seat, its live mask, and the remembered role of the member who just left it.</summary>
    public readonly record struct VacantCompositionSeat(int Index, ulong CurrentMask, CompositionRole? DepartedRole = null);

    /// <summary>A mask change computed for one vacant seat.</summary>
    public readonly record struct CompositionSeatChange(int Index, ulong Mask);

    /// <summary>
    /// Pure roster and composition math shared by the live adjuster and its tests. Members retain
    /// their first observed job and seat role, so a later job swap cannot change the seat they used.
    /// </summary>
    public sealed class PartyComposition
    {
        private readonly Dictionary<string, CompositionMember> members = new(StringComparer.OrdinalIgnoreCase);

        public IReadOnlyCollection<CompositionMember> Members => members.Values;

        /// <summary>Update the observed roster and return every member who left in this sample.</summary>
        public IReadOnlyList<CompositionMember> Observe(IEnumerable<CompositionMember> current)
        {
            var snapshot = current.Where(m => !string.IsNullOrWhiteSpace(m.Identity))
                .GroupBy(m => m.Identity, StringComparer.OrdinalIgnoreCase)
                .Select(g => g.First()).ToList();
            var identities = new HashSet<string>(snapshot.Select(m => m.Identity), StringComparer.OrdinalIgnoreCase);
            var leavers = members.Where(kv => !identities.Contains(kv.Key)).Select(kv => kv.Value).ToList();

            foreach (var member in snapshot)
            {
                if (!members.ContainsKey(member.Identity))
                    members[member.Identity] = member;
            }

            foreach (var leaver in leavers)
                members.Remove(leaver.Identity);
            return leavers;
        }

        public void Clear() => members.Clear();

        /// <summary>Party Finder categories accepted by a game slot mask, including mixed healer/DPS masks.</summary>
        public static IReadOnlyCollection<CompositionRole> RoleForMask(ulong gameMask)
        {
            if (gameMask == 0) return Array.Empty<CompositionRole>();
            var accepted = new HashSet<CompositionRole>();
            foreach (JobCategory category in Enum.GetValues<JobCategory>())
            {
                ulong categoryMask = JobMasks.ToGameMask(JobMasks.GetCategoryMask(category));
                if ((gameMask & categoryMask) != 0 && CompositionRoleForCategory(category) is { } role)
                    accepted.Add(role);
            }
            return accepted;
        }

        private static CompositionRole? CompositionRoleForCategory(JobCategory category) => category switch
        {
            JobCategory.Tank => CompositionRole.Tank,
            JobCategory.PureHealer => CompositionRole.PureHealer,
            JobCategory.BarrierHealer => CompositionRole.BarrierHealer,
            JobCategory.MeleeDPS => CompositionRole.MeleeDps,
            JobCategory.PhysRangedDPS => CompositionRole.PhysicalRangedDps,
            JobCategory.MagicRangedDPS => CompositionRole.MagicalRangedDps,
            _ => null,
        };

        public static ulong MaskForRole(CompositionRole role)
        {
            var category = role switch
            {
                CompositionRole.Tank => JobCategory.Tank,
                CompositionRole.PureHealer => JobCategory.PureHealer,
                CompositionRole.BarrierHealer => JobCategory.BarrierHealer,
                CompositionRole.MeleeDps => JobCategory.MeleeDPS,
                CompositionRole.PhysicalRangedDps => JobCategory.PhysRangedDPS,
                _ => JobCategory.MagicRangedDPS,
            };
            return JobMasks.ToGameMask(JobMasks.GetCategoryMask(category));
        }

        public static bool IsSingleJobMask(ulong gameMask)
            => gameMask != 0 && (gameMask & (gameMask - 1)) == 0
                && JobMasks.GetJobIdFromGameBit(System.Numerics.BitOperations.TrailingZeroCount(gameMask)) != 0;

        /// <summary>Plan all open-seat changes together, restoring posted masks when known.</summary>
        public static IReadOnlyList<CompositionSeatChange>? PlanOpenSeats(
            IReadOnlyCollection<CompositionRole> target,
            IEnumerable<CompositionRole> present,
            IReadOnlyCollection<VacantCompositionSeat> seats,
            IReadOnlyList<ulong>? intendedMasks)
        {
            if (intendedMasks != null)
            {
                var exact = new List<CompositionSeatChange>();
                foreach (var seat in seats)
                {
                    if (seat.Index < 0 || seat.Index >= intendedMasks.Count) return null;
                    ulong wanted = intendedMasks[seat.Index];
                    if (wanted == 0) return null;
                    if (seat.CurrentMask != wanted) exact.Add(new CompositionSeatChange(seat.Index, wanted));
                }
                return exact;
            }

            var assignment = AssignVacantRoles(target, present, seats);
            if (assignment == null) return null;

            var changes = new List<CompositionSeatChange>();
            foreach (var seat in seats)
            {
                var role = assignment[seat.Index];
                var accepts = RoleForMask(seat.CurrentMask);
                if (seat.DepartedRole.HasValue)
                {
                    if (!IsSingleJobMask(seat.CurrentMask) && accepts.Contains(role))
                        continue;
                    ulong wanted = MaskForRole(role);
                    if (seat.CurrentMask != wanted) changes.Add(new CompositionSeatChange(seat.Index, wanted));
                }
                else if (IsSingleJobMask(seat.CurrentMask))
                {
                    ulong wanted = MaskForRole(role);
                    if (seat.CurrentMask != wanted) changes.Add(new CompositionSeatChange(seat.Index, wanted));
                }
                else if (accepts.Count == 0 || !accepts.Contains(role))
                {
                    return null;
                }
                // A broader mask that accepts its assigned role stays as posted.
            }
            return changes;
        }

        private static Dictionary<int, CompositionRole>? AssignVacantRoles(
            IReadOnlyCollection<CompositionRole> target,
            IEnumerable<CompositionRole> present,
            IReadOnlyCollection<VacantCompositionSeat> seats)
        {
            var presentRoles = present.ToList();
            if (presentRoles.Count + seats.Count != target.Count) return null;
            var needed = NeededRoles(target, presentRoles).ToList();
            var assignment = new Dictionary<int, CompositionRole>();
            foreach (var seat in seats.Where(s => s.DepartedRole.HasValue).OrderBy(s => s.Index))
            {
                var role = seat.DepartedRole!.Value;
                if (!needed.Remove(role)) return null;
                assignment[seat.Index] = role;
            }

            var remaining = seats.Where(s => !assignment.ContainsKey(s.Index)).OrderBy(s => s.Index).ToList();
            var remainingSlots = remaining.Select(s => new CompositionSlot(s.Index, RoleForMask(s.CurrentMask))).ToList();
            var rest = AssignOpenSlots(needed, Array.Empty<CompositionRole>(), remainingSlots);
            if (rest == null) return null;
            foreach (var pair in rest) assignment[pair.Key] = pair.Value;
            return assignment;
        }

        /// <summary>Validate the roster and open seats; posted masks must be byte-for-byte preserved.</summary>
        public static bool ValidateSeats(
            IReadOnlyCollection<CompositionRole> target,
            IEnumerable<CompositionRole> present,
            IReadOnlyCollection<VacantCompositionSeat> seats,
            IReadOnlyList<ulong>? intendedMasks)
        {
            var presentRoles = present.ToList();
            if (presentRoles.Count + seats.Count != target.Count) return false;
            if (intendedMasks != null)
            {
                var parsed = new List<CompositionSlot>();
                foreach (var seat in seats)
                {
                    if (seat.Index < 0 || seat.Index >= intendedMasks.Count
                        || intendedMasks[seat.Index] == 0 || seat.CurrentMask != intendedMasks[seat.Index]) return false;
                    var accepted = RoleForMask(seat.CurrentMask);
                    if (accepted.Count == 0) return false;
                    parsed.Add(new CompositionSlot(seat.Index, accepted));
                }
                return Validate(target, presentRoles, parsed);
            }

            var assignments = AssignVacantRoles(target, presentRoles, seats);
            if (assignments == null) return false;
            foreach (var seat in seats)
            {
                var accepted = RoleForMask(seat.CurrentMask);
                if (accepted.Count == 0 || IsSingleJobMask(seat.CurrentMask)
                    || !accepted.Contains(assignments[seat.Index]))
                    return false;
            }
            return true;
        }

        /// <summary>Compute the exact categories the open slots need after counting present members.</summary>
        public static IReadOnlyList<CompositionRole> NeededRoles(
            IReadOnlyCollection<CompositionRole> target,
            IEnumerable<CompositionRole> present)
        {
            var counts = Enum.GetValues<CompositionRole>().ToDictionary(r => r, _ => 0);
            foreach (var role in target) counts[role]++;
            foreach (var role in present)
            {
                if (counts[role] > 0) counts[role]--;
            }
            return Enum.GetValues<CompositionRole>().SelectMany(role => Enumerable.Repeat(role, counts[role])).ToList();
        }

        /// <summary>Assign needed categories to slots from scratch, respecting each slot's accepted roles.</summary>
        public static IReadOnlyDictionary<int, CompositionRole>? AssignOpenSlots(
            IReadOnlyCollection<CompositionRole> target,
            IEnumerable<CompositionRole> present,
            IReadOnlyCollection<CompositionSlot> openSlots)
        {
            var presentRoles = present.ToList();
            if (presentRoles.Count + openSlots.Count != target.Count) return null;
            var needed = NeededRoles(target, presentRoles).ToList();
            if (needed.Count != openSlots.Count) return null;
            var slots = openSlots.OrderBy(s => s.Index).ToList();
            var result = new Dictionary<int, CompositionRole>();
            return Assign(0) ? result : null;

            bool Assign(int index)
            {
                if (index == slots.Count) return needed.Count == 0;
                var slot = slots[index];
                foreach (var role in needed.ToArray())
                {
                    if (!slot.AcceptedRoles.Contains(role)) continue;
                    needed.Remove(role);
                    result[slot.Index] = role;
                    if (Assign(index + 1)) return true;
                    result.Remove(slot.Index);
                    needed.Add(role);
                }
                return false;
            }
        }

        /// <summary>True only when every target role is represented once by a member or accepted open slot.</summary>
        public static bool Validate(
            IReadOnlyCollection<CompositionRole> target,
            IEnumerable<CompositionRole> present,
            IReadOnlyCollection<CompositionSlot> openSlots)
            => AssignOpenSlots(target, present, openSlots) != null;
    }
}
