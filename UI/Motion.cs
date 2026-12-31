using System;
using System.Collections.Generic;
using System.Linq;
using System.Numerics;
using System.Runtime.InteropServices;
using Dalamud.Bindings.ImGui;

namespace PfPresets
{
    /// <summary>
    /// How things move. Everything that does goes through here, so that all of it moves alike and Dalamud's "Reduce motion"
    /// stops all of it.
    ///
    /// What moves is only how a control is drawn: where it can be pressed stays where it was laid out. So the helpers take what
    /// is drawn already, from <see cref="Mark"/> on, and move, turn, shrink or fade that.
    /// </summary>
    internal static class Motion
    {
        private struct Held
        {
            public Spring Value;
            public int Seen; // the frame
            public int State;
        }

        private static readonly Dictionary<(uint Id, int Part), Held> held = new();

        private static bool reduced;

        /// <summary>Dalamud's "Reduce motion" is on: things are where they go at once, and nothing leans or tilts.</summary>
        public static bool Reduced => reduced;

        /// <summary>1 is as it should be. Set to less by hand, to look at how something moves.</summary>
        private static float pace = 1f;

        /// <summary>Once a frame, before anything is drawn.</summary>
        public static void Frame(bool reduce)
        {
            reduced = reduce;
            if (held.Count < 2000)
                return;
            int old = ImGui.GetFrameCount() - 300;
            foreach (var key in held.Where(h => h.Value.Seen < old).Select(h => h.Key).ToList())
                held.Remove(key);
        }

        // ── Numbers ───────────────────────────────────────────────

        /// <summary>How much time this frame is, for what moves. After a long one it goes on from where it was.</summary>
        public static float Seconds => MathF.Min(0.1f, ImGui.GetIO().DeltaTime) * pace;

        /// <summary>
        /// Where this number is on its way to <paramref name="target"/>. One that wasn't on screen a moment ago is there
        /// already, or begins at <paramref name="from"/>: a list that is scrolled must not have all its switches slide.
        /// </summary>
        public static float To(uint id, int part, float target, float stiffness = 380f, float damping = 30f, float? from = null, float rest = 0.002f)
        {
            int now = ImGui.GetFrameCount();
            ref Held h = ref CollectionsMarshal.GetValueRefOrAddDefault(held, (id, part), out bool there);
            if (!there || now - h.Seen > 2)
                h.Value = new Spring { At = from ?? target };
            if (reduced)
                h.Value = new Spring { At = target };
            else if (h.Seen != now)
                h.Value.Step(target, Seconds, stiffness, damping, rest);
            h.Seen = now;
            return h.Value.At;
        }

        /// <summary>
        /// Both ends of something that slides to another place. The end in front is quicker than the one behind, which stretches
        /// it on the way: a switch's knob, the pill behind the chosen tab. Never to more than about two of it, however far it goes.
        /// </summary>
        public static (float Low, float High) Glide(uint id, float low, float high)
        {
            const float quick = 900f, quickDamping = 44f, slow = 220f, slowDamping = 25f;
            held.TryGetValue((id, 101), out Held a);
            held.TryGetValue((id, 102), out Held b);
            bool up = low + high >= a.Value.At + b.Value.At;
            // Or the size it had, when it goes from a wide one to a narrow one.
            float most = MathF.Max((high - low) * 1.8f, b.Value.At - a.Value.At);
            float from = To(id, 101, low, up ? slow : quick, up ? slowDamping : quickDamping, rest: 0.05f);
            float to = To(id, 102, high, up ? quick : slow, up ? quickDamping : slowDamping, rest: 0.05f);
            if (to - from > most)
            {
                // The one behind is pulled along, so that it goes on from there.
                ref Held behind = ref CollectionsMarshal.GetValueRefOrNullRef(held, (id, up ? 101 : 102));
                behind.Value.At = up ? from = to - most : to = from + most;
            }
            return (from, to);
        }

        /// <summary>A size that jumps when something becomes something else, and settles at 1.</summary>
        public static float Pop(uint id, int state, float from = 0.55f)
        {
            ref Held h = ref CollectionsMarshal.GetValueRefOrAddDefault(held, (id, 103), out bool there);
            if (there && h.State != state)
                h.Value = new Spring { At = from };
            h.State = state;
            return To(id, 103, 1f, 420f, 20f);
        }

        // ── What is drawn ─────────────────────────────────────────

        /// <summary>From here on. What is drawn after it is what the others here change.</summary>
        public static int Mark(ImDrawListPtr dl) => dl.VtxBuffer.Size;

        /// <param name="turn">In radians, clockwise.</param>
        public static unsafe void Shape(ImDrawListPtr dl, int from, Vector2 pivot, float scale = 1f, float alpha = 1f, Vector2 move = default, float turn = 0f)
        {
            if (scale == 1f && alpha >= 1f && move == default && turn == 0f)
                return;

            // What is drawn is in the screen's pixels already.
            pivot = UiScale.P(pivot);
            move = UiScale.P(move);
            alpha = Math.Clamp(alpha, 0f, 1f);
            float cos = MathF.Cos(turn) * scale, sin = MathF.Sin(turn) * scale;
            var all = dl.VtxBuffer;
            var data = (ImDrawVert*)all.Data;
            for (int i = from; i < all.Size; i++)
            {
                Vector2 at = data[i].Pos - pivot;
                data[i].Pos = pivot + move + new Vector2(at.X * cos - at.Y * sin, at.X * sin + at.Y * cos);
                uint colour = data[i].Col;
                data[i].Col = (colour & 0x00FFFFFF) | ((uint)((colour >> 24) * alpha) << 24);
            }
        }

        private static (Vector2 Pivot, float Scale, Vector2 Move) pressed;

        /// <summary>
        /// A button under the finger: it gives a little. One that <paramref name="leans"/> also comes towards the pointer, its
        /// words a bit further than itself. That is for the one thing to press on a page, not for all.
        /// </summary>
        /// <param name="words">Where its label begins, see <see cref="Mark"/>.</param>
        public static void Press(ImDrawListPtr dl, uint id, int from, int words, Vector2 min, Vector2 size, bool down, bool leans)
        {
            float press = To(id, 104, down ? 1f : 0f, 900f, 42f);
            Vector2 centre = min + size * 0.5f, move = default;
            if (leans && !reduced)
            {
                const float reach = 22f;
                Vector2 half = size * 0.5f + new Vector2(reach), off = ImGui.GetMousePos() - centre, want = default;
                if (MathF.Abs(off.X) < half.X && MathF.Abs(off.Y) < half.Y && ImGui.IsWindowHovered(ImGuiHoveredFlags.AllowWhenBlockedByActiveItem))
                    want = off / half * new Vector2(5f, 4f);
                // It comes to rest on whole pixels of the screen, and so does the half that its words go further, or they would be
                // soft for as long as the pointer is there.
                want = new Vector2(MathF.Round(want.X * UiScale.S * 0.5f), MathF.Round(want.Y * UiScale.S * 0.5f)) * 2f / UiScale.S;
                move = new Vector2(To(id, 105, want.X, 260f, 19f, rest: 0.05f), To(id, 106, want.Y, 260f, 19f, rest: 0.05f));
            }
            float scale = press == 0f || reduced ? 1f : 1f - press * MathF.Min(0.035f, 6f / MathF.Max(1f, size.X));
            pressed = (centre, scale, move);
            Shape(dl, from, centre, scale, move: move);
            if (words > from)
                Shape(dl, words, centre, move: move * 0.5f);
        }

        /// <summary>For what is drawn onto the button of the last <see cref="Press"/>.</summary>
        public static void Follow(ImDrawListPtr dl, int from) => Shape(dl, from, pressed.Pivot, pressed.Scale, move: pressed.Move);

        // ── While it loads ────────────────────────────────────────

        /// <summary>Where something will be: a grey shape, and one light that runs through all of them together.</summary>
        public static void Bone(ImDrawListPtr dl, Vector2 min, Vector2 size, float radius)
        {
            uint light = ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.07f)), none = 0x00FFFFFF;
            dl.AddRectFilled(min, min + size, ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.06f)), radius);
            if (reduced)
                return;
            const float band = 110f;
            float left = ImGui.GetWindowPos().X - band, way = ImGui.GetWindowWidth() + band * 2f;
            float at = left + (float)(ImGui.GetTime() * pace % 1.5 / 1.5) * way;
            // Not into the corners: the light has none.
            Vector2 a = min + new Vector2(MathF.Min(radius, size.X * 0.5f), 0f), b = min + size - new Vector2(MathF.Min(radius, size.X * 0.5f), 0f);
            if (at + band < a.X || at - band > b.X)
                return;
            dl.PushClipRect(a, b, true);
            dl.AddRectFilledMultiColor(new Vector2(at - band, a.Y), new Vector2(at, b.Y), none, light, light, none);
            dl.AddRectFilledMultiColor(new Vector2(at, a.Y), new Vector2(at + band, b.Y), light, none, none, light);
            dl.PopClipRect();
        }

        // ── A heart ───────────────────────────────────────────────

        /// <summary>A heart that fills like a glass, with a wave on it. Its font has to be on.</summary>
        public static void Heart(ImDrawListPtr dl, uint id, string glyph, Vector2 at, bool full, Vector4 empty, Vector4 filled)
        {
            Vector2 size = ImGui.CalcTextSize(glyph);
            float level = Math.Clamp(To(id, 107, full ? 1f : 0f, 70f, 14f), 0f, 1f);
            int from = Mark(dl);
            dl.AddText(at, ImGui.ColorConvertFloat4ToU32(level >= 1f ? filled : empty), glyph);
            if (level is > 0f and < 1f)
            {
                const int slices = 8;
                float wide = size.X / slices, time = (float)ImGui.GetTime() * pace * 11f, high = size.Y * 0.16f * MathF.Sin(level * MathF.PI);
                for (int i = 0; i < slices; i++)
                {
                    float top = at.Y + size.Y * (1f - level) + high * MathF.Sin(time + i * 0.75f);
                    dl.PushClipRect(new Vector2(at.X + i * wide, top), new Vector2(at.X + (i + 1) * wide, at.Y + size.Y), true);
                    dl.AddText(at, ImGui.ColorConvertFloat4ToU32(filled), glyph);
                    dl.PopClipRect();
                }
            }
            Shape(dl, from, at + size * 0.5f, Pop(id, full ? 1 : 0, 0.8f));
        }
    }
}
