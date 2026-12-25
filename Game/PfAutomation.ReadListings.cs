using System;
using System.Threading.Tasks;
using Dalamud.Game.ClientState.Conditions;
using Dalamud.Hooking;
using Dalamud.Plugin.Services;
using FFXIVClientStructs.FFXIV.Client.Game.Network;
using FFXIVClientStructs.FFXIV.Client.UI.Agent;
using FFXIVClientStructs.FFXIV.Client.UI.Info;
using FFXIVClientStructs.FFXIV.Component.GUI;

namespace PfPresets
{
    /// <summary>
    /// Reading every Party Finder listing without opening the Party Finder.
    ///
    /// The game is asked for its "All" category and then for one page of fifty after another, and
    /// both work with no window up. The listings themselves arrive through Dalamud's
    /// ReceiveListing - see <see cref="PfBoard"/>, which is the only caller.
    ///
    /// PAGES ARE TURNED BY SENDING THE GAME ITS OWN "NEXT PAGE" BUTTON PRESS, never by calling the
    /// request underneath it. The press also empties the agent's list and starts the timeout that
    /// recovers from a page that never comes.
    ///
    /// AND THE AGENT IS NEVER LEFT HOLDING A COUNT WITHOUT A LIST. With its window closed the game
    /// frees its own list when a page ends, or when a listing opened by itself is closed, and keeps
    /// the count. It gets away with that because it never asks for a page with the window closed.
    /// We do, and the next few listings to arrive - or a listing being opened - then wrote through a
    /// null pointer and took the game down. See <see cref="ReceiveListingsDetour"/>.
    ///
    /// Three things the game knows and ClientStructs does not name - whether a page is still on its
    /// way, whether there is another, and how many have been asked for - are read at offsets taken
    /// out of the game's own instructions. If a patch moves any of them, a read is the first page
    /// and says so.
    /// </summary>
    public partial class PfAutomation
    {
        /// <summary>"Request the next page": its first instruction loads the cursor the last page
        /// came with, which is negative when there is no more.</summary>
        private const string ListingCursorSignature = "0F B7 51 32 66 85 D2 78 0B FE 81 84 04 00 00 E9";

        /// <summary>The request function's "is one already in flight" check.</summary>
        private const string ListingPendingSignature = "80 BB ?? ?? ?? ?? 00 0F 85 ?? ?? ?? ?? 0F B7 43 34";

        /// <summary>Where the same function numbers its requests.</summary>
        private const string ListingRequestNumberSignature = "0F B7 8B ?? ?? ?? ?? 66 89 8B ?? ?? ?? ?? 89 4D 80 0F 11 4D A0 8D 41 01";

        /// <summary>The Party Finder window's event for its next-page arrow.</summary>
        private const int NextPageEvent = 22;
        private const ulong PartyFinderEventKind = 1;

        /// <summary>More pages than a region has. Only so a misread cursor can never go on for ever.</summary>
        private const int MaxListingPages = 40;

        /// <summary>How long one page may take. The game answers in well under a second, and gives up
        /// on one by itself after three.</summary>
        private static readonly TimeSpan ListingPageTimeout = TimeSpan.FromSeconds(8);

        private int listingCursorOffset = -1;
        private int listingPendingOffset;
        private int listingRequestNumberOffset;

        /// <summary>The number of the last request this read sent. Any other number since then means
        /// the game's own window has asked for something.</summary>
        private ushort listingRequestNumber;

        /// <summary>On only while a read is running.</summary>
        private Hook<InfoProxyCrossRealm.Delegates.ReceiveListing>? receiveListingsHook;

        /// <summary>
        /// After every few listings the game takes in, with its window closed: the count goes back to
        /// none. That is the state the game itself starts a page from, list or no list, and here it
        /// is restored before anything else can run. The window's own list is left alone.
        /// </summary>
        private unsafe void ReceiveListingsDetour(InfoProxyCrossRealm* proxy,
            ServerIpcSegment<CrossRealmListingSegmentPacket>* packet)
        {
            receiveListingsHook!.OriginalDisposeSafe(proxy, packet);

            var agent = AgentLookingForGroup.Instance();
            if (agent != null && !agent->IsAgentActive())
                agent->NumberOfListingsDisplayed = 0;
        }

        private unsafe void GuardListings()
        {
            receiveListingsHook ??= interop.HookFromAddress<InfoProxyCrossRealm.Delegates.ReceiveListing>(
                (nint)InfoProxyCrossRealm.MemberFunctionPointers.ReceiveListing, ReceiveListingsDetour);
            receiveListingsHook.Enable();
        }

        private unsafe void ResolveListingRequests(ISigScanner sigScanner)
        {
            if (sigScanner.TryScanText(ListingCursorSignature, out nint cursor)
                && sigScanner.TryScanText(ListingPendingSignature, out nint pending)
                && sigScanner.TryScanText(ListingRequestNumberSignature, out nint number))
            {
                listingCursorOffset = *(byte*)(cursor + 3);
                listingPendingOffset = *(int*)(pending + 2);
                listingRequestNumberOffset = *(int*)(number + 3);
            }
            else
            {
                pluginLog.Warning("[PF Board] The game's page requests were not found; only the first page of listings can be read.");
            }
        }

        private bool CanTurnListingPages => listingCursorOffset >= 0;

        /// <summary>Whether the Party Finder can be read right now, and if not, why - in words for
        /// the refresh button. Framework thread.</summary>
        public unsafe bool CanReadListings(out string why)
        {
            why = !clientState.IsLoggedIn ? "Log in to read the Party Finder."
                : IsInDuty() ? "Not while you are in a duty."
                : condition[ConditionFlag.BetweenAreas] || condition[ConditionFlag.BetweenAreas51] ? "Not while you are changing zone."
                : GetVisibleAddon("LookingForGroupCondition") != null ? "Not while the recruitment window is open."
                : IsDrivingPartyFinder ? "Your own listing is being updated. Try again in a moment."
                : string.Empty;
            return why.Length == 0;
        }

        /// <summary>One of the plugin's own sequences is working the Party Finder's windows.</summary>
        private bool IsDrivingPartyFinder
            => isRefreshExecuting || isEndingRecruitment || isCapturingListing
                || currentStep is not (AutomationStep.Idle or AutomationStep.Done);

        private unsafe bool PartyFinderListOnScreen() => GetVisibleAddon("LookingForGroup") != null;

        /// <summary>How a read ended.</summary>
        public enum ListingRead
        {
            /// <summary>Every page arrived.</summary>
            Complete,

            /// <summary>What arrived is worth showing, but it is not all of it.</summary>
            Partial,

            /// <summary>The moment was wrong, and will pass.</summary>
            NotNow,

            Failed,
        }

        /// <summary>
        /// Asks for every page of every category, and says how that ended and why.
        /// <paramref name="received"/> counts listings as they are handed over, which is what tells a
        /// page that arrived from one the game gave up on.
        ///
        /// The game's own window may be open, and turns its pages along with the read. It is told to
        /// list again afterwards, so it ends on the tab the player had chosen.
        /// </summary>
        public Task<(ListingRead Result, string? Why)> ReadAllListingsAsync(Func<int> received)
        {
            var read = ReadListingPagesAsync(received);
            listingRead = read;
            return read;
        }

        private Task listingRead = Task.CompletedTask;
        private volatile bool stopReadingListings;

        /// <summary>For the unload: ends a read after the page that is on its way, which must not land
        /// once <see cref="ReceiveListingsDetour"/> is gone. The game gives up on a page after three
        /// seconds; past that, and when the game itself is closing, there is nothing to wait for.</summary>
        public async Task StopReadingListingsAsync()
        {
            stopReadingListings = true;
            try
            {
                await listingRead.WaitAsync(TimeSpan.FromSeconds(5));
            }
            catch (Exception ex)
            {
                pluginLog.Warning(ex, "[PF Board] A read did not end in time for the unload.");
            }
        }

        private async Task<(ListingRead Result, string? Why)> ReadListingPagesAsync(Func<int> received)
        {
            bool sent = false;
            try
            {
                GuardListings();
                int restarts = 0;
                for (int page = 0; page < MaxListingPages; page++)
                {
                    int before = received();
                    var deadline = DateTime.UtcNow + ListingPageTimeout;
                    var (state, why) = await framework.RunOnFrameworkThread(() => RequestListingPage(page));
                    while (state == ListingRequest.NotYet && DateTime.UtcNow < deadline)
                    {
                        // One is already on its way, or the game dropped ours for coming too soon.
                        await Task.Delay(250);
                        (state, why) = await framework.RunOnFrameworkThread(() => RequestListingPage(page));
                    }

                    switch (state)
                    {
                        case ListingRequest.Refused:
                            return (ListingRead.NotNow, why);
                        case ListingRequest.NoMore:
                            return (ListingRead.Complete, null);
                        case ListingRequest.NotYet:
                            return (ListingRead.Failed, "The game did not answer. Try again in a moment.");
                        case ListingRequest.Interrupted:
                            // The window asked for something else, and the pages that follow would be
                            // that. From the top, but not for ever against somebody using it.
                            if (++restarts > 2)
                                return (ListingRead.Failed, "The Party Finder is being used. Refresh again when you are done.");
                            page = -1;
                            continue;
                    }
                    sent = true;

                    if (!CanTurnListingPages)
                    {
                        await Task.Delay(2000);
                        return (ListingRead.Partial, "Only the first 50 listings: this game version needs a plugin update.");
                    }

                    while (DateTime.UtcNow < deadline && await framework.RunOnFrameworkThread(ListingRequestPending))
                        await Task.Delay(50);

                    // The game counts its three seconds in frames, and a client that stutters - while
                    // plugins load, say - runs out of them before it has looked at the answer.
                    if (received() == before)
                    {
                        if (++restarts > 2)
                            return (ListingRead.Failed, "The game did not answer. Try again in a moment.");
                        page = -1;
                    }
                }

                return (ListingRead.Partial, "Not all of them: there were more pages than expected.");
            }
            finally
            {
                // A page still on its way after a read that gave up is as dangerous as any other.
                var until = DateTime.UtcNow + ListingPageTimeout;
                while (DateTime.UtcNow < until && await framework.RunOnFrameworkThread(ListingRequestPending))
                    await Task.Delay(100);
                receiveListingsHook?.Disable();

                if (sent && await framework.RunOnFrameworkThread(PartyFinderListOnScreen))
                {
                    // Not on the heels of the last page: the game drops a request that is.
                    await Task.Delay(500);
                    await framework.RunOnFrameworkThread(RelistPartyFinder);
                }
            }
        }

        private unsafe void RelistPartyFinder()
        {
            var agent = AgentLookingForGroup.Instance();
            if (agent != null && PartyFinderListOnScreen())
                agent->RequestListingsUpdate();
        }

        private enum ListingRequest
        {
            Sent,
            NotYet,
            NoMore,
            Interrupted,
            Refused,
        }

        private unsafe (ListingRequest State, string Why) RequestListingPage(int page)
        {
            // Asked before every page, so a zone change or a listing being posted ends it.
            if (stopReadingListings)
                return (ListingRequest.Refused, string.Empty);
            if (!CanReadListings(out string why))
                return (ListingRequest.Refused, why);

            var agent = AgentLookingForGroup.Instance();
            if (agent == null || agent->InfoProxyCrossRealm == null)
                return (ListingRequest.Refused, "The Party Finder is not available right now.");

            if (ListingRequestPending())
                return (ListingRequest.NotYet, string.Empty);

            var proxy = (byte*)agent->InfoProxyCrossRealm;
            if (page > 0)
            {
                if (*(ushort*)(proxy + listingRequestNumberOffset) != listingRequestNumber)
                    return (ListingRequest.Interrupted, string.Empty);
                if (*(short*)(proxy + listingCursorOffset) < 0)
                    return (ListingRequest.NoMore, string.Empty);

                var press = new AtkValue { Type = AtkValueType.Int, Int = NextPageEvent };
                var result = new AtkValue();
                agent->ReceiveEvent(&result, &press, 1, PartyFinderEventKind);
            }
            else
            {
                // The request takes the window's Data Centre / World / Private tab with it. Put back
                // at once: the window opens where the player left it, and the pages after this one
                // reuse the filter the game has already copied.
                byte tab = agent->SearchAreaTab;
                agent->SearchAreaTab = SearchAreaTabDataCentre;
                agent->RequestCategoryListings(0);
                agent->SearchAreaTab = tab;

                if (!CanTurnListingPages)
                    return (ListingRequest.Sent, string.Empty);
            }

            if (!ListingRequestPending())
                return (ListingRequest.NotYet, string.Empty);
            listingRequestNumber = *(ushort*)(proxy + listingRequestNumberOffset);
            return (ListingRequest.Sent, string.Empty);
        }

        private unsafe bool ListingRequestPending()
        {
            var agent = AgentLookingForGroup.Instance();
            return CanTurnListingPages && agent != null && agent->InfoProxyCrossRealm != null
                && ((byte*)agent->InfoProxyCrossRealm)[listingPendingOffset] != 0;
        }

        /// <summary>
        /// Whether the listing in the game's detail window is this character's own.
        ///
        /// Asked before anything is pressed there. The same three buttons are Edit and End on your own
        /// listing and Join Party and Send Tell on somebody else's.
        /// </summary>
        private unsafe bool OwnListingInDetail()
        {
            var agent = AgentLookingForGroup.Instance();
            return agent != null && agent->LastViewedListing.LeaderContentId == playerState.ContentId;
        }

        /// <summary>Opens one listing in the game's own window, where it can be joined. Not while the
        /// plugin is working that window for the player's own listing.</summary>
        public void OpenListing(ulong listingId)
            => framework.RunOnFrameworkThread(() =>
            {
                unsafe
                {
                    var agent = AgentLookingForGroup.Instance();
                    if (agent != null && clientState.IsLoggedIn && !IsDrivingPartyFinder)
                        agent->OpenListing(listingId);
                }
            });
    }
}
