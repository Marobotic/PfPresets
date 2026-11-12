using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using FFXIVClientStructs.FFXIV.Client.UI.Agent;
using FFXIVClientStructs.FFXIV.Component.GUI;

namespace PfPresets
{
    /// <summary>
    /// Restores vacant recruitment seats after party members leave. The roster records each
    /// identity with the job and category of the seat they joined, then batches departures before
    /// reading the game's settled seating and listing masks.
    ///
    /// SCOUT, THEN DECIDE. The adjuster reads the current roster and vacant seats before opening
    /// the listing, then recomputes the complete plan again on the frame that submits the edit.
    /// Members who remain in the party are never edited.
    ///
    /// RESTORE WHAT WAS POSTED. When the plugin knows the posted masks, every vacated seat returns
    /// to that exact mask. This preserves flexible healer/DPS seats and the double-caster melee
    /// seat. Without a remembered post, composition math supplies the missing categories, while a
    /// broad live mask that already accepts its assigned role stays broad.
    ///
    /// OMITTED STAYS OMITTED. A zero mask is not a vacant seat. It is excluded from planning and
    /// is never written. After posting, the validator re-reads member seating and masks, and a
    /// bounded retry recomputes the whole plan if the exact target composition is not restored.
    /// </summary>
    public partial class PfAutomation
    {
        private const long SlotAdjustDelayMs = 5000;
        private const int MaxCompositionAttempts = 3;
        private readonly PartyComposition slotRoster = new();
        private readonly List<CompositionMember> pendingDepartures = new();
        private CompositionRole[]? targetRoles;
        private CompositionRole?[]? targetSeatRoles;
        private ulong[]? targetIntentSnapshot;
        private int targetListingRevision = -1;
        private bool targetUsesIntendedMasks;
        private HashSet<ulong> currentSlotMemberIds = new();
        private bool slotAdjustScheduled;
        private long slotAdjustDueTime;

        /// <summary>Observe every party change, batch departures briefly, then reconcile from scratch.</summary>
        public void UpdateLockedSlotAdjuster()
        {
            if (disposed || !config.AutoAdjustLockedJobsEnabled || !IsRecruiting() || !IsPartyLeader())
            {
                slotRoster.Clear();
                pendingDepartures.Clear();
                targetRoles = null;
                targetSeatRoles = null;
                targetIntentSnapshot = null;
                targetListingRevision = -1;
                currentSlotMemberIds.Clear();
                slotAdjustScheduled = false;
                return;
            }

            if (!RefreshTargetComposition())
                return;

            var snapshot = ReadRosterSnapshot(targetUsesIntendedMasks ? targetSeatRoles : null, out var presentIds);
            currentSlotMemberIds = presentIds;
            var leavers = slotRoster.Observe(snapshot);
            if (leavers.Count > 0)
            {
                pendingDepartures.AddRange(leavers);
                slotAdjustScheduled = true;
                slotAdjustDueTime = Environment.TickCount64 + SlotAdjustDelayMs;
                pluginLog.Information($"[SlotAdjuster] {leavers.Count} member(s) left; batching composition check for 5s.");
            }

            if (slotAdjustScheduled && Environment.TickCount64 >= slotAdjustDueTime)
            {
                if (ScoutAndAdjust())
                {
                    slotAdjustScheduled = false;
                    if (!isRefreshExecuting) pendingDepartures.Clear();
                }
            }
            else if (!slotAdjustScheduled && !isRefreshExecuting && pendingDepartures.Count > 0)
            {
                pendingDepartures.Clear();
            }
        }

        private unsafe bool RefreshTargetComposition()
        {
            var agent = AgentLookingForGroup.Instance();
            if (agent == null) return false;
            ulong* slotFlags = (ulong*)((byte*)&agent->StoredRecruitmentInfo + OffsetSlotFlags);
            ulong[]? intent = intendedSeats?.ToArray();
            if (targetListingRevision == ListingRevision && SameMasks(targetIntentSnapshot, intent))
                return true;

            var seatRoles = new CompositionRole?[8];
            var target = new List<CompositionRole>();
            if (intent != null)
            {
                for (int i = 0; i < seatRoles.Length; i++)
                {
                    ulong mask = intent[i];
                    if (mask == 0) continue;
                    var accepted = PartyComposition.RoleForMask(mask);
                    if (accepted.Count == 0)
                    {
                        pluginLog.Warning($"[SlotAdjuster] Can't classify intended slot {i + 1} mask {mask:X}; composition adjustment is paused.");
                        return false;
                    }
                    var preferred = StandardRoleAt(i);
                    var role = accepted.Contains(preferred) ? preferred : accepted.OrderBy(r => (int)r).First();
                    seatRoles[i] = role;
                    target.Add(role);
                }
                targetSeatRoles = seatRoles;
                targetUsesIntendedMasks = true;
            }
            else
            {
                target.AddRange(StandardComposition());
                for (int i = 1; i < 8; i++)
                    if (slotFlags[i] == 0) target.Remove(StandardRoleAt(i));
                targetSeatRoles = null;
                targetUsesIntendedMasks = false;
            }

            targetRoles = target.ToArray();
            targetIntentSnapshot = intent;
            targetListingRevision = ListingRevision;
            return targetRoles.Length > 0;
        }

        private static bool SameMasks(ulong[]? left, ulong[]? right)
            => left == null ? right == null : right != null && left.SequenceEqual(right);

        private static IReadOnlyList<CompositionRole> StandardComposition() => new[]
        {
            CompositionRole.Tank, CompositionRole.Tank,
            CompositionRole.PureHealer, CompositionRole.BarrierHealer,
            CompositionRole.MeleeDps, CompositionRole.MeleeDps,
            CompositionRole.PhysicalRangedDps, CompositionRole.MagicalRangedDps,
        };

        private static CompositionRole StandardRoleAt(int slot) => slot switch
        {
            0 or 1 => CompositionRole.Tank,
            2 => CompositionRole.PureHealer,
            3 => CompositionRole.BarrierHealer,
            4 or 5 => CompositionRole.MeleeDps,
            6 => CompositionRole.PhysicalRangedDps,
            _ => CompositionRole.MagicalRangedDps,
        };

        private static CompositionRole? RoleForJob(uint jobId)
        {
            var job = JobData.FindById(jobId);
            if (job == null) return null;
            return job.Category switch
            {
                JobCategory.Tank => CompositionRole.Tank,
                JobCategory.PureHealer => CompositionRole.PureHealer,
                JobCategory.BarrierHealer => CompositionRole.BarrierHealer,
                JobCategory.MeleeDPS => CompositionRole.MeleeDps,
                JobCategory.PhysRangedDPS => CompositionRole.PhysicalRangedDps,
                JobCategory.MagicRangedDPS => CompositionRole.MagicalRangedDps,
                _ => null,
            };
        }

        private unsafe List<CompositionMember> ReadRosterSnapshot(CompositionRole?[]? seatRoles, out HashSet<ulong> ids)
        {
            ids = new HashSet<ulong>();
            var result = new List<CompositionMember>();
            var agent = AgentLookingForGroup.Instance();
            var seated = agent != null ? agent->StoredRecruitmentInfo.MemberContentIds : default;

            var self = GetLocalPartyMember();
            if (self is { } me && me.ContentId != 0)
            {
                ids.Add(me.ContentId);
                uint joinedJob = JoinedJob(me.ContentId, me.JobId);
                int seatIndex = SeatIndex(seated, me.ContentId);
                var role = SeatRole(seatRoles, seatIndex) ?? RoleForJob(joinedJob) ?? StandardRoleAt(0);
                result.Add(new CompositionMember(MemberIdentity(me.ContentId, me.Name, me.HomeWorldId),
                    joinedJob, role, seatIndex));
            }
            foreach (var member in GetOtherPartyMemberDetails())
            {
                if (member.IsSupportNpc) continue;
                if (member.ContentId != 0) ids.Add(member.ContentId);
                uint joinedJob = JoinedJob(member.ContentId, member.JobId);
                int seatIndex = SeatIndex(seated, member.ContentId);
                var role = SeatRole(seatRoles, seatIndex) ?? RoleForJob(joinedJob) ?? StandardRoleAt(7);
                result.Add(new CompositionMember(MemberIdentity(member.ContentId, member.Name, member.HomeWorldId),
                    joinedJob, role, seatIndex));
            }
            return result;
        }

        private static string MemberIdentity(ulong contentId, string name, uint world)
            => contentId != 0 ? $"cid:{contentId}" : $"{name}@{world}";

        private static int SeatIndex(ReadOnlySpan<ulong> seated, ulong contentId)
        {
            if (contentId == 0) return -1;
            for (int i = 0; i < seated.Length && i < 8; i++)
                if (seated[i] == contentId) return i;
            return -1;
        }

        private static CompositionRole? SeatRole(CompositionRole?[]? roles, int seatIndex)
            => roles != null && seatIndex >= 0 && seatIndex < roles.Length ? roles[seatIndex] : null;

        private CompositionRole? DepartedRoleForSeat(int seatIndex)
        {
            foreach (var member in pendingDepartures)
                if (member.SlotIndex == seatIndex) return member.SlotRole;
            return null;
        }

        private readonly record struct SlotEdit(int Index, ulong Mask, string Reason);

        private bool ScoutAndAdjust()
        {
            if (isRefreshExecuting || disposed || IsCoordinationBusy) return false;
            var plan = ScoutListingSlots();
            if (plan == null) return true;
            if (plan.Count == 0)
            {
                pluginLog.Information("[SlotAdjuster] Current open seats already match the target composition.");
                return true;
            }
            return ExecuteSlotAdjustTask();
        }

        /// <summary>Build one complete plan, restoring posted masks or deriving roles when no post is remembered.</summary>
        private unsafe List<SlotEdit>? ScoutListingSlots()
        {
            var agent = AgentLookingForGroup.Instance();
            if (agent == null || targetRoles == null) return null;
            ulong* slotFlags = (ulong*)((byte*)&agent->StoredRecruitmentInfo + OffsetSlotFlags);
            var seated = agent->StoredRecruitmentInfo.MemberContentIds;
            var present = slotRoster.Members.Select(m => m.SlotRole).ToArray();
            var open = new List<VacantCompositionSeat>();
            for (int i = 1; i < 8 && i < seated.Length; i++)
            {
                if (seated[i] != 0 && currentSlotMemberIds.Contains(seated[i])) continue;
                if (targetUsesIntendedMasks)
                {
                    if (targetSeatRoles == null || !targetSeatRoles[i].HasValue || intendedSeats == null || intendedSeats[i] == 0)
                        continue;
                    open.Add(new VacantCompositionSeat(i, slotFlags[i]));
                }
                else if (slotFlags[i] != 0)
                {
                    open.Add(new VacantCompositionSeat(i, slotFlags[i], DepartedRoleForSeat(i)));
                }
            }
            var plan = PartyComposition.PlanOpenSeats(targetRoles, present, open, targetUsesIntendedMasks ? intendedSeats : null);
            if (plan == null)
            {
                var warning = $"The Party Finder slots do not balance with the current party ({targetRoles.Length} target, {present.Length} present, {open.Count} open) after {pendingDepartures.Count} departure(s). No slots were changed.";
                pluginLog.Warning($"[SlotAdjuster] {warning}");
                chatGui.Print($"[PfPresets] Warning: {warning}");
                return null;
            }

            return plan.Select(edit => new SlotEdit(edit.Index, edit.Mask, $"restore {edit.Mask:X}" )).ToList();
        }

        private bool ExecuteSlotAdjustTask()
        {
            if (isRefreshExecuting || disposed) return false;
            isRefreshExecuting = true;
            Task.Run(async () =>
            {
                try
                {
                    for (int attempt = 1; attempt <= MaxCompositionAttempts; attempt++)
                    {
                        if (!await OpenOwnListing()) return;
                        if (!await WaitForAddonAndClickButton("LookingForGroupDetail", 109, "Edit")) return;
                        if (!await WaitForConditionAndAdjustThenRecruit()) return;
                        await ConfirmCompositionDialogAsync();
                        await Task.Delay((int)SlotAdjustDelayMs);
                        bool valid = await framework.RunOnFrameworkThread(ValidateCurrentComposition);
                        if (valid)
                        {
                            pluginLog.Information($"[SlotAdjuster] Composition validated on attempt {attempt}.");
                            return;
                        }
                        if (attempt == MaxCompositionAttempts)
                        {
                            pluginLog.Warning("[SlotAdjuster] Listing still does not match the target composition after 3 attempts.");
                            chatGui.Print("[PfPresets] Warning: the Party Finder slots could not be restored to the target composition after 3 attempts.");
                            return;
                        }
                        pluginLog.Warning($"[SlotAdjuster] Composition check failed on attempt {attempt}; recomputing and retrying.");
                    }
                }
                catch (Exception ex)
                {
                    pluginLog.Error(ex, "[SlotAdjuster] Error during composition adjustment.");
                }
                finally { isRefreshExecuting = false; }
            });
            return true;
        }

        private async Task<bool> WaitForConditionAndAdjustThenRecruit()
        {
            for (int i = 0; i < 100; i++)
            {
                if (disposed) return false;
                bool clicked = await framework.RunOnFrameworkThread(() =>
                {
                    unsafe
                    {
                        var addon = (AtkUnitBase*)(nint)gameGui.GetAddonByName("LookingForGroupCondition");
                        if (addon == null || !addon->IsVisible) return false;
                        var button = addon->GetComponentButtonById(113);
                        if (button == null || !button->IsEnabled) return false;
                        var edits = ScoutListingSlots();
                        if (edits == null) return false;
                        var agent = AgentLookingForGroup.Instance();
                        if (agent == null) return false;
                        ulong* flags = (ulong*)((byte*)&agent->StoredRecruitmentInfo + OffsetSlotFlags);
                        foreach (var edit in edits)
                        {
                            flags[edit.Index] = edit.Mask;
                            pluginLog.Information($"[SlotAdjuster] Slot {edit.Index + 1}: {edit.Reason}.");
                        }
                        intendedWritePending = targetUsesIntendedMasks;
                        return AtkHelpers.ClickAddonButton(addon, button);
                    }
                });
                if (clicked) return true;
                await Task.Delay(50);
            }
            pluginLog.Warning("[SlotAdjuster] Timed out waiting for the Recruit button (LookingForGroupCondition).");
            return false;
        }

        private unsafe bool ValidateCurrentComposition()
        {
            if (!RefreshTargetComposition() || targetRoles == null) return false;
            var agent = AgentLookingForGroup.Instance();
            if (agent == null) return false;
            ulong* flags = (ulong*)((byte*)&agent->StoredRecruitmentInfo + OffsetSlotFlags);
            var seated = agent->StoredRecruitmentInfo.MemberContentIds;
            var snapshot = ReadRosterSnapshot(targetUsesIntendedMasks ? targetSeatRoles : null, out var presentIds);
            pendingDepartures.AddRange(slotRoster.Observe(snapshot));
            currentSlotMemberIds = presentIds;
            var present = slotRoster.Members.Select(m => m.SlotRole).ToList();
            var open = new List<VacantCompositionSeat>();
            for (int i = 1; i < 8 && i < seated.Length; i++)
            {
                if (seated[i] != 0 && currentSlotMemberIds.Contains(seated[i])) continue;
                if (targetUsesIntendedMasks)
                {
                    if (targetSeatRoles == null || !targetSeatRoles[i].HasValue || intendedSeats == null || intendedSeats[i] == 0)
                        continue;
                }
                else if (flags[i] == 0)
                {
                    continue;
                }
                open.Add(new VacantCompositionSeat(i, flags[i], targetUsesIntendedMasks ? null : DepartedRoleForSeat(i)));
            }
            return PartyComposition.ValidateSeats(targetRoles, present, open, targetUsesIntendedMasks ? intendedSeats : null);
        }
    }
}
