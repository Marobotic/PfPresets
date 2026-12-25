using System.Numerics;
using FFXIVClientStructs.FFXIV.Component.GUI;
using KamiToolKit.UI;
using KamiToolKit.UI.Nodes;
using NativeMeter.Data;

namespace NativeMeter.Ui;

/// <summary>
/// Values copied from the game's own ULD files (read offline with Lumina), so every piece
/// is drawn with the same texture part, font and UIColor the native windows use.
/// </summary>
public static class Native {
    // CharacterStatus.uld (the Character window's Attributes tab)
    public const string CharacterStatusUld = "ui/uld/CharacterStatus.uld";
    public const uint CharacterPartSet = 1;       // Character.tex
    public const uint LinePartSet = 2;            // WindowA_Line.tex, the section underline

    // Section-header icons in Character.tex (Attributes = 7, Offensive = 9, Defensive = 10, Physical = 11, Mental = 13)
    public const uint IconAttributes = 7;
    public const uint IconOffensive = 9;
    public const uint IconDefensive = 10;
    public const uint IconPhysical = 11;
    public const uint IconMental = 13;

    // PartyList.uld: PartyList_GaugeHP.tex parts used by the party-list HP gauge
    public const string PartyListUld = "ui/uld/PartyList.uld";
    public const uint GaugeFramePart = 0;         // glowing frame, 96x16
    public const uint GaugeFillPart = 2;          // white fill square, tinted per role

    // PvPCharacter.uld: IconA_Frame.tex, the frame around action icons in the PvP Profile list
    public const string PvPCharacterUld = "ui/uld/PvPCharacter.uld";
    public const uint IconFramePartSet = 1;
    public const uint IconFramePart = 0;

    // UIColor rows the native ULDs reference (Dark theme: 1 white, 2 #CCC, 3 #A0A0A0, 8 cream, 36 blue edge)
    public const uint ColorWhite = 1;
    public const uint ColorLightGrey = 2;
    public const uint ColorGrey = 3;
    public const uint ColorEdgeBlack = 7;
    public const uint ColorDefault = 8;
    public const uint ColorPartyEdge = 36;

    public static Vector3 RoleTint(Role role) => role switch {
        Role.Tank => new Vector3(0.36f, 0.56f, 0.96f),
        Role.Healer => new Vector3(0.42f, 0.78f, 0.36f),
        _ => new Vector3(0.86f, 0.33f, 0.33f),
    };

    /// <summary>Axis text in a theme UIColor, as the label/value rows of the Character window use.</summary>
    public static TextNode Text(uint fontSize = 12, uint color = ColorDefault, AlignmentType align = AlignmentType.Left)
        => new() {
            FontType = FontType.Axis,
            FontSize = fontSize,
            TextColor = ColorHelper.GetColor(color),
            TextOutlineColor = ColorHelper.GetColor(ColorEdgeBlack),
            AlignmentType = align,
        };

    /// <summary>
    /// Sets <paramref name="text"/>, cut short with "…" if it would be wider than <paramref name="maxWidth"/>.
    /// Game text nodes never clip, so a long duty, player or action name would otherwise draw over its neighbours.
    /// </summary>
    public static void SetFitted(this TextNode node, string text, float maxWidth) {
        node.String = text;
        if (text.Length == 0 || maxWidth <= 0.0f || node.GetTextDrawSize(text, false).X <= maxWidth) return;

        // Longest prefix that still fits with the ellipsis (binary search: a handful of measurements).
        int low = 0, high = text.Length - 1;
        while (low < high) {
            var mid = (low + high + 1) / 2;
            if (node.GetTextDrawSize(Cut(text, mid), false).X <= maxWidth) low = mid;
            else high = mid - 1;
        }
        node.String = Cut(text, low);
    }

    private static string Cut(string text, int length) => text[..length].TrimEnd(' ', ',', '·', ':', '-') + "…";

    /// <summary>MiedingerMed numbers, the HP/MP font of the party list and Character window.</summary>
    public static TextNode Number(uint fontSize = 12, uint color = ColorWhite, AlignmentType align = AlignmentType.Right)
        => new() {
            FontType = FontType.MiedingerMed,
            FontSize = fontSize,
            TextColor = ColorHelper.GetColor(color),
            TextOutlineColor = ColorHelper.GetColor(ColorEdgeBlack),
            AlignmentType = align,
        };
}
