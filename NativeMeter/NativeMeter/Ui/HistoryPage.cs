using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Numerics;
using System.Threading.Tasks;
using FFXIVClientStructs.FFXIV.Component.GUI;
using KamiToolKit.UI.Nodes;
using KamiToolKit.UI.Nodes.Components;
using NativeMeter.Data;

namespace NativeMeter.Ui;

/// <summary>
/// The Battle Record's History page: every saved battle, by the player's own days. Day, Week, Month, Year or All says
/// how much of it the list shows, the arrows go to the next such period that has battles, and the calendar picks a day.
/// The category bar narrows all of that down. Battles are erased here too, always after asking.
/// The list draws only the rows in view, so its length costs nothing.
/// </summary>
public sealed class HistoryPage : ResNode {
    /// <summary>The window while this page is open: wider than the player list, for the duty names.</summary>
    public static readonly Vector2 WindowSize = new(560.0f, 676.0f);

    private const float TabsTop = 38.0f;
    private const float StepperTop = 74.0f;
    private const float CategoriesTop = 114.0f;
    private const float ListTop = CategoriesTop + CategoryButton.ButtonHeight + 8.0f;
    private const float ScrollBarWidth = 10.0f;
    private const float MinThumb = 24.0f; // the scroll bar's handle never gets smaller than this
    private const string CalendarLabel = "Calendar", ListLabel = "Back to list";

    // Party Finder-style categories: All, then one icon tab per duty category (tooltip names it).
    private static readonly DutyCategory?[] Categories =
        [null, DutyCategory.Dungeons, DutyCategory.Trials, DutyCategory.Raids, DutyCategory.Alliance, DutyCategory.Pvp, DutyCategory.Other];

    private readonly IMeterSource source;
    private readonly Action<HistoryEntry> openBattle;

    private readonly TextNode count;
    private readonly ResNode body;      // everything but the title row and the question
    private readonly TabBarNode tabs;
    private readonly Stepper stepper;
    private readonly TextButtonNode calendarButton;
    private readonly List<CategoryButton> categoryButtons = [];
    private readonly ResNode list;
    private readonly List<DayHeading> headings = [];
    private readonly List<HistoryRow> rows = [];
    private readonly ScrollBarNode scrollBar;
    private readonly TextNode empty;
    private readonly TextButtonNode eraseShown, eraseAll;
    private CalendarNode? calendar; // built the first time it is asked for
    private readonly EraseQuestion question;

    private Period period;
    private DutyCategory? category;
    private DateOnly today;
    private long shownVersion = -1;
    private List<BattleDay> days = [];                       // what the list shows, newest first
    private List<(HistoryEntry Battle, int Day)> battles = []; // the same as one run
    private int scroll;                                      // the first battle in view
    private bool settingBar;
    private Task? erasing;

    public HistoryPage(IMeterSource source, float width, float height, Action back, Action<HistoryEntry> openBattle) {
        this.source = source;
        this.openBattle = openBattle;
        Size = new Vector2(width, height);

        Native.Button("Back", 96.0f, () => {
            if (question!.IsVisible) CloseQuestion();
            else back();
        }).AttachNode(this);
        var title = Native.Text(16);
        title.Position = new Vector2(110.0f, 0.0f);
        title.Size = new Vector2(200.0f, Native.ButtonHeight);
        title.String = "Battle History";
        title.AttachNode(this);
        count = Native.Text(14, Native.ColorGrey, AlignmentType.Right);
        count.Position = new Vector2(width - 220.0f, 0.0f);
        count.Size = new Vector2(220.0f, Native.ButtonHeight);
        count.AttachNode(this);

        body = new ResNode { Size = Size };
        body.AttachNode(this);

        tabs = new TabBarNode { Position = new Vector2(0.0f, TabsTop), Size = new Vector2(width, Native.TabHeight) };
        tabs.AttachNode(body);
        foreach (var kind in Enum.GetValues<PeriodKind>()) tabs.AddLabel(kind.ToString(), () => ShowKind(kind));

        stepper = new Stepper(() => Step(-1), () => Step(+1)) { Position = new Vector2(0.0f, StepperTop), Size = new Vector2(width - 140.0f, Native.ButtonHeight) };
        stepper.AttachNode(body);
        calendarButton = Native.Button(CalendarLabel, 124.0f, () => ShowCalendar(!CalendarOpen));
        calendarButton.Position = new Vector2(width - 124.0f, StepperTop);
        calendarButton.AttachNode(body);

        BuildCategories(width);

        list = new ResNode { Position = new Vector2(0.0f, ListTop), Size = new Vector2(width, height - ListTop - Native.ButtonHeight - 12.0f) };
        list.AttachNode(body);
        empty = Native.Text(14, Native.ColorGrey);
        empty.Position = new Vector2(10.0f, 8.0f);
        empty.Size = new Vector2(width - 20.0f, 60.0f);
        empty.AddTextFlags(TextFlags.MultiLine);
        empty.AttachNode(list);
        scrollBar = new ScrollBarNode {
            Position = new Vector2(width - ScrollBarWidth, 0.0f),
            Size = new Vector2(ScrollBarWidth, list.Height),
            IsVisible = false,
            OnScrollChanged = position => { if (!settingBar && BarRange > 0) ScrollTo((int)MathF.Round((float)position * LastScroll / BarRange)); },
        };
        scrollBar.AttachNode(list);

        eraseShown = Native.Button("Erase", 230.0f, AskAboutShown);
        eraseShown.Position = new Vector2(0.0f, height - Native.ButtonHeight);
        eraseShown.AttachNode(body);
        eraseAll = Native.Button("Erase everything", 180.0f, AskAboutEverything);
        eraseAll.Position = new Vector2(width - 180.0f, height - Native.ButtonHeight);
        eraseAll.AttachNode(body);

        question = new EraseQuestion(width, Erase, CloseQuestion) { Position = new Vector2(0.0f, TabsTop), IsVisible = false };
        question.AttachNode(this);
    }

    private static DayOfWeek FirstDayOfWeek => CultureInfo.CurrentCulture.DateTimeFormat.FirstDayOfWeek;

    private void BuildCategories(float width) {
        // All (text), one icon per duty category, Other (text), with the number of battles under them.
        var iconsLeft = CategoryButton.TextWidth + 10.0f;
        var step = (width - 2.0f * iconsLeft) / (Categories.Length - 2);
        for (var i = 0; i < Categories.Length; i++) {
            var of = Categories[i];
            var isText = of is null or DutyCategory.Other;
            var button = new CategoryButton(isText ? 0u : DutyCategories.Icon(of!.Value), of is null ? "All" : "Other", of is null ? "Every battle" : DutyCategories.Label(of.Value)) {
                OnClick = () => {
                    category = of;
                    scroll = 0;
                    Refresh(force: true);
                },
            };
            button.Position = new Vector2(of switch {
                null => 0.0f,
                DutyCategory.Other => width - CategoryButton.TextWidth,
                _ => iconsLeft + (i - 1) * step + (step - CategoryButton.IconWidth) / 2.0f,
            }, CategoriesTop);
            button.AttachNode(body);
            categoryButtons.Add(button);
        }
    }

    /// <summary>
    /// Starts on today, or on the latest day that has battles. With <paramref name="keepPlace"/> the page is as it was
    /// left: somebody who opened a battle from the list wants to go on from there.
    /// </summary>
    public void Open(bool keepPlace) {
        source.RefreshHistory();
        CloseQuestion();
        if (!keepPlace) {
            category = null;
            tabs.SelectTab(nameof(PeriodKind.Day));
            today = DateOnly.FromDateTime(DateTime.Now);
            period = Period.Of(PeriodKind.Day, source.Days.OpensOn(today), FirstDayOfWeek);
            scroll = 0;
        }
        ShowCalendar(false);
    }

    /// <summary>Every frame while the page is open: notices new battles, erased ones, and midnight.</summary>
    public void Update() {
        if (erasing is { IsCompleted: true } done) {
            erasing = null;
            if (done.IsFaulted) question.Failed();
            else CloseQuestion();
            if (done.Exception is { } ex) MeterModule.Log.Error(ex.GetBaseException(), "[NativeMeter] Erasing battles failed");
        }
        Refresh(force: false);
    }

    // ------------------------------------------------------------- what is shown

    private void ShowKind(PeriodKind kind) => Show(Period.Of(kind, Anchor, FirstDayOfWeek));

    private void Show(Period next) {
        period = next;
        scroll = 0;
        ShowCalendar(false);
    }

    private void Step(int direction) {
        var from = CalendarOpen ? calendar!.Month : period;
        if (source.Days.Beside(from, direction, category) is not { } day) return;
        var next = Period.Of(from.Kind, day, FirstDayOfWeek);
        if (CalendarOpen) {
            calendar!.Month = next;
        } else {
            period = next;
            scroll = 0;
        }
        Refresh(force: true);
    }

    private bool CalendarOpen => calendar is { IsVisible: true };

    /// <summary>The day to go on from when the span changes: the latest one in view that has battles.</summary>
    private DateOnly Anchor => source.Days.In(period, category).FirstOrDefault()?.Date ?? (period.Kind == PeriodKind.All ? today : period.Start);

    private void ShowCalendar(bool on) {
        if (on) {
            if (calendar is null) {
                calendar = new CalendarNode(Width, Height - ListTop, day => {
                    tabs.SelectTab(nameof(PeriodKind.Day));
                    Show(Period.Of(PeriodKind.Day, day, FirstDayOfWeek));
                }) { Position = new Vector2(0.0f, ListTop) };
                calendar.AttachNode(body);
            }
            calendar.Month = Period.Of(PeriodKind.Month, Anchor, FirstDayOfWeek);
        }
        if (calendar is not null) calendar.IsVisible = on;
        list.IsVisible = !on;
        calendarButton.String = on ? ListLabel : CalendarLabel;
        Refresh(force: true);
    }

    private void Refresh(bool force) {
        var version = source.HistoryVersion;
        var now = DateOnly.FromDateTime(DateTime.Now);
        if (!force && version == shownVersion && now == today) return;
        shownVersion = version;
        today = now;

        var all = source.Days;
        var shown = CalendarOpen ? calendar!.Month : period;
        days = [.. all.In(period, category)];
        battles = [.. days.SelectMany((day, index) => day.Battles.Select(battle => (battle, index)))];
        scroll = Math.Clamp(scroll, 0, LastScroll);

        stepper.Set(shown.Label(today), all.Beside(shown, -1, category) is not null, all.Beside(shown, +1, category) is not null);
        var inPeriod = all.In(shown, null).SelectMany(d => d.Battles).CountBy(e => e.EffectiveCategory).ToDictionary();
        for (var i = 0; i < Categories.Length; i++) {
            categoryButtons[i].Count = Categories[i] is { } of ? inPeriod.GetValueOrDefault(of) : inPeriod.Values.Sum();
            categoryButtons[i].Selected = Categories[i] == category;
        }
        count.String = $"{Battles(all.Count)} saved";

        eraseShown.IsVisible = !CalendarOpen && battles.Count > 0 && battles.Count < all.Count;
        eraseShown.String = battles.Count == 1 ? "Erase this battle" : $"Erase these {Battles(battles.Count)}";
        eraseAll.IsVisible = !CalendarOpen && all.Count > 0;

        if (CalendarOpen) calendar!.Fill(all.In(calendar.Month, category).ToDictionary(d => d.Date, d => d.Battles.Count), FirstDayOfWeek, today);
        else FillList();
    }

    // Not the system's way to write 1,234: the game's font lacks some of the separators.
    private static string Battles(int number) => number == 1 ? "1 battle" : string.Create(CultureInfo.InvariantCulture, $"{number:N0} battles");

    // ------------------------------------------------------------- the list

    /// <summary>
    /// The last battle the list can start with and still be full. The first line is always the day of the battle under
    /// it, so the list says where it is however far it is scrolled.
    /// </summary>
    private int LastScroll {
        get {
            var room = list.Height - DayHeading.HeadingHeight;
            var first = battles.Count;
            while (first > 0) {
                room -= HistoryRow.RowHeight + (first < battles.Count && battles[first - 1].Day != battles[first].Day ? DayHeading.HeadingHeight : 0.0f);
                if (room < 0.0f) break;
                first--;
            }
            return first;
        }
    }

    /// <summary>How far the scroll bar moves. Not simply the height of all rows: KamiToolKit keeps that in 16 bits, and the handle would shrink to nothing.</summary>
    private int BarRange => (int)Math.Min(LastScroll * HistoryRow.RowHeight, list.Height * list.Height / MinThumb - list.Height);

    private void ScrollTo(int first) {
        first = Math.Clamp(first, 0, LastScroll);
        if (first == scroll) return;
        scroll = first;
        FillList();
    }

    private void FillList() {
        var scrolls = LastScroll > 0;
        var width = list.Width - 4.0f - (scrolls ? ScrollBarWidth + 6.0f : 0.0f);
        var current = source.ShownHistoryId;
        var top = 0.0f;
        int row = 0, heading = 0, day = -1;
        for (var i = scroll; i < battles.Count; i++) {
            if (battles[i].Day != day) {
                if (top + DayHeading.HeadingHeight > list.Height) break; // the heading alone may end the list: it shows that there is more
                day = battles[i].Day;
                var line = Reuse(headings, heading++);
                line.Position = new Vector2(2.0f, top);
                line.Width = width;
                line.Set(BattleDays.LongName(days[day].Date, today), Battles(days[day].Battles.Count));
                top += DayHeading.HeadingHeight;
            }
            if (top + HistoryRow.RowHeight > list.Height) break;
            var battle = Reuse(rows, row++);
            battle.Position = new Vector2(4.0f, top);
            battle.Width = width - 2.0f;
            battle.Set(battles[i].Battle, battles[i].Battle.Id == current);
            top += HistoryRow.RowHeight;
        }
        for (var i = row; i < rows.Count; i++) rows[i].IsVisible = false;
        for (var i = heading; i < headings.Count; i++) headings[i].IsVisible = false;

        // Text first: setting a TextNode's string shows it again, so visibility goes last.
        var kind = category is { } of ? $"{DutyCategories.Label(of)} battles" : "battles";
        empty.String = source.Days.Count == 0 ? "No battles saved yet.\nEvery fight is saved here when it ends."
            : period.Kind == PeriodKind.All ? $"No {kind} saved yet." : $"No {kind} here. The arrows go to the nearest ones.";
        empty.IsVisible = battles.Count == 0;

        settingBar = true;
        try {
            scrollBar.IsVisible = scrolls;
            if (!scrolls) return;
            scrollBar.UpdateScrollParams(list.Height, list.Height + BarRange);
            scrollBar.ScrollPosition = (float)scroll * BarRange / LastScroll;
        } finally {
            settingBar = false;
        }
    }

    private DayHeading Reuse(List<DayHeading> pool, int index) {
        if (index == pool.Count) {
            pool.Add(new DayHeading { OnWheel = Wheel });
            pool[index].AttachNode(list);
        }
        pool[index].IsVisible = true;
        return pool[index];
    }

    private HistoryRow Reuse(List<HistoryRow> pool, int index) {
        if (index == pool.Count) {
            pool.Add(new HistoryRow { OnSelected = openBattle, OnErase = AskAboutOne, OnWheel = Wheel });
            pool[index].AttachNode(list);
        }
        pool[index].IsVisible = true;
        return pool[index];
    }

    private void Wheel(int direction) => ScrollTo(scroll - direction);

    // ------------------------------------------------------------- erasing

    private void AskAboutOne(HistoryEntry battle) {
        var local = battle.StartUtc.ToLocalTime();
        var details = new[] { battle.Subtitle, battle.Result, HistoryRow.Length(battle), $"{BattleDays.ShortName(DateOnly.FromDateTime(local), today)} {local:HH:mm}" };
        Ask([battle.Id], "Erase this battle?", battle.Title, string.Join("  ·  ", details.Where(d => d.Length > 0)));
    }

    private void AskAboutShown() {
        if (battles.Count == 1) AskAboutOne(battles[0].Battle);
        else Ask([.. battles.Select(b => b.Battle.Id)], $"Erase these {Battles(battles.Count)}?", period.Label(today), category is { } of ? $"Only {DutyCategories.Label(of)}, as the list shows now" : "Every battle of that time");
    }

    private void AskAboutEverything() {
        var all = source.Days.Days;
        if (all.Count == 0) return;
        var span = all.Count == 1 ? BattleDays.ShortName(all[0].Date, today) : $"{BattleDays.ShortName(all[0].Date, today)} to {BattleDays.ShortName(all[^1].Date, today)}";
        Ask([.. all.SelectMany(d => d.Battles).Select(b => b.Id)], $"Erase all {Battles(source.Days.Count)}?", "The whole history, every kind of battle", span);
    }

    private void Ask(IReadOnlyList<string> ids, string asked, string what, string details) {
        body.IsVisible = false;
        question.Ask(ids, asked, what, details);
        question.IsVisible = true;
    }

    private void Erase(IReadOnlyList<string> ids) => erasing ??= source.Erase(ids);

    private void CloseQuestion() {
        question.IsVisible = false;
        body.IsVisible = true;
    }
}

/// <summary>"Today        12 battles" with the Character window's line under it: a day's heading in the list.</summary>
public sealed class DayHeading : ResNode {
    public const float HeadingHeight = 30.0f;

    private readonly TextNode dayNode, countNode;
    private readonly KamiToolKit.UI.Nodes.Simplified.SimpleNineGridNode lineNode;

    /// <summary>Mouse wheel over it: +1 up, -1 down (the list scrolls).</summary>
    public Action<int>? OnWheel { get; init; }

    public DayHeading() {
        Height = HeadingHeight;
        lineNode = Native.Line();
        lineNode.Y = 23.0f;
        lineNode.AttachNode(this);
        dayNode = Native.Text(14, Native.ColorDefault);
        dayNode.Position = new Vector2(4.0f, 3.0f);
        dayNode.Height = 20.0f;
        dayNode.AttachNode(this);
        countNode = Native.Text(14, Native.ColorGrey, AlignmentType.Right);
        countNode.Y = 3.0f;
        countNode.Size = new Vector2(140.0f, 20.0f);
        countNode.AttachNode(this);
        this.AddWheel(direction => OnWheel?.Invoke(direction));
    }

    public void Set(string day, string count) {
        dayNode.String = day;
        countNode.String = count;
    }

    protected override void OnSizeChanged() {
        base.OnSizeChanged();
        lineNode.Width = Width;
        dayNode.Width = Width - 150.0f;
        countNode.X = Width - 144.0f;
    }
}

/// <summary>
/// The question before anything is erased: what goes, how much of it, and that it is for good. It knows the battles by
/// name from the moment it asks, so one that is saved meanwhile is never among them.
/// </summary>
public sealed class EraseQuestion : ResNode {
    private readonly TextNode asked, what, details, note;
    private readonly TextButtonNode yes, no;
    private IReadOnlyList<string> ids = [];

    public EraseQuestion(float width, Action<IReadOnlyList<string>> erase, Action keep) {
        Size = new Vector2(width, 240.0f);
        TextNode Line(float y, float height, uint size, uint color) {
            var line = Native.Text(size, color, AlignmentType.Center);
            line.Position = new Vector2(0.0f, y);
            line.Size = new Vector2(width, height);
            line.AttachNode(this);
            return line;
        }
        asked = Line(30.0f, 28.0f, 18, Native.ColorWhite);
        what = Line(70.0f, 22.0f, 14, Native.ColorDefault);
        details = Line(94.0f, 22.0f, 14, Native.ColorGrey);
        note = Line(136.0f, 22.0f, 14, Native.ColorLightGrey);

        yes = Native.Button("Erase", 200.0f, () => {
            yes!.IsEnabled = no!.IsEnabled = false;
            note!.String = "Erasing...";
            erase(ids);
        });
        yes.Position = new Vector2(width / 2.0f - 210.0f, 180.0f);
        yes.AttachNode(this);
        no = Native.Button("Keep", 200.0f, keep);
        no.Position = new Vector2(width / 2.0f + 10.0f, 180.0f);
        no.AttachNode(this);
    }

    public void Ask(IReadOnlyList<string> battles, string question, string subject, string more) {
        ids = battles;
        asked.String = question;
        what.SetFitted(subject, Width);
        details.SetFitted(more, Width);
        note.String = $"This deletes {(battles.Count == 1 ? "it" : "them")} from this computer. There is no undo.";
        yes.String = battles.Count == 1 ? "Erase it" : $"Erase {battles.Count}";
        no.String = battles.Count == 1 ? "Keep it" : "Keep them";
        yes.IsEnabled = no.IsEnabled = true;
    }

    public void Failed() {
        note.String = "That did not work: another program has the history open. Nothing was erased.";
        yes.IsEnabled = no.IsEnabled = true;
    }
}
