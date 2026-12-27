using System;
using System.Numerics;
using Real = Dalamud.Bindings.ImGui.ImGui;

namespace PfPresets
{
    /// <summary>
    /// How much bigger than its own pixels the plugin is drawn.
    ///
    /// THE LAYOUT IS WRITTEN IN ITS OWN PIXELS, at the size it has with Dalamud's "Global UI scale" at 1. Dalamud
    /// makes every plugin's text bigger by that setting and nothing else, so at 1.5 the words were half as big again
    /// and the window, the rows, the icons and the switches were not: labels were cut and buttons ran over. The
    /// layout code does not know about any of this. <see cref="ImGui"/> in this namespace stands between it and
    /// Dear ImGui and multiplies every position and size by <see cref="S"/> on the way in, and divides on the way out.
    ///
    /// At 1 nothing is touched: every number goes through as it is.
    /// </summary>
    internal static class UiScale
    {
        /// <summary>The plugin's pixels to the screen's.</summary>
        public static float S { get; private set; } = 1f;

        /// <summary>
        /// What a font's size is multiplied with when it is built. Dalamud makes it bigger by its own scale after
        /// that, so this is 1 unless the window had to stay smaller than that scale to fit the game's window.
        /// </summary>
        public static float FontRatio { get; private set; } = 1f;

        /// <summary>Once a frame, before anything is drawn.</summary>
        /// <param name="device">The main window's size in the plugin's pixels.</param>
        /// <returns>True when the fonts have to be built again.</returns>
        public static bool Update(Vector2 device)
        {
            float global = Real.GetIO().FontGlobalScale;
            if (!(global > 0.1f) || float.IsInfinity(global)) global = 1f;

            float s = global;
            if (global > 1f)
            {
                // Never bigger than fits: a window taller than the game cannot be reached at its lower end. In steps,
                // so that a game window being resized does not build the fonts anew every frame.
                var view = Real.GetMainViewport().WorkSize;
                float fit = MathF.Min(view.X / device.X, view.Y / device.Y);
                fit = MathF.Floor(fit * 20f) / 20f;
                s = MathF.Max(1f, MathF.Min(global, fit));
            }

            float ratio = s / global;
            bool changed = MathF.Abs(ratio - FontRatio) > 0.001f;
            S = s;
            FontRatio = ratio;
            return changed;
        }

        // ── the plugin's pixels to the screen's ──────────────────────────────────────────────────────────────

        public static float P(float v) => S == 1f ? v : v * S;
        public static Vector2 P(Vector2 v) => S == 1f ? v : v * S;

        /// <summary>A size that may also be "as much as there is": that stays what it is.</summary>
        public static float PMax(float v) => S == 1f || v >= 1e30f ? v : v * S;
        public static Vector2 PMax(Vector2 v) => new(PMax(v.X), PMax(v.Y));

        /// <summary>A corner of something with straight edges, on a whole pixel, or its edge is a blur.</summary>
        public static Vector2 Px(Vector2 v) => S == 1f ? v : new Vector2(Whole(v.X * S), Whole(v.Y * S));

        /// <summary>
        /// The far corner of a box that begins at <paramref name="min"/>. A hairline is as thick wherever it is; anything
        /// bigger ends where the next thing begins.
        /// </summary>
        public static Vector2 PxMax(Vector2 min, Vector2 max)
        {
            if (S == 1f) return max;
            var from = Px(min);
            return new Vector2(Far(min.X, max.X, from.X), Far(min.Y, max.Y, from.Y));
        }

        private static float Far(float min, float max, float from)
        {
            float size = max - min;
            if (size > 0f && size <= 2f) return from + MathF.Max(1f, Whole(size * S));
            float far = Whole(max * S);
            return size > 0f && far <= from ? from + 1f : far;
        }

        private static float Whole(float v) => MathF.Round(v, MidpointRounding.AwayFromZero);

        // ── and back ─────────────────────────────────────────────────────────────────────────────────────────

        public static float U(float v) => S == 1f ? v : v / S;
        public static Vector2 U(Vector2 v) => S == 1f ? v : v / S;
    }
}
