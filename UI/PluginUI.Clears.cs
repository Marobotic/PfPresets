#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using Dalamud.Interface.ManagedFontAtlas;
using Dalamud.Interface.Textures.TextureWraps;

namespace PfPresets
{
    /// <summary>
    /// The clears half of the profile card: what somebody has killed, section by section, with the
    /// parse they earned doing it.
    ///
    /// This panel shows clears and nothing else. A section appears once there is one in it, and
    /// inside that section only the fights they have actually cleared get a pill - the others are
    /// not dimmed, they are absent.
    ///
    /// That is the whole editorial rule, and it follows from what the data can support. A pill for
    /// a fight with no clear on record would be making a claim this cannot back: there is no
    /// Lodestone achievement and no logged kill, but people clear without logging and people hide
    /// their profiles, so "no record" is not "hasn't done it". A row of crosses beside somebody's
    /// name states the opposite in the plainest possible visual language. The "5 / 7" beside the
    /// heading carries the shape of what is missing without asserting anything about it.
    /// </summary>
    public partial class PluginUI
    {
        // Parse colours come from ParseColor in PluginUI.PartyPanel.cs - FFLogs' own bracket
        // colours, already the plugin's one parse scale. A second scale here, however carefully
        // tuned for a small chip, would mean the same parse looking like two different parses
        // depending on which panel you read it in.

        /// <summary>
        /// The fight's own totem, for an Ultimate.
        ///
        /// Named by the roster's slug, so an eighth Ultimate needs a file dropped in and nothing
        /// else - the roster already produces the slug, and a missing image falls back to the glyph
        /// below rather than to a gap.
        ///
        /// Only Ultimates have one. Savage and the trials keep their glyph: there is no per-fight
        /// mark for them that anybody would recognise, and inventing one would be decoration.
        /// </summary>
        private IDalamudTextureWrap? FightTotem(string sectionKey, string slug, float height)
            => sectionKey switch
            {
                "ultimate" => SmallTexture($"PfPresets.Data.Icons.totems.{slug}.png", height),
                // A boss's own picture. One that came out after this was built has the glyph below.
                _ => SmallTexture($"PfPresets.Data.Icons.bosses.{slug}.jpg", height),
            };

        /// <summary>
        /// The mark on a cleared pill, by section - and the fallback for an Ultimate whose totem
        /// has not decoded yet or was never added.
        /// </summary>
        private static FontAwesomeIcon SectionIcon(string key) => key switch
        {
            "ultimate" => FontAwesomeIcon.Crown,
            "savage" => FontAwesomeIcon.Book,
            "extreme" => FontAwesomeIcon.Bolt,
            _ => FontAwesomeIcon.Ghost,
        };

        // ── Geometry ──────────────────────────────────────────────

        private const float PillPadX = 7f;
        private const float PillPadY = 4f;
        private const float PillGap = 6f;

        /// <summary>
        /// What somebody has cleared, a line for each kind of fight, and at the right end of the first when that was read.
        /// A kind they have no clear of on record isn't mentioned.
        /// </summary>
        /// <param name="beside">The pills beside their heading, and not under it.</param>
        private void DrawClears(CharacterIdentity who, ClearsResponse? clears, float width, bool beside)
        {
            const float line = 28f, headings = 128f;
            var dl = ImGui.GetWindowDrawList();
            Vector2 at = ImGui.GetCursorScreenPos();
            float edge = DrawClearsRefresh(who, clears, at.X + width, at.Y, line), y = at.Y;
            var shown = clears is { Fetched: true } ? clears.Sections.FindAll(s => s.Cleared > 0) : new List<ClearsSection>();
            void Text(IFontHandle font, string text, Vector4 colour, float x)
            {
                using (font.Push())
                    dl.AddText(new Vector2(x, y + (line - ImGui.GetTextLineHeight()) * 0.5f), ImGui.ColorConvertFloat4ToU32(colour), text);
            }

            if (shown.Count == 0)
            {
                // Said as what is known, and not as what they haven't done.
                bool fetched = clears is { Fetched: true };
                string none = !fetched ? "Clears" : clears!.Status switch
                {
                    "hidden" => "Their logs are hidden",
                    "notfound" => "Not found on either site",
                    _ => "No high-end clears on record",
                };
                Text(UiNameFont, Fit(none, edge - at.X - 12f), fetched ? Dim : White, at.X);
                y += line;
            }
            // Every line of pills begins at the same place.
            float widest = headings;
            using (UiNameFont.Push())
                foreach (ClearsSection s in shown)
                    widest = MathF.Max(widest, ImGui.CalcTextSize(s.Label).X + 64f);
            ImGui.PushStyleVar(ImGuiStyleVar.ItemSpacing, new Vector2(PillGap, PillGap));
            for (int i = 0; i < shown.Count; i++)
            {
                ClearsSection section = shown[i];
                float name;
                using (UiNameFont.Push())
                    name = ImGui.CalcTextSize(section.Label).X;
                Text(UiNameFont, section.Label, White, at.X);
                Text(UiPlainFont, $"{section.Cleared} of {section.Total}", Dim, at.X + name + 8f);
                float from = beside ? at.X + widest : at.X;
                ImGui.SetCursorScreenPos(new Vector2(from, beside ? y + 1f : y + line + 4f));
                DrawPillRow(section, (beside && i == 0 ? edge - 16f : at.X + width) - from);
                y = MathF.Max(y + line, ImGui.GetCursorScreenPos().Y - PillGap) + (i < shown.Count - 1 ? 10f : 0f);
            }
            ImGui.PopStyleVar();
            ImGui.SetCursorScreenPos(new Vector2(at.X, y));
        }

        /// <summary>
        /// The pills, wrapped by hand.
        ///
        /// ImGui has no flow layout, and the widths here are not uniform - "UCOB" and "Red Hot /
        /// Deep Blue" are the same kind of thing at four times the size - so each pill is measured
        /// before it is placed and the row is broken when the next one would overhang. Laying them
        /// out on a fixed grid instead would size every column to the widest label on the card,
        /// which on a card containing "Red Hot / Deep Blue" is most of the card.
        /// </summary>
        private void DrawPillRow(ClearsSection section, float width)
        {
            float startX = ImGui.GetCursorPosX();
            float used = 0f;
            bool first = true;

            foreach (var fight in section.Fights)
            {
                // Clears only. A fight with no clear on record is left out entirely rather than
                // drawn dim - see the note at the top of this file.
                if (!fight.Cleared)
                    continue;

                float pillWidth = MeasurePill(section.Key, fight);

                if (!first && used + PillGap + pillWidth > width)
                {
                    // New row.
                    used = 0f;
                    ImGui.SetCursorPosX(startX);
                }
                else if (!first)
                {
                    ImGui.SameLine(0, PillGap);
                    used += PillGap;
                }

                DrawPill(section.Key, fight, pillWidth);
                used += pillWidth;
                first = false;
            }
        }

        /// <summary>Width of a pill, measured the same way it is drawn - one function so the two
        /// cannot disagree and leave a row overhanging the card.
        ///
        /// THE PILLS CARRY THE ROW SIZE, NOT THE CAPTION SIZE. They were set at caption, matching
        /// the heading above them, which made the fight names the smallest text on the profile -
        /// and they are its content, not its labelling. The totem or glyph at the head of each pill
        /// is measured from the line height, so it grows with them and nothing else has to change.
        /// </summary>
        private float MeasurePill(string sectionKey, ClearedFight fight)
        {
            float w = PillPadX * 2f;

            using (UiPillFont.Push())
            {
                w += MarkWidth(sectionKey, fight, ImGui.GetTextLineHeight()) + 5f;
                w += ImGui.CalcTextSize(fight.Label).X;

                if (fight.HasParse)
                    w += 5f + ImGui.CalcTextSize(ParseLabel(fight.Percentile)).X;
            }

            return w;
        }

        /// <summary>
        /// How wide the mark at the head of a pill is.
        ///
        /// A totem keeps its aspect ratio at the pill's own height rather than being squared off:
        /// they are drawn objects, and squashing them to a glyph's proportions is both uglier and
        /// smaller than the space allows. Called by the measure and the draw so the two agree.
        /// </summary>
        private float MarkWidth(string sectionKey, ClearedFight fight, float lineHeight)
        {
            var totem = FightTotem(sectionKey, fight.Slug, TotemHeight(lineHeight));
            if (totem == null || totem.Height <= 0)
                return IconWidth();

            return MathF.Round(TotemHeight(lineHeight) * totem.Width / totem.Height);
        }

        /// <summary>The totem fills the pill's height less a hair of margin.</summary>
        private static float TotemHeight(float lineHeight) => lineHeight + 4f;

        private float IconWidth()
        {
            using (pluginInterface.UiBuilder.IconFontHandle.Push())
                return ImGui.CalcTextSize(FontAwesomeIcon.Crown.ToIconString()).X;
        }

        /// <summary>
        /// The pill for a clear nobody logged.
        ///
        /// A shade below the lowest bracket and flatter than it - the grey of a sub-25 parse still
        /// carries a little blue, because it is a bracket and belongs to the scale. This carries
        /// none, because "no log" is not a bad parse; it is the absence of one, and it should read
        /// as the row being quiet rather than as a seventh colour in the run.
        ///
        /// It was white, which put the one pill with nothing to say at the top of the page's
        /// contrast order.
        /// </summary>
        private static readonly Vector4 NoParseFill = ColorFromHex("#2b2e34");

        /// <summary>"98%", and "100%" without a decimal point that would only ever read as noise.</summary>
        private static string ParseLabel(double percentile) => $"{Math.Floor(percentile):0}%";

        private void DrawPill(string sectionKey, ClearedFight fight, float pillWidth)
        {
            var dl = ImGui.GetWindowDrawList();
            Vector2 pos = ImGui.GetCursorScreenPos();

            float lineH;
            using (UiPillFont.Push())
                lineH = ImGui.GetTextLineHeight();

            float height = lineH + PillPadY * 2f;

            ImGui.InvisibleButton($"##pill{sectionKey}{fight.Slug}", new Vector2(pillWidth, height));
            bool hovered = ImGui.IsItemHovered();

            var max = new Vector2(pos.X + pillWidth, pos.Y + height);

            // THE PILL IS THE PARSE. A clear with a log carries its bracket's colour as the whole
            // fill; a clear with no log carries a neutral one. Only cleared fights reach this - see
            // DrawPillRow - so there is no "absent" state to design around, and the two states left
            // say the only thing that separates them: whether anybody logged it.
            //
            // A real pill, rounded to half its height. It was a square-cornered box called a pill.
            Vector4 fill = fight.HasParse ? ParseColor(fight.Percentile) : NoParseFill;
            Vector4 onFill = ReadableOn(fill);
            float corner = height * 0.5f;

            if (hovered)
                fill = Lighten(fill, 0.12f);

            dl.AddRectFilled(pos, max, ImGui.ColorConvertFloat4ToU32(fill), corner);

            float x = pos.X + PillPadX;
            float iconW = MarkWidth(sectionKey, fight, lineH);
            var totem = FightTotem(sectionKey, fight.Slug, TotemHeight(lineH));

            if (totem != null)
            {
                float th = TotemHeight(lineH);
                var topLeft = new Vector2(x, pos.Y + (height - th) * 0.5f);
                Vector2 corner2 = new Vector2(topLeft.X + iconW, topLeft.Y + th);
                if (sectionKey == "ultimate")
                    dl.AddImage(totem.Handle, topLeft, corner2);
                else
                    dl.AddImageRounded(totem.Handle, topLeft, corner2, Vector2.Zero, Vector2.One, 0xFFFFFFFF, th * 0.5f);
            }
            else
            {
                using (pluginInterface.UiBuilder.IconFontHandle.Push())
                {
                    string glyph = SectionIcon(sectionKey).ToIconString();
                    Vector2 gs = ImGui.CalcTextSize(glyph);

                    // The glyph takes the parse's colour when there is one, so a pill reads as its
                    // bracket at a glance and the number is confirmation rather than the only
                    // signal. A totem is left alone - it is artwork, and tinting it would only
                    // muddy something already recognisable.
                    dl.AddText(new Vector2(x + (iconW - gs.X) * 0.5f, pos.Y + (height - gs.Y) * 0.5f),
                        ImGui.ColorConvertFloat4ToU32(onFill), glyph);
                }
            }

            x += iconW + 5f;

            using (UiPillFont.Push())
            {
                dl.AddText(new Vector2(x, pos.Y + PillPadY),
                    ImGui.ColorConvertFloat4ToU32(onFill), fight.Label);

                if (fight.HasParse)
                {
                    x += ImGui.CalcTextSize(fight.Label).X + 5f;

                    string parse = ParseLabel(fight.Percentile);

                    // No chip behind it any more. The number used to sit on its own dark ground
                    // because the parse colour had to be legible against a neutral pill - now the
                    // pill IS the colour, and a second surface inside it would be one more edge
                    // saying nothing. It is set at three-quarter strength so the fight's name
                    // stays the first thing read.
                    dl.AddText(new Vector2(x, pos.Y + PillPadY),
                        ImGui.ColorConvertFloat4ToU32(onFill with { W = 0.75f }), parse);
                }
            }

            if (hovered)
                PaddedTooltip(PillTooltip(fight));
        }

        /// <summary>
        /// What a pill knows, in full.
        ///
        /// Every line is hedged the way the data is: a clear with no kills is somebody who never
        /// uploaded a log, which is normal and is said so, and a clear with no parse is not a bad
        /// parse. There is no wording for an uncleared fight because there is no pill for one.
        /// </summary>
        private static string PillTooltip(ClearedFight fight)
        {
            string what = string.IsNullOrWhiteSpace(fight.Duty) ? fight.Label : fight.Duty;

            var lines = new List<string> { what };

            if (fight.ClearedAt is { } when)
                lines.Add($"Cleared {Ago(when)}");

            if (fight.Kills > 0)
                lines.Add(fight.Kills == 1 ? "1 kill logged" : $"{fight.Kills} kills logged");
            else
                lines.Add("Cleared, but never logged - so no parse.");

            if (fight.HasParse)
                lines.Add($"Best parse {fight.Percentile:0.#}% on the current listing");

            return string.Join("\n", lines);
        }

        /// <summary>
        /// When the clears were last read, and the button that reads them again. Looking at a stranger's profile there is no
        /// other way to know whether tonight's clear is in it.
        /// </summary>
        /// <returns>Where it begins.</returns>
        private void UpdateProfile(CharacterIdentity who)
        {
            if (Ratings != null && Ratings.ClearsRefreshWait(who) <= TimeSpan.Zero)
                Ratings.RequestClears(who, Worlds?.GetFfLogsRegion(who.World));
            Stats?.Request(who);
        }

        private float DrawClearsRefresh(CharacterIdentity who, ClearsResponse? clears, float right, float y, float line)
        {
            const float buttonSize = 26f;
            // One button for what our server keeps of somebody: their clears and their latest raids.
            bool pending = (Ratings?.ClearsPending(who) ?? false) || (Stats?.Pending(who) ?? false);
            TimeSpan clearsWait = Ratings?.ClearsRefreshWait(who) ?? TimeSpan.Zero, statsWait = Stats?.Wait(who) ?? TimeSpan.MaxValue;
            TimeSpan cooling = clearsWait < statsWait ? clearsWait : statsWait;

            string note = Stats?.Busy(who) == true ? "FFLogs is busy, try again in an hour" : Ratings?.ClearsNote ?? string.Empty;
            bool fetched = clears is { Fetched: true };
            TimeSpan? age = Stats?.Age(who) is { } its && (!fetched || its < clears!.Age) ? its : fetched ? clears!.Age : null;

            string status = note.Length > 0
                ? note
                : pending
                    ? "Reading their logs..."
                    : age is { } old ? old < TimeSpan.FromMinutes(1) ? "Just now" : $"{ShortAge(old)} ago" : "Not fetched yet";

            float left;
            using (UiCaptionFont.Push())
            {
                status = Fit(status, 200f);
                left = right - buttonSize - 10f - ImGui.CalcTextSize(status).X;
                ImGui.GetWindowDrawList().AddText(new Vector2(left, y + (line - ImGui.GetTextLineHeight()) * 0.5f),
                    ImGui.ColorConvertFloat4ToU32(note.Length > 0 ? AccentYellow : Faint), status);
            }
            ImGui.SetCursorScreenPos(new Vector2(right - buttonSize, y + (line - buttonSize) * 0.5f));

            // The whole-client budget, shown as a disabled button rather than enforced as a refusal
            // after the press. A control that looks available and then declines teaches people to
            // press it again, which is the behaviour this limit exists to stop.
            TimeSpan budget = Ratings?.ClearsBudgetWait() ?? TimeSpan.Zero;

            bool blocked = pending || cooling > TimeSpan.Zero || budget > TimeSpan.Zero;

            if (DrawIconButton($"##clears{who.Key}", buttonSize, FontAwesomeIcon.Redo, blocked)
                && !blocked)
            {
                UpdateProfile(who);
            }

            if (ImGui.IsItemHovered())
            {
                PaddedTooltip(pending
                    ? "They're on the queue. This can take a minute."
                    : budget > TimeSpan.Zero
                        ? $"That's a lot of lookups - available again in {ShortWait(budget)}.\n\n"
                          + "Ten every five minutes, across everyone you look up."
                        : cooling > TimeSpan.Zero
                            ? $"Checked recently - can be read again in {ShortWait(cooling)}.\n\n"
                              + "What was read is saved: everyone sees the same."
                            : "Update their clears and latest raids from FFLogs and Tomestone.\n\n"
                              + "Sends their name to both sites. What is read is saved\nfor everyone, and can be updated once an hour.");
            }
            return left;
        }

        /// <summary>
        /// A small square button with a glyph in it, drawn by hand.
        ///
        /// Not DrawPrimaryButton at a small size: that one is a full-height accent slab, and an
        /// accent slab in the corner of a card would be the loudest thing on it. This is the card's
        /// own furniture - a field-coloured square that takes the accent only on hover.
        /// </summary>
        private bool DrawIconButton(string id, float size, FontAwesomeIcon icon, bool disabled)
        {
            var dl = ImGui.GetWindowDrawList();
            Vector2 pos = ImGui.GetCursorScreenPos();

            ImGui.InvisibleButton(id, new Vector2(size, size));
            bool hovered = ImGui.IsItemHovered() && !disabled;
            bool clicked = ImGui.IsItemClicked() && !disabled;

            // THE SAME LIFT THE SITE MARKS HAVE, from the same easing. This button sits on the same
            // card as those three and does the same kind of thing - a small square you press - so
            // one of them rising under the cursor while the other only changed colour read as two
            // different classes of control.
            float t = HoverLift(id, hovered);
            pos = new Vector2(pos.X, pos.Y - 2f * t);
            var max = new Vector2(pos.X + size, pos.Y + size);

            // The same corner as the site marks beside it, worked out the same way - a share of
            // the side rather than a fixed number, so the two stay in proportion at any size.
            float corner = size * 0.28f;

            dl.AddRectFilled(pos, max, ImGui.ColorConvertFloat4ToU32(hovered ? Raised : Field), corner);

            if (t > 0f)
                dl.AddRect(new Vector2(pos.X - 1f, pos.Y - 1f), new Vector2(max.X + 1f, max.Y + 1f),
                    ImGui.ColorConvertFloat4ToU32(Accent with { W = 0.25f * t }),
                    corner + 1f, ImDrawFlags.None, 1f);

            dl.AddRect(pos, max, ImGui.ColorConvertFloat4ToU32(hovered ? Accent : RuleHair),
                corner, ImDrawFlags.None, 1f);

            var tint = disabled ? Faint with { W = 0.45f } : hovered ? Accent : Dim;

            // Centred on the glyph's ink, not its line box: a FontAwesome glyph does not fill its
            // em, so centring the box leaves the mark visibly low and to one side.
            using (pluginInterface.UiBuilder.IconFontHandle.Push())
                DrawTextCentredOnInk(icon.ToIconString(),
                    new Vector2(pos.X + size * 0.5f, pos.Y + size * 0.5f), tint);

            return clicked;
        }

        /// <summary>"3m", "2h", "6d" - an age at a glance, in the width a footer has for it.</summary>
        private static string ShortAge(TimeSpan age)
        {
            if (age.TotalMinutes < 1) return "just now";
            if (age.TotalHours < 1) return $"{(int)age.TotalMinutes}m";
            if (age.TotalDays < 1) return $"{(int)age.TotalHours}h";
            return $"{(int)age.TotalDays}d";
        }
    }
}
#endif
