#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Dalamud.Game.Gui.PartyFinder.Types;
using Dalamud.Plugin.Services;

namespace PfPresets
{
    /// <summary>
    /// The Party Finder tab's listings: everything the game has up, read when the player asks for
    /// it - see <see cref="Refresh"/>.
    ///
    /// It also keeps the last listing seen from each leader, whoever asked the game for it, so a
    /// party member whose game has lost the leader's listing can still be told the duty and the
    /// seats - see <see cref="LeaderListing"/>. Nothing is sent anywhere, and <c>args.Visible</c>
    /// is never touched.
    /// </summary>
    internal sealed class PfBoard : IDisposable
    {
        private const int DescriptionMax = 400;

        private readonly IPartyFinderGui partyFinderGui;
        private readonly IDataManager dataManager;
        private readonly IPluginLog log;
        private readonly WorldHelper worlds;
        private readonly PfAutomation automation;

        private readonly object gate = new();

        private Dictionary<int, uint>? jobByFlagBit;

        public PfBoard(IPartyFinderGui partyFinderGui, IDataManager dataManager, IPluginLog log,
            WorldHelper worlds, PfAutomation automation)
        {
            this.partyFinderGui = partyFinderGui;
            this.dataManager = dataManager;
            this.log = log;
            this.worlds = worlds;
            this.automation = automation;

            this.partyFinderGui.ReceiveListing += OnReceiveListing;
        }

        public void Dispose()
        {
            this.partyFinderGui.ReceiveListing -= OnReceiveListing;
        }

        // ── The tab ───────────────────────────────────────────────

        /// <summary>What the last finished read found. Replaced whole, never edited in place, so
        /// the window can be drawing it while a read runs.</summary>
        public IReadOnlyList<PfBoardUpload> Listings { get; private set; } = Array.Empty<PfBoardUpload>();

        /// <summary>When <see cref="Listings"/> was read. Null before the first read.</summary>
        public DateTime? ReadAt { get; private set; }

        /// <summary>What stopped or shortened the last read, for the tab. Null when it read
        /// everything.</summary>
        public string? Problem { get; private set; }

        /// <summary>True while a read is running.</summary>
        public bool Reading => incoming != null;

        /// <summary>How many listings the read in progress has so far.</summary>
        public int ReadingCount
        {
            get
            {
                lock (gate)
                    return incoming?.Count ?? 0;
            }
        }

        /// <summary>Listings the read in progress has been handed, by id: one that moves a page
        /// while it is being read arrives twice.</summary>
        private volatile Dictionary<ulong, PfBoardUpload>? incoming;

        /// <summary>Listings handed over so far, counted however they turn out: how a read knows a
        /// page arrived.</summary>
        private int received;

        /// <summary>Bumped when the list stops being this character's, so a read that is still
        /// running does not bring it back.</summary>
        private int generation;

        /// <summary>Reads every listing from the game. The old list stays up until the new one is
        /// complete, and after a read that failed.</summary>
        public void Refresh()
        {
            int mine;
            lock (gate)
            {
                if (incoming != null)
                    return;
                incoming = new Dictionary<ulong, PfBoardUpload>();
                mine = generation;
            }

            _ = Task.Run(async () =>
            {
                try
                {
                    var (result, why) = await automation.ReadAllListingsAsync(() => Volatile.Read(ref received)).ConfigureAwait(false);
                    lock (gate)
                    {
                        if (mine != generation)
                            return;
                        if (result is PfAutomation.ListingRead.Complete or PfAutomation.ListingRead.Partial)
                        {
                            Listings = incoming!.Values.ToList();
                            ReadAt = DateTime.UtcNow;
                        }

                        // With nothing read yet, a wrong moment is not worth saying: the tab reads by
                        // itself as soon as it has passed.
                        Problem = result == PfAutomation.ListingRead.NotNow && ReadAt == null ? null : why;
                    }
                }
                catch (Exception ex)
                {
                    log.Error(ex, "[PF Board] Reading the Party Finder failed.");
                    Problem = "Reading the Party Finder failed. The log has the details.";
                }
                finally
                {
                    incoming = null;
                }
            });
        }

        /// <summary>The list belongs to whoever read it: another character can be in another region,
        /// with other duties unlocked.</summary>
        public void Clear()
        {
            lock (gate)
            {
                generation++;
                Listings = Array.Empty<PfBoardUpload>();
                ReadAt = null;
                Problem = null;
            }
        }

        private void OnReceiveListing(IPartyFinderListing listing, IPartyFinderListingEventArgs args)
        {
            Interlocked.Increment(ref received);
            try
            {
                var upload = ToUpload(listing);
                if (upload == null)
                    return;

                // Kept by leader: it is how a member whose game has lost the leader's listing
                // still knows the duty and the seats. See LeaderListing.
                lock (gate)
                {
                    if (incoming != null)
                        incoming[upload.Id] = upload;
                    seenByLeader[$"{upload.LeaderName}@{upload.LeaderWorld}".ToLowerInvariant()] = (upload, DateTime.UtcNow);
                    if (seenByLeader.Count > 2000)
                        seenByLeader.Clear();
                }
            }
            catch (Exception ex)
            {
                log.Debug($"[PF Board] Could not read a listing: {ex.Message}");
            }
        }

        /// <summary>Listings this client has read itself, by "leader@world", with when.</summary>
        private readonly Dictionary<string, (PfBoardUpload Listing, DateTime At)> seenByLeader = new();

        /// <summary>
        /// A leader's listing, for a member whose game no longer holds it: this client's own read
        /// of the Party Finder. Null when it has not seen it or it has run out.
        /// </summary>
        public LeaderListing? LeaderListing(string leaderName, uint leaderWorldId)
        {
            string world = worlds.GetWorldName(leaderWorldId);
            if (leaderName.Length == 0 || world.Length == 0)
                return null;
            string key = $"{leaderName}@{world}".ToLowerInvariant();
            var now = DateTime.UtcNow;

            (PfBoardUpload Listing, DateTime At) seen;
            bool haveSeen;
            lock (gate)
                haveSeen = seenByLeader.TryGetValue(key, out seen);

            if (haveSeen)
            {
                var left = TimeSpan.FromSeconds(seen.Listing.SecondsRemaining) - (now - seen.At);
                if (left > TimeSpan.Zero && seen.Listing.DutyType == 2)
                    return new LeaderListing((uint)seen.Listing.DutyId, seen.Listing.SlotsTotal,
                        GameMasks(seen.Listing.Slots), seen.Listing.Description, left);
            }

            return null;
        }

        /// <summary>A listing's seats as the game's own job masks, eight of them: the board keeps
        /// Dalamud's JobFlags, and the seat arithmetic reads the game's bit order.</summary>
        private ulong[] GameMasks(List<PfBoardSlot> slots)
        {
            var masks = new ulong[8];
            for (int i = 0; i < slots.Count && i < 8; i++)
            {
                foreach (uint job in JobsAccepted(slots[i].Accepting))
                {
                    int bit = JobMasks.GetGameJobBitIndex(job);
                    if (bit >= 0)
                        masks[i] |= 1UL << bit;
                }
            }
            return masks;
        }

        private PfBoardUpload? ToUpload(IPartyFinderListing listing)
        {
            if (listing.Id == 0)
                return null;

            string leader = listing.Name.TextValue.Trim();
            string leaderWorld = worlds.GetWorldName(listing.HomeWorld.RowId);
            string createdWorld = worlds.GetWorldName(listing.World.RowId);

            if (leader.Length == 0 || leaderWorld.Length == 0 || createdWorld.Length == 0)
                return null;

            // A listing lives an hour at most; anything else is not one that is up.
            if (listing.SecondsRemaining <= 0 || listing.SecondsRemaining > 3600)
                return null;

            var jobs = listing.RawJobsPresent.ToArray();
            var slots = new List<PfBoardSlot>(listing.Slots.Count);

            int i = 0;
            foreach (var slot in listing.Slots)
            {
                // Dalamud hands the seat's jobs over as individual flags; folded back into the one
                // mask the game sent, which is the compact thing to store.
                ulong mask = 0;
                foreach (var flag in slot.Accepting)
                    mask |= (ulong)flag;

                slots.Add(new PfBoardSlot
                {
                    Accepting = mask.ToString(),
                    Job = i < jobs.Length ? jobs[i] : 0,
                });
                i++;
            }

            // Decoded the way every other comment in the plugin is, so an auto-translate phrase
            // arrives as one bracket glyph each side and the game's symbols come through as they are.
            string description = CommentText.Decode(listing.Description.Encode()).Trim();
            if (description.Length > DescriptionMax)
                description = description[..DescriptionMax];

            return new PfBoardUpload
            {
                Id = listing.Id,
                LeaderName = leader,
                LeaderWorld = leaderWorld,
                CreatedWorld = createdWorld,
                DataCentre = worlds.GetDataCentre(createdWorld),
                DutyId = listing.RawDuty,
                DutyType = (int)listing.DutyType,
                Category = (int)listing.Category,
                Description = description,
                MinIlvl = listing.MinimumItemLevel,
                Beginners = listing.BeginnersWelcome,
                Objective = (int)listing.Objective,
                Conditions = (int)listing.Conditions,
                LootRules = (int)listing.LootRules,
                SearchArea = (int)listing.SearchArea,
                DutySettings = (int)listing.DutyFinderSettings,
                Parties = listing.Parties,
                Slots = slots,
                SlotsFilled = listing.SlotsFilled,
                SlotsTotal = listing.SlotsAvailable,
                SecondsRemaining = listing.SecondsRemaining,
                EndsAt = DateTime.UtcNow.AddSeconds(listing.SecondsRemaining),
            };
        }

        // ── Slots ─────────────────────────────────────────────────

        /// <summary>
        /// The ClassJob ids a slot's mask takes, decoded with Dalamud's own JobFlags table.
        ///
        /// Not <see cref="JobData"/>'s BitIndex: that is the bitfield the recruitment window
        /// writes, and the listing packet orders its bits differently. Whoever uploaded the mask
        /// encoded it as JobFlags, so it is read back the same way.
        /// </summary>
        public IEnumerable<uint> JobsAccepted(string accepting)
        {
            if (!ulong.TryParse(accepting, out ulong mask) || mask == 0)
                yield break;

            var map = JobByFlagBit();
            for (int bit = 0; bit < 64; bit++)
            {
                if ((mask & (1UL << bit)) != 0 && map.TryGetValue(bit, out uint job))
                    yield return job;
            }
        }

        private Dictionary<int, uint> JobByFlagBit()
        {
            if (jobByFlagBit != null)
                return jobByFlagBit;

            var map = new Dictionary<int, uint>();
            foreach (JobFlags flag in Enum.GetValues(typeof(JobFlags)))
            {
                ulong value = (ulong)flag;
                if (value == 0 || (value & (value - 1)) != 0)
                    continue;

                try
                {
                    if (flag.ClassJob(dataManager) is { } cj)
                        map[System.Numerics.BitOperations.Log2(value)] = cj.RowId;
                }
                catch
                {
                    // A flag the sheet has no row for; it simply decodes to nothing.
                }
            }

            jobByFlagBit = map;
            return map;
        }
    }
}
#endif
