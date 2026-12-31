#if PFP_RATINGS
using System.Numerics;
using Dalamud.Bindings.ImGui;

namespace PfPresets
{
    /// <summary>
    /// Holmgang on yourself, shown and asked: two short films, a line under each, and Accept or Decline where the other steps have
    /// Next. The words are Maro's (2026-12-31).
    /// </summary>
    public partial class PluginUI
    {
        /// <summary>A film is one picture with its frames in rows, from the game itself and without anybody's name in it.</summary>
        private const int FilmColumns = 8, FilmRows = 8;
        private const float FilmRate = 20f;

        private void AnswerHolmgang(bool accept)
        {
            if (onbPreview == null)
            {
                config.HolmgangOnSelf = accept;
                config.Save();
            }
            StepOnboarding(1);
        }

        private void DrawOnbHolmgang(ImDrawListPtr dl, Vector2 box)
        {
            float y = box.Y + OnbStepLabel(dl, box) + 10f;
            using (OnbTitle.Push())
            {
                OnbText(dl, new Vector2(box.X, y), Ink, "Holmgang");
                y += ImGui.GetTextLineHeight() * 1.12f + 18f;
            }
            const float gap = 20f;
            float wide = System.MathF.Floor((OnbContentW - gap) * 0.5f), high = System.MathF.Round(wide * 9f / 16f);
            (string Film, string Says)[] films =
            {
                ("holmgang-attach", "Holmgang doesn't attach to enemies"),
                ("holmgang-range", "Holmgang works despite your target's range"),
            };
            for (int i = 0; i < films.Length; i++)
            {
                Vector2 min = OnbSnap(new Vector2(box.X + i * (wide + gap), y)), max = min + new Vector2(wide, high);
                DrawFilm(dl, films[i].Film, min, max);
                using (OnbBodyBold.Push())
                    OnbText(dl, new Vector2(min.X + (wide - ImGui.CalcTextSize(films[i].Says).X) * 0.5f, max.Y + 14f), Ink, films[i].Says);
            }
        }

        private void DrawFilm(ImDrawListPtr dl, string name, Vector2 min, Vector2 max)
        {
            const float round = 14f;
            if (EmbeddedTexture($"PfPresets.Data.Icons.films.{name}.jpg") is { } film)
            {
                int frame = Motion.Reduced ? FilmColumns * FilmRows / 2 : (int)(ImGui.GetTime() * FilmRate) % (FilmColumns * FilmRows);
                var part = new Vector2(1f / FilmColumns, 1f / FilmRows);
                Vector2 from = part * new Vector2(frame % FilmColumns, frame / FilmColumns);
                dl.AddImageRounded(film.Handle, min, max, from, from + part, 0xFFFFFFFF, round);
            }
            else
                dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(Field), round);
            dl.AddRect(min, max, ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.12f)), round);
        }
    }
}
#endif
