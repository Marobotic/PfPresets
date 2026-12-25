using NativeMeter.Live;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>Party-list name text → meter row (the live party-list numbers' name fallback).</summary>
public class PartyNameMatchTests {
    private static readonly string[] Party = ["Mona Boric", "Ursula Vance", "Foster Miller"];

    [Theory]
    [InlineData("Mona Boric", 0)]
    [InlineData("Lv70 Mona Boric", 0)]
    [InlineData("Lv. 100 Ursula Vance", 1)]
    [InlineData(" Foster Miller", 2)]                 // slot-number glyph in front
    [InlineData("Lv70Mona Boric", 0)]                 // glyph glued between level and name
    [InlineData("Mona BoricCerberus", 0)]             // cross-world glyph + world
    [InlineData("Mona Boric@Cerberus", 0)]
    [InlineData("  mona   boric ", 0)]                      // case and spacing
    [InlineData("Mona B.", 0)]                              // Character Name Display: surname abbreviated
    [InlineData("M. Boric", 0)]                             // forename abbreviated
    [InlineData("U. V.", 1)]                                // both abbreviated
    [InlineData("Lv70 F. Miller", 2)]
    [InlineData("Ursula Van...", 1)]                     // cut off
    [InlineData("Ursula Van…", 1)]
    [InlineData("\u0002H\u0003Mona Boric\u0002H\u0003", 0)] // SeString macro remnants
    public void Finds_the_member(string shown, int expected) =>
        Assert.Equal(expected, PartyNameMatch.Find(shown, Party));

    [Theory]
    [InlineData("")]
    [InlineData("Lv70")]
    [InlineData("Someone Else")]
    [InlineData("Mona")]                                    // one word is not enough
    [InlineData("Mona Boricus")]                            // not a word boundary
    [InlineData("X. Boric")]
    public void No_match(string shown) =>
        Assert.Equal(-1, PartyNameMatch.Find(shown, Party));

    [Fact]
    public void Ambiguous_abbreviation_matches_nobody() =>
        Assert.Equal(-1, PartyNameMatch.Find("Mona B.", ["Mona Boric", "Mona Bard"]));

    [Fact]
    public void Exact_name_beats_abbreviation_of_another() =>
        Assert.Equal(1, PartyNameMatch.Find("Mona B.", ["Mona Boric", "Mona B."]));

    [Fact]
    public void Full_name_beats_a_shorter_prefix_name() =>
        Assert.Equal(1, PartyNameMatch.Find("Mona Boric Cerberus", ["Mona Bor", "Mona Boric"]));

    [Theory]
    [InlineData("Lv70 Mona Boric", "Mona Boric")]
    [InlineData("Lv 9 A B", "A B")]
    [InlineData("Lvl Name", "Lvl Name")]                    // not a level prefix
    [InlineData("", "")]
    public void Normalize(string raw, string expected) =>
        Assert.Equal(expected, PartyNameMatch.Normalize(raw));
}
