using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;

namespace NativeMeter.Data;

/// <summary>The spans of time the History page shows.</summary>
public enum PeriodKind { Day, Week, Month, Year, All }

/// <summary>A day, week, month or year of the calendar, or all time. <see cref="End"/> is the first day after it.</summary>
public readonly record struct Period(PeriodKind Kind, DateOnly Start, DateOnly End) {
    /// <summary>The period of this kind that <paramref name="day"/> is in.</summary>
    /// <param name="firstDay">The day a week starts on where the player lives.</param>
    public static Period Of(PeriodKind kind, DateOnly day, DayOfWeek firstDay) {
        switch (kind) {
            case PeriodKind.Day:
                return new(kind, day, day.AddDays(1));
            case PeriodKind.Week:
                var start = WeekStart(day, firstDay);
                return new(kind, start, start.AddDays(7));
            case PeriodKind.Month:
                var first = new DateOnly(day.Year, day.Month, 1);
                return new(kind, first, first.AddMonths(1));
            case PeriodKind.Year:
                return new(kind, new DateOnly(day.Year, 1, 1), new DateOnly(day.Year + 1, 1, 1));
            default:
                return new(kind, DateOnly.MinValue, DateOnly.MaxValue);
        }
    }

    /// <summary>The first day of the week <paramref name="day"/> is in.</summary>
    public static DateOnly WeekStart(DateOnly day, DayOfWeek firstDay) => day.AddDays(-(((int)day.DayOfWeek - (int)firstDay + 7) % 7));

    public bool Contains(DateOnly day) => day >= Start && day < End;

    /// <summary>"Today", "Thursday, December 24", "Dec 20 - Dec 26", "December 2026", "2026", "All battles".</summary>
    public string Label(DateOnly today) => Kind switch {
        PeriodKind.Day => BattleDays.LongName(Start, today),
        PeriodKind.Week => $"{BattleDays.Text(Start, "MMM d")} - {BattleDays.Text(End.AddDays(-1), End.AddDays(-1).Year == today.Year ? "MMM d" : "MMM d, yyyy")}",
        PeriodKind.Month => BattleDays.Text(Start, "MMMM yyyy"),
        PeriodKind.Year => BattleDays.Text(Start, "yyyy"),
        _ => "All battles",
    };
}

/// <summary>The battles of one day, oldest first.</summary>
public sealed record BattleDay(DateOnly Date, IReadOnlyList<HistoryEntry> Battles);

/// <summary>
/// The saved battles by the player's own days: a battle belongs to the day it started on by the clock on the wall
/// where they play. Built anew when the list changes; every question the window asks is then a quick one.
/// </summary>
public sealed class BattleDays {
    public static BattleDays Empty { get; } = new([], TimeZoneInfo.Utc);

    private readonly Dictionary<string, (int Day, int Place)> places;

    public BattleDays(IReadOnlyList<HistoryEntry> entries, TimeZoneInfo zone) {
        // Not simply one run of battles after the other: where the clock goes back at midnight, a day can come twice.
        Days = [.. entries.GroupBy(e => DayOf(e.StartUtc, zone)).OrderBy(g => g.Key).Select(g => new BattleDay(g.Key, [.. g.OrderBy(e => e.StartUtc)]))];
        places = new(entries.Count);
        for (var d = 0; d < Days.Count; d++) for (var i = 0; i < Days[d].Battles.Count; i++) places[Days[d].Battles[i].Id] = (d, i);
        Count = entries.Count;
    }

    /// <summary>The days that have battles, oldest first.</summary>
    public IReadOnlyList<BattleDay> Days { get; }

    public int Count { get; }

    public static DateOnly DayOf(DateTime utc, TimeZoneInfo zone) =>
        DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeFromUtc(DateTime.SpecifyKind(utc, DateTimeKind.Utc), zone));

    /// <summary>A battle's day and its place in it (0 = that day's first), or null when it is not in the list.</summary>
    public (BattleDay Day, int Place)? Find(string id) => places.TryGetValue(id, out var at) ? (Days[at.Day], at.Place) : null;

    /// <summary>The battle before (-1) or after (+1) this one, over the edge of its day into the next one that has battles.</summary>
    public HistoryEntry? Beside(string id, int direction) {
        if (!places.TryGetValue(id, out var at)) return null;
        var place = at.Place + direction;
        if (place >= 0 && place < Days[at.Day].Battles.Count) return Days[at.Day].Battles[place];
        var day = at.Day + direction;
        return day < 0 || day >= Days.Count ? null : direction < 0 ? Days[day].Battles[^1] : Days[day].Battles[0];
    }

    /// <summary>The battles of a period that belong to a category (null = any), newest first, a day at a time.</summary>
    public IEnumerable<BattleDay> In(Period period, DutyCategory? category) {
        for (var d = Days.Count - 1; d >= 0; d--) {
            if (!period.Contains(Days[d].Date)) continue;
            var battles = Days[d].Battles.Where(e => category is null || e.EffectiveCategory == category).Reverse().ToList();
            if (battles.Count > 0) yield return new(Days[d].Date, battles);
        }
    }

    /// <summary>The nearest earlier (-1) or later (+1) period of the same kind that has such battles, or null.</summary>
    public Period? Beside(Period period, int direction, DutyCategory? category, DayOfWeek firstDay) {
        if (period.Kind == PeriodKind.All) return null;
        var days = Days.Where(d => direction < 0 ? d.Date < period.Start : d.Date >= period.End)
            .Where(d => category is null || d.Battles.Any(e => e.EffectiveCategory == category));
        var nearest = direction < 0 ? days.LastOrDefault() : days.FirstOrDefault();
        return nearest is null ? null : Period.Of(period.Kind, nearest.Date, firstDay);
    }

    /// <summary>The day the History page opens on: today, or when nothing was fought today the latest day that has battles.</summary>
    public DateOnly OpensOn(DateOnly today) => Days.Count == 0 || Days.Any(d => d.Date == today) ? today : Days[^1].Date;

    // English whatever the system's language, like every other word in the window: the game's font lacks many
    // scripts, and some calendars count other years.
    public static string Text(DateOnly day, string format) => day.ToString(format, CultureInfo.InvariantCulture);

    /// <summary>"Today", "Yesterday", "Dec 24", or "Dec 24, 2025" in another year: for the picker.</summary>
    public static string ShortName(DateOnly day, DateOnly today) => Near(day, today) ?? Text(day, day.Year == today.Year ? "MMM d" : "MMM d, yyyy");

    /// <summary>"Today", "Yesterday", "Thursday, December 24", or with its year in another one: for headings.</summary>
    public static string LongName(DateOnly day, DateOnly today) => Near(day, today) ?? Text(day, day.Year == today.Year ? "dddd, MMMM d" : "dddd, MMMM d, yyyy");

    private static string? Near(DateOnly day, DateOnly today) => day == today ? "Today" : day == today.AddDays(-1) ? "Yesterday" : null;
}
