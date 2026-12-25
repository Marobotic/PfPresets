using System;
using System.Collections.Generic;
using System.Numerics;
using FFXIVClientStructs.FFXIV.Component.GUI;
using KamiToolKit.Core.Enums;
using KamiToolKit.UI.Nodes;
using KamiToolKit.UI.Nodes.Simplified;
using NativeMeter.Data;

namespace NativeMeter.Ui;

/// <summary>A month, a week per row, starting on the day weeks start on where the player lives. Days with battles are raised and say how many.</summary>
public sealed class CalendarNode : ResNode {
    private const float NamesHeight = 24.0f;
    private const float Gap = 4.0f;
    private const int Weeks = 6; // the most a month can touch

    private readonly List<TextNode> names = [];
    private readonly List<CalendarDay> cells = [];

    /// <summary>The month it shows.</summary>
    public Period Month { get; set; }

    public CalendarNode(float width, float height, Action<DateOnly> pick) {
        Size = new Vector2(width, height);
        var cell = new Vector2((width - 6.0f * Gap) / 7.0f, (height - NamesHeight - Weeks * Gap) / Weeks);
        for (var i = 0; i < 7; i++) {
            var name = Native.Text(14, Native.ColorGrey, AlignmentType.Center);
            name.Position = new Vector2(i * (cell.X + Gap), 0.0f);
            name.Size = new Vector2(cell.X, NamesHeight);
            name.AttachNode(this);
            names.Add(name);
        }
        for (var i = 0; i < 7 * Weeks; i++) {
            var day = new CalendarDay(cell, pick) { Position = new Vector2(i % 7 * (cell.X + Gap), NamesHeight + i / 7 * (cell.Y + Gap)) };
            day.AttachNode(this);
            cells.Add(day);
        }
    }

    /// <param name="counts">How many battles each day has; days without are left out.</param>
    public void Fill(IReadOnlyDictionary<DateOnly, int> counts, DayOfWeek firstDay, DateOnly today) {
        var first = Period.WeekStart(Month.Start, firstDay);
        for (var i = 0; i < names.Count; i++) names[i].String = BattleDays.Text(first.AddDays(i), "ddd");
        for (var i = 0; i < cells.Count; i++) {
            var day = first.AddDays(i);
            cells[i].Set(day, counts.GetValueOrDefault(day), day == today);
            cells[i].IsVisible = Month.Contains(day);
        }
    }
}

/// <summary>One day of the calendar. Only a day with battles can be clicked.</summary>
public sealed class CalendarDay : ResNode {
    private readonly SimpleNineGridNode tile, frame;
    private readonly TextNode dayNode, countNode;
    private DateOnly day;
    private int count;

    public CalendarDay(Vector2 size, Action<DateOnly> pick) {
        Size = size;
        // The game's own icon button tile, and the Party Finder's gold frame for today.
        tile = new SimpleNineGridNode {
            TexturePath = "ui/uld/BgParts.tex", TextureCoordinates = new Vector2(33.0f, 65.0f), TextureSize = new Vector2(32.0f, 32.0f),
            TopOffset = 8, BottomOffset = 8, LeftOffset = 8, RightOffset = 8, Size = size,
        };
        tile.AttachNode(this);
        frame = new SimpleNineGridNode {
            TexturePath = "ui/uld/PartyFinder.tex", TextureCoordinates = Vector2.Zero, TextureSize = new Vector2(36.0f, 36.0f),
            TopOffset = 14, BottomOffset = 14, LeftOffset = 14, RightOffset = 14, Size = size,
        };
        frame.AttachNode(this);
        dayNode = Native.Text(14, Native.ColorGrey);
        dayNode.Position = new Vector2(10.0f, 5.0f);
        dayNode.Size = new Vector2(size.X - 20.0f, 18.0f);
        dayNode.AttachNode(this);
        countNode = Native.Text(16, Native.ColorWhite, AlignmentType.Right);
        countNode.Position = new Vector2(10.0f, size.Y - 27.0f);
        countNode.Size = new Vector2(size.X - 20.0f, 20.0f);
        countNode.AttachNode(this);

        AddEvent(AtkEventType.MouseOver, () => tile.AddColor = count > 0 ? new Vector3(0.12f, 0.12f, 0.12f) : Vector3.Zero);
        AddEvent(AtkEventType.MouseOut, () => tile.AddColor = Vector3.Zero);
        AddEvent(AtkEventType.MouseDown, () => {
            if (count > 0) pick(day);
        });
    }

    public void Set(DateOnly date, int battles, bool isToday) {
        (day, count) = (date, battles);
        dayNode.String = date.Day.ToString();
        dayNode.TextColor = KamiToolKit.UI.ColorHelper.GetColor(battles > 0 ? Native.ColorDefault : Native.ColorGrey);
        countNode.String = battles > 0 ? battles.ToString("N0") : string.Empty;
        tile.Alpha = battles > 0 ? 1.0f : 0.25f;
        frame.IsVisible = isToday;
        ShowClickableCursor = battles > 0;
        TextTooltip = battles > 0 ? $"{BattleDays.Text(date, "dddd, MMMM d")}: {(battles == 1 ? "1 battle" : $"{battles} battles")}" : string.Empty;
    }
}
