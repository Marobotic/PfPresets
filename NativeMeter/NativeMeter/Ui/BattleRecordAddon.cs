using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Numerics;
using FFXIVClientStructs.FFXIV.Component.GUI;
using KamiToolKit.Core.Primitives;
using KamiToolKit.UI;
using KamiToolKit.UI.Nodes;
using KamiToolKit.UI.Nodes.Components;
using NativeMeter.Data;

namespace NativeMeter.Ui;

/// <summary>
/// "Battle Record": a standard game window (KamiToolKit WindowNode = the game's window template).
/// Page 1 is the player list with tabs; page 2 is one player's detail, laid out like the
/// Character window's Attributes tab. The list is built in OnSetup (rows only as needed, window sized to them);
/// the detail page is built the first time a player is opened. Pages are swapped by visibility.
/// Content comes from an <see cref="IMeterSource"/> and is redrawn when its snapshot changes.
/// The header has a previous/next picker over past encounters.
/// Alliance raids and PvP matches add a group switch under the tabs (My Party / Party 2 / Party 3 / All,
/// My Team / Enemies / All); a list longer than 8 rows scrolls (mouse wheel or the scroll bar).
/// </summary>
public sealed class BattleRecordAddon : NativeAddon {
    /// <summary>List page size with all <see cref="MaxRows"/> rows.</summary>
    public static readonly Vector2 ListSize = new(440.0f, 500.0f + HeaderGrowth);
    public static readonly Vector2 DetailSize = new(440.0f, 620.0f + HeaderGrowth);

    /// <summary>Header height: duty + timer on the first line, boss + encounter picker on the second.</summary>
    private const float HeaderHeight = 44.0f;
    private const float HeaderGrowth = HeaderHeight - 26.0f; // the header was one 26 px line

    /// <summary>The group switch (alliance parties / PvP teams) under the tabs, when there is one.</summary>
    private const float GroupBarHeight = 28.0f;

    /// <summary>Rows the list shows at once; more players scroll.</summary>
    public const int MaxRows = 8;

    /// <summary>List page size for <paramref name="players"/> rows (1..<see cref="MaxRows"/>; 0 shows the empty text in one row's space).</summary>
    public static Vector2 ListSizeFor(int players) => ListSizeFor(players, groupBar: false);

    public static Vector2 ListSizeFor(int players, bool groupBar) {
        var rows = Math.Clamp(players, 1, MaxRows);
        return ListSize with { Y = ListSize.Y - (MaxRows - rows) * MeterRow.RowHeight + (groupBar ? GroupBarHeight : 0.0f) };
    }

    private const float RowsTop = 58.0f;
    private static float TotalRowY(int rows) => RowsTop + Math.Clamp(rows, 1, MaxRows) * MeterRow.RowHeight + 6.0f;

    private const int MaxActions = 8;
    private const int MaxBuffRows = 4;
    // Buff section under the actions (header, rows, totals): PvP has no raid buffs, so the detail page drops it.
    private const float BuffSectionHeight = 24.0f + MaxBuffRows * BuffRow.RowHeight + 2.0f + LabelValueRow.RowHeight + 8.0f;
    // ButtonA's nine-grid has 16 px caps and the label sits 16 px in: 34 px is the narrowest button that
    // draws its frame whole and centres a one-character label.
    private const float PickerButtonWidth = 34.0f;
    private const float PickerLabelWidth = 52.0f; // fits "51 / 51" (50 saved pulls + the running one)
    private const float TimerWidth = 72.0f;
    private const float ScrollBarWidth = 10.0f;

    // History page: Back + title row, filter tabs, then the saved battles (newest first), 9 at a time.
    private const int HistoryRowsShown = 8;
    // Back/title row, then the Party Finder-style category bar (icons with counts), then the battles.
    private const float CategoryBarTop = 32.0f;
    private const float HistoryTop = CategoryBarTop + CategoryButton.ButtonHeight + 6.0f;
    private const float HistoryButtonWidth = 76.0f;
    private static readonly Vector2 HistorySize = ListSizeFor(MaxRows, groupBar: true) + new Vector2(0.0f, 16.0f);
    // Party Finder-style categories: All, then one icon tab per duty category (tooltip names it).
    private static readonly DutyCategory?[] HistoryFilters =
        [null, DutyCategory.Dungeons, DutyCategory.Trials, DutyCategory.Raids, DutyCategory.Alliance, DutyCategory.Pvp, DutyCategory.Other];

    private MeterTab currentTab = MeterTab.Damage;
    private MeterSnapshot shown = MeterSnapshot.Empty;
    private long shownVersion = long.MinValue;
    private (uint EntityId, string Name)? selected;

    // List state: PvP or PvE tab set, the group switch's entries and choice, and the scroll offset (in rows).
    private bool pvpTabsShown;
    private string viewKey = string.Empty;
    private IReadOnlyList<MeterView> views = [MeterView.All("Party Members")];
    private int currentView;
    private int scroll;
    private int listCount;          // players in the current view
    private bool updatingControls;  // set while code selects tabs, so their click handlers don't re-enter

    /// <summary>Where the window reads its data. Set before opening.</summary>
    public IMeterSource? Source { get; set; }

    // Built in OnSetup, cleared in OnFinalize. The game frees the nodes with the addon.
    private TextNode? dutyText;
    private TextNode? subtitleText;
    private TextNode? timerText;
    private TextNode? pickerLabel;
    private TextButtonNode? previousButton;
    private TextButtonNode? nextButton;
    private TextButtonNode? historyButton;
    private ResNode? historyPage;
    private bool historyBuilt;
    private readonly List<HistoryRow> historyRows = [];
    private readonly List<CategoryButton> categoryButtons = [];
    private ScrollBarNode? historyScrollBar;
    private TextNode? historyCount;
    private TextNode? historyTitle;
    private TextNode? historyEmpty;
    private int historyFilter;
    private int historyScroll;
    private int historyListCount;
    private long historyShownVersion = -1;
    private bool historyFromDetail; // Back returns to the player page it was opened from
    // Direct children of the window and where they belong; see ResizeWindow.
    private readonly List<(NodeBase Node, Vector2 Position)> pinned = [];
    private ResNode? listPage;
    private ResNode? detailPage;
    private bool detailBuilt;   // detail contents are built on first use, not on open
    private float contentWidth;
    private int listRows = -1;  // rows the window is currently sized for (-1 = not sized for the list)
    private bool listBar;       // whether that size includes the group switch
    private readonly List<MeterRow> meterRows = [];  // created as needed, up to MaxRows
    private TabBarNode? pveTabs;
    private TabBarNode? pvpTabs;
    private TabBarNode? groupBar;
    private ScrollBarNode? scrollBar;
    private SectionHeader? listHeader;
    private LabelValueRow? totalRow;
    private TextNode? emptyText;

    private IconImageNode? detailJobIcon;
    private TextNode? detailName;
    private TextNode? detailJob;
    private readonly List<LabelValueRow> summaryRows = [];
    private readonly List<ActionRow> actionRows = [];
    private readonly List<BuffRow> givenRows = [];
    private readonly List<BuffRow> receivedRows = [];
    private readonly List<NodeBase> buffHeaders = [];
    private LabelValueRow? givenTotal;
    private LabelValueRow? receivedTotal;
    private TextNode? givenEmpty;

    protected override unsafe void OnSetup(AtkUnitBase* addon, Span<AtkValue> atkValueSpan) {
        base.OnSetup(addon, atkValueSpan);

        var origin = ContentStartPosition;
        var width = ContentSize.X;

        // Line 1: duty name left, timer right (MiedingerMed, like HP/MP numbers).
        // Line 2: boss name left, encounter picker  [<] Last [>]  right-aligned under the timer.
        // Both names are cut to their width (SetFitted), so a long duty never runs under the picker.
        var nextX = width - PickerButtonWidth;
        var labelX = nextX - PickerLabelWidth;
        var previousX = labelX - PickerButtonWidth;

        dutyText = Native.Text(14, Native.ColorDefault);
        dutyText.Position = origin;
        dutyText.Size = new Vector2(width - TimerWidth - 10.0f, 22.0f);
        dutyText.AttachNode(this);

        timerText = Native.Number(14, Native.ColorWhite);
        timerText.Position = origin + new Vector2(width - TimerWidth, 0.0f);
        timerText.Size = new Vector2(TimerWidth, 22.0f);
        timerText.AttachNode(this);

        subtitleText = Native.Text(12, Native.ColorGrey);
        subtitleText.Position = origin + new Vector2(0.0f, 21.0f);
        subtitleText.Size = new Vector2(previousX - HistoryButtonWidth - 16.0f, 20.0f);
        subtitleText.AttachNode(this);

        // Every saved battle, any session and any content (see the History page).
        historyButton = new TextButtonNode {
            Position = origin + new Vector2(previousX - HistoryButtonWidth - 6.0f, 18.0f),
            Size = new Vector2(HistoryButtonWidth, 24.0f),
            String = "History",
            OnClick = OpenHistory,
        };
        historyButton.AttachNode(this);

        previousButton = new TextButtonNode {
            Position = origin + new Vector2(previousX, 18.0f),
            Size = new Vector2(PickerButtonWidth, 24.0f),
            String = "<",
            OnClick = () => Source?.Previous(),
        };
        previousButton.AttachNode(this);

        pickerLabel = Native.Text(12, Native.ColorGrey, AlignmentType.Center);
        pickerLabel.Position = origin + new Vector2(labelX, 21.0f);
        pickerLabel.Size = new Vector2(PickerLabelWidth, 20.0f);
        pickerLabel.AttachNode(this);

        nextButton = new TextButtonNode {
            Position = origin + new Vector2(nextX, 18.0f),
            Size = new Vector2(PickerButtonWidth, 24.0f),
            String = ">",
            OnClick = () => Source?.Next(),
        };
        nextButton.AttachNode(this);

        var started = Stopwatch.GetTimestamp();
        contentWidth = width;

        listPage = new ResNode { Position = origin + new Vector2(0.0f, HeaderHeight), Size = new Vector2(width, 520.0f) };
        listPage.AttachNode(this);
        BuildListPage(listPage, width);

        // Empty container only: its contents are built the first time a player is opened (ShowDetail),
        // which keeps opening the window cheap.
        detailPage = new ResNode { Position = origin + new Vector2(0.0f, HeaderHeight), Size = new Vector2(width, 600.0f), IsVisible = false };
        detailPage.AttachNode(this);
        detailBuilt = false;

        // Built the first time it is opened.
        historyPage = new ResNode { Position = origin + new Vector2(0.0f, HeaderHeight), Size = new Vector2(width, 520.0f), IsVisible = false };
        historyPage.AttachNode(this);
        historyBuilt = false;

        pinned.Clear();
        foreach (NodeBase node in new NodeBase[] { dutyText!, timerText!, subtitleText!, previousButton!, pickerLabel!, nextButton!, historyButton!, listPage, detailPage, historyPage }) {
            pinned.Add((node, node.Position));
        }

        // The opener already sized the window for the current rows; only resize if the data changed since.
        listRows = RowsForHeight(Size.Y);
        listBar = false;
        pvpTabsShown = false;
        viewKey = string.Empty;
        currentView = 0;
        scroll = 0;
        shownVersion = long.MinValue;
        Render();

        var elapsed = Stopwatch.GetElapsedTime(started);
        if (elapsed.TotalMilliseconds >= 16.0) MeterModule.Log.Information($"[NativeMeter] Battle Record setup took {elapsed.TotalMilliseconds:0.0} ms");
    }

    /// <summary>Row count a list-page height (without the group switch) corresponds to, or -1 if it is not a list size.</summary>
    private static int RowsForHeight(float height) {
        var rows = MaxRows - (int)MathF.Round((ListSize.Y - height) / MeterRow.RowHeight);
        return rows is >= 1 and <= MaxRows && Math.Abs(ListSizeFor(rows).Y - height) < 0.5f ? rows : -1;
    }

    protected override unsafe void OnUpdate(AtkUnitBase* addon) {
        base.OnUpdate(addon);
        try {
            var snapshot = Source?.Current ?? MeterSnapshot.Empty;
            if (snapshot.Version != shownVersion || !ReferenceEquals(snapshot, shown)) Render();
        } catch (Exception) {
            // Never let a view refresh throw into the game's update; the next change redraws.
        }
    }

    protected override unsafe void OnFinalize(AtkUnitBase* addon) {
        dutyText = null;
        subtitleText = null;
        timerText = null;
        pickerLabel = null;
        previousButton = null;
        nextButton = null;
        listPage = null;
        detailPage = null;
        historyButton = null;
        historyPage = null;
        historyBuilt = false;
        historyRows.Clear();
        categoryButtons.Clear();
        historyScrollBar = null;
        historyCount = null;
        historyTitle = null;
        historyEmpty = null;
        historyShownVersion = -1;
        pinned.Clear();
        meterRows.Clear();
        detailBuilt = false;
        listRows = -1;
        listBar = false;
        pveTabs = null;
        pvpTabs = null;
        groupBar = null;
        scrollBar = null;
        listHeader = null;
        totalRow = null;
        emptyText = null;
        detailJobIcon = null;
        detailName = null;
        detailJob = null;
        summaryRows.Clear();
        actionRows.Clear();
        givenRows.Clear();
        receivedRows.Clear();
        buffHeaders.Clear();
        givenTotal = null;
        receivedTotal = null;
        givenEmpty = null;
        base.OnFinalize(addon);
    }

    private void BuildListPage(ResNode page, float width) {
        // Two tab sets, swapped when the shown encounter changes between PvE and PvP (built once, not relabelled).
        pveTabs = new TabBarNode { Position = Vector2.Zero, Size = new Vector2(width, 24.0f) };
        pveTabs.AttachNode(page);
        pveTabs.AddTab("Damage", () => OnTabClicked(MeterTab.Damage));
        pveTabs.AddTab("Healing", () => OnTabClicked(MeterTab.Healing));
        pveTabs.AddTab("Taken", () => OnTabClicked(MeterTab.Taken));
        pveTabs.AddTab("Contribution", () => OnTabClicked(MeterTab.Contribution));

        pvpTabs = new TabBarNode { Position = Vector2.Zero, Size = new Vector2(width, 24.0f), IsVisible = false };
        pvpTabs.AttachNode(page);
        pvpTabs.AddTab("Damage", () => OnTabClicked(MeterTab.Damage));
        pvpTabs.AddTab("Healing", () => OnTabClicked(MeterTab.Healing));
        pvpTabs.AddTab("Taken", () => OnTabClicked(MeterTab.Taken));
        pvpTabs.AddTab("KOs", () => OnTabClicked(MeterTab.Kos));

        // Group switch: its entries are (re)built from the snapshot's views (UpdateGroupBar).
        groupBar = new TabBarNode { Position = new Vector2(0.0f, GroupBarHeight), Size = new Vector2(width, 24.0f), IsVisible = false };
        groupBar.AttachNode(page);

        listHeader = new SectionHeader(Native.IconAttributes, "Party Members") { Position = new Vector2(0.0f, 32.0f), Width = width };
        listHeader.AttachNode(page);

        // Meter rows are created on demand by EnsureRows (only as many as there are players, at most MaxRows).

        emptyText = Native.Text(12, Native.ColorGrey);
        emptyText.Position = new Vector2(10.0f, 62.0f);
        emptyText.Size = new Vector2(width - 20.0f, 40.0f);
        emptyText.AddTextFlags(TextFlags.MultiLine); // without it the \n is ignored and the line runs out of the window
        emptyText.String = "No combat recorded yet.\nEvery fight is kept in History when it ends.";
        emptyText.IsVisible = false;
        emptyText.AttachNode(page);

        totalRow = new LabelValueRow { Position = new Vector2(10.0f, TotalRowY(MaxRows)), Width = width - 20.0f };
        totalRow.AttachNode(page);

        // Shown when the view has more than MaxRows players; the rows show sorted[scroll .. scroll + MaxRows].
        scrollBar = new ScrollBarNode {
            Position = new Vector2(width - ScrollBarWidth, RowsTop),
            Size = new Vector2(ScrollBarWidth, MaxRows * MeterRow.RowHeight),
            IsVisible = false,
            OnScrollChanged = position => ScrollTo((int)MathF.Round(position / MeterRow.RowHeight), fromBar: true),
        };
        scrollBar.AttachNode(page);
    }

    /// <summary>Creates meter rows until there are <paramref name="count"/> (never more than <see cref="MaxRows"/>).</summary>
    private void EnsureRows(int count) {
        if (listPage is null) return;
        count = Math.Min(count, MaxRows);
        while (meterRows.Count < count) {
            var row = new MeterRow {
                Position = new Vector2(6.0f, RowsTop + meterRows.Count * MeterRow.RowHeight),
                Width = contentWidth - 10.0f,
                OnSelected = ShowDetail,
                OnWheel = direction => ScrollTo(scroll - direction, fromBar: false),
            };
            row.AttachNode(listPage);
            meterRows.Add(row);
        }
    }

    /// <summary>
    /// Resizes the open window. The game's SetSize also moves the window's direct children, scaling their Y by
    /// new height / old height: going from 8 players to fewer squashed the header and pages up into the title bar.
    /// Their positions are put back right after.
    /// </summary>
    private void ResizeWindow(Vector2 size) {
        SetWindowSize(size);
        foreach (var (node, position) in pinned) node.Position = position;
    }

    /// <summary>Sizes the window (background and all) to <paramref name="rows"/> list rows (+ the group switch); no-op when already that size.</summary>
    private void FitListTo(int rows, bool bar) {
        rows = Math.Clamp(rows, 1, MaxRows);
        if (rows == listRows && bar == listBar) return;
        listRows = rows;
        listBar = bar;
        ResizeWindow(ListSizeFor(rows, bar));
    }

    private void BuildDetailPage(ResNode page, float width) {
        // Player header: framed job icon, name, job line, Back button.
        detailJobIcon = new IconImageNode { Size = new Vector2(40.0f, 40.0f), Position = new Vector2(2.0f, 0.0f), FitTexture = true };
        detailJobIcon.AttachNode(page);

        detailName = Native.Text(16, Native.ColorWhite);
        detailName.Position = new Vector2(50.0f, 0.0f);
        detailName.Size = new Vector2(width - 160.0f, 22.0f);
        detailName.AttachNode(page);

        detailJob = Native.Text(12, Native.ColorGrey);
        detailJob.Position = new Vector2(50.0f, 21.0f);
        detailJob.Size = new Vector2(width - 160.0f, 18.0f);
        detailJob.AttachNode(page);

        new TextButtonNode {
            Position = new Vector2(width - 96.0f, 6.0f),
            Size = new Vector2(96.0f, 28.0f),
            String = "Back",
            OnClick = ShowList,
        }.AttachNode(page);

        // Summary: two columns of label/value pairs, indented 10 px under the header like the Character window.
        new SectionHeader(Native.IconAttributes, "Summary") { Position = new Vector2(0.0f, 48.0f), Width = width }.AttachNode(page);
        var columnWidth = (width - 30.0f) / 2.0f;
        for (var i = 0; i < 6; i++) {
            var column = i / 3;
            var row = new LabelValueRow {
                Position = new Vector2(10.0f + column * (columnWidth + 10.0f), 72.0f + (i % 3) * LabelValueRow.RowHeight),
                Width = columnWidth,
            };
            row.AttachNode(page);
            summaryRows.Add(row);
        }

        // Actions: PvP Profile style list (framed icon + name) with totals.
        new SectionHeader(Native.IconOffensive, "Actions") { Position = new Vector2(0.0f, 140.0f), Width = width }.AttachNode(page);
        for (var i = 0; i < MaxActions; i++) {
            var row = new ActionRow { Position = new Vector2(6.0f, 164.0f + i * ActionRow.RowHeight), Width = width - 10.0f };
            row.AttachNode(page);
            actionRows.Add(row);
        }

        // Buffs Given | Buffs Received side by side, like Offensive | Defensive Properties.
        var buffTop = 164.0f + MaxActions * ActionRow.RowHeight + 8.0f;
        var half = (width - 10.0f) / 2.0f;
        var givenHeader = new SectionHeader(Native.IconPhysical, "Buffs Given") { Position = new Vector2(0.0f, buffTop), Width = half };
        givenHeader.AttachNode(page);
        var receivedHeader = new SectionHeader(Native.IconDefensive, "Buffs Received") { Position = new Vector2(half + 10.0f, buffTop), Width = half };
        receivedHeader.AttachNode(page);
        buffHeaders.Add(givenHeader);
        buffHeaders.Add(receivedHeader);

        for (var i = 0; i < MaxBuffRows; i++) {
            var given = new BuffRow { Position = new Vector2(4.0f, buffTop + 24.0f + i * BuffRow.RowHeight), Width = half - 6.0f };
            given.AttachNode(page);
            givenRows.Add(given);

            var received = new BuffRow { Position = new Vector2(half + 14.0f, buffTop + 24.0f + i * BuffRow.RowHeight), Width = half - 6.0f };
            received.AttachNode(page);
            receivedRows.Add(received);
        }

        givenEmpty = Native.Text(12, Native.ColorGrey);
        givenEmpty.Position = new Vector2(10.0f, buffTop + 24.0f);
        givenEmpty.Size = new Vector2(half - 10.0f, BuffRow.RowHeight);
        givenEmpty.String = "No raid buffs";
        givenEmpty.AttachNode(page);

        var totalsY = buffTop + 24.0f + MaxBuffRows * BuffRow.RowHeight + 2.0f;
        givenTotal = new LabelValueRow { Position = new Vector2(10.0f, totalsY), Width = half - 14.0f };
        givenTotal.AttachNode(page);
        receivedTotal = new LabelValueRow { Position = new Vector2(half + 20.0f, totalsY), Width = half - 14.0f };
        receivedTotal.AttachNode(page);
    }

    /// <summary>Redraws everything from the source's current snapshot.</summary>
    private void Render() {
        if (listPage is null || detailPage is null) return;
        shown = Source?.Current ?? MeterSnapshot.Empty;
        shownVersion = shown.Version;

        dutyText!.SetFitted(shown.Title, dutyText!.Width);
        subtitleText!.SetFitted(shown.Subtitle, subtitleText!.Width);
        timerText!.String = shown.Timer;
        pickerLabel!.String = shown.PickerLabel;
        // No picker before the first pull (no label, nothing to page through).
        var hasPicker = shown.PickerLabel.Length > 0;
        previousButton!.IsVisible = hasPicker;
        nextButton!.IsVisible = hasPicker;
        previousButton.Alpha = shown.CanGoPrevious ? 1.0f : 0.4f;
        nextButton.Alpha = shown.CanGoNext ? 1.0f : 0.4f;

        UpdateMode();
        UpdateGroupBar();

        if (historyPage is { IsVisible: true }) {
            RefreshHistory(force: false);
            return;
        }

        if (detailPage.IsVisible) {
            var player = selected is { } key ? Find(shown, key) : null;
            if (player is not null) {
                FillDetail(player);
                return;
            }
            ShowList();
            return;
        }

        ShowTab(currentTab);
    }

    private static MeterPlayer? Find(MeterSnapshot snapshot, (uint EntityId, string Name) key) =>
        snapshot.Players.FirstOrDefault(p => key.EntityId != 0 ? p.EntityId == key.EntityId : p.Name == key.Name);

    /// <summary>PvE and PvP tab sets: swap them (back to Damage) when the shown encounter changes kind.</summary>
    private void UpdateMode() {
        if (shown.IsPvP == pvpTabsShown || pveTabs is null || pvpTabs is null) return;
        pvpTabsShown = shown.IsPvP;
        pveTabs.IsVisible = !pvpTabsShown;
        pvpTabs.IsVisible = pvpTabsShown;
        currentTab = MeterTab.Damage;
        scroll = 0;
        updatingControls = true;
        try {
            (pvpTabsShown ? pvpTabs : pveTabs).SelectTab("Damage");
        } finally {
            updatingControls = false;
        }
    }

    /// <summary>Rebuilds the group switch when the views change (another raid/match, or a party joined); keeps the choice by name.</summary>
    private void UpdateGroupBar() {
        if (groupBar is null) return;
        var next = shown.Views;
        var key = string.Join("|", next.Select(v => v.Label));
        if (key == viewKey) {
            views = next; // same entries; take the fresh filters
            return;
        }

        var previousLabel = currentView < views.Count ? views[currentView].Label : null;
        views = next;
        viewKey = key;
        currentView = Math.Max(0, views.Select(v => v.Label).ToList().IndexOf(previousLabel ?? string.Empty));
        scroll = 0;

        updatingControls = true;
        try {
            groupBar.Clear();
            for (var i = 0; i < views.Count && views.Count > 1; i++) {
                var index = i;
                groupBar.AddTab(views[i].Label, () => OnViewClicked(index));
            }
            groupBar.IsVisible = views.Count > 1;
            if (views.Count > 1) groupBar.SelectTab(views[currentView].Label);
        } finally {
            updatingControls = false;
        }
        LayoutList();
    }

    /// <summary>Moves the list below the tabs, and below the group switch when it is shown.</summary>
    private void LayoutList() {
        var top = views.Count > 1 ? GroupBarHeight : 0.0f;
        if (listHeader is not null) listHeader.Y = 32.0f + top;
        if (emptyText is not null) emptyText.Y = 62.0f + top;
        for (var i = 0; i < meterRows.Count; i++) meterRows[i].Y = RowsTop + top + i * MeterRow.RowHeight;
        if (scrollBar is not null) scrollBar.Y = RowsTop + top;
    }

    private void OnTabClicked(MeterTab tab) {
        if (updatingControls) return;
        scroll = 0;
        ShowTab(tab);
    }

    private void OnViewClicked(int index) {
        if (updatingControls) return;
        currentView = index;
        scroll = 0;
        ShowTab(currentTab);
    }

    /// <summary>Scrolls the list to <paramref name="offset"/> rows (clamped) and redraws it.</summary>
    private void ScrollTo(int offset, bool fromBar) {
        var clamped = Math.Clamp(offset, 0, Math.Max(0, listCount - MaxRows));
        if (clamped == scroll) return;
        scroll = clamped;
        if (!fromBar && scrollBar is not null) {
            updatingControls = true;
            try {
                scrollBar.ScrollPosition = scroll * MeterRow.RowHeight;
            } finally {
                updatingControls = false;
            }
        }
        ShowTab(currentTab);
    }

    private void ShowTab(MeterTab tab) {
        currentTab = tab;
        var view = views[Math.Clamp(currentView, 0, views.Count - 1)];
        var sorted = shown.Sorted(tab, view);
        listCount = sorted.Count;
        var max = sorted.Count == 0 ? 0 : shown.Value(sorted[0], tab);
        scroll = Math.Clamp(scroll, 0, Math.Max(0, sorted.Count - MaxRows));
        var visible = Math.Min(sorted.Count, MaxRows);
        var scrolls = sorted.Count > MaxRows;

        EnsureRows(visible);
        LayoutList();
        var rowWidth = contentWidth - 10.0f - (scrolls ? ScrollBarWidth + 4.0f : 0.0f);
        for (var i = 0; i < meterRows.Count; i++) {
            var row = meterRows[i];
            row.IsVisible = i < visible;
            if (i >= visible) continue;
            if (Math.Abs(row.Width - rowWidth) > 0.5f) row.Width = rowWidth;
            row.Set(sorted[scroll + i], tab, max, shown, view);
        }
        if (emptyText is not null) emptyText.IsVisible = sorted.Count == 0;

        if (scrollBar is not null) {
            scrollBar.IsVisible = scrolls;
            if (scrolls) {
                updatingControls = true;
                try {
                    scrollBar.UpdateScrollParams(MaxRows * MeterRow.RowHeight, sorted.Count * MeterRow.RowHeight);
                    scrollBar.ScrollPosition = scroll * MeterRow.RowHeight;
                } finally {
                    updatingControls = false;
                }
            }
        }

        // The list (and the window background) is as tall as its rows; the total sits under the last one.
        var bar = views.Count > 1;
        if (totalRow is not null) totalRow.Y = TotalRowY(visible) + (bar ? GroupBarHeight : 0.0f);
        if (listPage is { IsVisible: true }) FitListTo(visible, bar);

        if (listHeader is not null) listHeader.Label = $"{view.Label}  ·  {Metric(tab)}";

        if (totalRow is not null) {
            totalRow.IsVisible = sorted.Count > 0;
            totalRow.Label = TotalLabel(tab, view);
            totalRow.Value = shown.Total(tab, view).ToString("N0");
        }
    }

    private string Metric(MeterTab tab) => shown.IsPvP
        ? tab switch {
            MeterTab.Damage => "Damage Dealt",
            MeterTab.Healing => "Healing Done",
            MeterTab.Taken => "Damage Taken",
            _ => "KOs",
        }
        : tab switch {
            MeterTab.Damage => "rDPS",
            MeterTab.Healing => "HPS",
            MeterTab.Taken => "Damage Taken per Second",
            _ => "rDPS Given to Others",
        };

    /// <summary>"Party DPS", "Party 2 DPS", "Alliance DPS", "Team Damage", "Enemy KOs"...</summary>
    private string TotalLabel(MeterTab tab, MeterView view) {
        var scope = view.Label switch {
            "Party Members" or "My Party" => "Party",
            "All" => shown.IsPvP ? "Match" : "Alliance",
            "My Team" => "Team",
            "Enemies" => "Enemy",
            var label => label,
        };
        if (shown.IsPvP) {
            return tab switch {
                MeterTab.Damage => $"{scope} Damage",
                MeterTab.Healing => $"{scope} Healing",
                MeterTab.Taken => $"{scope} Damage Taken",
                _ => $"{scope} KOs",
            };
        }
        return tab switch {
            MeterTab.Damage => shown.RdpsPending ? $"{scope} DPS (rDPS pending)" : $"{scope} DPS",
            MeterTab.Healing => $"{scope} HPS",
            MeterTab.Taken => $"{scope} Damage Taken per Second",
            _ => "Total rDPS from Raid Buffs",
        };
    }

    private void ShowDetail(MeterPlayer player) {
        if (listPage is null || detailPage is null) return;
        if (!detailBuilt) {
            BuildDetailPage(detailPage, contentWidth);
            detailBuilt = true;
        }
        selected = (player.EntityId, player.Name);
        FillDetail(player);

        listPage.IsVisible = false;
        if (historyPage is not null) historyPage.IsVisible = false;
        detailPage.IsVisible = true;
        listRows = -1; // back on the list, ShowTab re-fits the window to its rows
        ResizeWindow(shown.IsPvP ? DetailSize with { Y = DetailSize.Y - BuffSectionHeight } : DetailSize);
    }

    private void FillDetail(MeterPlayer player) {
        detailJobIcon!.IconId = player.FramedJobIcon;
        detailName!.SetFitted(player.Name, detailName!.Width);
        detailJob!.String = player.Level > 0 ? $"{player.JobName}   Lv. {player.Level}" : player.JobName;

        var pairs = shown.IsPvP
            ? new (string Label, string Value)[] {
                ("Damage", player.Damage.ToString("N0")),
                ("DPS", player.Dps.ToString("N0")),
                ("Healing", player.HealingDone.ToString("N0")),
                ("Damage Taken", player.DamageTakenTotal.ToString("N0")),
                ("KOs", player.Kos.ToString()),
                ("Deaths", player.Deaths.ToString()),
            }
            : [
                ("rDPS", player.RDps.ToString("N0")),
                ("DPS", player.Dps.ToString("N0")),
                ("Damage", $"{player.Damage / 1_000_000.0:0.00}M"),
                ("Critical Hit", $"{player.Crit:0.0}%"),
                ("Direct Hit", $"{player.DirectHit:0.0}%"),
                ("Deaths", player.Deaths.ToString()),
            ];
        for (var i = 0; i < summaryRows.Count; i++) {
            summaryRows[i].Label = pairs[i].Label;
            summaryRows[i].Value = pairs[i].Value;
        }

        var actions = player.Actions;
        for (var i = 0; i < actionRows.Count; i++) {
            actionRows[i].IsVisible = i < actions.Count;
            if (i < actions.Count) actionRows[i].Set(actions[i]);
        }

        // PvP has no raid buffs: the whole buff section goes (and the window is shorter, see ShowDetail).
        var buffs = !shown.IsPvP;
        foreach (var header in buffHeaders) header.IsVisible = buffs;

        var given = buffs ? player.BuffsGiven : [];
        FillBuffs(givenRows, given, true);
        givenEmpty!.IsVisible = buffs && given.Count == 0;
        givenTotal!.IsVisible = given.Count > 0;
        givenTotal.Label = "Total";
        givenTotal.Value = $"+{player.Given:N0}";

        var received = buffs ? player.BuffsReceived : [];
        FillBuffs(receivedRows, received, false);
        receivedTotal!.IsVisible = received.Count > 0;
        receivedTotal.Label = received.Count > MaxBuffRows ? $"Total ({received.Count} buffs)" : "Total";
        receivedTotal.Value = $"-{player.Received:N0}";
        receivedTotal.ValueColor = ColorHelper.GetColor(Native.ColorLightGrey);
    }

    private static void FillBuffs(List<BuffRow> rows, IReadOnlyList<BuffLine> lines, bool given) {
        for (var i = 0; i < rows.Count; i++) {
            rows[i].IsVisible = i < lines.Count;
            if (i < lines.Count) rows[i].Set(lines[i], given);
        }
    }

    private void ShowList() {
        if (listPage is null || detailPage is null) return;
        listRows = -1; // ShowTab sizes the window to the list rows
        detailPage.IsVisible = false;
        if (historyPage is not null) historyPage.IsVisible = false;
        listPage.IsVisible = true;
        ShowTab(currentTab);
    }

    // ------------------------------------------------------------- history page

    /// <summary>Opens the History page over the whole window (Back returns to where you were).</summary>
    private void OpenHistory() {
        if (historyPage is null || listPage is null || detailPage is null || historyPage.IsVisible) return;
        if (!historyBuilt) {
            BuildHistoryPage(historyPage, contentWidth);
            historyBuilt = true;
        }
        historyFromDetail = detailPage.IsVisible;
        listPage.IsVisible = false;
        detailPage.IsVisible = false;
        historyPage.IsVisible = true;
        listRows = -1;
        historyScroll = 0;
        ResizeWindow(HistorySize);
        RefreshHistory(force: true);
    }

    private void CloseHistory() {
        if (historyPage is null || detailPage is null) return;
        historyPage.IsVisible = false;
        if (historyFromDetail && selected is { } key && Find(shown, key) is { } player) {
            ShowDetail(player);
            return;
        }
        ShowList();
    }

    private void BuildHistoryPage(ResNode page, float width) {
        new TextButtonNode {
            Position = new Vector2(0.0f, 0.0f),
            Size = new Vector2(96.0f, 28.0f),
            String = "Back",
            OnClick = CloseHistory,
        }.AttachNode(page);

        historyTitle = Native.Text(14, Native.ColorDefault);
        historyTitle.Position = new Vector2(106.0f, 3.0f);
        historyTitle.Size = new Vector2(width - 106.0f - 120.0f, 22.0f);
        historyTitle.String = "Battle History";
        historyTitle.AttachNode(page);

        historyCount = Native.Text(12, Native.ColorGrey, AlignmentType.Right);
        historyCount.Position = new Vector2(width - 116.0f, 5.0f);
        historyCount.Size = new Vector2(116.0f, 20.0f);
        historyCount.AttachNode(page);

        // Category bar like the Party Finder's: All (text), one icon per duty category, Other (text); counts under them.
        categoryButtons.Clear();
        var iconCount = HistoryFilters.Length - 2;
        var iconsLeft = CategoryButton.TextWidth + 10.0f;
        var iconsWidth = width - 2.0f * (CategoryButton.TextWidth + 10.0f);
        var iconStep = iconsWidth / iconCount;
        for (var i = 0; i < HistoryFilters.Length; i++) {
            var index = i;
            var category = HistoryFilters[i];
            var isText = category is null or DutyCategory.Other;
            var button = new CategoryButton(
                isText ? 0u : DutyCategories.Icon(category!.Value),
                category is null ? "All" : "Other",
                category is null ? "Every battle" : DutyCategories.Label(category.Value)) {
                OnClick = () => {
                    historyFilter = index;
                    historyScroll = 0;
                    RefreshHistory(force: true);
                },
            };
            button.Position = category switch {
                null => new Vector2(0.0f, CategoryBarTop),
                DutyCategory.Other => new Vector2(width - CategoryButton.TextWidth, CategoryBarTop),
                _ => new Vector2(iconsLeft + (i - 1) * iconStep + (iconStep - CategoryButton.IconWidth) / 2.0f, CategoryBarTop),
            };
            button.AttachNode(page);
            categoryButtons.Add(button);
        }

        for (var i = 0; i < HistoryRowsShown; i++) {
            var row = new HistoryRow {
                Position = new Vector2(6.0f, HistoryTop + i * HistoryRow.RowHeight),
                Width = width - 10.0f,
                OnSelected = OpenSavedBattle,
                OnWheel = direction => HistoryScrollTo(historyScroll - direction, fromBar: false),
                IsVisible = false,
            };
            row.AttachNode(page);
            historyRows.Add(row);
        }

        historyEmpty = Native.Text(12, Native.ColorGrey);
        historyEmpty.Position = new Vector2(10.0f, HistoryTop + 6.0f);
        historyEmpty.Size = new Vector2(width - 20.0f, 40.0f);
        historyEmpty.AddTextFlags(TextFlags.MultiLine);
        historyEmpty.IsVisible = false;
        historyEmpty.AttachNode(page);

        historyScrollBar = new ScrollBarNode {
            Position = new Vector2(width - ScrollBarWidth, HistoryTop),
            Size = new Vector2(ScrollBarWidth, HistoryRowsShown * HistoryRow.RowHeight),
            IsVisible = false,
            OnScrollChanged = position => HistoryScrollTo((int)MathF.Round(position / HistoryRow.RowHeight), fromBar: true),
        };
        historyScrollBar.AttachNode(page);
    }

    /// <summary>The saved battles for the current filter, newest first.</summary>
    private List<HistoryEntry> FilteredHistory() {
        var all = Source?.History ?? [];
        var category = HistoryFilters[Math.Clamp(historyFilter, 0, HistoryFilters.Length - 1)];
        var list = new List<HistoryEntry>(all.Count);
        for (var i = all.Count - 1; i >= 0; i--) {
            if (category is null || all[i].EffectiveCategory == category) list.Add(all[i]);
        }
        return list;
    }

    private void RefreshHistory(bool force) {
        if (historyCount is null || historyEmpty is null) return;
        var version = Source?.HistoryVersion ?? 0;
        if (!force && version == historyShownVersion) return;
        historyShownVersion = version;

        var all = Source?.History ?? [];
        var list = FilteredHistory();
        for (var i = 0; i < categoryButtons.Count && i < HistoryFilters.Length; i++) {
            var category = HistoryFilters[i];
            categoryButtons[i].Count = category is null ? all.Count : all.Count(e => e.EffectiveCategory == category);
            categoryButtons[i].Selected = i == historyFilter;
        }
        historyListCount = list.Count;
        historyScroll = Math.Clamp(historyScroll, 0, Math.Max(0, list.Count - HistoryRowsShown));
        var filter = HistoryFilters[Math.Clamp(historyFilter, 0, HistoryFilters.Length - 1)];
        historyTitle?.SetFitted(filter is null ? "Battle History" : $"Battle History  ·  {DutyCategories.Label(filter.Value)}", historyTitle.Width);
        historyCount.String = list.Count == 1 ? "1 battle" : $"{list.Count:N0} battles";

        // Text first: setting a TextNode's string shows it again, so visibility goes last.
        historyEmpty.String = all.Count == 0
            ? "No battles saved yet.\nEvery fight is saved here when it ends."
            : filter is null ? "No battles saved yet." : $"No {DutyCategories.Label(filter.Value)} battles saved yet.";
        historyEmpty.IsVisible = list.Count == 0;

        var scrolls = list.Count > HistoryRowsShown;
        var rowWidth = contentWidth - 10.0f - (scrolls ? ScrollBarWidth + 4.0f : 0.0f);
        var current = Source?.ShownHistoryId;
        var now = DateTime.Now;
        for (var i = 0; i < historyRows.Count; i++) {
            var row = historyRows[i];
            var index = historyScroll + i;
            row.IsVisible = index < list.Count;
            if (!row.IsVisible) continue;
            if (Math.Abs(row.Width - rowWidth) > 0.5f) row.Width = rowWidth;
            row.Set(list[index], list[index].Id == current, now);
        }

        if (historyScrollBar is not null) {
            historyScrollBar.IsVisible = scrolls;
            if (scrolls) {
                updatingControls = true;
                try {
                    historyScrollBar.UpdateScrollParams(HistoryRowsShown * HistoryRow.RowHeight, list.Count * HistoryRow.RowHeight);
                    historyScrollBar.ScrollPosition = historyScroll * HistoryRow.RowHeight;
                } finally {
                    updatingControls = false;
                }
            }
        }
    }

    private void HistoryScrollTo(int offset, bool fromBar) {
        if (fromBar && updatingControls) return;
        var clamped = Math.Clamp(offset, 0, Math.Max(0, historyListCount - HistoryRowsShown));
        if (clamped == historyScroll) return;
        historyScroll = clamped;
        RefreshHistory(force: true);
    }

    /// <summary>Opens a saved battle: the window switches to its layout (party, alliance or PvP) on the list page.</summary>
    private void OpenSavedBattle(HistoryEntry entry) {
        Source?.ShowHistory(entry.Id);
        historyFromDetail = false;
        selected = null;
        currentView = 0;
        viewKey = string.Empty; // rebuild the group switch so its highlight follows
        scroll = 0;
        ShowList();
    }
}
