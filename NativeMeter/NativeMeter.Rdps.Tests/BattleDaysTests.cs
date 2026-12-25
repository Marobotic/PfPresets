using System.Globalization;
using NativeMeter.Data;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>Which day, week, month and year a battle belongs to, and how the arrows and the History page move through them.</summary>
public sealed class BattleDaysTests {
    private static readonly TimeZoneInfo NewYork = TimeZoneInfo.FindSystemTimeZoneById("America/New_York");
    private static readonly TimeZoneInfo Berlin = TimeZoneInfo.FindSystemTimeZoneById("Europe/Berlin");
    private static readonly TimeZoneInfo Tokyo = TimeZoneInfo.FindSystemTimeZoneById("Asia/Tokyo");

    private static HistoryEntry At(string utc, DutyCategory category = DutyCategory.Raids) => new() {
        Id = utc, StartUtc = DateTime.Parse(utc, CultureInfo.InvariantCulture, DateTimeStyles.AdjustToUniversal | DateTimeStyles.AssumeUniversal),
        DurationSeconds = 60, Title = "x", Kind = BattleKind.Party, Category = category, ContentId = 1,
    };

    private static BattleDays Days(TimeZoneInfo zone, params string[] utc) => new([.. utc.Select(u => At(u))], zone);
    private static string[] Shape(BattleDays days) => [.. days.Days.Select(d => $"{d.Date:MM-dd} x{d.Battles.Count}")];
    private static DateOnly D(string date) => DateOnly.Parse(date, CultureInfo.InvariantCulture);
    private static Period P(PeriodKind kind, string day, DayOfWeek firstDay = DayOfWeek.Sunday) => Period.Of(kind, D(day), firstDay);

    [Fact]
    public void ADayEndsAtThePlayersMidnight() =>
        Assert.Equal(["12-24 x2", "12-25 x2"], Shape(Days(NewYork, "2026-12-25T03:10:00", "2026-12-25T04:59:59", "2026-12-25T05:00:00", "2026-12-25T06:00:00")));

    [Fact]
    public void TheSameBattlesAreOnOtherDaysElsewhere() {
        string[] raid = ["2026-12-24T14:30:00", "2026-12-24T22:30:00", "2026-12-24T23:30:00"];
        Assert.Equal(["12-24 x3"], Shape(Days(NewYork, raid)));
        Assert.Equal(["12-24 x2", "12-25 x1"], Shape(Days(Berlin, raid)));
        Assert.Equal(["12-24 x1", "12-25 x2"], Shape(Days(Tokyo, raid)));
    }

    [Fact]
    public void DaylightSavingMovesMidnightWithTheClock() {
        // New York, 2026: the clock goes forward on March 8 (a 23 hour day) and back on November 1 (25 hours).
        Assert.Equal(["03-07 x1", "03-08 x2", "03-09 x1"], Shape(Days(NewYork, "2026-03-08T04:59:00", "2026-03-08T05:00:00", "2026-03-09T03:59:00", "2026-03-09T04:00:00")));
        Assert.Equal(["10-31 x1", "11-01 x2", "11-02 x1"], Shape(Days(NewYork, "2026-11-01T03:59:00", "2026-11-01T04:00:00", "2026-11-02T04:59:00", "2026-11-02T05:00:00")));
    }

    [Fact]
    public void ADayThatComesTwiceIsStillOneDay() {
        // A clock that goes back an hour a minute after midnight, as Newfoundland's did until 2011.
        var rule = TimeZoneInfo.AdjustmentRule.CreateAdjustmentRule(DateTime.MinValue.Date, DateTime.MaxValue.Date, TimeSpan.FromHours(1),
            TimeZoneInfo.TransitionTime.CreateFixedDateRule(new DateTime(1, 1, 1, 0, 1, 0), 4, 1), TimeZoneInfo.TransitionTime.CreateFixedDateRule(new DateTime(1, 1, 1, 0, 1, 0), 11, 7));
        var zone = TimeZoneInfo.CreateCustomTimeZone("t", TimeSpan.Zero, "t", "t", "t", [rule]);
        var days = Days(zone, "2026-11-06T22:58:00", "2026-11-06T23:00:30", "2026-11-06T23:30:00", "2026-11-07T00:30:00"); // 23:58, 00:00:30, 23:30 again, 00:30
        Assert.Equal(["11-06 x2", "11-07 x2"], Shape(days));
        Assert.Equal("2026-11-06T23:00:30", days.Beside("2026-11-06T23:30:00", +1)!.Id);
    }

    [Fact]
    public void ThePickerCountsWithinADayAndGoesOnIntoTheNextOneThatHasBattles() {
        var days = Days(TimeZoneInfo.Utc, "2026-12-20T10:00:00", "2026-12-20T11:00:00", "2026-12-24T09:00:00", "2026-12-24T10:00:00", "2026-12-24T11:00:00");
        var (day, place) = days.Find("2026-12-24T10:00:00")!.Value;
        Assert.Equal((D("2026-12-24"), 1, 3), (day.Date, place, day.Battles.Count));
        Assert.Equal("2026-12-20T11:00:00", days.Beside("2026-12-24T09:00:00", -1)!.Id);
        Assert.Equal("2026-12-24T09:00:00", days.Beside("2026-12-20T11:00:00", +1)!.Id);
        Assert.Null(days.Beside("2026-12-20T10:00:00", -1));
        Assert.Null(days.Beside("2026-12-24T11:00:00", +1));
        Assert.Null(days.Find("gone"));
    }

    [Theory]
    [InlineData("en-US", "2026-12-20")] // Sunday
    [InlineData("de-DE", "2026-12-21")] // Monday
    [InlineData("ar-EG", "2026-12-19")] // Saturday
    public void AWeekStartsWhereTheSystemsCultureSaysSo(string culture, string start) {
        var first = CultureInfo.GetCultureInfo(culture).DateTimeFormat.FirstDayOfWeek;
        foreach (var day in new[] { "2026-12-21", "2026-12-24", "2026-12-25" }) {
            Assert.Equal((D(start), D(start).AddDays(7)), (P(PeriodKind.Week, day, first).Start, P(PeriodKind.Week, day, first).End));
        }
        Assert.Equal(D(start), Period.WeekStart(D(start), first));
        Assert.Equal(D(start).AddDays(-7), Period.WeekStart(D(start).AddDays(-1), first));
    }

    [Fact]
    public void MonthsAndYearsEndWhereTheCalendarSaysSo() {
        Assert.Equal((D("2028-02-01"), D("2028-03-01")), (P(PeriodKind.Month, "2028-02-29").Start, P(PeriodKind.Month, "2028-02-29").End));
        Assert.Equal((D("2026-12-01"), D("2027-01-01")), (P(PeriodKind.Month, "2026-12-31").Start, P(PeriodKind.Month, "2026-12-31").End));
        Assert.Equal((D("2026-01-01"), D("2027-01-01")), (P(PeriodKind.Year, "2026-06-01").Start, P(PeriodKind.Year, "2026-06-01").End));
        Assert.True(P(PeriodKind.All, "2026-06-01").Contains(D("1999-01-01")));
    }

    [Fact]
    public void APeriodListsItsBattlesNewestFirstADayAtATime() {
        var days = new BattleDays([At("2026-12-01T10:00:00"), At("2026-12-24T09:00:00", DutyCategory.Trials), At("2026-12-24T10:00:00"), At("2026-12-26T10:00:00")], TimeZoneInfo.Utc);
        Assert.Equal(["2026-12-26T10:00:00", "2026-12-24T10:00:00", "2026-12-24T09:00:00"], days.In(P(PeriodKind.Week, "2026-12-24"), null).SelectMany(d => d.Battles).Select(e => e.Id));
        Assert.Equal(["2026-12-24T09:00:00"], days.In(P(PeriodKind.Month, "2026-12-01"), DutyCategory.Trials).SelectMany(d => d.Battles).Select(e => e.Id));
        Assert.Empty(days.In(P(PeriodKind.Day, "2026-12-25"), null));
    }

    [Fact]
    public void SteppingSkipsPeriodsWithoutSuchBattles() {
        var days = new BattleDays([At("2025-02-01T10:00:00", DutyCategory.Trials), At("2026-10-05T10:00:00"), At("2026-12-24T10:00:00")], TimeZoneInfo.Utc);
        Period? Step(PeriodKind kind, string from, int direction, DutyCategory? category = null) =>
            days.Beside(P(kind, from), direction, category) is { } day ? Period.Of(kind, day, DayOfWeek.Sunday) : null;
        Assert.Equal(P(PeriodKind.Day, "2026-10-05"), Step(PeriodKind.Day, "2026-12-24", -1));
        Assert.Equal(P(PeriodKind.Month, "2026-10-01"), Step(PeriodKind.Month, "2026-12-24", -1));
        Assert.Equal(P(PeriodKind.Year, "2025-01-01"), Step(PeriodKind.Year, "2026-12-24", -1));
        Assert.Equal(P(PeriodKind.Week, "2026-12-24"), Step(PeriodKind.Week, "2026-10-05", +1));
        Assert.Equal(P(PeriodKind.Day, "2025-02-01"), Step(PeriodKind.Day, "2026-12-24", -1, DutyCategory.Trials));
        Assert.Null(Step(PeriodKind.Day, "2026-12-24", +1));
        Assert.Null(Step(PeriodKind.Year, "2026-12-24", +1));
        Assert.Null(Step(PeriodKind.All, "2026-12-24", -1));
    }

    [Fact]
    public void ItOpensOnTodayOrOnTheLatestDayThatHasBattles() {
        var days = Days(TimeZoneInfo.Utc, "2026-12-20T10:00:00", "2026-12-24T10:00:00");
        Assert.Equal(D("2026-12-24"), days.OpensOn(D("2026-12-24")));
        Assert.Equal(D("2026-12-24"), days.OpensOn(D("2026-12-25")));
        Assert.Equal(D("2026-12-25"), BattleDays.Empty.OpensOn(D("2026-12-25")));
    }

    [Fact]
    public void NamesAreEnglishWhateverTheSystemSpeaks() {
        var before = CultureInfo.CurrentCulture;
        try {
            CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo("th-TH"); // its calendar is in the year 2569
            var today = D("2026-12-25");
            Assert.Equal(["Today", "Yesterday", "Dec 20", "Dec 31, 2025"], new[] { "2026-12-25", "2026-12-24", "2026-12-20", "2025-12-31" }.Select(d => BattleDays.ShortName(D(d), today)));
            Assert.Equal(["Today", "Sunday, December 20", "Wednesday, December 31, 2025"], new[] { "2026-12-25", "2026-12-20", "2025-12-31" }.Select(d => BattleDays.LongName(D(d), today)));
            Assert.Equal(["Dec 20 - Dec 26", "December 2026", "2026", "All battles"], new[] { PeriodKind.Week, PeriodKind.Month, PeriodKind.Year, PeriodKind.All }.Select(k => P(k, "2026-12-25").Label(today)));
            Assert.Equal("Dec 28 - Jan 3, 2026", P(PeriodKind.Week, "2026-01-01", DayOfWeek.Sunday).Label(D("2027-02-01")));
        } finally {
            CultureInfo.CurrentCulture = before;
        }
    }
}
