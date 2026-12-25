using System;
using System.Collections.Generic;
using System.Linq;
using System.Numerics;
using FFXIVClientStructs.FFXIV.Component.GUI;
using KamiToolKit.Core.Enums;
using KamiToolKit.UI.Nodes;
using KamiToolKit.UI.Overlays.UiOverlay;

namespace NativeMeter.Callouts;

/// <summary>
/// The callout text, drawn with game text nodes. Same arrangement as cactbot's overlay: alarms (red, largest),
/// alerts (yellow), infos (green), at most two lines of each, newest at the bottom, with its short pop.
/// </summary>
internal sealed class CalloutNode : OverlayNode {
    public static readonly Vector2 Area = new(1000.0f, 210.0f);
    private const int Rows = 2;
    private const long PopMs = 300;

    private sealed record Style(CalloutKind Kind, float Top, uint FontSize, float RowHeight, Vector4 Color);

    // Positions, sizes and colours from cactbot's raidboss.css.
    private static readonly Style[] Styles = [
        new(CalloutKind.Alarm, 0.0f, 37, 43.0f, new Vector4(1.0f, 0.2f, 0.0f, 1.0f)),
        new(CalloutKind.Alert, 90.0f, 27, 32.0f, new Vector4(1.0f, 0.733f, 0.0f, 1.0f)),
        new(CalloutKind.Info, 155.0f, 22, 26.0f, new Vector4(0.133f, 0.733f, 0.133f, 1.0f)),
    ];

    private sealed class Shown { public required string Text; public long From, Until; }

    private readonly Dictionary<CalloutKind, List<Shown>> shown = [];
    // One line: the coloured text with four dark copies behind it, which is how cactbot's text-shadow reads on a busy screen.
    private readonly Dictionary<CalloutKind, TextNode[][]> lines = [];
    private static readonly Vector2[] ShadowOffsets = [new(-2.0f, 0.0f), new(2.0f, 0.0f), new(0.0f, 2.0f), new(0.0f, -2.0f)];

    public override OverlayLayer OverlayLayer => OverlayLayer.AboveUserInterface;
    public override bool HideWithNativeUi => false; // cutscene-like phase changes still have callouts

    public CalloutNode() {
        Size = Area;
        foreach (var style in Styles) {
            shown[style.Kind] = [];
            var rows = lines[style.Kind] = new TextNode[Rows][];
            for (var i = 0; i < Rows; i++) {
                var at = new Vector2(0.0f, style.Top + i * style.RowHeight);
                var black = new Vector4(0.0f, 0.0f, 0.0f, 1.0f);
                rows[i] = [.. ShadowOffsets.Select(offset => Line(style, at + offset, black)), Line(style, at, style.Color)];
                foreach (var node in rows[i]) node.AttachNode(this);
            }
        }
    }

    private static TextNode Line(Style style, Vector2 position, Vector4 color) => new() {
        Position = position,
        Size = new Vector2(Area.X, style.RowHeight),
        Origin = new Vector2(Area.X, style.RowHeight) / 2.0f,
        FontType = FontType.Axis,
        FontSize = style.FontSize,
        AlignmentType = AlignmentType.Center,
        TextColor = color,
        TextOutlineColor = new Vector4(0.0f, 0.0f, 0.0f, 1.0f),
        TextFlags = TextFlags.Edge,
        String = string.Empty,
        IsVisible = false,
    };

    public void Show(CalloutKind kind, string text, int durationMs) {
        var now = Environment.TickCount64;
        var list = shown[kind];
        list.Add(new Shown { Text = text, From = now, Until = now + durationMs });
        if (list.Count > Rows) list.RemoveAt(0);
    }

    public void Clear() {
        foreach (var list in shown.Values) list.Clear();
    }

    protected override void OnUpdate() {
        var now = Environment.TickCount64;
        foreach (var style in Styles) {
            var list = shown[style.Kind];
            for (var i = list.Count - 1; i >= 0; i--) if (list[i].Until <= now) list.RemoveAt(i);

            for (var i = 0; i < Rows; i++) {
                var nodes = lines[style.Kind][i];
                if (i >= list.Count) {
                    foreach (var node in nodes) if (node.IsVisible) node.IsVisible = false;
                    continue;
                }
                var item = list[i];
                var age = now - item.From;
                var pop = age < PopMs ? 1.0f + 0.5f * (1.0f - MathF.Abs(age / (PopMs / 2.0f) - 1.0f)) : 1.0f;
                foreach (var node in nodes) {
                    if (node.String.ToString() != item.Text) node.String = item.Text;
                    if (node.ScaleX != pop) node.Scale = new Vector2(pop, pop);
                    if (!node.IsVisible) node.IsVisible = true;
                }
            }
        }
    }
}
