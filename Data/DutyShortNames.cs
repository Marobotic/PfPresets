using System;
using System.Collections.Generic;
using System.Linq;

namespace PfPresets
{
    /// <summary>What a duty's row says that its short names are made of.</summary>
    /// <param name="Name">In English, whatever language the game is in.</param>
    /// <param name="Type">The content type: 4 trials, 5 raids, 28 Ultimates, 30 Criterion, 37 Chaotic.</param>
    /// <param name="Expansion">0 for A Realm Reborn and one more for each after it.</param>
    /// <param name="Order">The game's own order within the type, which is the order they came out in.</param>
    internal readonly record struct DutyRow(uint Id, string Name, uint Type, uint Expansion, int Order);

    /// <summary>
    /// What players call the fights: "ucob", "ex3", "m12s".
    ///
    /// Only what is convention is written down. Extremes and raid floors are counted out of the game's data, so the next
    /// ones have their number on the day of the patch.
    /// </summary>
    internal static class DutyShortNames
    {
        private static readonly (string InName, string[] Short)[] Known =
        {
            ("Unending Coil of Bahamut (Ultimate)", new[] { "ucob" }),
            ("Weapon's Refrain (Ultimate)", new[] { "uwu" }),
            ("Epic of Alexander (Ultimate)", new[] { "tea" }),
            ("Dragonsong's Reprise (Ultimate)", new[] { "dsr", "dsu" }),
            ("Omega Protocol (Ultimate)", new[] { "top" }),
            ("Futures Rewritten (Ultimate)", new[] { "fru" }),
            ("Dancing Mad (Ultimate)", new[] { "dmu", "umad" }),
            ("Cloud of Darkness (Chaotic)", new[] { "cod", "codc" }),
            ("Delubrum Reginae (Savage)", new[] { "drs" }),
            ("Forked Tower: Blood", new[] { "ftb" }),
            ("Forked Tower: Magic", new[] { "ftm" }),
        };

        /// <summary>The raid floors by expansion: Alexander, Omega, Eden, Pandaemonium, the Arcadion.</summary>
        private static readonly Dictionary<uint, char> Floors = new() { [1] = 'a', [2] = 'o', [3] = 'e', [4] = 'p', [5] = 'm' };

        public static Dictionary<uint, string[]> Of(IEnumerable<DutyRow> duties)
        {
            var rows = duties.Where(d => d.Name.Length > 0).ToList();
            var names = new Dictionary<uint, HashSet<string>>();
            void Add(uint id, params string[] shorts)
            {
                if (!names.TryGetValue(id, out var set))
                    names[id] = set = new HashSet<string>();
                set.UnionWith(shorts);
            }

            foreach (DutyRow d in rows)
            {
                bool known = false;
                foreach (var (inName, shorts) in Known)
                    if (d.Name.Contains(inName, StringComparison.OrdinalIgnoreCase))
                    {
                        Add(d.Id, shorts);
                        known = true;
                    }
                // One that came out after this was written: "The Epic of Alexander" is TEA, "Dancing Mad" is DMU.
                if (d.Type == 28 && !known)
                {
                    foreach (string its in new[] { Initials(d.Name, _ => true), Initials(d.Name, w => w != "the"), Initials(d.Name, w => w is not ("the" or "of")) })
                        Add(d.Id, its, its + "u");
                }
                if (d.Type == 30)
                {
                    string all = Initials(d.Name, _ => true);
                    Add(d.Id, all);
                    if (Savage(d))
                        Add(d.Id, all + "s");
                }
            }

            // The Extremes of the newest expansion, the Minstrel's Ballads among them.
            var extremes = rows.Where(d => d.Type == 4 && (d.Name.Contains("(Extreme)") || d.Name.Contains("Minstrel's Ballad"))).ToList();
            uint newest = extremes.Count > 0 ? extremes.Max(d => d.Expansion) : 0;
            int n = 0;
            foreach (DutyRow d in extremes.Where(d => d.Expansion == newest).OrderBy(d => d.Order))
                Add(d.Id, $"ex{++n}", $"extreme{n}");

            foreach (var (expansion, letter) in Floors)
            {
                Count(rows.Where(d => d.Type == 5 && d.Expansion == expansion && Savage(d)), letter, "s");
                // The floors before the Arcadion have names in their story mode, and nobody recruits for them.
                if (letter == 'm')
                    Count(rows.Where(d => d.Type == 5 && d.Expansion == expansion && !Savage(d) && d.Name.StartsWith("AAC ")), letter, "n");
            }
            return names.ToDictionary(p => p.Key, p => p.Value.ToArray());

            void Count(IEnumerable<DutyRow> floors, char letter, string end)
            {
                int i = 0;
                foreach (DutyRow d in floors.OrderBy(d => d.Order))
                {
                    Add(d.Id, $"{letter}{++i}{end}");
                    // The game itself begins at M1 again with every tier.
                    if (letter == 'm')
                        Add(d.Id, $"m{(i - 1) % 4 + 1}{end}");
                }
            }
        }

        private static bool Savage(DutyRow d) => d.Name.Contains("(Savage)");

        private static string Initials(string name, Func<string, bool> counts)
        {
            int end = name.IndexOf('(');
            return string.Concat((end < 0 ? name : name[..end]).ToLowerInvariant().Split(new[] { ' ', '-', ':' }, StringSplitOptions.RemoveEmptyEntries)
                .Where(counts).Select(w => w[0]));
        }
    }

    /// <summary>
    /// What is typed over the Party Finder.
    ///
    /// Words beside each other all have to be somewhere in a listing, in any order. A comma means either: "tea, umad" is
    /// both fights. A fight's short name finds that fight and nothing else, so "tea" isn't every "team" in a comment.
    /// </summary>
    internal sealed class ListingSearch
    {
        private readonly List<(string[] Fights, string[] Words)> any = new();

        /// <param name="known">Every short name there is.</param>
        public ListingSearch(string typed, ICollection<string> known)
        {
            foreach (string part in typed.Split(',', ';'))
            {
                var words = part.ToLowerInvariant().Split(' ', StringSplitOptions.RemoveEmptyEntries);
                if (words.Length > 0)
                    any.Add((words.Where(known.Contains).ToArray(), words.Where(w => !known.Contains(w)).ToArray()));
            }
        }

        /// <param name="shorts">The short names of the listing's duty.</param>
        /// <param name="comment">The comment, if the listing is for no duty: then it is all that says which fight it is about.</param>
        /// <param name="text">Everything else that can be searched.</param>
        public bool Finds(string[] shorts, string? comment, string text)
            => any.Count == 0 || any.Exists(part =>
                // Nothing is two fights at once, so two beside each other are either as well.
                (part.Fights.Length == 0 || part.Fights.Any(f => shorts.Contains(f) || comment != null && HasWord(comment, f)))
                && part.Words.All(w => text.Contains(w, StringComparison.OrdinalIgnoreCase) || shorts.Any(s => s.StartsWith(w, StringComparison.Ordinal))));

        private static bool HasWord(string text, string word)
        {
            for (int at = text.IndexOf(word, StringComparison.OrdinalIgnoreCase); at >= 0; at = text.IndexOf(word, at + 1, StringComparison.OrdinalIgnoreCase))
                if ((at == 0 || !char.IsLetterOrDigit(text[at - 1])) && (at + word.Length == text.Length || !char.IsLetterOrDigit(text[at + word.Length])))
                    return true;
            return false;
        }
    }
}
