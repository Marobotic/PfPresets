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
/// The header has a previous/next picker over past encounters, a day at a time, and the way to <see cref="HistoryPage"/>.
/// Alliance raids and PvP matches add a group switch under the tabs (My Party / Party 2 / Party 3 / All,
/// My Team / Enemies / All); a list longer than 8 rows scrolls (mouse wheel or the scroll bar).
/// </summary>
public sealed class BattleRecordAddon : NativeAddon {
    /// <summary>List page size with all <see cref="MaxRows"/> rows.</summary>
    public static readonly Vector2 ListSize = new(480.0f, 474.0f + HeaderHeight);
    public static readonly Vector2 DetailSize = new(480.0f, 594.0f + HeaderHeight);

    /// <summary>Header: duty and timer on the first line, the boss on the second, then History and the picker with room around them.</summary>
    private const float ButtonRowTop = 52.0f;
    private const float HeaderHeight = ButtonRowTop + Native.ButtonHeight + 12.0f;
    private const float TimerWidth = 92.0f;
    private const float PickerWidth = 326.0f; // fits "Dec 24, 2025  ·  1234 / 5678"

    /// <summary>The group switch (alliance parties / PvP teams) under the tabs, when there is one.</summary>
    private const float GroupBarHeight = 30.0f;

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
    private const float ScrollBarWidth = 10.0f;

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
    /// <summary>A right-click on somebody, with their name.</summary>
    public Action<string>? OnNameMenu { get; set; }

    // Built in OnSetup, cleared in OnFinalize. The game frees the nodes with the addon.
    private ResNode? header;
    private TextNode? dutyText;
    private TextNode? subtitleText;
    private TextNode? timerText;
    private Stepper? picker;
    private HistoryPage? history;   // built the first time it is opened
    private bool historyFromDetail; // Back returns to the player page it was opened from
    private bool historyKeepsPlace; // a battle was opened from it: it comes back where it was left
    private Vector2 frame;          // what the window adds around its content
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

        frame = Size - ContentSize;

        // Every part has its own place: long names are cut to their line (SetFitted) and can't run under anything.
        header = new ResNode { Position = origin, Size = new Vector2(width, HeaderHeight) };
        header.AttachNode(this);

        dutyText = Native.Text(16);
        dutyText.Size = new Vector2(width - TimerWidth - 12.0f, 24.0f);
        dutyText.AttachNode(header);

        timerText = Native.Number(16); // MiedingerMed, like HP/MP numbers
        timerText.X = width - TimerWidth;
        timerText.Size = new Vector2(TimerWidth, 24.0f);
        timerText.AttachNode(header);

        subtitleText = Native.Text(14, Native.ColorGrey);
        subtitleText.Y = 24.0f;
        subtitleText.Size = new Vector2(width, 20.0f);
        subtitleText.AttachNode(header);

        // Every saved battle, any session and any content.
        var historyButton = Native.Button("History", 100.0f, OpenHistory);
        historyButton.Y = ButtonRowTop;
        historyButton.AttachNode(header);

        picker = new Stepper(() => Source?.Previous(), () => Source?.Next()) {
            Position = new Vector2(width - PickerWidth, ButtonRowTop),
            Size = new Vector2(PickerWidth, Native.ButtonHeight),
        };
        picker.AttachNode(header);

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

        pinned.Clear();
        foreach (NodeBase node in new NodeBase[] { header, listPage, detailPage }) {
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
            if (history is { IsVisible: true }) history.Update();
            var snapshot = Source?.Current ?? MeterSnapshot.Empty;
            if (snapshot.Version != shownVersion || !ReferenceEquals(snapshot, shown)) Render();
        } catch (Exception) {
            // Never let a view refresh throw into the game's update; the next change redraws.
        }
    }

    protected override unsafe void OnFinalize(AtkUnitBase* addon) {
        header = null;
        dutyText = null;
        subtitleText = null;
        timerText = null;
        picker = null;
        history = null;
        historyKeepsPlace = false;
        listPage = null;
        detailPage = null;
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
        pveTabs = new TabBarNode { Position = Vector2.Zero, Size = new Vector2(width, Native.TabHeight) };
        pveTabs.AttachNode(page);
        pveTabs.AddLabel("Damage", () => OnTabClicked(MeterTab.Damage));
        pveTabs.AddLabel("Healing", () => OnTabClicked(MeterTab.Healing));
        pveTabs.AddLabel("Taken", () => OnTabClicked(MeterTab.Taken));
        pveTabs.AddLabel("Contribution", () => OnTabClicked(MeterTab.Contribution));

        pvpTabs = new TabBarNode { Position = Vector2.Zero, Size = new Vector2(width, Native.TabHeight), IsVisible = false };
        pvpTabs.AttachNode(page);
        pvpTabs.AddLabel("Damage", () => OnTabClicked(MeterTab.Damage));
        pvpTabs.AddLabel("Healing", () => OnTabClicked(MeterTab.Healing));
        pvpTabs.AddLabel("Taken", () => OnTabClicked(MeterTab.Taken));
        pvpTabs.AddLabel("KOs", () => OnTabClicked(MeterTab.Kos));

        // Group switch: its entries are (re)built from the snapshot's views (UpdateGroupBar).
        groupBar = new TabBarNode { Position = new Vector2(0.0f, GroupBarHeight), Size = new Vector2(width, Native.TabHeight), IsVisible = false };
        groupBar.AttachNode(page);

        listHeader = new SectionHeader(Native.IconAttributes, "Party Members") { Position = new Vector2(0.0f, 32.0f), Width = width };
        listHeader.AttachNode(page);

        // Meter rows are created on demand by EnsureRows (only as many as there are players, at most MaxRows).

        emptyText = Native.Text(14, Native.ColorGrey);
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
                OnMenu = player => OnNameMenu?.Invoke(player.Name),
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
        KeepOnScreen();
    }

    /// <summary>A bigger page opened near the edge moves the window in, as far as it has to. Too big for the screen: its title bar stays reachable.</summary>
    private unsafe void KeepOnScreen() {
        AtkUnitBase* addon = this;
        var stage = AtkStage.Instance();
        if (addon is null || stage is null || !addon->IsVisible) return;
        var x = Math.Max(0, Math.Min(addon->X, stage->ScreenSize.Width - (int)addon->GetScaledWidth(true)));
        var y = Math.Max(0, Math.Min(addon->Y, stage->ScreenSize.Height - (int)addon->GetScaledHeight(true)));
        if (x != addon->X || y != addon->Y) addon->SetPosition((short)x, (short)y);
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

        detailJob = Native.Text(14, Native.ColorGrey);
        detailJob.Position = new Vector2(50.0f, 21.0f);
        detailJob.Size = new Vector2(width - 160.0f, 18.0f);
        detailJob.AttachNode(page);

        var back = Native.Button("Back", 96.0f, ShowList);
        back.Position = new Vector2(width - 96.0f, 6.0f);
        back.AttachNode(page);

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

        givenEmpty = Native.Text(14, Native.ColorGrey);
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
        picker!.Set($"{shown.PickerDay}  ·  {shown.PickerLabel}", shown.CanGoPrevious, shown.CanGoNext);
        picker.IsVisible = shown.PickerLabel.Length > 0; // nothing to page through before the first pull

        UpdateMode();
        UpdateGroupBar();

        if (history is { IsVisible: true }) return;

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
                groupBar.AddLabel(views[i].Label, () => OnViewClicked(index));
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

        if (listHeader is not null) {
            var deaths = sorted.Sum(p => p.Deaths);
            listHeader.Label = $"{view.Label}  ·  {Metric(tab)}{deaths switch { 0 => "", 1 => "  ·  1 death", _ => $"  ·  {deaths} deaths" }}";
        }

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
        LeaveHistory();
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
        LeaveHistory();
        listPage.IsVisible = true;
        ShowTab(currentTab);
    }

    // ------------------------------------------------------------- history page

    /// <summary>Opens the History page over the whole window (Back returns to where you were).</summary>
    private void OpenHistory() {
        if (header is null || listPage is null || detailPage is null || Source is null || history is { IsVisible: true }) return;
        if (history is null) {
            var size = HistoryPage.WindowSize - frame;
            history = new HistoryPage(Source, size.X, size.Y, CloseHistory, OpenSavedBattle) { Position = header.Position };
            history.AttachNode(this);
            pinned.Add((history, history.Position));
        }
        historyFromDetail = detailPage.IsVisible;
        header.IsVisible = listPage.IsVisible = detailPage.IsVisible = false;
        history.IsVisible = true;
        listRows = -1;
        ResizeWindow(HistoryPage.WindowSize);
        history.Open(historyKeepsPlace);
    }

    private void CloseHistory() {
        historyKeepsPlace = false;
        if (historyFromDetail && selected is { } key && Find(shown, key) is { } player) ShowDetail(player);
        else ShowList();
    }

    private void LeaveHistory() {
        if (history is not null) history.IsVisible = false;
        if (header is not null) header.IsVisible = true;
    }

    /// <summary>Opens a saved battle: the window switches to its layout (party, alliance or PvP) on the list page.</summary>
    private void OpenSavedBattle(HistoryEntry entry) {
        Source?.ShowHistory(entry.Id);
        historyKeepsPlace = true;
        selected = null;
        currentView = 0;
        viewKey = string.Empty; // rebuild the group switch so its highlight follows
        scroll = 0;
        ShowList();
    }
}
