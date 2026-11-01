#if PFP_RATINGS
using System;

namespace PfPresets
{
    /// <summary>
    /// Party Finder POOLS, which are not data centres.
    ///
    /// A board is what one Party Finder window shows. That used to be a data centre's listings, so
    /// "board", "data centre" and "pool" were the same word. Patch 7.57 ended that in Japan: all
    /// four JP data centres - Elemental, Gaia, Mana and Meteor - now share one Party Finder, and a
    /// window opened anywhere in JP shows every JP listing.
    ///
    /// So the JP data centres collapse into one pool called JP, and every other data centre is a
    /// pool of its own. This must agree with the server's worlds.js, which files listings the same
    /// way; a client that kept asking for "Elemental" would be asking for a quarter of a board that
    /// no longer exists.
    /// </summary>
    internal static class PfPools
    {
        /// <summary>The one pool Japan's four data centres share.</summary>
        public const string Japan = "JP";

        private static readonly string[] JpDataCentres = { "Elemental", "Gaia", "Mana", "Meteor" };

        /// <summary>
        /// The pool a data centre's Party Finder belongs to - its own name, unless it shares one.
        /// Empty in, empty out; an unknown data centre is its own pool, exactly as it was before
        /// pooling existed.
        /// </summary>
        public static string Of(string? dataCentre)
        {
            string dc = dataCentre?.Trim() ?? string.Empty;
            if (dc.Length == 0)
                return string.Empty;

            foreach (string jp in JpDataCentres)
                if (string.Equals(jp, dc, StringComparison.OrdinalIgnoreCase))
                    return Japan;

            return dc;
        }

        /// <summary>Whether two names are the same pool - a data centre and its pool compare equal.</summary>
        public static bool Same(string? a, string? b)
            => string.Equals(Of(a), Of(b), StringComparison.OrdinalIgnoreCase);
    }
}
#endif
