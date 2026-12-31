using System;
using System.Linq;
using System.Numerics;
using FFXIVClientStructs.FFXIV.Component.GUI;
using KamiToolKit.Core.Enums;
using KamiToolKit.Core.Primitives;
using KamiToolKit.UI;
using KamiToolKit.UI.Nodes;
using KamiToolKit.UI.Nodes.Components;
using KamiToolKit.UI.Nodes.Simplified;
using Lumina.Text.ReadOnly;
using NativeMeter.Data;

namespace NativeMeter.Ui;

/// <summary>
/// "&lt;  Today  ·  3 / 12  &gt;": a label between two arrows. An arrow with nowhere to go is switched off, as the
/// game does it: grey, and no longer something to click.
/// </summary>
public sealed class Stepper : ResNode {
    private const float ArrowWidth = 44.0f;
    private const float Gap = 10.0f; // between an arrow and the longest label

    private readonly TextButtonNode back, forward;
    private readonly TextNode label;

    public Stepper(Action onBack, Action onForward) {
        back = Native.Button("<", ArrowWidth, onBack);
        back.AttachNode(this);
        forward = Native.Button(">", ArrowWidth, onForward);
        forward.AttachNode(this);
        back.FontSize = forward.FontSize = 18;
        label = Native.Text(14, Native.ColorDefault, AlignmentType.Center);
        label.Position = new Vector2(ArrowWidth + Gap, 0.0f);
        label.Height = Native.ButtonHeight;
        label.AttachNode(this);
    }

    public void Set(string text, bool canGoBack, bool canGoForward) {
        label.SetFitted(text, label.Width);
        back.IsEnabled = canGoBack;
        forward.IsEnabled = canGoForward;
    }

    protected override void OnSizeChanged() {
        base.OnSizeChanged();
        forward.X = Width - ArrowWidth;
        label.Width = Width - 2.0f * (ArrowWidth + Gap);
    }
}

/// <summary>Label left, value right, 20 px tall: the Character window's "Critical Hit  2933" row.</summary>
public sealed class LabelValueRow : ResNode {
    public const float RowHeight = 20.0f;

    private readonly TextNode labelNode;
    private readonly TextNode valueNode;

    public LabelValueRow() {
        Height = RowHeight;

        labelNode = Native.Text(14, Native.ColorDefault);
        labelNode.Height = RowHeight;
        labelNode.AttachNode(this);

        valueNode = Native.Text(14, Native.ColorWhite, AlignmentType.Right);
        valueNode.Height = RowHeight;
        valueNode.AttachNode(this);
    }

    public ReadOnlySeString Label { set => labelNode.String = value; }
    public ReadOnlySeString Value { set => valueNode.String = value; }

    public Vector4 ValueColor { set => valueNode.TextColor = value; }

    protected override void OnSizeChanged() {
        base.OnSizeChanged();
        labelNode.Width = Width * 0.68f;
        valueNode.X = Width * 0.4f;
        valueNode.Width = Width * 0.6f;
    }
}

/// <summary>Icon with the IconA_Frame ring the PvP Profile action list draws around action icons.</summary>
public sealed class FramedIcon : ResNode {
    private readonly IconImageNode iconNode;
    private readonly SimpleImageNode frameNode;

    public FramedIcon(float iconSize) {
        Size = new Vector2(iconSize, iconSize);

        iconNode = new IconImageNode { Size = new Vector2(iconSize, iconSize), FitTexture = true };
        iconNode.AttachNode(this);

        // PvP list: 40 px icon at (2,3) inside a 48 px frame at (-2,0) -> frame is 1.2x, offset (-0.1, -0.075).
        frameNode = new SimpleImageNode {
            Size = new Vector2(iconSize * 1.2f, iconSize * 1.2f),
            Position = new Vector2(-iconSize * 0.1f, -iconSize * 0.075f),
            WrapMode = WrapMode.Stretch,
        };
        frameNode.LoadUldPart(Native.PvPCharacterUld, Native.IconFramePart, Native.IconFramePartSet);
        frameNode.AttachNode(this);
    }

    public uint IconId {
        get => iconNode.IconId;
        set => iconNode.IconId = value;
    }
}

/// <summary>
/// One party member in the Battle Record list: framed job icon (party-list set), name,
/// role-tinted party-list gauge under the name, big MiedingerMed value and small grey detail.
/// Hover and click use the game's ListItemA highlight, like native list items.
/// </summary>
public sealed class MeterRow : ResNode {
    public const float RowHeight = 40.0f;
    private const float DetailWidth = 160.0f; // "rDPS 128.3k   DPS 127.5k"

    private readonly SimpleNineGridNode hoverNode;
    private readonly IconImageNode jobIcon;
    private readonly TextNode nameNode;
    private readonly TextNode deathsNode;
    private readonly NativeGauge gauge;
    private readonly TextNode valueNode;
    private readonly TextNode detailNode;

    public MeterPlayer? Player { get; private set; }
    public Action<MeterPlayer>? OnSelected { get; set; }
    /// <summary>The right button.</summary>
    public Action<MeterPlayer>? OnMenu { get; set; }
    /// <summary>Mouse wheel over the row: +1 up, -1 down (the list scrolls).</summary>
    public Action<int>? OnWheel { get; set; }

    public MeterRow() {
        Height = RowHeight;

        hoverNode = new SimpleNineGridNode {
            TexturePath = "ui/uld/ListItemA.tex",
            TextureCoordinates = new Vector2(0.0f, 22.0f),
            TextureSize = new Vector2(64.0f, 22.0f),
            TopOffset = 6, BottomOffset = 6, LeftOffset = 16, RightOffset = 1,
            Position = new Vector2(-3.0f, -1.0f),
            IsVisible = false,
        };
        hoverNode.AttachNode(this);

        jobIcon = new IconImageNode { Size = new Vector2(32.0f, 32.0f), Position = new Vector2(2.0f, 4.0f), FitTexture = true };
        jobIcon.AttachNode(this);

        nameNode = Native.Text(14, Native.ColorDefault);
        nameNode.Position = new Vector2(42.0f, 2.0f);
        nameNode.Height = 18.0f;
        nameNode.AttachNode(this);

        deathsNode = Native.Text(14, Native.ColorDefault);
        deathsNode.TextColor = DeathsColor;
        deathsNode.Y = 2.0f;
        deathsNode.Height = 18.0f;
        deathsNode.AttachNode(this);

        gauge = new NativeGauge { Position = new Vector2(38.0f, 19.0f), Height = NativeGauge.GaugeHeight };
        gauge.AttachNode(this);

        valueNode = Native.Number(14, Native.ColorWhite);
        valueNode.Height = 22.0f;
        valueNode.Y = 0.0f;
        valueNode.AttachNode(this);

        detailNode = Native.Text(14, Native.ColorGrey, AlignmentType.Right);
        detailNode.Height = 18.0f;
        detailNode.Y = 20.0f;
        detailNode.AttachNode(this);

        AddEvent(AtkEventType.MouseOver, () => hoverNode.IsVisible = Player is not null);
        AddEvent(AtkEventType.MouseOut, () => hoverNode.IsVisible = false);
        unsafe {
            AddEvent(AtkEventType.MouseDown, (_, _, _, _, data) => {
                if (Player is null) return;
                if (data is not null && data->MouseData.ButtonId == 1) OnMenu?.Invoke(Player);
                else OnSelected?.Invoke(Player);
            });
        }
        this.AddWheel(direction => OnWheel?.Invoke(direction));
        AddDrawFlags(DrawFlags.ClickableCursor);
    }

    // Enemy players (PvP) get a muted red name so the two teams read apart in the All view.
    private static readonly Vector4 DeathsColor = new(0.96f, 0.42f, 0.40f, 1.0f);
    private static readonly Vector4 EnemyNameColor = new(0.93f, 0.55f, 0.52f, 1.0f);

    public void Set(MeterPlayer player, MeterTab tab, int maxValue, MeterSnapshot snapshot, MeterView? view = null) {
        Player = player;
        var value = snapshot.Value(player, tab);

        jobIcon.IconId = player.FramedJobIcon;
        // Right behind the name, which gives way to it. Nothing for somebody who stayed alive.
        deathsNode.String = player.Deaths switch { 0 => string.Empty, 1 => "1 death", var n => $"{n} deaths" };
        var deathsWidth = player.Deaths > 0 ? deathsNode.GetTextDrawSize(deathsNode.String, false).X + 10.0f : 0.0f;
        nameNode.SetFitted(player.Name, nameNode.Width - deathsWidth);
        deathsNode.X = nameNode.X + nameNode.GetTextDrawSize(nameNode.String, false).X + 10.0f;
        deathsNode.Width = deathsWidth;
        nameNode.TextColor = player.IsEnemy ? EnemyNameColor : ColorHelper.GetColor(Native.ColorDefault);
        gauge.Tint = Native.RoleTint(player.Role);
        gauge.Progress = maxValue <= 0 ? 0.0f : (float)value / maxValue;

        valueNode.String = tab switch {
            MeterTab.Contribution => value > 0 ? $"+{value:N0}" : "0",
            MeterTab.Kos => value.ToString(),
            _ => MeterSnapshot.Short(value),
        };

        var share = snapshot.Share(player, tab, view);
        if (snapshot.IsPvP) {
            // Match totals up top; the rate (or deaths) and the share of the view underneath.
            detailNode.String = tab switch {
                MeterTab.Damage => $"DPS {MeterSnapshot.Short(player.Dps)}   {share:0.0}%",
                MeterTab.Healing => $"HPS {MeterSnapshot.Short(player.Hps)}   {share:0.0}%",
                MeterTab.Taken => $"Deaths {player.Deaths}   {share:0.0}%",
                _ => $"Deaths {player.Deaths}",
            };
            return;
        }

        detailNode.String = tab switch {
            MeterTab.Damage => $"DPS {MeterSnapshot.Short(player.Dps)}   {share:0.0}%",
            MeterTab.Healing => $"HPS   {share:0.0}%",
            MeterTab.Taken => $"DTPS   {share:0.0}%",
            _ => value > 0 ? $"rDPS {MeterSnapshot.Short(player.RDps)}   DPS {MeterSnapshot.Short(player.Dps)}" : "No raid buffs",
        };
    }

    protected override void OnSizeChanged() {
        base.OnSizeChanged();
        hoverNode.Size = new Vector2(Width + 6.0f, RowHeight + 2.0f);
        nameNode.Width = Width - 150.0f;
        gauge.Width = Width - 38.0f - DetailWidth - 12.0f;
        valueNode.X = Width - 104.0f;
        valueNode.Width = 100.0f;
        detailNode.X = Width - DetailWidth - 4.0f;
        detailNode.Width = DetailWidth;
    }
}

/// <summary>Action line on the detail page: framed action icon, name, total and share.</summary>
public sealed class ActionRow : ResNode {
    public const float RowHeight = 26.0f;

    private readonly FramedIcon icon;
    private readonly TextNode nameNode;
    private readonly TextNode hitsNode;
    private readonly TextNode totalNode;
    private readonly TextNode shareNode;

    public ActionRow() {
        Height = RowHeight;

        icon = new FramedIcon(22.0f) { Position = new Vector2(4.0f, 2.0f) };
        icon.AttachNode(this);

        nameNode = Native.Text(14, Native.ColorDefault);
        nameNode.Position = new Vector2(36.0f, 0.0f);
        nameNode.Height = RowHeight;
        nameNode.AttachNode(this);

        hitsNode = Native.Text(14, Native.ColorGrey, AlignmentType.Right);
        hitsNode.Height = RowHeight;
        hitsNode.AttachNode(this);

        totalNode = Native.Text(14, Native.ColorWhite, AlignmentType.Right);
        totalNode.Height = RowHeight;
        totalNode.AttachNode(this);

        shareNode = Native.Text(14, Native.ColorLightGrey, AlignmentType.Right);
        shareNode.Height = RowHeight;
        shareNode.AttachNode(this);
    }

    public void Set(ActionLine line) {
        icon.IconId = line.IconId;
        nameNode.SetFitted(line.Name, nameNode.Width);
        hitsNode.String = $"{line.Hits} hits";
        totalNode.String = line.Total.ToString("N0");
        shareNode.String = $"{line.Share:0.0}%";
    }

    protected override void OnSizeChanged() {
        base.OnSizeChanged();
        shareNode.X = Width - 58.0f; shareNode.Width = 54.0f;
        totalNode.X = Width - 154.0f; totalNode.Width = 92.0f;
        hitsNode.X = Width - 232.0f; hitsNode.Width = 74.0f;
        nameNode.Width = Width - 272.0f;
    }
}

/// <summary>Buff line: small framed icon, buff name with its source, signed rDPS amount.</summary>
public sealed class BuffRow : ResNode {
    public const float RowHeight = 22.0f;

    private readonly FramedIcon icon;
    private readonly TextNode nameNode;
    private readonly TextNode amountNode;

    public BuffRow() {
        Height = RowHeight;

        icon = new FramedIcon(18.0f) { Position = new Vector2(4.0f, 2.0f) };
        icon.AttachNode(this);

        nameNode = Native.Text(14, Native.ColorDefault);
        nameNode.Position = new Vector2(28.0f, 0.0f);
        nameNode.Height = RowHeight;
        nameNode.AttachNode(this);

        amountNode = Native.Text(14, Native.ColorWhite, AlignmentType.Right);
        amountNode.Height = RowHeight;
        amountNode.AttachNode(this);
    }

    public void Set(BuffLine line, bool given) {
        icon.IconId = line.IconId;
        nameNode.SetFitted(line.Name, nameNode.Width);
        amountNode.String = given ? $"+{line.Amount:N0}" : $"-{line.Amount:N0}";
        amountNode.TextColor = ColorHelper.GetColor(given ? Native.ColorWhite : Native.ColorLightGrey);
    }

    protected override void OnSizeChanged() {
        base.OnSizeChanged();
        amountNode.X = Width - 62.0f; amountNode.Width = 58.0f;
        nameNode.Width = Width - 94.0f;
    }
}

/// <summary>
/// One saved battle on the History page, Party Finder style: the duty's Duty Finder picture with its
/// type icon on it, then the duty name and headline number, and the boss, result, length and time
/// under them (the day is in the heading above), and a button that erases it. Hover/click like the meter
/// rows; the battle the window shows keeps the highlight.
/// </summary>
public sealed class HistoryRow : ResNode {
    public const float RowHeight = 46.0f;
    private const float PictureWidth = 96.0f;  // Duty Finder pictures are 376 x 120
    private const float PictureHeight = 31.0f;
    private const float TextX = PictureWidth + 10.0f;
    private const float TimeWidth = 52.0f;     // "21:43" and some space before it
    private const float EraseSize = 24.0f;

    private readonly SimpleNineGridNode hoverNode;
    private readonly SimpleNineGridNode currentNode;
    private readonly IconImageNode pictureNode;
    private readonly IconImageNode bigIconNode;   // stands in for the picture when the duty has none (open world)
    private readonly IconImageNode typeIconNode;
    private readonly TextNode titleNode;
    private readonly TextNode timeNode;
    private readonly TextNode infoNode;
    private readonly TextNode headlineNode;
    private readonly CircleButtonNode eraseButton;
    private bool hovered;

    public HistoryEntry? Entry { get; private set; }
    public Action<HistoryEntry>? OnSelected { get; set; }
    public Action<HistoryEntry>? OnErase { get; set; }
    public Action<int>? OnWheel { get; set; }

    public HistoryRow() {
        Height = RowHeight;

        SimpleNineGridNode Highlight(float alpha) => new() {
            TexturePath = "ui/uld/ListItemA.tex",
            TextureCoordinates = new Vector2(0.0f, 22.0f),
            TextureSize = new Vector2(64.0f, 22.0f),
            TopOffset = 6, BottomOffset = 6, LeftOffset = 16, RightOffset = 1,
            Position = new Vector2(-3.0f, -1.0f),
            Alpha = alpha,
            IsVisible = false,
        };
        currentNode = Highlight(0.55f);
        currentNode.AttachNode(this);
        hoverNode = Highlight(1.0f);
        hoverNode.AttachNode(this);

        pictureNode = new IconImageNode {
            Position = new Vector2(2.0f, (RowHeight - PictureHeight) / 2.0f),
            Size = new Vector2(PictureWidth, PictureHeight),
            FitTexture = true,
        };
        pictureNode.AttachNode(this);

        bigIconNode = new IconImageNode {
            Position = new Vector2(2.0f + (PictureWidth - 32.0f) / 2.0f, (RowHeight - 32.0f) / 2.0f),
            Size = new Vector2(32.0f, 32.0f),
            FitTexture = true,
            IsVisible = false,
        };
        bigIconNode.AttachNode(this);

        // Category badge on the picture's lower-left corner.
        typeIconNode = new IconImageNode {
            Position = new Vector2(0.0f, RowHeight - 22.0f),
            Size = new Vector2(20.0f, 20.0f),
            FitTexture = true,
        };
        typeIconNode.AttachNode(this);

        titleNode = Native.Text(14, Native.ColorDefault);
        titleNode.Position = new Vector2(TextX, 3.0f);
        titleNode.Height = 18.0f;
        titleNode.AttachNode(this);

        headlineNode = Native.Text(14, Native.ColorWhite, AlignmentType.Right);
        headlineNode.Y = 3.0f;
        headlineNode.Height = 18.0f;
        headlineNode.AttachNode(this);

        infoNode = Native.Text(14, Native.ColorGrey);
        infoNode.Position = new Vector2(TextX, 24.0f);
        infoNode.Height = 18.0f;
        infoNode.AttachNode(this);

        timeNode = Native.Text(14, Native.ColorGrey, AlignmentType.Right);
        timeNode.Y = 24.0f;
        timeNode.Height = 18.0f;
        timeNode.AttachNode(this);

        AddEvent(AtkEventType.MouseOver, () => hoverNode.IsVisible = hovered = Entry is not null);
        AddEvent(AtkEventType.MouseOut, () => hoverNode.IsVisible = hovered = false);
        unsafe {
            AddEvent(AtkEventType.MouseDown, (_, _, _, _, data) => {
                if (Entry is not null && !eraseButton!.CheckCollision(data)) OnSelected?.Invoke(Entry); // a press on that button is not one on the row
            });
        }
        this.AddWheel(direction => OnWheel?.Invoke(direction));
        AddDrawFlags(DrawFlags.ClickableCursor);

        eraseButton = new CircleButtonNode {
            Size = new Vector2(EraseSize, EraseSize),
            Y = (RowHeight - EraseSize) / 2.0f,
            Icon = CircleButtonIcon.CrossSmall,
            TextTooltip = "Erase this battle",
            OnClick = () => {
                if (Entry is not null) OnErase?.Invoke(Entry);
            },
        };
        eraseButton.AttachNode(this);
    }

    public void Set(HistoryEntry entry, bool current) {
        Entry = entry;
        currentNode.IsVisible = current;
        hoverNode.IsVisible = hovered;

        var icon = entry.EffectiveIcon;
        var hasPicture = entry.ImageId != 0;
        if (hasPicture) pictureNode.IconId = entry.ImageId;
        pictureNode.IsVisible = hasPicture;
        bigIconNode.IconId = icon;
        bigIconNode.IsVisible = !hasPicture;
        typeIconNode.IconId = icon;
        typeIconNode.IsVisible = hasPicture; // without a picture the big icon already says it

        // The names get all the room that the numbers beside them leave.
        headlineNode.String = entry.Headline;
        titleNode.SetFitted(entry.Title, titleNode.Width - headlineNode.GetTextDrawSize(entry.Headline, false).X - 12.0f);
        var parts = new[] { entry.Subtitle, entry.Result, Length(entry) }.Where(p => !string.IsNullOrEmpty(p));
        infoNode.SetFitted(string.Join("  ·  ", parts), infoNode.Width - TimeWidth);
        timeNode.String = $"{entry.StartUtc.ToLocalTime():HH:mm}";
    }

    /// <summary>"05:08": how long the battle lasted.</summary>
    public static string Length(HistoryEntry entry) {
        var seconds = (int)Math.Max(0, entry.DurationSeconds);
        return $"{seconds / 60:00}:{seconds % 60:00}";
    }

    protected override void OnSizeChanged() {
        base.OnSizeChanged();
        hoverNode.Size = new Vector2(Width + 6.0f, RowHeight + 2.0f);
        currentNode.Size = hoverNode.Size;
        eraseButton.X = Width - EraseSize - 2.0f;
        titleNode.Width = infoNode.Width = headlineNode.Width = timeNode.Width = eraseButton.X - 8.0f - TextX;
        headlineNode.X = timeNode.X = TextX;
    }
}

/// <summary>
/// One entry of the History page's category bar, built from the Party Finder's own parts (ui/uld/LFG.uld):
/// a 32 px duty-type icon, or a short text button (All, Other), with the number of saved battles under it.
/// The chosen one gets the Party Finder's gold frame with the yellow corner marker; hover brightens it.
/// </summary>
public sealed class CategoryButton : ResNode {
    public const float IconWidth = 36.0f;
    public const float TextWidth = 70.0f;
    public const float ButtonHeight = 54.0f;
    private const string PartyFinderTex = "ui/uld/PartyFinder.tex";

    private readonly NodeBase? iconNode;
    private readonly SimpleNineGridNode? iconSelected;   // gold frame + marker over the icon
    private readonly SimpleNineGridNode? textNormal;     // dark button
    private readonly SimpleNineGridNode? textSelected;   // the same with a gold border + marker
    private readonly NodeBase? labelNode;
    private readonly TextNode countNode;
    private bool selected;

    public Action? OnClick { get; set; }

    /// <param name="iconId">Duty-type icon, or 0 for a text button showing <paramref name="label"/>.</param>
    public CategoryButton(uint iconId, string label, string tooltip) {
        var width = iconId != 0 ? IconWidth : TextWidth;
        Size = new Vector2(width, ButtonHeight);

        SimpleNineGridNode Part(float u, float v, float w, float h, Vector2 position, Vector2 size, int top = 0, int bottom = 0, int left = 0, int right = 0) => new() {
            TexturePath = PartyFinderTex,
            TextureCoordinates = new Vector2(u, v),
            TextureSize = new Vector2(w, h),
            TopOffset = top, BottomOffset = bottom, LeftOffset = left, RightOffset = right,
            Position = position,
            Size = size,
        };

        if (iconId != 0) {
            iconNode = new IconImageNode { IconId = iconId, Position = new Vector2(2.0f, 2.0f), Size = new Vector2(32.0f, 32.0f), FitTexture = true };
            iconNode.AttachNode(this);
            iconSelected = Part(0, 0, 36, 36, Vector2.Zero, new Vector2(36.0f, 36.0f));
            iconSelected.IsVisible = false;
            iconSelected.AttachNode(this);
            countNode = Native.Text(14, Native.ColorDefault, AlignmentType.Center);
            countNode.Position = new Vector2(-10.0f, 35.0f);
            countNode.Size = new Vector2(56.0f, 18.0f);
        } else {
            // Party Finder text button: nine-grid T12 B14 L15 R10, 66 x 36 at (2, 1); label 62 x 28 at (4, 4).
            textNormal = Part(38, 2, 32, 34, new Vector2(2.0f, 1.0f), new Vector2(66.0f, 36.0f), 12, 14, 15, 10);
            textNormal.AttachNode(this);
            textSelected = Part(38, 38, 32, 34, new Vector2(2.0f, 1.0f), new Vector2(66.0f, 36.0f), 12, 14, 15, 10);
            textSelected.IsVisible = false;
            textSelected.AttachNode(this);
            var text = Native.Text(14, 50, AlignmentType.Center);
            text.Position = new Vector2(4.0f, 4.0f);
            text.Size = new Vector2(62.0f, 28.0f);
            text.String = label;
            text.AttachNode(this);
            labelNode = text;
            countNode = Native.Text(14, Native.ColorDefault, AlignmentType.Center);
            countNode.Position = new Vector2(0.0f, 35.0f);
            countNode.Size = new Vector2(70.0f, 18.0f);
        }
        countNode.AttachNode(this);

        TextTooltip = tooltip;
        AddEvent(AtkEventType.MouseOver, () => SetHover(true));
        AddEvent(AtkEventType.MouseOut, () => SetHover(false));
        AddEvent(AtkEventType.MouseDown, () => OnClick?.Invoke());
        AddDrawFlags(DrawFlags.ClickableCursor);
    }

    private void SetHover(bool on) {
        var add = on ? new Vector3(0.12f, 0.12f, 0.12f) : Vector3.Zero;
        if (iconNode is not null) iconNode.AddColor = add;
        if (textNormal is not null) textNormal.AddColor = add;
        if (textSelected is not null) textSelected.AddColor = add;
    }

    public bool Selected {
        get => selected;
        set {
            selected = value;
            if (iconSelected is not null) iconSelected.IsVisible = value;
            if (textNormal is not null) textNormal.IsVisible = !value;
            if (textSelected is not null) textSelected.IsVisible = value;
        }
    }

    public int Count {
        set => countNode.String = value.ToString();
    }
}
