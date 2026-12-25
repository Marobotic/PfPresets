using System;
using System.Numerics;
using KamiToolKit.UI.Nodes;
using KamiToolKit.UI.Nodes.Simplified;

namespace NativeMeter.Ui;

/// <summary>
/// The party list's HP gauge, rebuilt from its own texture parts: the glowing frame
/// with a white fill on top that is tinted by role. Always 16 px tall, like the original.
/// </summary>
public sealed class NativeGauge : ResNode {
    public const float GaugeHeight = 16.0f;

    private readonly SimpleNineGridNode frameNode;
    private readonly SimpleNineGridNode fillNode;
    private float progress;

    public NativeGauge() {
        // Frame first, fill second: later-attached nodes draw on top, matching the ULD order.
        frameNode = new SimpleNineGridNode { LeftOffset = 6, RightOffset = 6, Height = GaugeHeight };
        frameNode.LoadUldPart(Native.PartyListUld, Native.GaugeFramePart, 0);
        frameNode.AttachNode(this);

        fillNode = new SimpleNineGridNode { LeftOffset = 6, RightOffset = 6, Height = GaugeHeight };
        fillNode.LoadUldPart(Native.PartyListUld, Native.GaugeFillPart, 0);
        fillNode.AttachNode(this);
    }

    public float Progress {
        get => progress;
        set {
            progress = Math.Clamp(value, 0.0f, 1.0f);
            Layout();
        }
    }

    public Vector3 Tint {
        get => fillNode.MultiplyColor;
        set => fillNode.MultiplyColor = value;
    }

    protected override void OnSizeChanged() {
        base.OnSizeChanged();
        Layout();
    }

    private void Layout() {
        frameNode.Size = new Vector2(Width, GaugeHeight);
        fillNode.Size = new Vector2(MathF.Max(12.0f, Width * progress), GaugeHeight);
        fillNode.IsVisible = progress > 0.001f;
    }
}
