using NativeMeter.Live;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>Party-list name text → meter row (the live party-list numbers' name fallback).</summary>
public class PartyNameMatchTests {
    private static readonly string[] Party = ["Mayo Botic", "Ultranova Violet", "Foxdie Killer"];

    [Theory]
    [InlineData("Mayo Botic", 0)]
    [InlineData("Lv70 Mayo Botic", 0)]
    [InlineData("Lv. 100 Ultranova Violet", 1)]
    [InlineData(" Foxdie Killer", 2)]                 // slot-number glyph in front
    [InlineData("Lv70Mayo Botic", 0)]                 // glyph glued between level and name
    [InlineData("Mayo BoticCerberus", 0)]             // cross-world glyph + world
    [InlineData("Mayo Botic@Cerberus", 0)]
    [InlineData("  mayo   botic ", 0)]                      // case and spacing
    [InlineData("Mayo B.", 0)]                              // Character Name Display: surname abbreviated
    [InlineData("M. Botic", 0)]                             // forename abbreviated
    [InlineData("U. V.", 1)]                                // both abbreviated
    [InlineData("Lv70 F. Killer", 2)]
    [InlineData("Ultranova Vio...", 1)]                     // cut off
    [InlineData("Ultranova Vio…", 1)]
    [InlineData("\u0002H\u0003Mayo Botic\u0002H\u0003", 0)] // SeString macro remnants
    public void Finds_the_member(string shown, int expected) =>
        Assert.Equal(expected, PartyNameMatch.Find(shown, Party));

    [Theory]
    [InlineData("")]
    [InlineData("Lv70")]
    [InlineData("Someone Else")]
    [InlineData("Mayo")]                                    // one word is not enough
    [InlineData("Mayo Boticus")]                            // not a word boundary
    [InlineData("X. Botic")]
    public void No_match(string shown) =>
        Assert.Equal(-1, PartyNameMatch.Find(shown, Party));

    [Fact]
    public void Ambiguous_abbreviation_matches_nobody() =>
        Assert.Equal(-1, PartyNameMatch.Find("Mayo B.", ["Mayo Botic", "Mayo Bard"]));

    [Fact]
    public void Exact_name_beats_abbreviation_of_another() =>
        Assert.Equal(1, PartyNameMatch.Find("Mayo B.", ["Mayo Botic", "Mayo B."]));

    [Fact]
    public void Full_name_beats_a_shorter_prefix_name() =>
        Assert.Equal(1, PartyNameMatch.Find("Mayo Botic Cerberus", ["Mayo Bot", "Mayo Botic"]));

    [Theory]
    [InlineData("Lv70 Mayo Botic", "Mayo Botic")]
    [InlineData("Lv 9 A B", "A B")]
    [InlineData("Lvl Name", "Lvl Name")]                    // not a level prefix
    [InlineData("", "")]
    public void Normalize(string raw, string expected) =>
        Assert.Equal(expected, PartyNameMatch.Normalize(raw));
}
