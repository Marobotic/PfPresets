using System;
using System.Threading.Tasks;
using Dalamud.Game.ClientState.Conditions;
using Dalamud.Plugin.Services;
using FFXIVClientStructs.FFXIV.Client.UI.Agent;

namespace PfPresets
{
    /// <summary>
    /// Reading every Party Finder listing without opening the Party Finder.
    ///
    /// The game asks for its "All" category and then for one page of fifty after another, and both
    /// requests work with no window up. The listings themselves arrive through Dalamud's
    /// ReceiveListing - see <see cref="PfBoard"/>, which is the only caller.
    ///
    /// THE NEXT-PAGE REQUEST HAS NO NAME IN CLIENTSTRUCTS, so it and the "still waiting for a page"
    /// flag are found by signature. If a patch moves either, a read is the first page and says so,
    /// rather than a call into something else.
    /// </summary>
    public partial class PfAutomation
    {
        /// <summary>InfoProxyCrossRealm's "request the next page": reads the page cursor the last
        /// page came with, and does nothing when that says there is no more.</summary>
        private const string NextListingPageSignature = "0F B7 51 32 66 85 D2 78 0B FE 81 84 04 00 00 E9";

        /// <summary>The request function's own "is one already in flight" check; the flag's offset
        /// is read out of the instruction.</summary>
        private const string ListingRequestPendingSignature = "80 BB ?? ?? ?? ?? 00 0F 85 ?? ?? ?? ?? 0F B7 43 34";

        /// <summary>More pages than a region has. Only so a misread cursor can never go on for ever.</summary>
        private const int MaxListingPages = 40;

        /// <summary>How long one page may take. The game answers in well under a second.</summary>
        private static readonly TimeSpan ListingPageTimeout = TimeSpan.FromSeconds(8);

        private nint nextListingPage;
        private int listingRequestPendingOffset = -1;

        private void ResolveListingRequests(ISigScanner sigScanner)
        {
            if (sigScanner.TryScanText(NextListingPageSignature, out nint next)
                && sigScanner.TryScanText(ListingRequestPendingSignature, out nint check))
            {
                nextListingPage = next;
                unsafe { listingRequestPendingOffset = *(int*)(check + 2); }
            }
            else
            {
                pluginLog.Warning("[PF Board] The game's next-page request was not found; only the first page of listings can be read.");
            }
        }

        /// <summary>Whether the Party Finder can be read right now, and if not, why - in words for
        /// the refresh button. Framework thread.</summary>
        public bool CanReadListings(out string why)
        {
            why = !clientState.IsLoggedIn ? "Log in to read the Party Finder."
                : IsInDuty() ? "Not while you are in a duty."
                : condition[ConditionFlag.BetweenAreas] || condition[ConditionFlag.BetweenAreas51] ? "Not while you are changing zone."
                : RecruitmentWindowOnScreen() ? "Not while the recruitment window is open."
                : isRefreshExecuting || isEndingRecruitment || isCapturingListing
                    || currentStep is not (AutomationStep.Idle or AutomationStep.Done)
                    ? "Your own listing is being updated. Try again in a moment."
                : string.Empty;
            return why.Length == 0;
        }

        private unsafe bool RecruitmentWindowOnScreen() => GetVisibleAddon("LookingForGroupCondition") != null;

        /// <summary>The tab and category the game's window was on when the read began.</summary>
        private (byte Area, byte Category) listingReadFrom;

        /// <summary>
        /// Asks for every page of every category. Null when it got to the end; otherwise what stopped
        /// it, and whether what arrived is still worth showing.
        ///
        /// The game's own window may be open, and turns its pages along with the read. It is told to
        /// list again afterwards, so it ends on the tab the player had chosen.
        /// </summary>
        public async Task<(bool Usable, string? Problem)> ReadAllListingsAsync()
        {
            try
            {
                return await ReadListingPagesAsync();
            }
            finally
            {
                if (await framework.RunOnFrameworkThread(PartyFinderListOnScreen))
                {
                    // Not on the heels of the last page: the game drops a request that is.
                    await Task.Delay(500);
                    await framework.RunOnFrameworkThread(RelistPartyFinder);
                }
            }
        }

        private unsafe bool PartyFinderListOnScreen() => GetVisibleAddon("LookingForGroup") != null;

        private unsafe void RelistPartyFinder()
        {
            var agent = AgentLookingForGroup.Instance();
            if (agent != null && PartyFinderListOnScreen())
                agent->RequestListingsUpdate();
        }

        private async Task<(bool Usable, string? Problem)> ReadListingPagesAsync()
        {
            for (int page = 0; page < MaxListingPages; page++)
            {
                var deadline = DateTime.UtcNow + ListingPageTimeout;
                while (true)
                {
                    var (state, why) = await framework.RunOnFrameworkThread(() => RequestListingPage(page));
                    if (state == ListingRequest.Refused)
                        return (false, why);
                    if (state == ListingRequest.NoMore)
                        return (true, null);
                    if (state == ListingRequest.Sent)
                        break;

                    // The game drops a request that follows its last one too closely.
                    if (DateTime.UtcNow >= deadline)
                        return (false, "The game did not answer. Try again in a moment.");
                    await Task.Delay(250);
                }

                if (listingRequestPendingOffset < 0)
                {
                    await Task.Delay(2000);
                    return (true, "Only the first 50 listings: this game version needs a plugin update.");
                }

                while (await framework.RunOnFrameworkThread(ListingRequestPending))
                {
                    if (DateTime.UtcNow >= deadline)
                        return (false, "The game did not answer. Try again in a moment.");
                    await Task.Delay(50);
                }
            }

            return (true, null);
        }

        private enum ListingRequest
        {
            Sent,
            NotYet,
            NoMore,
            Refused,
        }

        private unsafe (ListingRequest State, string Why) RequestListingPage(int page)
        {
            // Asked before every page, so a zone change or a listing being posted ends it.
            if (disposed)
                return (ListingRequest.Refused, string.Empty);
            if (!CanReadListings(out string why))
                return (ListingRequest.Refused, why);

            var agent = AgentLookingForGroup.Instance();
            if (agent == null || agent->InfoProxyCrossRealm == null)
                return (ListingRequest.Refused, "The Party Finder is not available right now.");

            if (page > 0)
            {
                // The player picked another tab in the game's window, and the pages that follow would
                // be that tab's. shortcut: a page turned by hand in these two seconds is not noticed
                // and can leave fifty listings out; the next refresh has them.
                if (listingReadFrom != (agent->SearchAreaTab, agent->CategoryTab))
                    return (ListingRequest.Refused, "The Party Finder was changed while it was being read. Refresh again.");

                // Zero means the page before this one was the last: the caller waited for it to land.
                return (((delegate* unmanaged<void*, byte>)nextListingPage)(agent->InfoProxyCrossRealm) != 0
                    ? ListingRequest.Sent : ListingRequest.NoMore, string.Empty);
            }

            // The request takes the window's Data Centre / World / Private tab with it. Put back at
            // once: the window opens where the player left it, and the pages after this one reuse
            // the filter the game has already copied.
            byte tab = agent->SearchAreaTab;
            listingReadFrom = (tab, agent->CategoryTab);
            agent->SearchAreaTab = SearchAreaTabDataCentre;
            bool accepted = agent->RequestCategoryListings(0);
            agent->SearchAreaTab = tab;

            return (accepted && (listingRequestPendingOffset < 0 || ListingRequestPending())
                ? ListingRequest.Sent : ListingRequest.NotYet, string.Empty);
        }

        private unsafe bool ListingRequestPending()
        {
            var agent = AgentLookingForGroup.Instance();
            return agent != null && agent->InfoProxyCrossRealm != null
                && ((byte*)agent->InfoProxyCrossRealm)[listingRequestPendingOffset] != 0;
        }

        /// <summary>Opens one listing in the game's own window, where it can be joined.</summary>
        public void OpenListing(ulong listingId)
            => framework.RunOnFrameworkThread(() =>
            {
                unsafe
                {
                    var agent = AgentLookingForGroup.Instance();
                    if (agent != null && clientState.IsLoggedIn)
                        agent->OpenListing(listingId);
                }
            });
    }
}
