#if PFP_RATINGS
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Threading.Tasks;
using Dalamud.Plugin.Services;

namespace PfPresets
{
    /// <summary>
    /// Publishes the party this character is sitting in while it is listed in the party finder,
    /// and reads back the party behind a listing somebody else owns.
    ///
    /// ONE PARTICIPANT DESCRIBES THE WHOLE PARTY. This used to send only the local character, on
    /// the reasoning that the other seven had not agreed to be published. The result was a feature
    /// that could not work: a reader learned one name they could usually already see, and the
    /// panel only filled up if every seat happened to be running this plugin. Reporting the party
    /// is what makes one user enough, which is how PFRadar behaves and what was asked for.
    ///
    /// WHAT LEAVES THIS MACHINE, EXACTLY: the leader's name and world (the key everyone matches
    /// on), the duty id, and for every party member their name, world and job - all of it already
    /// on this client's screen, and none of it beyond what standing in that party would show you.
    ///
    /// WHAT STILL BOUNDS IT: only a listed party is ever sent, never a private one. It goes up
    /// while the listing is up and comes down when it ends, and the server forgets a report within
    /// the hour regardless - this describes a party recruiting in public right now, not where
    /// anybody has been. It is off for anybody who turns it off.
    ///
    /// THE TWO HALVES ARE GATED SEPARATELY, and PFRadar only stops one of them. Publishing needs no
    /// hook and carries on; reading back is what the panel does, and the panel stands down. See
    /// <see cref="Reporting"/> and <see cref="Reading"/>.
    /// </summary>
    internal sealed class PfCrowdsource
    {
        /// <summary>How often a standing report is refreshed while nothing about the party has
        /// changed. The row carries its own timestamp and the server expires it, so this is a
        /// heartbeat rather than a write per frame - a party that actually changes is reported at
        /// the next tick, not at the next heartbeat.</summary>
        private static readonly TimeSpan ReportEvery = TimeSpan.FromMinutes(2);

        /// <summary>How long a looked-up roster is trusted before asking again. A party fills over
        /// minutes, not seconds, and the panel is read for a moment.</summary>
        private static readonly TimeSpan RosterFreshFor = TimeSpan.FromSeconds(45);

        /// <summary>How often the reporting half looks at the world at all.</summary>
        private static readonly TimeSpan TickEvery = TimeSpan.FromSeconds(5);

        private readonly PfApiClient api;
        private readonly Configuration config;
        private readonly IPluginLog log;
        private readonly PfAutomation pfAutomation;
        private readonly WorldHelper worlds;
        private readonly Func<CharacterIdentity?> localIdentity;
        private readonly Func<string> currentWorld;
        private readonly Func<bool> suppressed;

        private DateTime lastTick = DateTime.MinValue;
        private DateTime lastReport = DateTime.MinValue;

        /// <summary>
        /// A frame number for <c>GetSnapshot</c> that cannot collide with the UI's.
        ///
        /// That method caches one snapshot keyed on the number it is handed, and the UI hands it
        /// <c>ImGui.GetFrameCount()</c>. Passing anything from this side that could ever equal an
        /// ImGui frame count - a tick count, say - risks the UI being handed a snapshot built on a
        /// different frame, which is a stale party list drawn as a current one.
        ///
        /// ImGui frame counts are never negative, so counting down from zero can never be mistaken
        /// for one. The cost is that our call rebuilds rather than sharing the UI's snapshot, which
        /// at once every five seconds is nothing.
        /// </summary>
        private int snapshotTicket = -1;

        /// <summary>The key we last reported under, so a listing that ends can be withdrawn from
        /// and a party whose leader changes does not leave a row behind under the old one.</summary>
        private string reportedUnder = string.Empty;

        /// <summary>
        /// The roster we last sent, flattened, so a party that CHANGES is published within five
        /// seconds instead of within two minutes.
        ///
        /// This is the difference between a panel that is worth looking at and one that is not.
        /// Somebody reads a listing to decide whether to join it, and a two-minute-old answer to
        /// "who is in this" describes a party that has since filled or emptied. Comparing what we
        /// are about to say against what we last said costs a string per tick and makes the
        /// heartbeat purely a backstop against a dropped request.
        /// </summary>
        private string reportedRoster = string.Empty;

        private readonly ConcurrentDictionary<string, (DateTime When, List<PfMember> Members)> rosters = new();
        private readonly ConcurrentDictionary<string, byte> rosterInFlight = new();

        /// <summary>Puts the listing this party joined through on the board. Set by Plugin in a build
        /// with the board; while null, only the names are reported.</summary>
        internal Action<PfAutomation.FreshListing>? ShareListing { get; set; }

        public PfCrowdsource(PfApiClient api, Configuration config, IPluginLog log,
            PfAutomation pfAutomation, WorldHelper worlds,
            Func<CharacterIdentity?> localIdentity, Func<string> currentWorld, Func<bool> suppressed)
        {
            this.api = api;
            this.config = config;
            this.log = log;
            this.pfAutomation = pfAutomation;
            this.worlds = worlds;
            this.localIdentity = localIdentity;
            this.currentWorld = currentWorld;
            this.suppressed = suppressed;
        }

        /// <summary>
        /// Whether this install publishes its own party.
        ///
        /// PFRADAR IS NOT A REASON TO STOP. This used to be one property covering both halves, and
        /// the conflict switched off both - so loading PFRadar took this character's row down and
        /// left everybody else's panel unable to see a party that was sitting right there in the
        /// listing. Withdrawing is a claim that the party has gone, and it had not.
        ///
        /// The conflict is about a hook, and this half does not use it: the party comes from
        /// PfAutomation and the game's own party list, exactly as it does with PFRadar absent. What
        /// cannot coexist is two plugins hooked to the listing-detail function, and that is the
        /// reading half's problem - see <see cref="Reading"/>.
        ///
        /// Somebody who does not want to publish still turns it off, and that switch is untouched.
        /// </summary>
        public bool Reporting
            => config.PfCrowdsourceEnabled && config.CommunityEnabled && !PfRetirement.Over;

        /// <summary>
        /// Whether this install reads other people's parties back.
        ///
        /// This is the half the conflict really applies to. The only thing that asks for a roster is
        /// the panel beside a listing, and that panel needs the listing hook to know which listing
        /// is open - which stands down for PFRadar. With nothing to draw into there is nothing to
        /// ask for, so the request is not made either.
        /// </summary>
        public bool Reading
            => Reporting && !suppressed();

        // ── Reporting ─────────────────────────────────────────────

        /// <summary>
        /// Called every frame; does something about once every five seconds.
        ///
        /// The whole reporting half lives here rather than reacting to an event, because "am I in a
        /// listing" has no event - the listing goes up, fills, and comes down through several
        /// different mechanisms, and polling a cheap flag is more honest than trying to hook them
        /// all and missing one.
        /// </summary>
        /// <summary>The most a party holds; at this many it is full and no longer recruiting.</summary>
        private const int FullParty = 8;

        /// <summary>Seats the listing we are in offers, as the last snapshot read them: fewer than
        /// eight for a light party or one with seats omitted. Zero when the listing's details were
        /// not readable, which leaves only <see cref="FullParty"/> to go on.</summary>
        private int listingSeats;

        public void Tick()
        {
            if (DateTime.UtcNow - lastTick < TickEvery)
                return;

            lastTick = DateTime.UtcNow;

            // Minted here rather than above, so it advances once per tick instead of once per
            // frame - the counter only has to be unique against ImGui's, not busy.
            int frameCount = snapshotTicket--;

            try
            {
                if (!Reporting)
                {
                    Withdraw();
                    return;
                }

                // Before asking whether we are in a listing: let the game's own copy of the
                // leader's listing count, if it has one. The watcher that normally does this only
                // runs while the status card is drawing, and this half of the plugin runs with the
                // window shut - which is why a cross-world member reported nothing.
                pfAutomation.NoteListingIfGameHasIt();

                if (!TryGetListingKey(frameCount, out string leaderName, out string leaderWorld))
                {
                    // Not in a listing any more - take the row down rather than letting it age out,
                    // so somebody looking at that party stops being told we are in it.
                    Withdraw();
                    return;
                }

                string key = $"{leaderName}@{leaderWorld}";

                var me = localIdentity();
                if (me is not { IsValid: true })
                    return;

                var (jobId, _) = pfAutomation.GetLocalJobAndLevel();
                var members = CollectParty(me, jobId);
                string standingOn = currentWorld();

                // Nothing worth publishing. Not a withdrawal - the listing is still up and we are
                // still in it, so this is a party read that came back empty for a beat rather than
                // a party that has gone.
                if (members.Count == 0)
                    return;

                // A party of eight is full, and a full party is not recruiting - the game takes the
                // listing down when the last seat fills, but this client can go on believing it is
                // in one, and a full party stayed on the board as "8/8". Taken down instead. The
                // same goes for a light party at four, or a listing with seats omitted once the
                // rest are taken.
                if (members.Count >= FullParty || (listingSeats > 0 && members.Count >= listingSeats))
                {
                    Withdraw();
                    return;
                }

                string roster = RosterSignature(members);

                // A changed listing or a changed party is a report NOW rather than at the next
                // heartbeat; an unchanged one waits for the heartbeat.
                bool changed = key != reportedUnder || roster != reportedRoster;

                if (!changed && DateTime.UtcNow - lastReport < ReportEvery)
                    return;

                lastReport = DateTime.UtcNow;
                reportedUnder = key;
                reportedRoster = roster;

                // THE LISTING TOO, NOT JUST THE NAMES. A member still holds the listing they joined
                // through; shared, the party is on the board as the listing it is - comment, seats,
                // time left - rather than as a bare list of names, however long it has been since
                // anybody on its data centre browsed the Party Finder. The leader's own listing is
                // reported by PfOwnListing, so only a member does this.
                if (ShareListing != null && pfAutomation.CapturedLeaderListing() is { } held)
                    ShareListing(held);

                _ = Task.Run(async () =>
                {
                    try
                    {
                        await api.ReportPfListingAsync(new PfReportRequest
                        {
                            LeaderName = leaderName,
                            LeaderWorld = leaderWorld,
                            Name = me.Name,
                            World = me.World,
                            Job = (int)jobId,
                            DutyId = (int)CurrentDutyId(frameCount),
                            CurrentWorld = standingOn,
                            Members = members,
                        }).ConfigureAwait(false);
                    }
                    catch (Exception ex)
                    {
                        log.Debug($"[PF] Report failed: {ex.Message}");
                    }
                });
            }
            catch (Exception ex)
            {
                log.Debug($"[PF] Tick failed: {ex.Message}");
            }
        }

        /// <summary>Takes our row down. Cheap to call when there is nothing to withdraw - it only
        /// does anything if we believe we have a row up.</summary>
        public void Withdraw()
        {
            if (reportedUnder.Length == 0)
                return;

            reportedUnder = string.Empty;
            reportedRoster = string.Empty;
            lastReport = DateTime.MinValue;

            _ = Task.Run(async () =>
            {
                try
                {
                    await api.WithdrawPfListingAsync().ConfigureAwait(false);
                }
                catch (Exception ex)
                {
                    log.Debug($"[PF] Withdraw failed: {ex.Message}");
                }
            });
        }

        /// <summary>
        /// The party as it stands, this character included.
        ///
        /// The local player comes from <paramref name="me"/> rather than from the party read,
        /// because both party proxies deliberately leave you out of their own list - and because
        /// in a party of one there is no list to be left out of. Somebody sitting alone on a fresh
        /// listing is exactly the case the panel most needs to answer.
        ///
        /// Duty Support NPCs are dropped: they hold a seat in the proxy with no content id and no
        /// name, and publishing them would put a blank row on somebody's screen.
        /// </summary>
        private List<PfMember> CollectParty(CharacterIdentity me, uint localJobId)
        {
            var members = new List<PfMember>(8)
            {
                // The job joined as, not the one worn now - the listing still says the former.
                new() { Name = me.Name, World = me.World, Job = (int)pfAutomation.LocalJoinedJob() },
            };

            var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
            {
                $"{me.Name}@{me.World}",
            };

            foreach (var member in pfAutomation.GetOtherPartyMemberDetails())
            {
                if (member.IsSupportNpc)
                    continue;

                string world = worlds.GetWorldName(member.HomeWorldId);

                // A member whose world has not resolved is skipped rather than sent with a blank
                // one: "name@" matches nothing on the reading side and would draw as a half-name.
                if (string.IsNullOrWhiteSpace(member.Name) || string.IsNullOrWhiteSpace(world))
                    continue;

                if (!seen.Add($"{member.Name}@{world}"))
                    continue;

                members.Add(new PfMember
                {
                    Name = member.Name,
                    World = world,
                    Job = (int)pfAutomation.JoinedJob(member.ContentId, member.JobId),
                });
            }

            return members;
        }

        /// <summary>
        /// A roster flattened to one string, for telling "the party changed" from "the party is
        /// the same" without keeping a copy of the last one around.
        ///
        /// The job is in it on purpose. Somebody swapping from a healer to a tank while sitting in
        /// the listing changes what the party still needs, which is the thing a reader is deciding
        /// on - so it counts as a change worth sending.
        /// </summary>
        private static string RosterSignature(List<PfMember> members)
        {
            var parts = new List<string>(members.Count);
            foreach (var m in members)
                parts.Add($"{m.Name}@{m.World}#{m.Job}");

            // Sorted, so the party proxy handing back the same people in a different order is not
            // mistaken for a party that changed.
            parts.Sort(StringComparer.OrdinalIgnoreCase);
            return string.Join("|", parts);
        }

        private uint CurrentDutyId(int frameCount)
        {
            try
            {
                return pfAutomation.GetSnapshot(frameCount).DutyRowId;
            }
            catch
            {
                return 0;
            }
        }

        /// <summary>
        /// The listing this character is currently in, named the way everybody else will name it.
        ///
        /// THE KEY HAS TO BE THE SAME STRING ON BOTH SIDES. Somebody looking at a listing reads the
        /// leader's name and world out of the game's own listing data; somebody sitting in that
        /// listing has to arrive at exactly the same pair or the two never meet. Hence the leader,
        /// rather than anything about the party that only one side can see.
        /// </summary>
        private bool TryGetListingKey(int frameCount, out string leaderName, out string leaderWorld)
        {
            leaderName = string.Empty;
            leaderWorld = string.Empty;

            var snapshot = pfAutomation.GetSnapshot(frameCount);
            listingSeats = !snapshot.DetailsUnavailable && snapshot.SlotsTotal is > 0 and < FullParty
                ? snapshot.SlotsTotal
                : 0;

            // THE RECRUIT TAB'S OWN ANSWER, AND NOTHING BESIDE IT. Whatever that tab is willing to
            // show - your listing, or the listing of the party you are sitting in - is exactly what
            // gets published, under exactly the leader it names. This used to be a second opinion
            // assembled here out of party reads and captured listings, which is how the tab could
            // be showing a party while the reporting half had decided there was no listing at all.
            if (!snapshot.IsRecruiting)
            {
                Skipped("not in a listing");
                return false;
            }

            // Leading it ourselves: the listing is ours, so the key is us.
            if (snapshot.IsLeader || pfAutomation.IsPartyLeader())
            {
                var me = localIdentity();
                if (me is not { IsValid: true })
                {
                    Skipped("own character not readable");
                    return false;
                }

                leaderName = me.Name;
                leaderWorld = me.World;
                return true;
            }

            string world = snapshot.LeaderWorldId != 0
                ? worlds.GetWorldName(snapshot.LeaderWorldId)
                : string.Empty;

            if (string.IsNullOrWhiteSpace(snapshot.LeaderName) || string.IsNullOrWhiteSpace(world))
            {
                Skipped($"leader not named by the snapshot (name='{snapshot.LeaderName}', "
                    + $"worldId={snapshot.LeaderWorldId})");
                return false;
            }

            leaderName = snapshot.LeaderName;
            leaderWorld = world;
            return true;
        }

        /// <summary>
        /// Says once why nothing was published, and then stays quiet until the reason changes.
        ///
        /// This half of the plugin fails by doing nothing, which from the outside is identical to
        /// it working and there being nobody to report - and telling those two apart by reading the
        /// server's table afterwards has already cost more than one wrong diagnosis. A line in
        /// /xllog naming the reason turns that into a question anybody can answer in a moment.
        /// </summary>
        private void Skipped(string why)
        {
            if (why == lastSkipReason)
                return;

            lastSkipReason = why;
            log.Debug($"[PF] Not publishing: {why}.");
        }

        private string lastSkipReason = string.Empty;

        // ── Reading ───────────────────────────────────────────────

        /// <summary>
        /// Who has published themselves into this listing, or null while nobody has been asked yet.
        ///
        /// Safe to call every frame: it answers from the cache and asks the server at most once per
        /// listing per <see cref="RosterFreshFor"/>.
        /// </summary>
        public IReadOnlyList<PfMember>? RosterFor(string leaderName, string leaderWorld)
        {
            if (!Reading || string.IsNullOrWhiteSpace(leaderName) || string.IsNullOrWhiteSpace(leaderWorld))
                return null;

            string key = $"{leaderName}@{leaderWorld}".ToLowerInvariant();

            if (rosters.TryGetValue(key, out var found))
            {
                if (DateTime.UtcNow - found.When < RosterFreshFor)
                    return found.Members;
            }
            else
            {
                found = default;
            }

            Fetch(key, leaderName, leaderWorld);

            // The stale copy while the new one is on its way. A panel that blanked every time it
            // refreshed would flicker once a minute for no reason.
            return found.Members;
        }

        private void Fetch(string key, string leaderName, string leaderWorld)
        {
            if (!rosterInFlight.TryAdd(key, 0))
                return;

            _ = Task.Run(async () =>
            {
                try
                {
                    var result = await api.LookupPfListingAsync(leaderName, leaderWorld)
                        .ConfigureAwait(false);

                    if (result.IsOk && result.Value != null)
                        rosters[key] = (DateTime.UtcNow, result.Value.Members ?? new List<PfMember>());
                }
                catch (Exception ex)
                {
                    log.Debug($"[PF] Lookup failed: {ex.Message}");
                }
                finally
                {
                    rosterInFlight.TryRemove(key, out _);
                }
            });
        }
    }
}
#endif
