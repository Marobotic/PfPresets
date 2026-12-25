using System.Numerics;
using KamiToolKit.Core.Enums;
using KamiToolKit.UI.Nodes;
using KamiToolKit.UI.Nodes.Simplified;
using Lumina.Text.ReadOnly;

namespace NativeMeter.Ui;

/// <summary>
/// "Attributes" / "Offensive Properties" header from the Character window:
/// 24 px icon, grey Axis 12 label at (21,4), WindowA_Line underline at (6,17).
/// </summary>
public sealed class SectionHeader : ResNode {
    public const float HeaderHeight = 24.0f;

    private readonly SimpleNineGridNode lineNode;
    private readonly TextNode labelNode;
    private readonly SimpleImageNode iconNode;

    public SectionHeader(uint iconPart, ReadOnlySeString label) {
        Height = HeaderHeight;

        // ULD order is icon, text, line (top-most first), so attach line, text, icon.
        lineNode = new SimpleNineGridNode { Position = new Vector2(6.0f, 17.0f), Height = 4.0f, LeftOffset = 12, RightOffset = 12 };
        lineNode.LoadUldPart(Native.CharacterStatusUld, 0, Native.LinePartSet);
        lineNode.AttachNode(this);

        labelNode = Native.Text(12, Native.ColorGrey);
        labelNode.Position = new Vector2(21.0f, 4.0f);
        labelNode.Height = 18.0f;
        labelNode.String = label;
        labelNode.AttachNode(this);

        iconNode = new SimpleImageNode { Size = new Vector2(24.0f, 24.0f), WrapMode = WrapMode.Stretch };
        iconNode.LoadUldPart(Native.CharacterStatusUld, iconPart, Native.CharacterPartSet);
        iconNode.AttachNode(this);
    }

    public ReadOnlySeString Label {
        get => labelNode.String;
        set => labelNode.String = value;
    }

    protected override void OnSizeChanged() {
        base.OnSizeChanged();
        lineNode.Width = Width - 6.0f;
        labelNode.Width = Width - 38.0f;
    }
}
