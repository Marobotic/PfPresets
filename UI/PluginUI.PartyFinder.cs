#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Linq;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;

namespace PfPresets
{
    /// <summary>
    /// The Party Finder tab: every listing that is up, one search box over all of it, and a refresh.
    ///
    /// ONLY A LIST. It reads what the game's own window would show - see <see cref="PfBoard"/> - and
    /// what it adds is that the search looks at every listing at once: duty, comment, recruiter and
    /// world. Clicking one opens it in the game's window, which is where joining happens.
    /// </summary>
    public partial class PluginUI
    {
        /// <summary>The list's column at its widest.</summary>
        private const float PfColumnMax = 720f;

        private const float PfRowPad = 10f;
        private const float PfRowGap = 6f;
        private const float PfRowIcon = 34f;
        private const float PfSeat = 20f;
        private const float PfSeatGap = 1f;
        private const float AllianceBadge = 20f, AllianceBadgeGap = 3f;
        private const int PfCommentLines = 2;

        /// <summary>From this row width on, the seats fit beside the recruiter's name.</summary>
        private const float PfSeatsBesideFrom = 560f;

        /// <summary>How opaque a seat nobody is in is drawn: dimmer than a filled one, so what is
        /// taken and what is open read apart at a glance.</summary>
        private const float OpenSeatAlpha = 0.55f;

        private string pfBoardSearch = string.Empty;

        /// <summary>Each listing's comment, wrapped to the width it was last drawn at. Wrapping
        /// measures text over and over, and there are a couple of hundred of these.</summary>
        private readonly Dictionary<ulong, List<string>> pfWrapped = new();
        private (DateTime? ReadAt, float Width, bool FontReady) pfWrappedFor;

        private void DrawPartyFinderTab()
        {
            var board = Board;
            if (board == null)
                return;

            float avail = ImGui.GetContentRegionAvail().X;
            float width = MathF.Min(Math.Max(160f, avail - FeedMargin * 2f), PfColumnMax);
            float inset = (avail - width) * 0.5f;

            ImGui.Indent(inset);
            ImGui.Dummy(new Vector2(0, Space.Gutter));

            bool canRead = pfAutomation.CanReadListings(out string why);

            // The first look reads by itself, so the tab does not open on an empty page asking to be
            // refreshed. After that only the button does.
            if (canRead && board.ReadAt == null && board.Problem == null && !board.Reading)
                board.Refresh();

            DrawPfBoardSearchRow(board, width, canRead, why);
            ImGui.Dummy(new Vector2(0, Space.Tight));

            var now = DateTime.UtcNow;
            var (up, shown) = ShownPfListings(board, now);

            if (board.ReadAt != null)
            {
                DrawPfCategoryBar(width);
                ImGui.Dummy(new Vector2(0, Space.Tight));
            }

            if (board.ReadAt != null)
                DrawPfBoardStatusLine(board, shown.Count, up, width);

            if (shown.Count == 0)
            {
                if (board.Reading)
                    DrawPfBoardNotice(width, "Reading the Party Finder", "This takes a few seconds.", FontAwesomeIcon.SyncAlt);
                else if (board.Problem != null)
                    DrawPfBoardNotice(width, "Couldn't read the Party Finder", board.Problem, FontAwesomeIcon.ExclamationTriangle);
                else if (board.ReadAt == null)
                    DrawPfBoardNotice(width, "Nothing read yet", why, FontAwesomeIcon.Binoculars);
                else if (up > 0)
                    DrawPfBoardNotice(width, "No listings found", "Try another search or category. Private parties are not listed here.", FontAwesomeIcon.SearchMinus);
                else
                    DrawPfBoardNotice(width, "No listings", "Nobody is recruiting right now.", FontAwesomeIcon.SearchMinus);
                ImGui.Unindent(inset);
                return;
            }

            ImGui.BeginChild("##PfBoardScroll", new Vector2(width, -Space.Gutter), false);
            try
            {
                float rowW = ImGui.GetContentRegionAvail().X;
                // A face still being built measures as another one, so what was wrapped then goes too.
                var wrapFor = (board.ReadAt, rowW, CommentFont.Available);
                if (pfWrappedFor != wrapFor)
                {
                    pfWrappedFor = wrapFor;
                    pfWrapped.Clear();
                }
                foreach (var listing in shown)
                    DrawPfRow(listing, rowW, now);
            }
            finally
            {
                ImGui.EndChild();
            }

            ImGui.Unindent(inset);
        }

        /// <summary>The search box, and the refresh button beside it.</summary>
        private void DrawPfBoardSearchRow(PfBoard board, float width, bool canRead, string why)
        {
            const float gap = 10f;
            DrawSearchFieldClearable("PfBoardSearch", width < 600f ? "Duty, tea, ex1, comment, world" : "Duty, short names (tea, dmu, ex1), comment, recruiter or world",
                ref pfBoardSearch, width - ButtonHeight - gap, out _);

            ImGui.SameLine(0, gap);
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            var size = new Vector2(ButtonHeight);
            bool enabled = canRead && !board.Reading;

            if (ImGui.InvisibleButton("##PfBoardRefresh", size) && enabled)
                board.Refresh();
            bool hovered = ImGui.IsItemHovered();
            if (hovered)
            {
                if (enabled)
                    ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                PaddedTooltip(board.Reading ? "Reading the Party Finder..." : canRead ? "Refresh" : why);
            }

            bool hot = hovered && enabled;
            dl.AddRectFilled(min, min + size, ImGui.ColorConvertFloat4ToU32(hot ? FbBlue : FbCard), Radius.Card);
            if (!hot)
                dl.AddRect(min, min + size, ImGui.ColorConvertFloat4ToU32(FbBorder), Radius.Card, ImDrawFlags.None, 1f);
            DrawGlyphAtOn(dl, FontAwesomeIcon.SyncAlt, min, size.X,
                !enabled ? FbSlate500 : hot ? FbWhite : FbBlue, UiIconSmall);
        }

        /// <summary>How many listings, and how old the list is. While a read runs, how far it has
        /// got; after one that went wrong, why.</summary>
        private void DrawPfBoardStatusLine(PfBoard board, int shown, int total, float width)
        {
            string count = shown != total ? $"{shown} of {total} listings" : $"{total} listings";
            string when = board.Reading ? $"reading, {board.ReadingCount} so far"
                : $"updated {PfAgo(DateTime.UtcNow - board.ReadAt!.Value)}";

            using (UiHelpFont.Push())
            {
                var dl = ImGui.GetWindowDrawList();
                Vector2 p = ImGui.GetCursorScreenPos() + new Vector2(6f, 0f);
                float room = width - 12f;
                dl.AddText(p, ImGui.ColorConvertFloat4ToU32(FbWhite), count);
                float whenW = ImGui.CalcTextSize(when).X;
                dl.AddText(new Vector2(p.X + room - whenW, p.Y), ImGui.ColorConvertFloat4ToU32(FbSlate400), when);
                ImGui.Dummy(new Vector2(width, ImGui.GetTextLineHeight()));

                if (board.Problem != null && !board.Reading)
                {
                    ImGui.SetCursorPosX(ImGui.GetCursorPosX() + 6f);
                    ImGui.TextColored(AccentYellow, Fit(board.Problem, room));
                    if (ImGui.IsItemHovered())
                        WrappedTooltip(board.Problem);
                }
            }
        }

        private static string PfAgo(TimeSpan t)
            => t.TotalSeconds < 5 ? "just now"
                : t.TotalSeconds < 60 ? $"{(int)t.TotalSeconds}s ago"
                : $"{(int)t.TotalMinutes}m ago";

        /// <summary>A card with a glyph, a title and a line under it, for when there is no list.</summary>
        private void DrawPfBoardNotice(float width, string title, string text, FontAwesomeIcon icon)
        {
            MeasuredPanel("pfnotice", width, FbCard, FbBorder, Radius.Card, 28f, w =>
            {
                var dl = ImGui.GetWindowDrawList();
                Vector2 p = ImGui.GetCursorScreenPos();
                const float badge = 40f;
                var c = new Vector2(p.X + w * 0.5f, p.Y + badge * 0.5f);
                dl.AddCircleFilled(c, badge * 0.5f, ImGui.ColorConvertFloat4ToU32(FbNeutral800), 32);
                DrawGlyphAtOn(dl, icon, c - new Vector2(badge * 0.5f), badge, FbSlate400, UiIconRow);
                ImGui.Dummy(new Vector2(w, badge + 6f));

                using (UiTitleFont.Push())
                    FbCentredText(dl, p.X, w, title, FbWhite);
                using (UiHelpFont.Push())
                    FbCentredText(dl, p.X, w, text, FbSlate400);
            });
        }

        /// <summary>The category being shown, by its place in the game's own list; -1 for all.</summary>
        private int pfCategory = -1;

        /// <summary>How many of the listings the search leaves are in each category.</summary>
        private readonly int[] pfCategoryCounts = new int[DutyCategories.Names.Length];

        /// <summary>What was last drawn, and what it was worked out from. Filtering and sorting a
        /// few hundred listings every frame is most of what the tab would cost.</summary>
        private (IReadOnlyList<PfBoardUpload>? From, string Search, int Category, DateTime At, int Up, int Found, List<PfBoardUpload> Shown) pfShown
            = (null, string.Empty, -1, default, 0, 0, new());

        /// <summary>How many listings are still up, and the ones to draw. Looked at again when the
        /// list, the search or the category changes, and every second for the ones that have run
        /// out.</summary>
        private (int Up, List<PfBoardUpload> Shown) ShownPfListings(PfBoard board, DateTime now)
        {
            if (!ReferenceEquals(pfShown.From, board.Listings) || pfShown.Search != pfBoardSearch
                || pfShown.Category != pfCategory || now - pfShown.At > TimeSpan.FromSeconds(1))
            {
                var from = board.Listings;
                var up = from.Where(l => l.EndsAt > now).ToList();
                var found = FilterPfBoard(up);

                Array.Clear(pfCategoryCounts);
                foreach (var l in found)
                    pfCategoryCounts[PfCategoryOf(l)]++;

                pfShown = (from, pfBoardSearch, pfCategory, now, up.Count, found.Count,
                    pfCategory < 0 ? found : found.Where(l => PfCategoryOf(l) == pfCategory).ToList());
            }
            return (pfShown.Up, pfShown.Shown);
        }

        /// <summary>
        /// The game's own category images with how many listings each has, wrapping onto as many
        /// lines as they need. The one being shown says its name as well.
        ///
        /// Only categories somebody is recruiting for: sixteen images, most of them over a zero, is
        /// a wall to look through for the four that matter.
        /// </summary>
        private void DrawPfCategoryBar(float width)
        {
            const float gap = 6f;
            Vector2 start = ImGui.GetCursorScreenPos();
            Vector2 at = start;

            void Chip(int category, int count)
            {
                float w = PfCategoryChipWidth(category, count);
                if (at.X > start.X && at.X + w > start.X + width)
                    at = new Vector2(start.X, at.Y + PfChipH + gap);
                if (DrawPfCategoryChip(category, count, at, w))
                    pfCategory = category;
                at.X += w + gap;
            }

            Chip(-1, pfShown.Found);
            for (int i = 1; i < pfCategoryCounts.Length; i++)
            {
                if (pfCategoryCounts[i] > 0 || pfCategory == i)
                    Chip(i, pfCategoryCounts[i]);
            }

            // Listings for no duty at all - house parties, sales, chat - last, as in the game.
            if (pfCategoryCounts[0] > 0 || pfCategory == 0)
                Chip(0, pfCategoryCounts[0]);

            ImGui.SetCursorScreenPos(start);
            ImGui.Dummy(new Vector2(width, at.Y + PfChipH - start.Y));
        }

        private const float PfChipH = 34f;
        private const float PfChipIcon = 24f;
        private const float PfChipPad = 8f;

        private static string PfChipName(int category) => category < 0 ? "All" : DutyCategories.Names[category];

        /// <summary>The name is written on All, and on whichever is chosen.</summary>
        private bool PfChipNamed(int category) => category < 0 || category == pfCategory;

        private float PfCategoryChipWidth(int category, int count)
        {
            float w = PfChipPad * 2f + (category >= 0 ? PfChipIcon + 6f : 0f);
            using (UiSegmentFont.Push())
                w += ImGui.CalcTextSize(PfChipNamed(category) ? $"{PfChipName(category)}  {count}" : count.ToString()).X;
            return w;
        }

        private bool DrawPfCategoryChip(int category, int count, Vector2 min, float width)
        {
            var size = new Vector2(width, PfChipH);
            ImGui.SetCursorScreenPos(min);
            bool clicked = ImGui.InvisibleButton($"##pfcat{category}", size);
            bool hot = ImGui.IsItemHovered();
            bool chosen = pfCategory == category;
            if (hot && !chosen)
            {
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                PaddedTooltip(PfChipName(category));
            }

            var dl = ImGui.GetWindowDrawList();
            dl.AddRectFilled(min, min + size, ImGui.ColorConvertFloat4ToU32(
                chosen ? Accent : hot ? FbNeutral800 : FbCard), Radius.Control);
            if (!chosen)
                dl.AddRect(min, min + size, ImGui.ColorConvertFloat4ToU32(FbBorder), Radius.Control, ImDrawFlags.None, 1f);

            float x = min.X + PfChipPad;
            if (category >= 0)
            {
                var iMin = new Vector2(x, min.Y + (PfChipH - PfChipIcon) * 0.5f);
                if (GetCategoryIcon(category) is not 0 and var icon && TryGetIconHandle(icon, out var image))
                    dl.AddImage(image, iMin, iMin + new Vector2(PfChipIcon));
                else
                    DrawGlyphAtOn(dl, FontAwesomeIcon.Users, iMin, PfChipIcon, chosen ? FbWhite : FbSlate400, UiIconRow);
                x += PfChipIcon + 6f;
            }

            using (UiSegmentFont.Push())
            {
                float y = min.Y + (PfChipH - ImGui.GetTextLineHeight()) * 0.5f;
                if (PfChipNamed(category))
                {
                    string name = $"{PfChipName(category)}  ";
                    dl.AddText(new Vector2(x, y), ImGui.ColorConvertFloat4ToU32(FbWhite), name);
                    x += ImGui.CalcTextSize(name).X;
                }
                dl.AddText(new Vector2(x, y), ImGui.ColorConvertFloat4ToU32(
                    chosen ? FbWhite with { W = 0.8f } : FbSlate400), count.ToString());
            }

            return clicked;
        }

        /// <summary>A listing's category as its place in the game's own list, 0 for none.</summary>
        private static int PfCategoryOf(PfBoardUpload listing)
        {
            int index = listing.Category <= 0 ? 0 : BitOperations.TrailingZeroCount((uint)listing.Category);
            return index < DutyCategories.Names.Length ? index : 0;
        }

        /// <summary>The listings the search leaves, freshest first as the game orders them, with the
        /// ones this character has not unlocked at the end. What the words mean is in
        /// <see cref="ListingSearch"/>.</summary>
        private List<PfBoardUpload> FilterPfBoard(List<PfBoardUpload> listings)
        {
            var search = new ListingSearch(pfBoardSearch, dutyDataHelper.AllShortNames);
            return listings
                .Where(l => search.Finds(
                    l.DutyType == 2 && dutyDataHelper.ShortNames.TryGetValue((uint)l.DutyId, out var shorts) ? shorts : Array.Empty<string>(),
                    l.DutyId == 0 ? l.Description : null, PfSearchText(l)))
                .OrderBy(ListingLockedHere)
                .ThenByDescending(l => l.EndsAt)
                .ToList();
        }

        private string PfSearchText(PfBoardUpload l)
            => $"{PfDutyName(l)}\n{l.Description}\n{l.LeaderName}\n{l.LeaderWorld}\n{l.CreatedWorld}\n{l.DataCentre}";

        /// <summary>
        /// One listing: the category's image, the duty and its tag with the time left, the recruiter,
        /// the seats and the comment. The seats share the recruiter's line where there is room for
        /// both, and get one of their own on the phone layout rather than cut a name short. Click
        /// opens it in the game's own window.
        /// </summary>
        private void DrawPfRow(PfBoardUpload listing, float width, DateTime now)
        {
            float left = PfRowPad + PfRowIcon + 10f;
            float textW = width - left - PfRowPad;

            if (!pfWrapped.TryGetValue(listing.Id, out var comment))
                pfWrapped[listing.Id] = comment = WrapCommentInFace(listing.Description.Replace('\n', ' '), textW, PfCommentLines);

            bool seatsBeside = width >= PfSeatsBesideFrom;
            float titleH, helpH;
            using (UiSegmentFont.Push())
                titleH = ImGui.GetTextLineHeight();
            using (UiHelpFont.Push())
                helpH = MathF.Max(ImGui.GetTextLineHeight(), PfSeat);
            float seatsH = seatsBeside ? 0f : PfSeat + 6f;
            float commentH = comment.Count > 0 ? 4f + comment.Count * CommentLineHeight() : 0f;
            float rowH = PfRowPad * 2f + MathF.Max(PfRowIcon, titleH + 3f + helpH + seatsH + commentH);

            Vector2 min = ImGui.GetCursorScreenPos();
            Vector2 max = min + new Vector2(width, rowH);
            bool clicked = ImGui.InvisibleButton($"##pfrow{listing.Id}", new Vector2(width, rowH));
            NameMenu(listing.LeaderName, listing.LeaderWorld);
            bool hot = ImGui.IsItemHovered();
            Vector2 after = ImGui.GetCursorScreenPos();
            ImGui.SetCursorScreenPos(after + new Vector2(0, MathF.Max(0f, PfRowGap - ImGui.GetStyle().ItemSpacing.Y)));

            // Not during a read, which goes through the same list a listing is opened from.
            bool opens = !Board!.Reading;
            hot &= opens;
            if (clicked && opens)
                pfAutomation.OpenListing(listing.Id);
            if (!ImGui.IsRectVisible(min, max))
                return;
            if (hot)
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);

            var dl = ImGui.GetWindowDrawList();
            dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(hot ? ColorFromHex("#232327") : Field), Radius.Card);
            dl.AddRect(min, max, ImGui.ColorConvertFloat4ToU32(new Vector4(1, 1, 1, hot ? 0.1f : 0.05f)), Radius.Card, ImDrawFlags.None, 1f);

            // ── The category's image ──
            string duty = PfDutyName(listing);
            int category = listing.Category > 0
                ? BitOperations.TrailingZeroCount((uint)listing.Category)
                : dutyDataHelper.GetCategoryIdForDuty((uint)Math.Max(0, listing.DutyId), duty);
            var iconMin = min + new Vector2(PfRowPad);
            if (GetCategoryIcon(category) is not 0 and var categoryIcon && TryGetIconHandle(categoryIcon, out var image))
                dl.AddImageRounded(image, iconMin, iconMin + new Vector2(PfRowIcon), Vector2.Zero, Vector2.One,
                    ImGui.ColorConvertFloat4ToU32(FbWhite), Radius.Small);
            else
            {
                dl.AddRectFilled(iconMin, iconMin + new Vector2(PfRowIcon), ImGui.ColorConvertFloat4ToU32(FbNeutral800), Radius.Small);
                DrawGlyphAtOn(dl, FontAwesomeIcon.Users, iconMin, PfRowIcon, FbSlate500, UiIconSmall);
            }

            // ── The duty, its tag, and the time left ──
            float x = min.X + left, right = max.X - PfRowPad, y = min.Y + PfRowPad;
            var remaining = listing.EndsAt - now;
            using (UiHelpFont.Push())
            {
                string time = $"{Math.Max(1, (int)remaining.TotalMinutes)}m";
                float tw = ImGui.CalcTextSize(time).X;
                dl.AddText(new Vector2(right - tw, y), ImGui.ColorConvertFloat4ToU32(
                    remaining.TotalMinutes < 10 ? AccentYellow : FbSlate400), time);
                right -= tw + 10f;
            }

            var tag = PfListingTag(listing);
            // Beside the duty where the row is wide; on the phone layout it goes with the seats, and the
            // duty has the line to itself.
            float tagW = seatsBeside && tag is { } t ? PfTagSize(t.Text).X + 8f : 0f;
            using (UiSegmentFont.Push())
            {
                float tx = x;
                if (listing.Beginners)
                    tx += DrawPfSprout(dl, new Vector2(tx, y), titleH);
                string name = Fit(duty, right - tx - tagW);
                dl.AddText(new Vector2(tx, y), ImGui.ColorConvertFloat4ToU32(hot ? Accent : FbWhite), name);
                tx += ImGui.CalcTextSize(name).X;
                if (seatsBeside && tag is { } shown)
                    DrawPfTag(dl, new Vector2(tx + 8f, y + (titleH - PfTagSize(shown.Text).Y) * 0.5f), shown.Text, shown.Colour);
            }
            y += titleH + 3f;

            // ── The recruiter, and the seats at the right ──
            right = max.X - PfRowPad;
            float seatsW = listing.Parties > 1
                ? Math.Min(listing.Parties, AllianceLetters.Length) * (AllianceBadge + AllianceBadgeGap) - AllianceBadgeGap
                : PfSeatCount(listing) * (PfSeat + PfSeatGap) - PfSeatGap;
            if (seatsBeside)
                DrawPfSeats(dl, listing, new Vector2(right - seatsW, y));
            using (UiHelpFont.Push())
            {
                string who = $"{DisplayName(listing.LeaderName)} @ {listing.LeaderWorld}";
                string ilvl = listing.MinIlvl > 0 ? $"i{listing.MinIlvl}" : string.Empty;
                float ty = y + (helpH - ImGui.GetTextLineHeight()) * 0.5f;
                uint ink = ImGui.ColorConvertFloat4ToU32(FbSlate400);
                float ilvlW = ilvl.Length > 0 ? ImGui.CalcTextSize(ilvl).X + 12f : 0f;
                float whoRight = seatsBeside ? right - seatsW - 12f : right;
                string shown = Fit(who, whoRight - x - ilvlW);
                dl.AddText(new Vector2(x, ty), ink, shown);
                if (ilvl.Length > 0)
                    dl.AddText(new Vector2(seatsBeside ? x + ImGui.CalcTextSize(shown).X + 12f : right - ilvlW + 12f, ty), ink, ilvl);
            }
            y += helpH;

            if (!seatsBeside)
            {
                y += 4f;
                DrawPfSeats(dl, listing, new Vector2(x, y));
                if (tag is { } below)
                {
                    Vector2 size = PfTagSize(below.Text);
                    DrawPfTag(dl, new Vector2(right - size.X, y + (PfSeat - size.Y) * 0.5f), below.Text, below.Colour);
                }
                y += PfSeat + 2f;
            }
            y += 4f;

            // ── The comment, in the face that has the game's own symbols - see CommentFont ──
            if (comment.Count > 0)
                using (CommentFont.Push())
                {
                    foreach (string line in comment)
                    {
                        DrawCommentLine(dl, new Vector2(x, y), line, PfSlate300);
                        y += ImGui.GetTextLineHeight();
                    }
                }
        }

        // ── Seats ─────────────────────────────────────────────────

        private static readonly string[] AllianceLetters = { "A", "B", "C", "D", "E", "F" };

        /// <summary>
        /// Who is in and what is still wanted: a job icon for a taken seat, the Party Finder's own
        /// seat image, dimmed, for an open one. An alliance is a lettered badge per party, lit while
        /// that party recruits - the game's list says no more than that about one. Hover names each.
        /// </summary>
        private void DrawPfSeats(ImDrawListPtr dl, PfBoardUpload listing, Vector2 at)
        {
            if (listing.Parties > 1)
            {
                for (int p = 0; p < Math.Min(listing.Parties, AllianceLetters.Length); p++)
                {
                    var bMin = at + new Vector2(p * (AllianceBadge + AllianceBadgeGap), 0f);
                    var bMax = bMin + new Vector2(AllianceBadge);
                    bool open = p < listing.Slots.Count && !IsOmittedMask(listing.Slots[p].Accepting);
                    dl.AddRectFilled(bMin, bMax, ImGui.ColorConvertFloat4ToU32(open ? ColorFromHex("#e8c35a") : FbNeutral700), 3f);
                    using (UiLabelFont.Push())
                    {
                        Vector2 ts = ImGui.CalcTextSize(AllianceLetters[p]);
                        dl.AddText(bMin + (new Vector2(AllianceBadge) - ts) * 0.5f,
                            ImGui.ColorConvertFloat4ToU32(open ? ColorFromHex("#3a2a00") : FbSlate500), AllianceLetters[p]);
                    }
                    PfSeatTooltip(bMin, bMax, $"Alliance {AllianceLetters[p]}: {(open ? "recruiting" : "full")}, {listing.SlotsFilled} joined in all");
                }
                return;
            }

            var order = PfSeatOrder(listing.Slots, PfSeatCount(listing));
            for (int i = 0; i < order.Length; i++)
            {
                var slot = listing.Slots[order[i]];
                var min = at + new Vector2(i * (PfSeat + PfSeatGap), 0f);
                var max = min + new Vector2(PfSeat);
                string tip;
                if (slot.Job > 0)
                {
                    if (TryGetIconHandle(IconJobBase + (uint)slot.Job, out var job))
                        dl.AddImage(job, min, max);
                    tip = JobData.FindById((uint)slot.Job)?.Name ?? "In the party";
                }
                else
                {
                    bool omitted = IsOmittedMask(slot.Accepting);
                    var accepted = Board!.JobsAccepted(slot.Accepting).ToList();
                    int from = dl.VtxBuffer.Size;
                    DrawSlotMiniIcon(omitted ? OmittedSlot : SeatAsSlot(accepted), min, PfSeat);
                    DimSince(dl, from, OpenSeatAlpha);
                    tip = omitted ? OmittedSeatTip : PfJobList(accepted);
                }
                PfSeatTooltip(min, max, tip);
            }
        }

        private static void PfSeatTooltip(Vector2 min, Vector2 max, string tip)
        {
            if (ImGui.IsWindowHovered() && ImGui.IsMouseHoveringRect(min, max))
                WrappedTooltip(tip);
        }

        /// <summary>
        /// How many seats a listing draws.
        ///
        /// THE LISTING ALWAYS CARRIES EIGHT SEAT ENTRIES, whatever the party size, and the ones a
        /// party does not have take no job - exactly what an omitted seat looks like. So a dungeon
        /// drew four seats and four "omitted" ones. The duty's own party size decides instead: a
        /// four-player duty is four seats, and an eight-player one keeps its omitted seats, which
        /// the game leaves out of the seat count. Without a known duty, the listing's own count or
        /// the last seat that takes a job, whichever is further.
        /// </summary>
        private int PfSeatCount(PfBoardUpload listing)
        {
            int entries = Math.Min(8, listing.Slots.Count);
            if (entries <= 4)
                return entries;

            if (listing.DutyType == 2 && listing.DutyId > 0
                && dutyDataHelper.GetDutyEntry((uint)listing.DutyId) is { QueueMaxPlayers: > 0 } duty)
                return Math.Clamp((int)duty.QueueMaxPlayers, Math.Min(entries, Math.Max(1, listing.SlotsTotal)), entries);

            if (listing.SlotsTotal > 4)
                return entries;

            int last = listing.Slots.FindLastIndex(s => s.Job > 0 || !IsOmittedMask(s.Accepting)) + 1;
            return Math.Clamp(Math.Max(listing.SlotsTotal, last), 1, entries);
        }

        /// <summary>Taken seats first, then open ones, then omitted ones, each group in the
        /// listing's own order, so how full a party is reads left to right.</summary>
        private static int[] PfSeatOrder(List<PfBoardSlot> slots, int count)
            => Enumerable.Range(0, count)
                .OrderBy(i => slots[i].Job > 0 ? 0 : IsOmittedMask(slots[i].Accepting) ? 2 : 1)
                .ToArray();

        /// <summary>Fades everything drawn on <paramref name="dl"/> since vertex
        /// <paramref name="from"/> to <paramref name="alpha"/> of its own opacity - a whole icon,
        /// however it was drawn.</summary>
        private static unsafe void DimSince(ImDrawListPtr dl, int from, float alpha)
        {
            var vtx = (ImDrawVert*)dl.VtxBuffer.Data;
            for (int i = from; i < dl.VtxBuffer.Size; i++)
            {
                uint col = vtx[i].Col;
                uint a = (uint)((col >> 24) * alpha);
                vtx[i].Col = (col & 0x00FFFFFF) | (a << 24);
            }
        }

        // ── Tag and sprout ────────────────────────────────────────

        /// <summary>What the party is for - practice, completion, loot - in the preset card's words
        /// and colour. Null when the listing does not say.</summary>
        private static (string Text, Vector4 Colour)? PfListingTag(PfBoardUpload listing)
        {
            // The game's flags (None 1, Completion 2, Practice 4, Loot 8) as the preset's ids.
            int objective = listing.Objective switch { 2 => 1, 4 => 2, 8 => 3, _ => 0 };
            return objective == 0 ? null : (DisplayNames.GetObjectiveName(objective), ObjectiveColour(objective));
        }

        private Vector2 PfTagSize(string text)
        {
            using (UiHelpFont.Push())
                return ImGui.CalcTextSize(text) + new Vector2(12f, 3f);
        }

        private void DrawPfTag(ImDrawListPtr dl, Vector2 min, string text, Vector4 tint)
        {
            Vector2 size = PfTagSize(text);
            dl.AddRectFilled(min, min + size, ImGui.ColorConvertFloat4ToU32(tint with { W = 0.15f }), Radius.Chip);
            dl.AddRect(min, min + size, ImGui.ColorConvertFloat4ToU32(tint with { W = 0.3f }), Radius.Chip, ImDrawFlags.None, 1f);
            using (UiHelpFont.Push())
                dl.AddText(min + new Vector2(6f, 1.5f), ImGui.ColorConvertFloat4ToU32(tint), text);
        }

        /// <summary>The game's New Adventurer sprout before a listing that welcomes beginners, as
        /// the game's own list shows it. Returns the room it took.</summary>
        private float DrawPfSprout(ImDrawListPtr dl, Vector2 at, float lineH)
        {
            uint icon = dutyDataHelper.NewAdventurerIcon();
            if (icon == 0 || !TryGetIconHandle(icon, out var sprout))
                return 0f;
            float size = MathF.Min(lineH, 18f);
            var min = new Vector2(at.X, at.Y + (lineH - size) * 0.5f);
            dl.AddImage(sprout, min, min + new Vector2(size));
            PfSeatTooltip(min, min + new Vector2(size), "Beginners welcome");
            return size + 4f;
        }

        // ── Names ─────────────────────────────────────────────────

        /// <summary>
        /// What a listing is for, in words: the duty, roulette, FATE zone, deep dungeon, map or Gold
        /// Saucer game, else the whole category, else None - which is what the game calls it too.
        /// </summary>
        private string PfDutyName(PfBoardUpload listing)
        {
            string? specific = dutyDataHelper.ListingDutyName(listing.Category, listing.DutyType, (uint)listing.DutyId);
            if (specific != null)
                return !ListingLockedHere(listing) ? specific
                    : config.ShowLockedDutyNames ? $"{specific} (Locked Duty)" : "Locked Duty";

            return DutyCategories.Names[PfCategoryOf(listing)];
        }

        /// <summary>
        /// Whether this character has not unlocked what a listing is for. Such a listing reads
        /// "Locked Duty", the way the game's own window hides the spoiler, unless "Show names of
        /// locked duties" is on, and sorts last. Asked for every listing every frame, so each
        /// answer is kept for a few seconds.
        /// </summary>
        private bool ListingLockedHere(PfBoardUpload listing)
        {
            var key = (listing.Category, listing.DutyType, listing.DutyId);
            var now = DateTime.UtcNow;
            if (pfUnlockCache.TryGetValue(key, out var hit) && now - hit.At < TimeSpan.FromSeconds(10))
                return hit.Locked;
            var entry = dutyDataHelper.ListingDutyEntry(listing.Category, listing.DutyType, (uint)Math.Max(0, listing.DutyId));
            bool locked = entry != null && !dutyDataHelper.IsDutyUnlocked(entry);
            pfUnlockCache[key] = (locked, now);
            return locked;
        }

        private readonly Dictionary<(int, int, int), (bool Locked, DateTime At)> pfUnlockCache = new();

    }
}
#endif
