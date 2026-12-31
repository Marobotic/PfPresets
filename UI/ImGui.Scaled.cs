using System.Numerics;
using Dalamud.Bindings.ImGui;
using static PfPresets.UiScale;
using Real = Dalamud.Bindings.ImGui.ImGui;
using RealDrawList = Dalamud.Bindings.ImGui.ImDrawListPtr;

namespace PfPresets
{
    /// <summary>
    /// Dear ImGui as the plugin's layout code sees it: in the plugin's own pixels. See <see cref="UiScale"/>.
    ///
    /// IT HAS THE NAME OF THE REAL ONE ON PURPOSE. A type of this namespace is found before one that a `using` brings
    /// in, so every `ImGui.` in the plugin comes here without a line of the layout changing, and a call this file does
    /// not know does not compile: nothing can go past it unseen. What comes in is multiplied by the scale, what goes
    /// out is divided by it. Only pixels: never a colour, an alpha, a place in a texture, an alignment or a time.
    ///
    /// Two things do not come through here and have to be put into the plugin's pixels where they enter: the game's
    /// own windows (<see cref="PluginUI"/>.GameToScreen), and a font's own numbers (ImFontPtr).
    /// </summary>
    internal static class ImGui
    {
        // ── windows ──────────────────────────────────────────────────────────────────────────────────────────

        public static bool Begin(ImU8String name, ImGuiWindowFlags flags = ImGuiWindowFlags.None) => Real.Begin(name, flags);
        public static bool Begin(ImU8String name, ref bool open, ImGuiWindowFlags flags = ImGuiWindowFlags.None) => Real.Begin(name, ref open, flags);
        public static void End() => Real.End();
        public static bool BeginChild(ImU8String strId, Vector2 size = default, bool border = false, ImGuiWindowFlags flags = ImGuiWindowFlags.None) => Real.BeginChild(strId, P(size), border, flags);
        public static void EndChild() => Real.EndChild();
        public static void BeginGroup() => Real.BeginGroup();
        public static void EndGroup() => Real.EndGroup();
        public static void BeginDisabled() => Real.BeginDisabled();
        public static void BeginDisabled(bool disabled) => Real.BeginDisabled(disabled);
        public static void EndDisabled() => Real.EndDisabled();
        public static bool BeginPopup(ImU8String strId, ImGuiWindowFlags flags = ImGuiWindowFlags.None) => Real.BeginPopup(strId, flags);
        public static void EndPopup() => Real.EndPopup();
        public static void OpenPopup(ImU8String strId, ImGuiPopupFlags popupFlags = ImGuiPopupFlags.None) => Real.OpenPopup(strId, popupFlags);
        public static bool IsPopupOpen(ImU8String strId, ImGuiPopupFlags flags = ImGuiPopupFlags.None) => Real.IsPopupOpen(strId, flags);
        public static void CloseCurrentPopup() => Real.CloseCurrentPopup();
        public static void BeginTooltip() => Real.BeginTooltip();
        public static void EndTooltip() => Real.EndTooltip();
        public static void SetTooltip(ImU8String text) => Real.SetTooltip(text);

        public static void SetNextWindowPos(Vector2 pos) => Real.SetNextWindowPos(P(pos));
        public static void SetNextWindowPos(Vector2 pos, ImGuiCond cond) => Real.SetNextWindowPos(P(pos), cond);
        public static void SetNextWindowPos(Vector2 pos, ImGuiCond cond, Vector2 pivot) => Real.SetNextWindowPos(P(pos), cond, pivot);
        public static void SetNextWindowSize(Vector2 size) => Real.SetNextWindowSize(P(size));
        public static void SetNextWindowSize(Vector2 size, ImGuiCond cond) => Real.SetNextWindowSize(P(size), cond);
        public static void SetNextWindowSizeConstraints(Vector2 sizeMin, Vector2 sizeMax) => Real.SetNextWindowSizeConstraints(P(sizeMin), PMax(sizeMax));
        public static void SetNextWindowFocus() => Real.SetNextWindowFocus();

        public static Vector2 GetWindowPos() => U(Real.GetWindowPos());
        public static Vector2 GetWindowSize() => U(Real.GetWindowSize());
        public static float GetWindowWidth() => U(Real.GetWindowWidth());
        public static float GetWindowHeight() => U(Real.GetWindowHeight());
        public static bool IsWindowAppearing() => Real.IsWindowAppearing();
        public static bool IsWindowFocused() => Real.IsWindowFocused();
        public static bool IsWindowFocused(ImGuiFocusedFlags flags) => Real.IsWindowFocused(flags);
        public static bool IsWindowHovered() => Real.IsWindowHovered();
        public static bool IsWindowHovered(ImGuiHoveredFlags flags) => Real.IsWindowHovered(flags);

        public static float GetScrollY() => U(Real.GetScrollY());
        public static float GetScrollMaxY() => U(Real.GetScrollMaxY());
        public static void SetScrollY(float scrollY) => Real.SetScrollY(P(scrollY));

        public static ScaledViewport GetMainViewport() => new(Real.GetMainViewport());
        public static ScaledIO GetIO() => new(Real.GetIO());
        public static ScaledStyle GetStyle() => new(Real.GetStyle());

        public static ImDrawListPtr GetWindowDrawList() => new(Real.GetWindowDrawList());
        public static ImDrawListPtr GetForegroundDrawList() => new(Real.GetForegroundDrawList());

        // ── where the next thing goes ────────────────────────────────────────────────────────────────────────

        public static Vector2 GetCursorScreenPos() => U(Real.GetCursorScreenPos());
        public static void SetCursorScreenPos(Vector2 pos) => Real.SetCursorScreenPos(P(pos));
        public static Vector2 GetCursorPos() => U(Real.GetCursorPos());
        public static float GetCursorPosX() => U(Real.GetCursorPosX());
        public static float GetCursorPosY() => U(Real.GetCursorPosY());
        public static void SetCursorPos(Vector2 localPos) => Real.SetCursorPos(P(localPos));
        public static void SetCursorPosX(float localX) => Real.SetCursorPosX(P(localX));
        public static void SetCursorPosY(float localY) => Real.SetCursorPosY(P(localY));
        public static Vector2 GetContentRegionAvail() => U(Real.GetContentRegionAvail());
        public static Vector2 GetContentRegionMax() => U(Real.GetContentRegionMax());

        public static void Dummy(Vector2 size) => Real.Dummy(P(size));
        public static void SameLine() => Real.SameLine();
        public static void SameLine(float offsetFromStartX) => Real.SameLine(P(offsetFromStartX));
        public static void SameLine(float offsetFromStartX, float spacing) => Real.SameLine(P(offsetFromStartX), P(spacing));
        public static void Indent() => Real.Indent();
        public static void Indent(float indentW) => Real.Indent(P(indentW));
        public static void Unindent() => Real.Unindent();
        public static void Unindent(float indentW) => Real.Unindent(P(indentW));
        public static void NewLine() => Real.NewLine();
        public static void Separator() => Real.Separator();
        public static void AlignTextToFramePadding() => Real.AlignTextToFramePadding();
        public static void SetNextItemWidth(float itemWidth) => Real.SetNextItemWidth(P(itemWidth));

        public static void PushTextWrapPos() => Real.PushTextWrapPos();
        /// <param name="wrapLocalPosX">Zero and below are not places: "to the end of the window", "no wrapping".</param>
        public static void PushTextWrapPos(float wrapLocalPosX) => Real.PushTextWrapPos(wrapLocalPosX > 0f ? P(wrapLocalPosX) : wrapLocalPosX);
        public static void PopTextWrapPos() => Real.PopTextWrapPos();

        public static void PushClipRect(Vector2 clipRectMin, Vector2 clipRectMax, bool intersectWithCurrentClipRect) => Real.PushClipRect(P(clipRectMin), P(clipRectMax), intersectWithCurrentClipRect);
        public static void PopClipRect() => Real.PopClipRect();

        // ── tables: only the moderator panel has one ─────────────────────────────────────────────────────────

        public static bool BeginTable(ImU8String strId, int column, ImGuiTableFlags flags, Vector2 outerSize) => Real.BeginTable(strId, column, flags, P(outerSize));
        public static void EndTable() => Real.EndTable();
        /// <param name="initWidthOrWeight">A width in a fixed column, and in a stretched one its share of the room.</param>
        public static void TableSetupColumn(ImU8String label, ImGuiTableColumnFlags flags, float initWidthOrWeight)
            => Real.TableSetupColumn(label, flags, (flags & ImGuiTableColumnFlags.WidthFixed) != 0 ? P(initWidthOrWeight) : initWidthOrWeight);
        public static void TableSetupScrollFreeze(int cols, int rows) => Real.TableSetupScrollFreeze(cols, rows);
        public static void TableHeadersRow() => Real.TableHeadersRow();
        public static void TableNextRow() => Real.TableNextRow();
        public static bool TableSetColumnIndex(int columnN) => Real.TableSetColumnIndex(columnN);

        // ── what the last thing was ──────────────────────────────────────────────────────────────────────────

        public static Vector2 GetItemRectMin() => U(Real.GetItemRectMin());
        public static Vector2 GetItemRectMax() => U(Real.GetItemRectMax());
        public static Vector2 GetItemRectSize() => U(Real.GetItemRectSize());
        public static bool IsItemHovered() => Real.IsItemHovered();
        public static bool IsItemHovered(ImGuiHoveredFlags flags) => Real.IsItemHovered(flags);
        public static bool IsItemActive() => Real.IsItemActive();
        public static uint GetID(ImU8String strId) => Real.GetID(strId);
        public static bool IsItemActivated() => Real.IsItemActivated();
        public static bool IsItemDeactivated() => Real.IsItemDeactivated();
        public static bool IsItemDeactivatedAfterEdit() => Real.IsItemDeactivatedAfterEdit();
        public static bool IsItemClicked() => Real.IsItemClicked();
        public static bool IsItemClicked(ImGuiMouseButton mouseButton) => Real.IsItemClicked(mouseButton);
        public static bool IsAnyItemActive() => Real.IsAnyItemActive();
        public static void SetItemDefaultFocus() => Real.SetItemDefaultFocus();
        public static void SetKeyboardFocusHere() => Real.SetKeyboardFocusHere();
        public static void SetKeyboardFocusHere(int offset) => Real.SetKeyboardFocusHere(offset);
        public static bool IsRectVisible(Vector2 size) => Real.IsRectVisible(P(size));
        public static bool IsRectVisible(Vector2 rectMin, Vector2 rectMax) => Real.IsRectVisible(P(rectMin), P(rectMax));

        // ── text ─────────────────────────────────────────────────────────────────────────────────────────────

        /// <param name="wrapWidth">Below zero is "don't wrap", not a width.</param>
        public static Vector2 CalcTextSize(ImU8String text, bool hideTextAfterDoubleHash = false, float wrapWidth = -1f)
            => U(Real.CalcTextSize(text, hideTextAfterDoubleHash, wrapWidth > 0f ? P(wrapWidth) : wrapWidth));
        public static float GetTextLineHeight() => U(Real.GetTextLineHeight());
        public static float GetTextLineHeightWithSpacing() => U(Real.GetTextLineHeightWithSpacing());
        public static float GetFontSize() => U(Real.GetFontSize());
        public static float GetFrameHeight() => U(Real.GetFrameHeight());
        public static ImFontPtr GetFont() => Real.GetFont();
        public static void PushFont(ImFontPtr font) => Real.PushFont(font);
        public static void PopFont() => Real.PopFont();
        public static void TextUnformatted(ImU8String text) => Real.TextUnformatted(text);
        public static void TextUnformatted(string text) => Real.TextUnformatted(IsMissingSign(text) ? " " : text);

        /// <summary>
        /// An icon whose font isn't there yet, as for a moment after the plugin starts. It would be drawn as "=", which is
        /// what the other fonts have for a sign they don't know: so it is left out until then.
        /// </summary>
        internal static unsafe bool IsMissingSign(string text) =>
            text.Length == 1 && text[0] is >= '\uE000' and <= '\uF8FF' && Real.GetFont().FindGlyphNoFallback(text[0]) == null;
        public static void TextWrapped(ImU8String text) => Real.TextWrapped(text);
        public static void TextColored(Vector4 col, ImU8String text) => Real.TextColored(col, text);
        public static void TextColored(uint col, ImU8String text) => Real.TextColored(col, text);

        // ── things to press and to type in ───────────────────────────────────────────────────────────────────

        public static bool Button(ImU8String label, Vector2 size = default) => Real.Button(label, P(size));
        public static bool InvisibleButton(ImU8String strId, Vector2 size, ImGuiButtonFlags flags = ImGuiButtonFlags.None) => Real.InvisibleButton(strId, P(size), flags);
        public static bool Selectable(ImU8String label, bool selected = false, ImGuiSelectableFlags flags = ImGuiSelectableFlags.None, Vector2 size = default) => Real.Selectable(label, selected, flags, P(size));
        public static bool Checkbox(ImU8String label, ref bool v) => Real.Checkbox(label, ref v);
        public static bool RadioButton(ImU8String label, bool active) => Real.RadioButton(label, active);
        public static bool BeginCombo(ImU8String label, ImU8String previewValue, ImGuiComboFlags flags = ImGuiComboFlags.None) => Real.BeginCombo(label, previewValue, flags);
        public static void EndCombo() => Real.EndCombo();
        public static bool Combo(ImU8String label, ref int currentItem, string[] items, int popupMaxHeightInItems = -1) => Real.Combo(label, ref currentItem, items, popupMaxHeightInItems);
        public static bool InputInt(ImU8String label, ref int data, int step = 0, int stepFast = 0, ImU8String format = default, ImGuiInputTextFlags flags = ImGuiInputTextFlags.None) => Real.InputInt(label, ref data, step, stepFast, format, flags);
        public static bool InputText(ImU8String label, ref string buf, int maxLength = 512, ImGuiInputTextFlags flags = ImGuiInputTextFlags.None) => Real.InputText(label, ref buf, maxLength, flags);
        public static bool InputTextWithHint(ImU8String label, ImU8String hint, ref string buf, int maxLength = 512, ImGuiInputTextFlags flags = ImGuiInputTextFlags.None) => Real.InputTextWithHint(label, hint, ref buf, maxLength, flags);
        public static bool InputTextMultiline(ImU8String label, ref string buf, int maxLength = 512, Vector2 size = default, ImGuiInputTextFlags flags = ImGuiInputTextFlags.None) => Real.InputTextMultiline(label, ref buf, maxLength, P(size), flags);
        public static void Image(ImTextureID userTextureId, Vector2 size) => Real.Image(userTextureId, P(size));
        public static void Image(ImTextureID userTextureId, Vector2 size, Vector2 uv0, Vector2 uv1) => Real.Image(userTextureId, P(size), uv0, uv1);
        public static void Image(ImTextureID userTextureId, Vector2 size, Vector2 uv0, Vector2 uv1, Vector4 tintCol) => Real.Image(userTextureId, P(size), uv0, uv1, tintCol);
        public static bool ImageButton(ImTextureID userTextureId, Vector2 size) => Real.ImageButton(userTextureId, P(size));

        public static void PushID(ImU8String strId) => Real.PushID(strId);
        public static void PushID(int id) => Real.PushID((nint)id);
        public static void PopID() => Real.PopID();

        // ── the mouse, the keys, the clock ───────────────────────────────────────────────────────────────────

        public static Vector2 GetMousePos() => U(Real.GetMousePos());
        public static bool IsMouseHoveringRect(Vector2 rMin, Vector2 rMax) => Real.IsMouseHoveringRect(P(rMin), P(rMax));
        public static bool IsMouseHoveringRect(Vector2 rMin, Vector2 rMax, bool clip) => Real.IsMouseHoveringRect(P(rMin), P(rMax), clip);
        public static bool IsMouseClicked(ImGuiMouseButton button) => Real.IsMouseClicked(button);
        public static bool IsMouseReleased(ImGuiMouseButton button) => Real.IsMouseReleased(button);
        public static bool IsMouseClicked(ImGuiMouseButton button, bool repeat) => Real.IsMouseClicked(button, repeat);
        public static bool IsMouseDoubleClicked(ImGuiMouseButton button) => Real.IsMouseDoubleClicked(button);
        public static bool IsMouseDown(ImGuiMouseButton button) => Real.IsMouseDown(button);
        public static void SetMouseCursor(ImGuiMouseCursor cursorType) => Real.SetMouseCursor(cursorType);
        public static bool IsKeyPressed(ImGuiKey key) => Real.IsKeyPressed(key);
        public static bool IsKeyPressed(ImGuiKey key, bool repeat) => Real.IsKeyPressed(key, repeat);
        public static string GetClipboardText() => Real.GetClipboardText();
        public static void SetClipboardText(ImU8String text) => Real.SetClipboardText(text);
        public static double GetTime() => Real.GetTime();
        public static int GetFrameCount() => Real.GetFrameCount();

        // ── colours and style ────────────────────────────────────────────────────────────────────────────────

        public static uint ColorConvertFloat4ToU32(Vector4 input) => Real.ColorConvertFloat4ToU32(input);
        public static uint GetColorU32(ImGuiCol idx) => Real.GetColorU32(idx);
        public static uint GetColorU32(Vector4 col) => Real.GetColorU32(col);
        public static uint GetColorU32(uint col) => Real.GetColorU32(col);
        public static void PushStyleColor(ImGuiCol idx, uint col) => Real.PushStyleColor(idx, col);
        public static void PushStyleColor(ImGuiCol idx, Vector4 col) => Real.PushStyleColor(idx, col);
        public static void PopStyleColor() => Real.PopStyleColor();
        public static void PopStyleColor(int count) => Real.PopStyleColor(count);

        /// <summary>The two that are not a length are how see-through something is.</summary>
        public static void PushStyleVar(ImGuiStyleVar idx, float val)
            => Real.PushStyleVar(idx, idx is ImGuiStyleVar.Alpha or ImGuiStyleVar.DisabledAlpha ? val : P(val));

        /// <summary>The ones that are not a length say where in its box a text sits, from 0 to 1.</summary>
        public static void PushStyleVar(ImGuiStyleVar idx, Vector2 val)
            => Real.PushStyleVar(idx, idx is ImGuiStyleVar.ButtonTextAlign or ImGuiStyleVar.SelectableTextAlign
                or ImGuiStyleVar.WindowTitleAlign ? val : P(val));
        public static void PopStyleVar() => Real.PopStyleVar();
        public static void PopStyleVar(int count) => Real.PopStyleVar(count);
    }

    /// <summary>The game's window, or another screen's, in the plugin's pixels.</summary>
    internal readonly struct ScaledViewport(ImGuiViewportPtr real)
    {
        public Vector2 Pos => U(real.Pos);
        public Vector2 Size => U(real.Size);
        public Vector2 WorkPos => U(real.WorkPos);
        public Vector2 WorkSize => U(real.WorkSize);
        public Vector2 GetCenter() => U(real.Pos + real.Size * 0.5f);
    }

    /// <summary>What Dear ImGui knows of this frame. Only what the plugin reads.</summary>
    internal readonly struct ScaledIO(ImGuiIOPtr real)
    {
        public float DeltaTime => real.DeltaTime;
        public Vector2 DisplaySize => U(real.DisplaySize);
        public Vector2 MouseDelta => U(real.MouseDelta);
        public float MouseWheel => real.MouseWheel; // in notches
        public bool KeyCtrl => real.KeyCtrl;
    }

    /// <summary>The style that is on right now. Only what the plugin reads.</summary>
    internal readonly struct ScaledStyle(ImGuiStylePtr real)
    {
        public float Alpha => real.Alpha;
        public Vector2 FramePadding => U(real.FramePadding);
        public Vector2 ItemSpacing => U(real.ItemSpacing);
        public float WindowRounding => U(real.WindowRounding);
        public float ScrollbarSize => U(real.ScrollbarSize);
    }

    /// <summary>
    /// A window's drawing, in the plugin's pixels. Boxes and pictures are put on whole pixels of the screen: half a
    /// pixel makes an edge soft, and at one and a half times the size half of all edges would be.
    /// </summary>
    internal readonly struct ImDrawListPtr(RealDrawList real)
    {
        public void AddRectFilled(Vector2 pMin, Vector2 pMax, uint col) => real.AddRectFilled(Px(pMin), PxMax(pMin, pMax), col);
        public void AddRectFilled(Vector2 pMin, Vector2 pMax, uint col, float rounding) => real.AddRectFilled(Px(pMin), PxMax(pMin, pMax), col, P(rounding));
        public void AddRectFilled(Vector2 pMin, Vector2 pMax, uint col, float rounding, ImDrawFlags flags) => real.AddRectFilled(Px(pMin), PxMax(pMin, pMax), col, P(rounding), flags);
        public void AddRectFilledMultiColor(Vector2 pMin, Vector2 pMax, uint colUprLeft, uint colUprRight, uint colBotRight, uint colBotLeft)
            => real.AddRectFilledMultiColor(Px(pMin), PxMax(pMin, pMax), colUprLeft, colUprRight, colBotRight, colBotLeft);

        public void AddRect(Vector2 pMin, Vector2 pMax, uint col) => real.AddRect(Px(pMin), PxMax(pMin, pMax), col);
        public void AddRect(Vector2 pMin, Vector2 pMax, uint col, float rounding) => real.AddRect(Px(pMin), PxMax(pMin, pMax), col, P(rounding));
        public void AddRect(Vector2 pMin, Vector2 pMax, uint col, float rounding, ImDrawFlags flags) => real.AddRect(Px(pMin), PxMax(pMin, pMax), col, P(rounding), flags);
        public void AddRect(Vector2 pMin, Vector2 pMax, uint col, float rounding, ImDrawFlags flags, float thickness) => real.AddRect(Px(pMin), PxMax(pMin, pMax), col, P(rounding), flags, P(thickness));

        public void AddLine(Vector2 p1, Vector2 p2, uint col) => real.AddLine(P(p1), P(p2), col);
        public void AddLine(Vector2 p1, Vector2 p2, uint col, float thickness) => real.AddLine(P(p1), P(p2), col, P(thickness));
        public void AddCircle(Vector2 center, float radius, uint col) => real.AddCircle(P(center), P(radius), col);
        public void AddCircle(Vector2 center, float radius, uint col, int numSegments) => real.AddCircle(P(center), P(radius), col, numSegments);
        public void AddCircle(Vector2 center, float radius, uint col, int numSegments, float thickness) => real.AddCircle(P(center), P(radius), col, numSegments, P(thickness));
        public void AddCircleFilled(Vector2 center, float radius, uint col) => real.AddCircleFilled(P(center), P(radius), col);
        public void AddCircleFilled(Vector2 center, float radius, uint col, int numSegments) => real.AddCircleFilled(P(center), P(radius), col, numSegments);
        public void AddTriangleFilled(Vector2 p1, Vector2 p2, Vector2 p3, uint col) => real.AddTriangleFilled(P(p1), P(p2), P(p3), col);

        public void AddText(Vector2 pos, uint col, ImU8String text) => real.AddText(P(pos), col, text);
        public void AddText(Vector2 pos, uint col, string text)
        {
            if (!ImGui.IsMissingSign(text))
                real.AddText(P(pos), col, text);
        }
        public void AddText(ImFontPtr font, float fontSize, Vector2 pos, uint col, ImU8String text, float wrapWidth = 0f) => real.AddText(font, P(fontSize), P(pos), col, text, P(wrapWidth));

        public void AddImage(ImTextureID userTextureId, Vector2 pMin, Vector2 pMax) => real.AddImage(userTextureId, Px(pMin), PxMax(pMin, pMax));
        public void AddImage(ImTextureID userTextureId, Vector2 pMin, Vector2 pMax, Vector2 uvMin, Vector2 uvMax) => real.AddImage(userTextureId, Px(pMin), PxMax(pMin, pMax), uvMin, uvMax);
        public void AddImage(ImTextureID userTextureId, Vector2 pMin, Vector2 pMax, Vector2 uvMin, Vector2 uvMax, uint col) => real.AddImage(userTextureId, Px(pMin), PxMax(pMin, pMax), uvMin, uvMax, col);
        public void AddImageRounded(ImTextureID userTextureId, Vector2 pMin, Vector2 pMax, Vector2 uvMin, Vector2 uvMax, uint col, float rounding)
            => real.AddImageRounded(userTextureId, Px(pMin), PxMax(pMin, pMax), uvMin, uvMax, col, P(rounding));
        public void AddImageRounded(ImTextureID userTextureId, Vector2 pMin, Vector2 pMax, Vector2 uvMin, Vector2 uvMax, uint col, float rounding, ImDrawFlags flags)
            => real.AddImageRounded(userTextureId, Px(pMin), PxMax(pMin, pMax), uvMin, uvMax, col, P(rounding), flags);

        public void PathArcTo(Vector2 center, float radius, float aMin, float aMax) => real.PathArcTo(P(center), P(radius), aMin, aMax);
        public void PathArcTo(Vector2 center, float radius, float aMin, float aMax, int numSegments) => real.PathArcTo(P(center), P(radius), aMin, aMax, numSegments);
        public void PathLineTo(Vector2 pos) => real.PathLineTo(P(pos));
        public void PathStroke(uint col, ImDrawFlags flags, float thickness) => real.PathStroke(col, flags, P(thickness));
        public void PathFillConvex(uint col) => real.PathFillConvex(col);

        public void PushClipRect(Vector2 clipRectMin, Vector2 clipRectMax) => real.PushClipRect(P(clipRectMin), P(clipRectMax));
        public void PushClipRect(Vector2 clipRectMin, Vector2 clipRectMax, bool intersectWithCurrentClipRect) => real.PushClipRect(P(clipRectMin), P(clipRectMax), intersectWithCurrentClipRect);
        public void PushClipRectFullScreen() => real.PushClipRectFullScreen();
        public void PopClipRect() => real.PopClipRect();

        /// <summary>How it draws: smoothed edges or not.</summary>
        public ref ImDrawListFlags Flags => ref real.Flags;

        /// <summary>What has been drawn so far, as it goes to the screen: THESE ARE THE SCREEN'S PIXELS, not the plugin's.</summary>
        public ref ImVector<ImDrawVert> VtxBuffer => ref real.VtxBuffer;

        public void ChannelsSplit(int count) => real.ChannelsSplit(count);
        public void ChannelsSetCurrent(int n) => real.ChannelsSetCurrent(n);
        public void ChannelsMerge() => real.ChannelsMerge();
    }
}
