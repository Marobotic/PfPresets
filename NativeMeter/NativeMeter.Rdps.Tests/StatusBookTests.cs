using NativeMeter.Callouts;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>Rules checked against IINACT's own log in a live dungeon (2026-12-23).</summary>
public class StatusBookTests {
    private const uint Me = 0x10000001, Boss = 0x40000001, Clone = 0x40000002, Debuff = 0x130D;
    private readonly StatusBook book = new();

    private List<(uint Status, uint Source)> Look(long now, bool here, params (uint Status, uint Source)[] seen) {
        var lost = new List<(uint, uint)>();
        book.BeginLook();
        foreach (var (status, source) in seen) book.Seen(Me, status, source);
        book.EndLook(now, _ => here, (_, status, source) => lost.Add((status, source)));
        return lost;
    }

    [Fact]
    public void TheConfirmationAfterTheListIsNotASecondGain() {
        Assert.True(book.Gain(Me, Debuff, Boss, 0, -10, 1000)); // list, unconfirmed
        Assert.False(book.Gain(Me, Debuff, Boss, 0, 10, 1900)); // confirmation
        Assert.False(book.Gain(Me, Debuff, Boss, 0, 8.5f, 2500)); // still ticking
    }

    [Fact]
    public void ARefreshOrAnotherStackIsNews() {
        book.Gain(Me, Debuff, Boss, 1, 30, 0);
        Assert.True(book.Gain(Me, Debuff, Boss, 1, 30, 10_000));
        Assert.True(book.Gain(Me, Debuff, Boss, 2, 20, 20_000));
    }

    [Fact]
    public void PermanentStatusesAreReportedOnce() {
        Assert.True(book.Gain(Me, Debuff, Boss, 0, 0, 0));
        Assert.False(book.Gain(Me, Debuff, Boss, 0, 0, 60_000));
    }

    [Fact]
    public void TwoCopiesFromTwoSourcesAreKeptApart() {
        Assert.True(book.Gain(Me, Debuff, Boss, 0, 10, 0));
        Assert.True(book.Gain(Me, Debuff, Clone, 0, 7, 0));
        uint source = 0; // the game left it out: the shorter one ends first
        Assert.True(book.Lose(Me, Debuff, ref source, 7000));
        Assert.Equal(Clone, source);
        source = 0;
        Assert.True(book.Lose(Me, Debuff, ref source, 10_000));
        Assert.Equal(Boss, source);
    }

    [Fact]
    public void ALossIsReportedOnceWhicheverWayItShowsFirst() {
        book.Gain(Me, Debuff, Boss, 0, 10, 0);
        Assert.Empty(Look(5000, true));
        Assert.Equal([(Debuff, Boss)], Look(5016, true)); // gone from the list two looks in a row
        uint source = 0;
        Assert.False(book.Lose(Me, Debuff, ref source, 5100)); // the message that follows
        Assert.True(book.Gain(Me, Debuff, Boss, 0, 10, 6000)); // and it can come back
    }

    [Fact]
    public void NothingIsLostWhenTheActorLeaves() {
        book.Gain(Me, Debuff, Boss, 0, 10, 0);
        Assert.Empty(Look(5000, false));
        Assert.Empty(Look(5016, false));
    }
}
