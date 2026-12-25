using System;
using System.Collections.Generic;
using System.Text;

namespace NativeMeter.Live;

/// <summary>
/// Matches the name text the party list shows against full character names. Handles what the
/// game puts around or in place of the name:
/// <list type="bullet">
/// <item>a level prefix ("Lv70 Mayo Botic") and icon glyphs (Private Use Area: cross-world mark,
/// boxed slot numbers, role marks);</item>
/// <item>a world after the name ("Mayo Botic@Cerberus", "Mayo Botic Cerberus" after the cross-world
/// glyph is stripped);</item>
/// <item>the Character Name Display settings: "Mayo B.", "M. Botic", "M. B.";</item>
/// <item>names cut off with an ellipsis.</item>
/// </list>
/// Pure string logic; no game dependencies (unit tested).
/// </summary>
public static class PartyNameMatch {
    /// <summary>
    /// Index of the best-matching full name in <paramref name="candidates"/>, or -1 when nothing
    /// matches or the best match is ambiguous (two candidates score the same).
    /// </summary>
    public static int Find(string partyListText, IReadOnlyList<string> candidates) {
        var shown = Normalize(partyListText);
        if (shown.Length == 0) return -1;

        int best = -1, bestScore = 0;
        var tie = false;
        for (var i = 0; i < candidates.Count; i++) {
            var score = Score(shown, candidates[i]);
            if (score <= 0) continue;
            if (score > bestScore) {
                best = i;
                bestScore = score;
                tie = false;
            } else if (score == bestScore && !string.Equals(candidates[i], candidates[best], StringComparison.OrdinalIgnoreCase)) {
                tie = true;
            }
        }
        return tie ? -1 : best;
    }

    /// <summary>Plain name text: icon glyphs and control characters removed, level prefix dropped, spaces collapsed.</summary>
    public static string Normalize(string text) {
        if (string.IsNullOrEmpty(text)) return string.Empty;

        var sb = new StringBuilder(text.Length);
        foreach (var ch in text) {
            if (char.IsControl(ch) || ch is >= '' and <= '' || char.IsSurrogate(ch)) {
                sb.Append(' '); // icon glyph or SeString macro remnant: acts as a separator
            } else {
                sb.Append(ch);
            }
        }

        var s = CollapseSpaces(sb.ToString());

        // "Lv70 Name" / "Lv. 70 Name" / "Lv 70 Name".
        if (s.StartsWith("Lv", StringComparison.OrdinalIgnoreCase)) {
            var i = 2;
            if (i < s.Length && s[i] == '.') i++;
            while (i < s.Length && s[i] == ' ') i++;
            var digitsStart = i;
            while (i < s.Length && char.IsAsciiDigit(s[i])) i++;
            if (i > digitsStart && (i == s.Length || s[i] == ' ')) s = s[i..].TrimStart();
        }

        return s;
    }

    /// <summary>0 = no match; higher is better.</summary>
    private static int Score(string shown, string fullName) {
        var full = CollapseSpaces(fullName);
        if (full.Length == 0) return 0;

        if (shown.Equals(full, StringComparison.OrdinalIgnoreCase)) return 100;

        // Name followed by a world ("Name@World", "Name World" once the cross-world glyph became a space).
        if (shown.Length > full.Length
            && shown.StartsWith(full, StringComparison.OrdinalIgnoreCase)
            && shown[full.Length] is ' ' or '@') {
            return 90;
        }

        // Anything else in front of the name (a prefix we don't know about), but on a word boundary.
        var at = shown.IndexOf(full, StringComparison.OrdinalIgnoreCase);
        if (at > 0 && shown[at - 1] == ' ' && (at + full.Length == shown.Length || shown[at + full.Length] is ' ' or '@')) return 80;

        // Cut off with an ellipsis: "Ultranova Vio..." / "Ultranova Vio…".
        var cut = TrimEllipsis(shown);
        if (cut.Length != shown.Length && cut.Length >= 3 && full.StartsWith(cut, StringComparison.OrdinalIgnoreCase)) return 60;

        // Abbreviated forms. Party-list names are "First Last"; match word by word.
        var shownWords = shown.Split(' ');
        var fullWords = full.Split(' ');
        if (fullWords.Length == 2 && shownWords.Length >= 2) {
            for (var start = 0; start + 1 < shownWords.Length; start++) {
                if (WordMatches(shownWords[start], fullWords[0]) && WordMatches(shownWords[start + 1], fullWords[1])) {
                    var exactWords = (Same(shownWords[start], fullWords[0]) ? 1 : 0) + (Same(shownWords[start + 1], fullWords[1]) ? 1 : 0);
                    return 40 + exactWords * 5; // "Mayo B." / "M. Botic" = 45, "M. B." = 40
                }
            }
        }

        return 0;
    }

    /// <summary>"Mayo" matches "Mayo"; "M." matches "Mayo".</summary>
    private static bool WordMatches(string shown, string full) {
        if (Same(shown, full)) return true;
        return shown.Length == 2 && shown[1] == '.' && full.Length > 0 && char.ToUpperInvariant(shown[0]) == char.ToUpperInvariant(full[0]);
    }

    private static bool Same(string a, string b) => a.Equals(b, StringComparison.OrdinalIgnoreCase);

    private static string TrimEllipsis(string s) {
        if (s.EndsWith('…')) return s[..^1].TrimEnd();
        if (s.EndsWith("...", StringComparison.Ordinal)) return s[..^3].TrimEnd();
        return s;
    }

    private static string CollapseSpaces(string s) {
        var sb = new StringBuilder(s.Length);
        var space = false;
        foreach (var ch in s) {
            if (char.IsWhiteSpace(ch)) {
                space = sb.Length > 0;
                continue;
            }
            if (space) sb.Append(' ');
            space = false;
            sb.Append(ch);
        }
        return sb.ToString();
    }
}
