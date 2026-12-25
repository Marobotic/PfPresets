using System.Numerics;
using KamiToolKit.Core.Enums;
using KamiToolKit.UI.Nodes;
using KamiToolKit.UI.Nodes.Simplified;
using Lumina.Text.ReadOnly;

namespace NativeMeter.Ui;

/// <summary>
/// "Attributes" / "Offensive Properties" header from the Character window:
/// 24 px icon, grey Axis label beside it, WindowA_Line underline. A little larger than the game's own.
/// </summary>
public sealed class SectionHeader : ResNode {
    public const float HeaderHeight = 24.0f;

    private readonly SimpleNineGridNode lineNode;
    private readonly TextNode labelNode;
    private readonly SimpleImageNode iconNode;

    public SectionHeader(uint iconPart, ReadOnlySeString label) {
        Height = HeaderHeight;

        // ULD order is icon, text, line (top-most first), so attach line, text, icon.
        lineNode = Native.Line();
        lineNode.Position = new Vector2(6.0f, 19.0f);
        lineNode.AttachNode(this);

        labelNode = Native.Text(14, Native.ColorGrey);
        labelNode.Position = new Vector2(23.0f, 2.0f);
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
