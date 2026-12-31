using System;
using System.Collections.Generic;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using Dalamud.Interface.ManagedFontAtlas;

namespace PfPresets
{
    /// <summary>
    /// The floating overlays' frame - the coordination window and the watched-party windows - in
    /// the same iOS style as the Feedback tab.
    ///
    /// NO IMGUI TITLE BAR. The windows used ImGui's own, and with the sheet's 18px corner rounding
    /// its title text and close cross sat inside the curve and were cut off. The header is drawn
    /// here instead: a title and a grey subtitle on the left, round buttons on the right, all
    /// inside the window's padding. The window still drags by any empty part of it.
    /// </summary>
    public partial class PluginUI
    {
        // ── Sheet controls ────────────────────────────────────────

        /// <summary>
        /// A full iOS button with a glyph before its label: the accent with a soft glow when it is
        /// the primary action, the glass grey otherwise; dimmed when disabled.
        /// </summary>
        private bool DrawIosButton(string label, string id, FontAwesomeIcon icon, Vector2 size, bool primary,
            bool enabled = true)
        {
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            bool clicked = ImGui.InvisibleButton(id, size) && enabled;
            bool hot = ImGui.IsItemHovered() && enabled;
            bool held = ImGui.IsItemActive() && enabled;
            if (hot)
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);

            float alpha = enabled ? 1f : 0.45f;
            Vector2 bMin = min, bMax = min + size;
            int drawn = Motion.Mark(dl);

            if (primary)
            {
                for (int i = 1; i <= 3; i++)
                    dl.AddRectFilled(bMin + new Vector2(-i, 3f - i * 0.5f), bMax + new Vector2(i, 2f + i),
                        ImGui.ColorConvertFloat4ToU32(Accent with { W = 0.07f * alpha }), Radius.Card + i);
                dl.AddRectFilled(bMin, bMax, ImGui.ColorConvertFloat4ToU32((hot ? AccentHover : Accent) with { W = alpha }), Radius.Card);
            }
            else
            {
                dl.AddRectFilled(bMin, bMax, ImGui.ColorConvertFloat4ToU32((hot ? FbNeutral700 : FbNeutral800) with { W = alpha }), Radius.Card);
                dl.AddRect(bMin, bMax, ImGui.ColorConvertFloat4ToU32(new Vector4(1, 1, 1, 0.1f * alpha)), Radius.Card, ImDrawFlags.None, 1f);
            }

            Vector4 ink = primary || hot ? new Vector4(1, 1, 1, alpha) : PfSlate300 with { W = alpha };
            int words = Motion.Mark(dl);
            DrawIconLabelCentered(icon, label, bMin, bMax - bMin, ink, 1f, UiIconSmall);
            Motion.Press(dl, ImGui.GetID(id), drawn, words, min, size, held, leans: primary && enabled);
            return clicked;
        }

        /// <summary>
        /// A text box on its own rounded field - the translucent grey of the search field, a faint
        /// border, the accent ring while it has focus - with the text wrapped to the box rather than
        /// running off to one side. Returns whether the text changed.
        /// </summary>
        private bool DrawIosTextBox(string id, ref string text, int capacity, Vector2 size, bool readOnly)
        {
            const float pad = 10f;
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            var max = min + size;

            var fill = new Vector4(0.463f, 0.463f, 0.502f, 0.22f);
            dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(fill), Radius.Card);
            dl.AddRect(min, max, ImGui.ColorConvertFloat4ToU32(new Vector4(1, 1, 1, 0.05f)), Radius.Card, ImDrawFlags.None, 1f);

            ImGui.SetCursorScreenPos(min + new Vector2(pad));
            PushFbBareInput();
            var flags = FeedbackWordWrap | (readOnly ? ImGuiInputTextFlags.ReadOnly : ImGuiInputTextFlags.None);
            bool changed = ImGui.InputTextMultiline(id, ref text, capacity, size - new Vector2(pad * 2f), flags);
            PopFbBareInput();

            DrawFocusRing(dl, ImGui.GetID(id), min, max, Radius.Card);

            ImGui.SetCursorScreenPos(new Vector2(min.X, max.Y));
            ImGui.Dummy(new Vector2(size.X, 0f));
            return changed;
        }

        /// <summary>The accent round the field of the last item while somebody writes in it. It closes in on it.</summary>
        private static void DrawFocusRing(ImDrawListPtr dl, uint id, Vector2 min, Vector2 max, float radius)
        {
            float on = Motion.To(id, 0, ImGui.IsItemActive() ? 1f : 0f, 500f, 40f);
            if (on < 0.01f)
                return;
            var grow = new Vector2(1f + (1f - on) * 4f);
            dl.AddRect(min - grow, max + grow, ImGui.ColorConvertFloat4ToU32(Accent with { W = MathF.Min(1f, on) }), radius + grow.X, ImDrawFlags.None, 2f);
        }

        /// <summary>A tinted note - the colour at 12% behind, 25% round it, the words in it.</summary>
        private void DrawIosNote(string text, Vector4 tint, float width)
        {
            MeasuredPanel($"note{text.GetHashCode()}", width, tint with { W = 0.12f }, tint with { W = 0.25f },
                Radius.Card, 10f, _ =>
            {
                using (UiHelpFont.Push())
                    ImGui.TextColored(tint, text);
            });
        }

        // ── Loading text ──────────────────────────────────────────

        /// <summary>
        /// Text with a soft highlight sweeping through it, left to right and round again - the
        /// "still loading" shimmer. Each character is lit by how near the sweep is to it, on a
        /// smooth falloff, so the light moves rather than steps. <paramref name="italic"/> slants
        /// it: there is no italic face loaded, so the glyphs' own vertices are sheared, which is
        /// what an oblique is.
        /// </summary>
        private static unsafe void DrawShimmerText(ImDrawListPtr dl, Vector2 pos, string text,
            Vector4 baseColour, Vector4 lightColour, bool italic = false)
        {
            const float period = 2.2f;   // one sweep, and a breath before the next
            const float band = 38f;      // how wide the light is, in pixels

            float width = ImGui.CalcTextSize(text).X;
            float lineH = ImGui.GetTextLineHeight();
            float t = (float)(ImGui.GetTime() % period) / period;
            float sweepX = pos.X - band + t * (width + band * 2f);

            int firstVertex = dl.VtxBuffer.Size;

            float x = pos.X;
            for (int i = 0; i < text.Length; i++)
            {
                string ch = text[i].ToString();
                float cw = ImGui.CalcTextSize(ch).X;
                float d = MathF.Abs(x + cw * 0.5f - sweepX) / band;
                float light = d >= 1f ? 0f : 0.5f + 0.5f * MathF.Cos(d * MathF.PI);
                dl.AddText(new Vector2(x, pos.Y), ImGui.ColorConvertFloat4ToU32(Vector4.Lerp(baseColour, lightColour, light)), ch);
                x += cw;
            }

            if (!italic)
                return;

            // Lean everything just drawn to the right, about twelve degrees, pivoting on the baseline.
            const float slant = 0.21f;
            // What has been drawn is in the screen's pixels by now, and so the line they lean on has to be.
            float baseline = UiScale.P(pos.Y + lineH * 0.8f);
            var verts = dl.VtxBuffer;
            var data = (ImDrawVert*)verts.Data;
            for (int i = firstVertex; i < verts.Size; i++)
                data[i].Pos.X += (baseline - data[i].Pos.Y) * slant;
        }

        // ── Measured panels ───────────────────────────────────────

        /// <summary>Each panel's height as last drawn, by key.</summary>
        private readonly System.Collections.Generic.Dictionary<string, float> panelHeights = new();

        /// <summary>
        /// A rounded panel around whatever the body draws, sized by what it drew last frame.
        ///
        /// For panels inside panels. <see cref="OverlayInset"/> measures with draw-list channels,
        /// and ImGui refuses to split channels twice at once - so a card with insets in it draws
        /// its backgrounds at the height the same panel came to last frame instead. The first
        /// frame a panel appears it has no background; nobody sees one frame.
        /// </summary>
        private void MeasuredPanel(string key, float width, Vector4 bg, Vector4? border, float radius, float pad,
            Action<float> body)
        {
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();

            if (panelHeights.TryGetValue(key, out float h) && h > 0f)
            {
                dl.AddRectFilled(min, min + new Vector2(width, h), ImGui.ColorConvertFloat4ToU32(bg), radius);
                if (border is { } b)
                    dl.AddRect(min, min + new Vector2(width, h), ImGui.ColorConvertFloat4ToU32(b), radius, ImDrawFlags.None, 1f);
            }

            float gap = ImGui.GetStyle().ItemSpacing.Y;
            ImGui.BeginGroup();
            try
            {
                // No spacer at zero padding (a zero-height Dummy still costs a line gap), and no
                // Indent(0) - ImGui reads zero as "the default indent", not "none".
                if (pad > 0f)
                {
                    ImGui.Dummy(new Vector2(width, MathF.Max(0f, pad - gap)));
                    ImGui.Indent(pad);
                }
                ImGui.PushTextWrapPos(ImGui.GetCursorPosX() + width - pad * 2f);
                body(width - pad * 2f);
                ImGui.PopTextWrapPos();
                if (pad > 0f)
                {
                    ImGui.Unindent(pad);
                    ImGui.Dummy(new Vector2(width, MathF.Max(0f, pad - gap)));
                }
            }
            finally
            {
                ImGui.EndGroup();
            }

            panelHeights[key] = ImGui.GetItemRectSize().Y;
        }

        // ── Settings rows ─────────────────────────────────────────

        /// <summary>
        /// A switch: a round track, and a knob that stretches towards where it goes and is flatter for as long as it is stretched.
        /// Its place is on the way there too, so the track takes its colour as the knob gets there.
        /// </summary>
        private static void DrawSwitch(ImDrawListPtr dl, uint id, Vector2 min, Vector2 size, float knob, bool on,
            Vector4 offTrack, Vector4 onTrack, Vector4 offKnob, Vector4 onKnob, bool shadow = false)
        {
            float inset = (size.Y - knob) * 0.5f, travel = size.X - knob - inset * 2f, left = on ? inset + travel : inset;
            var (low, high) = Motion.Glide(id, left, left + knob);
            low = MathF.Max(low, inset * 0.5f);
            high = MathF.Max(low + knob, MathF.Min(high, size.X - inset * 0.5f));
            float t = Math.Clamp(((low + high - knob) * 0.5f - inset) / travel, 0f, 1f);
            dl.AddRectFilled(min, min + size, ImGui.ColorConvertFloat4ToU32(Vector4.Lerp(offTrack, onTrack, t)), size.Y * 0.5f);

            float round = (knob - MathF.Min(knob * 0.14f, (high - low - knob) * 0.25f)) * 0.5f, y = min.Y + size.Y * 0.5f;
            if (shadow)
                Knob(1.5f, round + 0.5f, new Vector4(0, 0, 0, 0.25f));
            Knob(0f, round, Vector4.Lerp(offKnob, onKnob, t));

            // Two half circles. A box with round corners has too few points at this size and looks like an octagon.
            void Knob(float down, float radius, Vector4 colour)
            {
                dl.PathArcTo(new Vector2(min.X + low + round, y + down), radius, MathF.PI * 0.5f, MathF.PI * 1.5f, 14);
                dl.PathArcTo(new Vector2(min.X + high - round, y + down), radius, -MathF.PI * 0.5f, MathF.PI * 0.5f, 14);
                dl.PathFillConvex(ImGui.ColorConvertFloat4ToU32(colour));
            }
        }

        /// <summary>A caption over a card, inset to the card's text - the Feedback tab's section
        /// headings.</summary>
        private void DrawSectionCaption(string label, string? right = null)
        {
            var dl = ImGui.GetWindowDrawList();
            Vector2 p = ImGui.GetCursorScreenPos();
            float width = ImGui.GetContentRegionAvail().X;
            using (UiHelpFont.Push())
            {
                float h = ImGui.GetTextLineHeight();
                DrawCaption(dl, p + new Vector2(FbPad, 0f), label, FbSlate400);
                if (right != null)
                {
                    float rw = ImGui.CalcTextSize(right).X;
                    dl.AddText(new Vector2(p.X + width - FbPad - rw, p.Y), ImGui.ColorConvertFloat4ToU32(FbSlate500), right);
                }
                ImGui.Dummy(new Vector2(width, h));
            }
            ImGui.Dummy(new Vector2(0, MathF.Max(0f, 6f - ImGui.GetStyle().ItemSpacing.Y)));
        }

        private static readonly Vector4 FbSlate400 = ColorFromHex("#94a3b8");

        private static readonly Vector4 FbSlate500 = ColorFromHex("#64748b");

        private static readonly Vector4 FbNeutral700 = ColorFromHex("#404040");

        private static readonly Vector4 FbNeutral800 = ColorFromHex("#262626");

        /// <summary>A FontAwesome glyph centred in a square, onto a given draw list.</summary>
        private void DrawGlyphAtOn(ImDrawListPtr dl, FontAwesomeIcon icon, Vector2 topLeft, float size,
            Vector4 colour, IFontHandle? font = null)
        {
            using ((font ?? pluginInterface.UiBuilder.IconFontHandle).Push())
            {
                string g = icon.ToIconString();
                Vector2 ts = ImGui.CalcTextSize(g);
                dl.AddText(topLeft + new Vector2((size - ts.X) * 0.5f, (size - ts.Y) * 0.5f),
                    ImGui.ColorConvertFloat4ToU32(colour), g);
            }
        }

        /// <summary>
        /// The iOS context menu's look for an ImGui popup: the elevated dark card, rounded, a faint
        /// border, roomy rows with a soft rounded highlight, hairline separators. Pushed round a
        /// BeginPopup, so every menu built from Selectables gets it without being rewritten.
        /// </summary>
        private static void PushIosMenuStyle()
        {
            ImGui.PushStyleColor(ImGuiCol.PopupBg, ColorFromHex("#2c2c2e") with { W = 0.98f });
            ImGui.PushStyleColor(ImGuiCol.Border, new Vector4(1, 1, 1, 0.1f));
            // None of its own: one highlight slides between the rows, see BeginIosMenu.
            ImGui.PushStyleColor(ImGuiCol.Header, Vector4.Zero);
            ImGui.PushStyleColor(ImGuiCol.HeaderHovered, Vector4.Zero);
            ImGui.PushStyleColor(ImGuiCol.HeaderActive, Vector4.Zero);
            ImGui.PushStyleColor(ImGuiCol.Separator, new Vector4(1, 1, 1, 0.08f));
            ImGui.PushStyleColor(ImGuiCol.Text, new Vector4(1, 1, 1, 1));
            ImGui.PushStyleVar(ImGuiStyleVar.PopupRounding, Radius.Card);
            ImGui.PushStyleVar(ImGuiStyleVar.PopupBorderSize, 1f);
            ImGui.PushStyleVar(ImGuiStyleVar.WindowPadding, new Vector2(6, 6));
            ImGui.PushStyleVar(ImGuiStyleVar.ItemSpacing, new Vector2(6, 10));
            ImGui.PushStyleVar(ImGuiStyleVar.FrameRounding, Radius.Small);
            ImGui.PushStyleVar(ImGuiStyleVar.SelectableTextAlign, new Vector2(0f, 0.5f));
        }

        private static void PopIosMenuStyle()
        {
            ImGui.PopStyleVar(6);
            ImGui.PopStyleColor(7);
        }

        /// <summary>Where the open menu was asked for, and the row under the pointer, from the top of the menu's content.</summary>
        private static Vector2 menuFrom;
        private static (float Top, float Bottom, bool Red)? menuHot;
        private static float menuHeld;

        /// <summary>
        /// A menu. It grows out of the place that was pressed, and one highlight slides from row to row.
        /// When it returns true, <see cref="EndIosMenu"/> has to follow.
        /// </summary>
        /// <param name="spaced">For rows that are only words, see <see cref="MenuWords"/>. The others have their room in them.</param>
        private static bool BeginIosMenu(string popup, bool spaced = false)
        {
            PushIosMenuStyle();
            if (!ImGui.BeginPopup(popup))
            {
                PopIosMenuStyle();
                return false;
            }
            if (!spaced)
                ImGui.PushStyleVar(ImGuiStyleVar.ItemSpacing, Vector2.Zero);
            else
                ImGui.PushStyleVar(ImGuiStyleVar.ItemSpacing, new Vector2(6f, 10f));
            if (ImGui.IsWindowAppearing())
                (menuFrom, menuHot, menuHeld) = (ImGui.GetMousePos(), null, 0f);

            // Under the rows, so it is where the pointer was a frame ago.
            if (menuHot is { } hot)
            {
                Vector2 top = ImGui.GetCursorScreenPos();
                var (low, high) = Motion.Glide(ImGui.GetID("##hot"), hot.Top, hot.Bottom);
                ImGui.GetWindowDrawList().AddRectFilled(new Vector2(top.X, top.Y + low), new Vector2(top.X + ImGui.GetContentRegionAvail().X, top.Y + high),
                    ImGui.ColorConvertFloat4ToU32(Vector4.Lerp(new Vector4(1, 1, 1, 0.08f), KoFi with { W = 0.15f }, Motion.To(ImGui.GetID("##hot"), 0, hot.Red ? 1f : 0f, 400f, 40f))), Radius.Small);
            }
            menuTop = ImGui.GetCursorScreenPos().Y;
            menuHot = null;
            return true;
        }
        private static float menuTop;

        private static void EndIosMenu()
        {
            Vector2 min = ImGui.GetWindowPos(), max = min + ImGui.GetWindowSize();
            float grown = Motion.To(ImGui.GetID("##grown"), 0, 1f, 460f, 27f, from: 0f);
            // All of it, its ground too: that was drawn before anything in here.
            Motion.Shape(ImGui.GetWindowDrawList(), 0, Vector2.Clamp(menuFrom, min, max), 0.72f + 0.28f * grown, grown * 2.2f);
            ImGui.PopStyleVar();
            ImGui.EndPopup();
            PopIosMenuStyle();
        }

        /// <summary>The last item is a row of a menu: the highlight goes there when the pointer is on it.</summary>
        private static bool MenuRowHot(bool red = false)
        {
            if (!ImGui.IsItemHovered())
                return false;
            menuHot = (ImGui.GetItemRectMin().Y - menuTop, ImGui.GetItemRectMax().Y - menuTop, red);
            return true;
        }

        /// <summary>A row of a menu that is only words.</summary>
        private static bool MenuWords(string label)
        {
            bool chosen = ImGui.Selectable($"  {label}");
            MenuRowHot();
            return chosen;
        }

        /// <summary>
        /// One row of an iOS menu: a glyph and the label, 34px, a rounded highlight under the
        /// cursor; red for an action that destroys something. True when chosen - the popup closes.
        /// </summary>
        /// <param name="hold">It has to be held until it is full. For what can't be undone, in place of a question.</param>
        private bool IosMenuItem(string label, FontAwesomeIcon icon, bool destructive = false, bool hold = false)
        {
            const float rowH = 34f, glyph = 14f;
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            float w = MathF.Max(170f, ImGui.GetContentRegionAvail().X);

            bool chosen = ImGui.InvisibleButton($"##menu{label}", new Vector2(w, rowH));
            if (MenuRowHot(destructive))
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
            if (hold)
            {
                const float holds = 0.7f;
                menuHeld = ImGui.IsItemActive() && ImGui.IsItemHovered() ? menuHeld + Motion.Seconds / holds : MathF.Max(0f, menuHeld - Motion.Seconds * 5f);
                chosen = menuHeld >= 1f;
                if (menuHeld > 0f)
                {
                    dl.PushClipRect(min, new Vector2(min.X + w * MathF.Min(1f, menuHeld), min.Y + rowH), true);
                    dl.AddRectFilled(min, min + new Vector2(w, rowH), ImGui.ColorConvertFloat4ToU32(KoFi with { W = 0.4f }), Radius.Small);
                    dl.PopClipRect();
                }
            }

            Vector4 ink = destructive ? KoFi : new Vector4(1, 1, 1, 1), sign = destructive ? KoFi : FbSlate400;
            if (hold)
                ink = sign = Vector4.Lerp(ink, new Vector4(1, 1, 1, 1), MathF.Min(1f, menuHeld * 3f));
            DrawGlyphAtOn(dl, icon, new Vector2(min.X + 8f, min.Y + (rowH - glyph) * 0.5f), glyph,
                sign, UiIconSmall);
            using (UiBodyFont.Push())
            {
                float lh = ImGui.GetTextLineHeight();
                dl.AddText(new Vector2(min.X + 8f + glyph + 10f, min.Y + (rowH - lh) * 0.5f),
                    ImGui.ColorConvertFloat4ToU32(ink), label);
            }

            if (chosen)
                ImGui.CloseCurrentPopup();
            return chosen;
        }

        /// <summary>One choice in an iOS menu: its name, and a tick in the accent before the chosen
        /// one. True when picked - the popup closes.</summary>
        private bool IosMenuCheckItem(string label, bool selected)
        {
            const float rowH = 34f, check = 14f;
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            float labelW;
            using (UiBodyFont.Push())
                labelW = ImGui.CalcTextSize(label).X;
            float w = MathF.Max(MathF.Max(190f, labelW + check + 26f), ImGui.GetContentRegionAvail().X);

            bool chosen = ImGui.InvisibleButton($"##menucheck{label}", new Vector2(w, rowH));
            if (MenuRowHot())
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
            if (selected)
                DrawGlyphAtOn(dl, FontAwesomeIcon.Check, new Vector2(min.X + 8f, min.Y + (rowH - check) * 0.5f), check, Accent, UiIconSmall);
            using (UiBodyFont.Push())
            {
                float lh = ImGui.GetTextLineHeight();
                dl.AddText(new Vector2(min.X + 8f + check + 10f, min.Y + (rowH - lh) * 0.5f),
                    ImGui.ColorConvertFloat4ToU32(new Vector4(1, 1, 1, 1)), label);
            }
            if (chosen)
                ImGui.CloseCurrentPopup();
            return chosen;
        }

        /// <summary>The hairline between groups in an iOS menu.</summary>
        private static void IosMenuSeparator()
        {
            Vector2 p = ImGui.GetCursorScreenPos();
            float w = MathF.Max(170f, ImGui.GetContentRegionAvail().X);
            ImGui.GetWindowDrawList().AddRectFilled(p + new Vector2(0, 2f), p + new Vector2(w, 3f),
                ImGui.ColorConvertFloat4ToU32(new Vector4(1, 1, 1, 0.08f)));
            ImGui.Dummy(new Vector2(w, 5f));
        }

        private static readonly Vector4 PfSlate300 = ColorFromHex("#cbd5e1");

        /// <summary>
        /// The mockup's segmented picker: a dark rounded track, a blue rounded indicator that slides
        /// under the chosen segment, the chosen label white and semibold, the rest grey.
        /// </summary>
        private bool DrawIosSegmented(string id, string[] options, ref int value, float width)
        {
            const float pad = 3f, height = 34f;
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            var max = min + new Vector2(width, height);
            int n = Math.Max(1, options.Length);
            float segW = (width - pad * 2f) / n;

            dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(FbCard), Radius.Card);
            dl.AddRect(min, max, ImGui.ColorConvertFloat4ToU32(FbBorder), Radius.Card, ImDrawFlags.None, 1f);

            if (value >= 0 && value < n)
            {
                var (low, high) = Motion.Glide(ImGui.GetID(id), pad + segW * value, pad + segW * (value + 1));
                var iMin = new Vector2(min.X + MathF.Max(1f, low), min.Y + pad);
                var iMax = new Vector2(min.X + MathF.Min(width - 1f, high), min.Y + height - pad);
                dl.AddRectFilled(iMin + new Vector2(0, 1.5f), iMax + new Vector2(0, 1.5f),
                    ImGui.ColorConvertFloat4ToU32(new Vector4(0, 0, 0, 0.35f)), Radius.Control - 1f); // shadow-segmented
                dl.AddRectFilled(iMin, iMax, ImGui.ColorConvertFloat4ToU32(FbBlue), Radius.Control - 1f);
            }

            bool changed = false;
            for (int i = 0; i < n; i++)
            {
                var sMin = new Vector2(min.X + pad + segW * i, min.Y + pad);
                ImGui.SetCursorScreenPos(sMin);
                if (ImGui.InvisibleButton($"##{id}seg{i}", new Vector2(segW, height - pad * 2f)) && i != value)
                {
                    value = i;
                    changed = true;
                }
                bool hot = ImGui.IsItemHovered();
                if (hot && i != value)
                    ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);

                bool chosen = i == value;
                using ((chosen ? UiSegmentFont : UiBodyFont).Push())
                {
                    string label = Fit(options[i], segW - 8f);
                    Vector2 ts = ImGui.CalcTextSize(label);
                    dl.AddText(new Vector2(sMin.X + (segW - ts.X) * 0.5f, min.Y + (height - ts.Y) * 0.5f),
                        ImGui.ColorConvertFloat4ToU32(chosen ? FbWhite : hot ? Ink : FbSlate400), label);
                }
            }

            ImGui.SetCursorScreenPos(min);
            ImGui.Dummy(new Vector2(width, height));
            return changed;
        }

        private const float FbPad = 12f;

        /// <summary>Wrap long lines in the message box, rather than scrolling sideways.</summary>
        private const ImGuiInputTextFlags FeedbackWordWrap = (ImGuiInputTextFlags)0x01000000;

        /// <summary>An input drawn straight onto its card: no frame, no padding.</summary>
        private static void PushFbBareInput()
        {
            var clear = new Vector4(0, 0, 0, 0);
            ImGui.PushStyleColor(ImGuiCol.FrameBg, clear);
            ImGui.PushStyleColor(ImGuiCol.FrameBgHovered, clear);
            ImGui.PushStyleColor(ImGuiCol.FrameBgActive, clear);
            ImGui.PushStyleColor(ImGuiCol.TextDisabled, FbSlate500);
            ImGui.PushStyleColor(ImGuiCol.Text, FbWhite);
            ImGui.PushStyleColor(ImGuiCol.ScrollbarBg, clear);
            ImGui.PushStyleVar(ImGuiStyleVar.FrameBorderSize, 0f);
            ImGui.PushStyleVar(ImGuiStyleVar.FramePadding, Vector2.Zero);
        }

        private static void PopFbBareInput()
        {
            ImGui.PopStyleVar(2);
            ImGui.PopStyleColor(6);
        }

        private static readonly Vector4 FbCard = ColorFromHex("#1c1c1e");

        private static readonly Vector4 FbWhite = new(1f, 1f, 1f, 1f);

        // The mockups' blue is the player's accent, so these screens follow the theme. The accent
        // choices are iOS system tones, Blue among them at the mockups' own #0A84FF.
        private static Vector4 FbBlue => Accent;

        private static Vector4 FbBlueHover => AccentHover;

        private static readonly Vector4 FbSeparator = new(0.329f, 0.329f, 0.345f, 0.35f);

        private static readonly Vector4 FbBorder = new(1f, 1f, 1f, 0.05f);
    }
}
