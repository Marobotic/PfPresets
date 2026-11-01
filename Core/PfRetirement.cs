#if PFP_RATINGS
using System;

namespace PfPresets
{
    /// <summary>
    /// The day the Party Finder board stops.
    ///
    /// The board exists because the game's Party Finder only ever showed one data centre, so
    /// pooling what plugin users' windows received was the only way to see past it. Patch 7.58
    /// ends that: Same-region Player Matching gives every physical region one Party Finder, so the
    /// game's own window shows everything the board could, and the board becomes a second, staler
    /// copy - every install still reading pages and uploading them for nothing.
    ///
    /// So it stops, at the exact minute the maintenance that ships the change begins. Japan got its
    /// merge on 2026-10-13 (7.57); this is the other regions' deadline and the point where the whole
    /// idea is dead everywhere.
    ///
    /// THE SERVER STOPS AT THE SAME INSTANT and answers 410 - see pfp-ratings' pf-retirement.js.
    /// Both halves are needed: the server's for installs that never update, this one so an updated
    /// client stops paying for what it will not get.
    /// </summary>
    internal static class PfRetirement
    {
        /// <summary>
        /// The start of the All Worlds Maintenance for Patch 7.58: 2026-11-10 04:00 UTC
        /// (Nov 9 20:00 PST, Nov 10 13:00 JST).
        ///
        /// That is the EARLIEST start of the window Square announced for the day - "sometime
        /// between Nov. 9 8:00 p.m. and Nov. 10 3:00 a.m. (PST)" in the Ceremony of Eternal
        /// Bonding reservation notice of 2026-10-26 - because the final All Worlds Maintenance
        /// post was not up on 2026-11-01. Taking the earliest start means the board is already
        /// off when the servers go down, whichever end of the window they pick.
        ///
        /// In UTC deliberately: the deadline belongs to the servers, not to wherever the player's
        /// clock is set. A Thursday-evening player in the wrong time zone must not keep a dead
        /// feature alive for another day.
        /// </summary>
        public static readonly DateTime DeadlineUtc = new(2026, 11, 10, 4, 0, 0, DateTimeKind.Utc);

        /// <summary>Whether the board and its coordination are over.</summary>
        public static bool Over => DateTime.UtcNow >= DeadlineUtc;

        /// <summary>What the tab says instead of the board.</summary>
        public const string Explanation =
            "Patch 7.58 gives every region one Party Finder, so the game's own window now shows "
            + "every listing the board used to gather. The board was switched off when that "
            + "maintenance began (10 November 2026) and will not come back.";
    }
}
#endif
