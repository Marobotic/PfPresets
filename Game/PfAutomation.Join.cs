using System;
using System.Numerics;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Dalamud.Game.ClientState.Conditions;
using FFXIVClientStructs.FFXIV.Client.UI;
using FFXIVClientStructs.FFXIV.Client.UI.Agent;
using FFXIVClientStructs.FFXIV.Component.GUI;

namespace PfPresets
{
    /// <summary>
    /// The game half of coordinated joining: joining a listing by id, typing its private password,
    /// travelling, and swapping the host's listing between its public and private forms.
    ///
    /// EVERY GAME READ AND CLICK HAPPENS ON THE FRAMEWORK THREAD. These flows are long - a data
    /// centre travel takes minutes - so they run as tasks, but nothing in them touches game memory
    /// except inside <c>framework.RunOnFrameworkThread</c>. The first pass read the party list and
    /// the recruitment agent straight from a thread-pool thread, which is a crash waiting for a
    /// zone change to line up with it.
    ///
    /// EVERYTHING HERE FAILS CLOSED. A window that does not appear, or a button that is not where
    /// it was, ends the attempt with a reason; nothing clicks a node it could not identify.
    /// </summary>
    public partial class PfAutomation
    {
        // ── Reads (framework thread only) ───────────────────────────

        /// <summary>
        /// This character's listing id, as last seen in its own detail window.
        ///
        /// NOT agent->OwnListingId ALONE. That field is often still zero after a post, and is only
        /// trustworthy for a moment around our own submit (see IsRecruiting). The listing's own
        /// detail window is what reliably carries the id - it is where the Auto Refresher reads the
        /// clock from - so the id is remembered whenever that window shows our listing, and
        /// forgotten when the listing ends.
        /// </summary>
        private ulong knownOwnListingId;
        private DateTime nextOwnListingProbe = DateTime.MinValue;

        public unsafe ulong ResolveOwnListingId()
        {
            var agent = AgentLookingForGroup.Instance();
            if (agent == null)
                return 0;

            var viewed = agent->LastViewedListing;
            if (viewed.ListingId != 0 && viewed.LeaderContentId == playerState.ContentId)
            {
                knownOwnListingId = viewed.ListingId;
                CaptureOwnListingPreset(viewed);
            }

            if (knownOwnListingId == 0 && agent->OwnListingId != 0
                && Environment.TickCount64 - listingSubmittedTick <= SubmitGraceMs)
                knownOwnListingId = agent->OwnListingId;

            return knownOwnListingId;
        }

        /// <summary>The inputs to "are we recruiting", for the log when the answer is surprising.</summary>
        public unsafe string DescribeRecruitingState()
        {
            var agent = AgentLookingForGroup.Instance();
            uint status = objectTable.LocalPlayer?.OnlineStatus.RowId ?? 0;
            return $"online status {status}, recruiting set {RecruitingStatusSet()}, leader {IsPartyLeader()}, agent listing {(agent == null ? 0 : agent->OwnListingId)}, "
                + $"known listing {knownOwnListingId}";
        }

        public string? GetOwnListingId()
        {
            ulong id = ResolveOwnListingId();
            return id == 0 ? null : id.ToString();
        }

        /// <summary>
        /// When the listing is up but its id has not been seen, opens its detail window for a moment
        /// and presses Back - the Auto Refresher's own clock reading, which also yields the id. Not
        /// while the player is using the Party Finder or is busy, and at most every 20 seconds.
        /// Framework thread; the round trip itself runs as a task.
        /// </summary>
        public void ProbeOwnListingIfUnknown(bool force = false)
        {
            var now = DateTime.UtcNow;
            if (now < nextOwnListingProbe || disposed)
                return;
            if (knownOwnListingId != 0 && !(force && (OwnListingAsPreset == null || OwnListingSlotMasks == null)))
                return;
            nextOwnListingProbe = now + TimeSpan.FromSeconds(20);

            if (!IsRecruiting() || !IsPartyLeader() || isRefreshExecuting
                || isEndingRecruitment || isCapturingListing || !CanTouchTheWindow())
                return;

            pluginLog.Information("[PF Board] Reading our own listing once to learn its id.");
            _ = Task.Run(ReadOwnListingTimeLeftAsync);
        }

        /// <summary>
        /// The duty, seat count and closed seats of the listing this client is recruiting with.
        /// Closed seats are the ones written as a zero job mask - the preset's omitted slots, which
        /// the apply flow moves to the end of the party.
        /// </summary>
        public unsafe (uint DutyId, int Total, List<int> OmittedSlots) GetCurrentListingShape()
        {
            var agent = AgentLookingForGroup.Instance();
            if (agent == null)
                return (0, 8, new List<int>());

            var info = &agent->StoredRecruitmentInfo;
            int total = info->NumberOfSlotsInMainParty;
            if (total <= 0 || total > 8)
                total = 8;

            var masks = SlotMasksOf(info);
            var omitted = new List<int>();
            for (int i = 0; i < total && i < masks.Length; i++)
            {
                if (masks[i] == 0)
                    omitted.Add(i);
            }

            return (info->SelectedDutyId, total, omitted);
        }

        /// <summary>Where the character is, read on the framework thread. Empty names while
        /// logged out or mid-travel.</summary>
        public Task<(bool Ready, string World, string DataCentre)> ReadLocationAsync()
            => framework.RunOnFrameworkThread(() =>
            {
                bool transitioning = condition[ConditionFlag.BetweenAreas]
                    || condition[ConditionFlag.BetweenAreas51]
                    || condition[ConditionFlag.LoggingOut];
                if (!clientState.IsLoggedIn || !playerState.IsLoaded || transitioning)
                    return (false, string.Empty, string.Empty);

                var world = playerState.CurrentWorld.ValueNullable;
                return (world != null,
                    world?.Name.ToString() ?? string.Empty,
                    world?.DataCenter.ValueNullable?.Name.ToString() ?? string.Empty);
            });

        /// <summary>How many people besides this character are in the party, read on the
        /// framework thread.</summary>
        public Task<int> CountOtherPartyMembersAsync()
            => framework.RunOnFrameworkThread(() => GetOtherPartyMemberDetails().Count);

        // ── The recruiter's own listing ─────────────────────────────

        /// <summary>What this character's own listing says, read from the recruitment the game is
        /// holding for it. Framework thread.</summary>
        public sealed record OwnListing(
            string Id,
            uint DutyId,
            int DutyType,
            int Category,
            int Total,
            ulong[] GameMasks,
            string Comment,
            bool Beginners,
            int Objective,
            int LootRule,
            bool Private,
            int Conditions,
            int DutySettings,
            int MinIlvl);

        /// <summary>Bumped every time the listing is (re)posted: the plugin's own apply and refresh,
        /// and an Edit then Recruit done by hand. What the board report keys its re-sends on.</summary>
        public int ListingRevision { get; private set; }

        private bool conditionWasOpen;
        private DateTime? conditionClosedAt;

        /// <summary>
        /// Watches for the listing being posted or re-posted, whoever did it. Every post goes through
        /// the Recruitment Criteria window, so a close of that window with the listing still up
        /// afterwards is a post - which also gives the listing a fresh hour. Framework thread, a
        /// couple of times a second.
        /// </summary>
        public void TrackOwnListing()
        {
            bool recruiting = IsRecruiting();
            TrackRecruitmentWindow(recruiting);
            TrackJoinedJobs();

            bool open;
            unsafe
            {
                open = GetVisibleConditionAddon() != null;
            }

            var now = DateTime.UtcNow;
            if (conditionWasOpen && !open)
                conditionClosedAt = now;
            conditionWasOpen = open;

            // The online status takes a moment to catch up with the post.
            if (conditionClosedAt is { } closed && now - closed > TimeSpan.FromSeconds(2))
            {
                conditionClosedAt = null;
                if (recruiting)
                {
                    capturedTimeLeft = ListingLifetime;
                    capturedAt = now;
                    ListingRevision++;

                    // A post this plugin did not write the seats for - an Edit by hand - may have
                    // changed them, so the remembered layout no longer describes the listing. The
                    // Auto Refresher and the slot adjuster re-post the same seats, so theirs keep it.
                    if (!intendedWritePending && !isRefreshExecuting)
                        intendedSeats = null;
                    intendedWritePending = false;
                }
            }
        }

        /// <summary>The recruitment the game is holding, without needing the listing id: the seat
        /// masks as written (omitted seats are zero), and the password (10000 = none).</summary>
        public sealed record RecruitmentState(uint DutyId, int Total, ulong[] Masks, ushort Password);

        public unsafe RecruitmentState? ReadRecruitmentState()
        {
            var agent = AgentLookingForGroup.Instance();
            if (agent == null)
                return null;

            var info = &agent->StoredRecruitmentInfo;
            int total = info->NumberOfSlotsInMainParty;
            if (total <= 0 || total > 8)
                return null;

            return new RecruitmentState(info->SelectedDutyId, total, SlotMasksOf(info), info->Password);
        }

        /// <summary>
        /// This character's own listing's seats, for drawing every one of them: how many the party
        /// has, the accepted-jobs mask of each seat nobody is sitting in, and how many are closed
        /// (omitted, or held for an applicant). Null when not recruiting as leader.
        /// </summary>
        public unsafe (int Seats, List<ulong> Vacant, int Closed)? OwnListingSeats()
        {
            if (!IsRecruiting() || !IsPartyLeader())
                return null;

            var agent = AgentLookingForGroup.Instance();
            if (agent == null)
                return null;

            var info = &agent->StoredRecruitmentInfo;
            int total = info->NumberOfSlotsInMainParty;
            if (total <= 0 || total > 8)
                return null;

            // Leading it, the joiners are everybody else in the party.
            var joiners = GetOtherPartyMemberDetails()
                .Where(m => !m.IsSupportNpc && m.ContentId != 0)
                .Select(m => (m.ContentId, m.JobId)).ToList();
            return SeatsFrom(total, SlotMasksOf(info), info->MemberContentIds.ToArray(), joiners);
        }

        /// <summary>
        /// The seats of the listing this party is in, for drawing every one of them: your own when
        /// you lead it, otherwise the leader's as the snapshot read it - from the game's copy, or
        /// the board's. Null when there is no listing, or no copy of it to read.
        /// </summary>
        public (int Seats, List<ulong> Vacant, int Closed)? ListingSeats(RecruitmentSnapshot snap)
        {
            if (OwnListingSeats() is { } own)
                return own;

            if (!snap.IsRecruiting || snap.IsLeader || snap.DetailsUnavailable
                || snap.SeatMasks.Count < 8 || snap.SlotsTotal is <= 0 or > 8)
                return null;

            // A member's joiners are everybody but the leader - who sits in the first seat, which is
            // never counted as open - and that includes you. Counting the leader and leaving you out
            // took a seat away for the leader's job and left yours showing as empty.
            ulong leader = GetPartyLeaderContentId();
            var joiners = GetOtherPartyMemberDetails()
                .Where(m => !m.IsSupportNpc && m.ContentId != 0 && m.ContentId != leader)
                .Select(m => (m.ContentId, m.JobId)).ToList();
            joiners.Add((playerState.ContentId, GetLocalPlayerJobId()));
            return SeatsFrom(snap.SlotsTotal, snap.SeatMasks.ToArray(), null, joiners);
        }

        /// <summary>
        /// Which seats of a listing are open and which are closed, given its seat count and each
        /// seat's game job mask. <paramref name="seated"/> is the listing's own record of who sits
        /// where, which only the leader's copy has; without it the count is arithmetic alone.
        /// </summary>
        private (int Seats, List<ulong> Vacant, int Closed) SeatsFrom(int total, ulong[] masks, ulong[]? seated,
            List<(ulong ContentId, uint JobId)> joiners)
        {
            seated ??= Array.Empty<ulong>();
            var present = new HashSet<ulong> { playerState.ContentId };
            foreach (var m in GetOtherPartyMemberDetails())
                if (m.ContentId != 0)
                    present.Add(m.ContentId);

            bool seatingKnown = false;
            for (int i = 0; i < total && i < seated.Length; i++)
                seatingKnown |= seated[i] != 0;

            var vacant = new List<ulong>();
            int closed = 0;
            for (int i = 1; i < total; i++)
            {
                if (masks[i] == 0)
                {
                    closed++;
                    continue;
                }
                if (seatingKnown && i < seated.Length && seated[i] != 0 && present.Contains(seated[i]))
                    continue;
                vacant.Add(masks[i]);
            }

            // THE COUNT IS ARITHMETIC, NOT THE GAME'S SEATING. The listing's record of who sits where
            // does not follow people joining - it still said the five newcomers' seats were empty,
            // and the list grew to eleven rows for a listing of seven. However many open seats there
            // are, it is the seats less the closed ones less the people in the party.
            int expected = Math.Max(0, total - closed - 1 - joiners.Count);
            if (vacant.Count > expected)
            {
                // Which seats the joiners took: for each, the NARROWEST open seat their job fits
                // (the job they joined as). A tank goes in the tank-only seat before the tank-or-DPS
                // one, so the flexible seat is the one left open, as the game would leave it. Any
                // left over come off the end.
                foreach (var (contentId, jobId) in joiners)
                {
                    if (vacant.Count <= expected)
                        break;
                    uint job = JoinedJob(contentId, jobId);
                    int at = -1;
                    for (int i = 0; i < vacant.Count; i++)
                    {
                        if (MaskTakesJob(vacant[i], job)
                            && (at < 0 || BitOperations.PopCount(vacant[i]) < BitOperations.PopCount(vacant[at])))
                            at = i;
                    }
                    if (at >= 0)
                        vacant.RemoveAt(at);
                }
                while (vacant.Count > expected)
                    vacant.RemoveAt(vacant.Count - 1);
            }

            // AN OMITTED SEAT IS NOT IN THE LISTING AT ALL. The game drops it from the seat count
            // rather than posting it with no jobs, so a full party with one seat omitted is a
            // listing of seven - and the list showed seven rows with the omitted one missing. Past
            // four seats the duty is a full party of eight, so whatever the count is short of eight
            // was omitted. (Four or fewer could be a light party or a full one half omitted; with
            // nothing to tell them apart, nothing is added.)
            if (total > 4)
                closed += 8 - total;

            return (total, vacant, closed);
        }

        /// <summary>Whether a seat's game job mask takes this job.</summary>
        internal static bool MaskTakesJob(ulong mask, uint job)
        {
            if (job == 0)
                return false;
            for (int bit = 0; bit < 64; bit++)
            {
                if ((mask & (1UL << bit)) != 0 && JobMasks.GetJobIdFromGameBit(bit) == job)
                    return true;
            }
            return false;
        }

        /// <summary>Time left on this character's own listing: exact when the game has shown it,
        /// else counted from when it was posted or first seen.</summary>
        public TimeSpan? OwnListingTimeLeft() => ComputeTimeLeft(out _);

        public unsafe OwnListing? ReadOwnListing()
        {
            var agent = AgentLookingForGroup.Instance();
            ulong id = ResolveOwnListingId();
            if (agent == null || id == 0)
                return null;

            var info = &agent->StoredRecruitmentInfo;
            int total = info->NumberOfSlotsInMainParty;
            if (total <= 0 || total > 8)
                return null;

            byte* comment = (byte*)info + OffsetComment;
            return new OwnListing(
                id.ToString(),
                info->SelectedDutyId,
                *((byte*)info + OffsetSpecificDutyFlag),
                (int)info->SelectedCategory,
                total,
                SlotMasksOf(info),
                CommentText.Decode(comment, MaxCommentLength + 1),
                info->BeginnerFriendly != 0,
                (int)info->Objective,
                (int)info->LootRule,
                info->Password < 10000,
                (int)info->CompletionStatus,
                (int)info->DutyFinderSettingFlags,
                agent->AvgItemLvEnabled != 0 ? Math.Min((int)agent->AvgItemLv, 999) : 0);
        }

        // ── Chat commands ───────────────────────────────────────────

        /// <summary>
        /// Types a command into the chat box, exactly as if the player had. Plugin commands such as
        /// Lifestream's /li are dispatched by Dalamud from the same path, so this reaches them too.
        /// </summary>
        public Task<bool> SendChatCommandAsync(string command)
        {
            if (string.IsNullOrWhiteSpace(command) || !command.StartsWith('/') || command.Length > 100
                || command.IndexOfAny(new[] { '\r', '\n' }) >= 0)
                return Task.FromResult(false);

            return framework.RunOnFrameworkThread(() =>
            {
                unsafe
                {
                    var ui = UIModule.Instance();
                    if (ui == null)
                        return false;

                    var entry = FFXIVClientStructs.FFXIV.Client.System.String.Utf8String
                        .FromSequence(Encoding.UTF8.GetBytes(command));
                    ui->ProcessChatBoxEntry(entry);
                    entry->Dtor(true);
                    return true;
                }
            });
        }

        /// <summary>
        /// This character's average item level, as the game averages it: the twelve gear slots,
        /// with the main hand counted twice when there is nothing in the off hand. Zero when the
        /// gear cannot be read.
        /// </summary>
        public unsafe int AverageItemLevel()
        {
            var inv = FFXIVClientStructs.FFXIV.Client.Game.InventoryManager.Instance();
            if (inv == null)
                return 0;
            var eq = inv->GetInventoryContainer(FFXIVClientStructs.FFXIV.Client.Game.InventoryType.EquippedItems);
            if (eq == null || !eq->IsLoaded)
                return 0;

            int Level(int slot)
            {
                var item = eq->GetInventorySlot(slot);
                return item == null || item->ItemId == 0 ? 0 : dutyDataHelper.ItemLevelOf(item->ItemId);
            }

            int[] slots = { 0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12 };
            int sum = 0;
            foreach (int slot in slots)
                sum += Level(slot);
            if (Level(1) == 0)
                sum += Level(0);
            return sum / 12;
        }

        /// <summary>How many parties of eight a duty takes: 1 for a light or full party, 3 for an
        /// alliance raid, 6 for a 48-player field operation. From the duty's own queue size.</summary>
        public int PartiesForDuty(uint dutyRowId)
            => dutyDataHelper.GetDutyEntry(dutyRowId) is { QueueMaxPlayers: > 8 } duty
                ? Math.Clamp((int)duty.QueueMaxPlayers / 8, 1, 6)
                : 1;

        /// <summary>Whether this character has completed an instanced duty, by its
        /// ContentFinderCondition row. Null when the duty is not one the game keeps that record for.</summary>
        public unsafe bool? DutyCompleted(uint dutyRowId)
        {
            var duty = dutyDataHelper.GetDutyEntry(dutyRowId);
            if (duty == null || duty.ContentLinkType != 1 || duty.ContentRowId == 0)
                return null;
            return FFXIVClientStructs.FFXIV.Client.Game.UI.UIState.IsInstanceContentCompleted(duty.ContentRowId);
        }
    }
}
