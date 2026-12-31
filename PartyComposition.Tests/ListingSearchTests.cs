using PfPresets;
using Xunit;

public class ListingSearchTests
{
    // Out of the game's sheet: id, name, content type, expansion, order.
    private static readonly DutyRow[] Rows =
    {
        new(280, "the Unending Coil of Bahamut (Ultimate)", 28, 2, 1001), new(539, "the Weapon's Refrain (Ultimate)", 28, 2, 1002),
        new(694, "the Epic of Alexander (Ultimate)", 28, 3, 1003), new(788, "Dragonsong's Reprise (Ultimate)", 28, 4, 1004),
        new(908, "the Omega Protocol (Ultimate)", 28, 4, 1005), new(1006, "Futures Rewritten (Ultimate)", 28, 5, 1006),
        new(1094, "Dancing Mad (Ultimate)", 28, 5, 1007), new(2000, "the Song of Tomorrow (Ultimate)", 28, 6, 1008),
        new(803, "the Minstrel's Ballad: Zodiark's Fall", 4, 4, 210),
        new(833, "Worqor Lar Dor (Extreme)", 4, 5, 240), new(996, "Everkeep (Extreme)", 4, 5, 241), new(1017, "the Minstrel's Ballad: Sphene's Burden", 4, 5, 242),
        new(1031, "Recollection (Extreme)", 4, 5, 243), new(1044, "the Windward Wilds (Extreme)", 4, 5, 245), new(1062, "the Minstrel's Ballad: Necron's Embrace", 4, 5, 244),
        new(1077, "Hell on Rails (Extreme)", 4, 5, 246), new(1116, "the Unmaking (Extreme)", 4, 5, 247), new(1118, "Shinryu's Domain (Unreal)", 4, 5, 187),
        new(985, "AAC Light-heavyweight M1", 5, 5, 170), new(986, "AAC Light-heavyweight M1 (Savage)", 5, 5, 190), new(988, "AAC Light-heavyweight M2 (Savage)", 5, 5, 191),
        new(990, "AAC Light-heavyweight M3 (Savage)", 5, 5, 192), new(992, "AAC Light-heavyweight M4 (Savage)", 5, 5, 193), new(1020, "AAC Cruiserweight M1 (Savage)", 5, 5, 194),
        new(750, "Eden's Promise: Umbra (Savage)", 5, 3, 120), new(748, "Eden's Promise: Litany (Savage)", 5, 3, 121),
        new(979, "Another Aloalo Island", 30, 4, 121), new(980, "Another Aloalo Island (Savage)", 30, 4, 122), new(1010, "the Cloud of Darkness (Chaotic)", 37, 5, 2001),
    };

    private static readonly Dictionary<uint, string[]> Shorts = DutyShortNames.Of(Rows);
    private static readonly HashSet<string> All = Shorts.Values.SelectMany(s => s).ToHashSet();

    private static uint[] Find(string typed, string comment = "")
    {
        var search = new ListingSearch(typed, All);
        return Rows.Where(r => search.Finds(Shorts.GetValueOrDefault(r.Id, Array.Empty<string>()), null, $"{r.Name}\n{comment}\nLeader Name\nMalboro")).Select(r => r.Id).Order().ToArray();
    }

    [Theory]
    [InlineData("ucob", 280)] [InlineData("UWU", 539)] [InlineData("tea", 694)] [InlineData("dsr", 788)] [InlineData("top", 908)] [InlineData("fru", 1006)]
    [InlineData("dmu", 1094)] [InlineData("umad", 1094)] [InlineData("ex1", 833)] [InlineData("ex5", 1062)] [InlineData("ex6", 1044)] [InlineData("Ex8", 1116)]
    [InlineData("m5s", 1020)] [InlineData("m1n", 985)] [InlineData("e1s", 750)] [InlineData("aais", 980)] [InlineData("cod", 1010)]
    [InlineData("sotu", 2000)] // an Ultimate nobody has written down
    public void AShortNameIsOneFight(string typed, int id) => Assert.Equal(new[] { (uint)id }, Find(typed, "team steak stop laptop"));

    [Theory]
    [InlineData("tea, umad")] [InlineData("tea,umad")] [InlineData(" TEA ,, umad, ")] [InlineData("tea umad")]
    public void SeveralAreEither(string typed) => Assert.Equal(new uint[] { 694, 1094 }, Find(typed, "team"));

    [Fact]
    public void WordsBesideAShortNameNarrowIt()
    {
        Assert.Equal(new uint[] { 694 }, Find("tea prog", "fresh prog"));
        Assert.Empty(Find("tea prog", "reclear"));
        Assert.Equal(new uint[] { 280, 1094 }, Find("ucob prog, dmu", "fresh prog"));
    }

    [Fact]
    public void AFloorOfTheArcadionGoesByBothItsNumbers() => Assert.Equal(new uint[] { 986, 1020 }, Find("m1s"));

    [Fact]
    public void AnythingElseIsLookedForAsBefore()
    {
        Assert.Equal(Rows.Length, Find("").Length);
        Assert.Equal(Rows.Length, Find(" , ").Length);
        Assert.Equal(new uint[] { 1077 }, Find("rails"));
        Assert.Equal(Rows.Length, Find("malboro leader").Length);
        Assert.Contains(280u, Find("uco")); // halfway through typing it
    }

    [Fact]
    public void AListingForNoDutyGoesByItsComment()
    {
        var search = new ListingSearch("tea", All);
        Assert.True(search.Finds(Array.Empty<string>(), "TEA c41, bring food", "None"));
        Assert.False(search.Finds(Array.Empty<string>(), "new team wanted", "None\nnew team wanted"));
    }
}
