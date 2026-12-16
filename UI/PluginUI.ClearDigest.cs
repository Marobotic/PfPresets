#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using Dalamud.Interface.ManagedFontAtlas;

namespace PfPresets
{
    /// <summary>
    /// The catch-up: one notification for every clear that was waiting.
    ///
    /// WHY THIS EXISTS. Clears queue up while somebody cannot be shown them - logged out, inside a
    /// duty, in combat - and they used to come out as a banner each, one after another. Coming back
    /// to ten missed clears meant ten banners at ten seconds apiece, or ten presses on the close.
    /// That is the one thing an announcement must never be: a chore. So anything more than a
    /// single waiting clear is shown as this instead - a heading saying how many, and a row each
    /// for the newest of them.
    ///
    /// It is the same notification as the one-line banner in every way that matters: the same
    /// ground, the same place on screen, the same rise and drift, the same close, the same
    /// click-through setting, and pressing it opens the feed. PluginUI.ClearAnnounce.cs owns the
    /// clock and the hold; this file only decides what a summary looks like and what pressing a
    /// part of it does.
    ///
    /// NO HEART. The single banner has one because it is about one post. Eight hearts down the
    /// side of a list would turn a notice into a form; the rows open the feed, where the hearts
    /// are and where every one of these clears is ringed so it can be found.
    /// </summary>
    public partial class PluginUI
    {
        /// <summary>The most rows a summary draws. The same number the announcer keeps by name
        /// mid-session, and about as tall as a notice can get before it is a window.</summary>
        private const int DigestMaxRows = 8;

        private const float DigestRowH = 28f;
        private const float DigestPadY = 13f;

        /// <summary>Air between the heading and the first row, with the rule in the middle of it.</summary>
        private const float DigestHeaderGap = 11f;

        /// <summary>The fight's art, squared, and the air after it.</summary>
        private const float DigestArt = 20f;
        private const float DigestArtGap = 8f;

        private const float DigestColGap = 16f;
        private const float DigestKindGap = 10f;
        private const float DigestFooterGap = 6f;

        /// <summary>Narrower than this and a two-row summary looks like a tooltip.</summary>
        private const float DigestMinWidth = 380f;

        /// <summary>Extra seconds on screen per row, on top of the single banner's own time. A
        /// list takes longer to read than a line; hovering still stops the clock outright.</summary>
        private const float DigestSecondsPerRow = 1.5f;

        /// <summary>How long the feed rings the cards a summary was pressed about. Longer than the
        /// single banner's twelve seconds, because there are several to find.</summary>
        private const float DigestFocusSeconds = 25f;

        /// <summary>One row of the summary, with every string it draws built once.</summary>
        /// <param name="Post">The newest clear the row stands for; its art and its time.</param>
        /// <param name="First">Whether any clear the row stands for was a first clear, which is
        /// also which list pressing the row opens.</param>
        private readonly record struct DigestRow(
            AchievementPost Post, bool First, string Fight, string Who, string World, string Kind, string Age);

        /// <summary>
        /// A summary on screen. Built once when it starts; the strings do not change while it is
        /// up, so nothing here is formatted per frame.
        /// </summary>
        private sealed class AnnounceDigest
        {
            /// <summary>Newest first - the order the feed itself reads in.</summary>
            public DigestRow[] Rows = Array.Empty<DigestRow>();

            /// <summary>Every post in the batch, shown or not, so the feed can ring all of them.</summary>
            public HashSet<string> Ids = new(StringComparer.Ordinal);

            public string Header = string.Empty;

            /// <summary>Empty when every clear has a row.</summary>
            public string Footer = string.Empty;

            /// <summary>Whether any of it is a first clear, which decides the list the heading
            /// opens.</summary>
            public bool AnyFirst;

            // Measured each frame by MeasureDigest and read back by the paint pass.
            public float[] FightW = Array.Empty<float>();
            public float[] WhoW = Array.Empty<float>();
            public float[] WorldW = Array.Empty<float>();
            public float[] KindW = Array.Empty<float>();
            public float[] AgeW = Array.Empty<float>();
        }

        /// <summary>The summary on screen, or null. Never set together with announcePost: the slot
        /// holds one notification, and it is either a line or a summary.</summary>
        private AnnounceDigest? announceDigest;

        /// <summary>The row the cursor was over last frame, or -1.</summary>
        private int digestHotRow = -1;

        /// <summary>The Preview button's summary, built on first press.</summary>
        private AnnounceDigest? digestPreview;

        // ══════════════════════════════════════════════════════════
        //  BUILDING ONE
        // ══════════════════════════════════════════════════════════

        private AnnounceDigest BuildDigest(AnnouncementBatch batch)
        {
            var posts = batch.Posts;
            var now = DateTime.UtcNow;

            // ONE ROW PER PERSON PER FIGHT. A farm party reclears the same Ultimate three or four
            // times in an evening, and a row for each fills the list with one name - which is how
            // the first real catch-up this was tried on read. Their clears fold into the newest,
            // with a count, and the rows they free go to somebody else.
            //
            // The batch is oldest first; walked newest first, so each group is met at its newest
            // clear and the rows come out in the order the feed reads.
            var groups = new List<(AchievementPost Newest, int Times, bool First)>(DigestMaxRows);
            var seen = new Dictionary<string, int>(StringComparer.Ordinal);
            int represented = 0;

            for (int i = posts.Count - 1; i >= 0; i--)
            {
                var post = posts[i];
                string fight = string.IsNullOrWhiteSpace(post.FightSlug) ? post.FightLabel : post.FightSlug;
                string key = post.Identity.Key + "\n" + fight;

                if (seen.TryGetValue(key, out int at))
                {
                    var g = groups[at];
                    groups[at] = (g.Newest, g.Times + 1, g.First || post.IsFirstClear);
                    represented++;
                }
                else if (groups.Count < DigestMaxRows)
                {
                    seen[key] = groups.Count;
                    groups.Add((post, 1, post.IsFirstClear));
                    represented++;
                }
            }

            int shown = groups.Count;
            var digest = new AnnounceDigest
            {
                Rows = new DigestRow[shown],
                FightW = new float[shown],
                WhoW = new float[shown],
                WorldW = new float[shown],
                KindW = new float[shown],
                AgeW = new float[shown],
            };

            for (int i = 0; i < shown; i++)
            {
                var (post, times, first) = groups[i];
                var age = now - DateTime.SpecifyKind(post.ClearedAt, DateTimeKind.Utc);
                string ago = ShortAge(age);

                digest.Rows[i] = new DigestRow(
                    post,
                    first,
                    // The short form - FRU, or a savage boss's own name. A row has room for the
                    // name of the person or the name of the duty in full, and the person wins.
                    string.IsNullOrWhiteSpace(post.FightLabel) ? post.Title : post.FightLabel,
                    DisplayName(post.Name),
                    times > 1 ? $" ({post.World})  x{times}" : $" ({post.World})",
                    first ? "First clear" : string.Empty,
                    age.TotalMinutes < 1 ? ago : ago + " ago");
            }

            foreach (var post in posts)
            {
                digest.Ids.Add(post.Id);
                digest.AnyFirst |= post.IsFirstClear;
            }

            // Counted in clears, not rows: the heading says how many happened, and the footer how
            // many of those have no row to speak for them.
            int total = posts.Count + batch.Earlier;
            int unshown = total - represented;

            // "16+" when the login read was a full page of clears this client had never seen: the
            // read is one page, so the true number is that or more, and a bare 16 would be a guess
            // presented as a count.
            string count = batch.MayBeMore ? $"{total}+" : total.ToString();

            digest.Header = batch.CatchUp
                ? $"{count} clears while you were away"
                : $"{count} clears while you were busy";

            digest.Footer = unshown > 0
                ? (batch.MayBeMore
                    ? $"+ {unshown} or more on the Clears feed"
                    : $"+ {unshown} more on the Clears feed")
                : (batch.MayBeMore ? "More on the Clears feed" : string.Empty);

            return digest;
        }

        /// <summary>Puts a summary on screen from the top of its entrance, through the same reset
        /// the single banner uses so the two cannot start out of step.</summary>
        private void StartDigest(AnnounceDigest digest, bool sample)
        {
            announcePost = null;
            announceDigest = digest;
            digestHotRow = -1;
            ResetAnnouncementClock(sample);
        }

        /// <summary>
        /// The Preview button's summary: six clears that look like a real evening, two of them the
        /// same player on the same fight so the folded row is part of what is previewed.
        ///
        /// Built through BuildDigest rather than by hand, so the sample is measured, worded and
        /// drawn by exactly the code a real catch-up goes through.
        /// </summary>
        private AnnounceDigest PreviewDigest()
        {
            if (digestPreview != null)
                return digestPreview;

            var now = DateTime.UtcNow;
            var posts = new[]
            {
                SamplePost("d6", "Ilya Renn", "Odin", "TOP", "top", "ultimate_reclear", now.AddHours(-10)),
                SamplePost("d5", "Ilya Renn", "Odin", "TOP", "top", "ultimate_reclear", now.AddHours(-9)),
                SamplePost("d4", "Mira Solace", "Louisoix", "DSR", "dsr", "ultimate_first", now.AddHours(-6)),
                SamplePost("d3", "Tobin Ashgrove", "Ragnarok", "FRU", "fru", "ultimate_reclear", now.AddHours(-3)),
                SamplePost("d2", "Kestrel Vane", "Phoenix", "UWU", "uwu", "ultimate_first", now.AddMinutes(-48)),
                SamplePost("d1", "Sample Player", "Cerberus", "FRU", "fru", "ultimate_first", now.AddMinutes(-12)),
            };

            return digestPreview = BuildDigest(new AnnouncementBatch(posts, 0, false, true));
        }

        private static AchievementPost SamplePost(
            string id, string name, string world, string label, string slug, string kind, DateTime cleared)
            => new()
            {
                Id = "##preview" + id,
                Name = name,
                World = world,
                FightLabel = label,
                FightSlug = slug,
                Kind = kind,
                ClearedAt = cleared,
            };

        // ══════════════════════════════════════════════════════════
        //  MEASURING AND DRAWING
        // ══════════════════════════════════════════════════════════

        private readonly record struct DigestLayout(
            IFontHandle HeaderFont, float HeaderH, float HeaderLineH,
            float FightCol, float NameCol, float AgeCol, float FooterH,
            float RowsTop, float FooterTop, Vector2 Size);

        /// <summary>Room for the close on the heading's line, or none in click-through, where the
        /// button does not exist.</summary>
        private float DigestCloseReserve
            => config.ClearAnnouncementClickThrough ? 0f : AnnounceActionInset + AnnounceActionSize;

        private DigestLayout MeasureDigest(AnnounceDigest d, float maxWidth)
        {
            var headerFont = AnnounceFontFor(d.Header);
            float headerW, headerH;

            using (headerFont.Push())
            {
                headerW = ImGui.CalcTextSize(d.Header).X;
                headerH = ImGui.GetTextLineHeight();
            }

            // Each column measured in the face it is drawn in - see MeasureAnnouncement.
            float fightCol = 0f, nameCol = 0f, kindCol = 0f, ageCol = 0f, footerW = 0f, footerH = 0f;

            using (UiNameFont.Push())
            {
                for (int i = 0; i < d.Rows.Length; i++)
                {
                    d.FightW[i] = ImGui.CalcTextSize(d.Rows[i].Fight).X;
                    fightCol = MathF.Max(fightCol, d.FightW[i]);
                }
            }

            using (UiRowNameFont.Push())
            {
                for (int i = 0; i < d.Rows.Length; i++)
                {
                    d.WhoW[i] = ImGui.CalcTextSize(d.Rows[i].Who).X;
                    d.WorldW[i] = ImGui.CalcTextSize(d.Rows[i].World).X;
                    nameCol = MathF.Max(nameCol, d.WhoW[i] + d.WorldW[i]);
                }
            }

            using (UiBodyFont.Push())
            {
                for (int i = 0; i < d.Rows.Length; i++)
                {
                    d.KindW[i] = d.Rows[i].Kind.Length > 0 ? ImGui.CalcTextSize(d.Rows[i].Kind).X : 0f;
                    d.AgeW[i] = ImGui.CalcTextSize(d.Rows[i].Age).X;
                    ageCol = MathF.Max(ageCol, d.AgeW[i]);
                    kindCol = MathF.Max(kindCol, d.KindW[i]);
                }

                if (d.Footer.Length > 0)
                {
                    footerW = ImGui.CalcTextSize(d.Footer).X;
                    footerH = ImGui.GetTextLineHeight();
                }
            }

            // "First clear" gets a column of its own, starting after the longest name. Set straight
            // after each name instead, it began somewhere different on every row and the list
            // read as ragged.
            float rowW = DigestArt + DigestArtGap + fightCol + DigestColGap + nameCol
                + (kindCol > 0f ? DigestKindGap + kindCol : 0f) + DigestColGap + ageCol;
            float content = MathF.Max(MathF.Max(headerW + DigestCloseReserve, rowW), footerW);

            float width = Math.Clamp(content + AnnouncePadX * 2f, MathF.Min(DigestMinWidth, maxWidth), maxWidth);

            float headerLineH = MathF.Max(headerH, AnnounceActionSize);
            float rowsTop = DigestPadY + headerLineH + DigestHeaderGap;
            float footerTop = rowsTop + d.Rows.Length * DigestRowH + DigestFooterGap;
            float height = (d.Footer.Length > 0 ? footerTop + footerH : footerTop - DigestFooterGap) + DigestPadY;

            return new DigestLayout(headerFont, headerH, headerLineH, fightCol, nameCol, ageCol, footerH,
                rowsTop, footerTop, new Vector2(width, height));
        }

        private void DrawDigestBanner(AnnounceDigest digest, AnnounceMotion motion, bool sample)
        {
            var vp = ImGui.GetMainViewport();
            var layout = MeasureDigest(digest, MathF.Max(200f, vp.Size.X - 40f));

            // THE HEADING SITS WHERE THE SINGLE BANNER'S SENTENCE SITS, and the rows hang below it.
            // Centring the whole panel on that point instead would lift the heading further up the
            // screen the more clears there were, so the notice would arrive somewhere different
            // every time. The player's own nudge and the motion ride on top, as they do there.
            float restY = vp.Pos.Y + vp.Size.Y * ClearAnnounceTopFraction + config.ClearAnnouncementOffsetY;
            Vector2 min = new(
                vp.Pos.X + (vp.Size.X - layout.Size.X) * 0.5f + config.ClearAnnouncementOffsetX,
                restY - layout.HeaderLineH * 0.5f - DigestPadY + motion.OffsetY);

            bool clickThrough = config.ClearAnnouncementClickThrough;
            bool hot = false, pressed = false, onClose = false;
            int hotRow = -1;

            // The paint goes on the foreground list and the click is caught by an empty window laid
            // over the same rectangle - the split DrawAnnouncementBanner explains at length, and
            // for the same reasons. Click-through is the same one thing here too: no window.
            if (!clickThrough)
            {
                ImGui.SetNextWindowPos(min, ImGuiCond.Always);
                ImGui.SetNextWindowSize(layout.Size, ImGuiCond.Always);

                ImGui.PushStyleVar(ImGuiStyleVar.WindowPadding, Vector2.Zero);
                ImGui.PushStyleVar(ImGuiStyleVar.WindowBorderSize, 0f);

                var flags = ImGuiWindowFlags.NoTitleBar | ImGuiWindowFlags.NoResize
                    | ImGuiWindowFlags.NoMove | ImGuiWindowFlags.NoScrollbar
                    | ImGuiWindowFlags.NoScrollWithMouse | ImGuiWindowFlags.NoSavedSettings
                    | ImGuiWindowFlags.NoCollapse | ImGuiWindowFlags.NoNav
                    | ImGuiWindowFlags.NoFocusOnAppearing
                    | ImGuiWindowFlags.NoBackground | ImGuiWindowFlags.NoDocking;

                bool open = ImGui.Begin("##PfPresetsClearDigest", flags);
                ImGui.PopStyleVar(2);

                if (open)
                {
                    ImGuiP.BringWindowToDisplayFront(ImGuiP.GetCurrentWindow());

                    // Wherever ImGui actually settled it, so the paint and the hit test agree.
                    min = ImGui.GetWindowPos();

                    ImGui.SetCursorScreenPos(min);
                    ImGui.InvisibleButton("##digesthit", layout.Size);
                    hot = ImGui.IsItemHovered();
                    pressed = ImGui.IsItemClicked(ImGuiMouseButton.Left);

                    if (hot)
                    {
                        DigestCloseRect(min, layout, out var closeMin, out var closeMax);
                        onClose = ImGui.IsMouseHoveringRect(closeMin, closeMax);

                        float y = ImGui.GetIO().MousePos.Y - (min.Y + layout.RowsTop);
                        if (!onClose && y >= 0f)
                        {
                            int row = (int)(y / DigestRowH);
                            if (row < digest.Rows.Length)
                                hotRow = row;
                        }

                        ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                    }
                }

                ImGui.End();
            }

            announceHovered = hot;
            digestHotRow = hotRow;

            float dt = ImGui.GetIO().DeltaTime;
            announceActionFade = clickThrough
                ? 0f
                : Math.Clamp(announceActionFade + (hot ? 1f : -1f) * dt / AnnounceActionFadeTime, 0f, 1f);

            PaintDigest(ImGui.GetForegroundDrawList(), digest, min, layout, motion.Alpha,
                hot, hotRow, announceActionFade, onClose);

            if (!pressed)
                return;

            // The sample has no posts behind it, so any press sends it away - the same honest
            // local equivalent the single sample uses.
            if (sample || onClose)
            {
                DismissAnnouncement();
                return;
            }

            // A row opens the list its own clear is on; the heading opens the first clears if
            // there were any, because that is the half of a catch-up somebody is most likely to
            // want to read.
            OpenAnnouncedDigest(digest, hotRow >= 0 ? digest.Rows[hotRow].First : digest.AnyFirst);
        }

        /// <summary>Where the close sits: the right end of the heading's line. One place, so the
        /// hit test and the paint cannot disagree.</summary>
        private static void DigestCloseRect(Vector2 min, DigestLayout l, out Vector2 closeMin, out Vector2 closeMax)
        {
            float right = min.X + l.Size.X - AnnouncePadX;
            float centreY = min.Y + DigestPadY + l.HeaderLineH * 0.5f;
            float half = AnnounceActionSize * 0.5f;

            closeMax = new Vector2(right, centreY + half);
            closeMin = new Vector2(right - AnnounceActionSize, centreY - half);
        }

        private void PaintDigest(ImDrawListPtr dl, AnnounceDigest d, Vector2 min, DigestLayout l,
            float alpha, bool hot, int hotRow, float actionFade, bool onClose)
        {
            Vector2 max = min + l.Size;

            // The single banner's ground - soft dark grey rather than black, see PaintAnnouncement -
            // but closer to solid. One line survives a little of the game showing through it; a
            // list does not, because whatever is behind lands between the rows and reads as more
            // rows. Hovering closes the last of the gap, as it does there.
            var ground = new Vector4(0.10f, 0.10f, 0.12f, 1f);
            dl.AddRectFilled(min, max,
                ImGui.ColorConvertFloat4ToU32(ground with { W = (hot ? 0.98f : 0.94f) * alpha }), Radius.Card);

            // Nothing may draw outside the panel. A name long enough to reach the age column is
            // cut off at the edge rather than running out over the game.
            dl.PushClipRect(min, max, true);

            float left = min.X + AnnouncePadX;
            float right = max.X - AnnouncePadX;

            // ── The heading ──
            float headerCentreY = min.Y + DigestPadY + l.HeaderLineH * 0.5f;
            using (l.HeaderFont.Push())
                dl.AddText(new Vector2(left, headerCentreY - l.HeaderH * 0.5f),
                    ImGui.ColorConvertFloat4ToU32(Ink with { W = alpha }), d.Header);

            if (actionFade > 0f)
            {
                DigestCloseRect(min, l, out var closeMin, out var closeMax);
                AnnounceGlyph(dl, FontAwesomeIcon.Times, closeMin, closeMax,
                    (onClose ? Ink : Faint) with { W = alpha * actionFade });
            }

            // One hairline between the heading and the list. The only rule on the panel: it is
            // what makes the first line read as a heading rather than as the first row.
            float ruleY = min.Y + l.RowsTop - DigestHeaderGap * 0.5f;
            dl.AddLine(new Vector2(left, ruleY), new Vector2(right, ruleY),
                ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.10f * alpha)), 1f);

            // ── The rows ──
            float fightX = left + DigestArt + DigestArtGap;
            float bodyX = fightX + l.FightCol + DigestColGap;

            for (int i = 0; i < d.Rows.Length; i++)
            {
                var row = d.Rows[i];
                float top = min.Y + l.RowsTop + i * DigestRowH;
                float centreY = top + DigestRowH * 0.5f;

                if (i == hotRow)
                {
                    dl.AddRectFilled(
                        new Vector2(left - 8f, top + 1f), new Vector2(right + 8f, top + DigestRowH - 1f),
                        ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.07f * alpha)), Radius.Small);
                }

                // The same picture the feed puts on the clear, with the same fallbacks.
                var artMin = new Vector2(left, centreY - DigestArt * 0.5f);
                var artMax = artMin + new Vector2(DigestArt, DigestArt);
                var art = CachedImage(row.Post.Art) ?? FightArt(row.Post.FightSlug, row.Post.FightLabel);

                if (art != null)
                {
                    dl.AddImageRounded(art.Handle, artMin, artMax, Vector2.Zero, Vector2.One,
                        ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, alpha)), 4f);
                }
                else
                {
                    AnnounceGlyph(dl, row.Post.Kind == "savage_tier" ? FontAwesomeIcon.Book : FontAwesomeIcon.Crown,
                        artMin, artMax, Dim with { W = alpha });
                }

                using (UiNameFont.Push())
                    dl.AddText(new Vector2(fightX, centreY - ImGui.GetTextLineHeight() * 0.5f),
                        ImGui.ColorConvertFloat4ToU32(Ink with { W = alpha }), row.Fight);

                float x = bodyX;
                using (UiRowNameFont.Push())
                {
                    float y = centreY - ImGui.GetTextLineHeight() * 0.5f;
                    dl.AddText(new Vector2(x, y), ImGui.ColorConvertFloat4ToU32(Ink with { W = alpha }), row.Who);
                    x += d.WhoW[i];

                    // The world steps back, the way the verb does on the single banner: it places
                    // the name, it is not the news.
                    dl.AddText(new Vector2(x, y), ImGui.ColorConvertFloat4ToU32(Dim with { W = alpha }), row.World);
                }

                using (UiBodyFont.Push())
                {
                    float y = centreY - ImGui.GetTextLineHeight() * 0.5f;

                    // A first clear is the one fact about a row worth a second colour. A reclear
                    // says nothing here, because nothing is what there is to say about it.
                    if (row.Kind.Length > 0)
                        dl.AddText(new Vector2(bodyX + l.NameCol + DigestKindGap, y),
                            ImGui.ColorConvertFloat4ToU32(Accent with { W = alpha }), row.Kind);

                    dl.AddText(new Vector2(right - d.AgeW[i], y),
                        ImGui.ColorConvertFloat4ToU32(Dim with { W = alpha }), row.Age);
                }
            }

            // ── What did not get a row ──
            if (d.Footer.Length > 0)
            {
                using (UiBodyFont.Push())
                    dl.AddText(new Vector2(fightX, min.Y + l.FooterTop),
                        ImGui.ColorConvertFloat4ToU32(Dim with { W = alpha }), d.Footer);
            }

            dl.PopClipRect();
        }

        /// <summary>
        /// Opens the feed at the clears a summary was about, with every one of them ringed.
        ///
        /// The same journey as pressing the single banner - the window, the tab, the right half of
        /// it, a read that lands on screen - with a set of cards marked instead of one, and marked
        /// for longer because there are several to find.
        /// </summary>
        private void OpenAnnouncedDigest(AnnounceDigest digest, bool first)
        {
            announceDigest = null;

            isMainWindowVisible = true;
            activeTab = MainTab.Achievements;
            clearsView = first ? ClearsView.First : ClearsView.Ultimate;
            ScrollFor(clearsView).ToTop = true;

            announceFocusIds.Clear();
            announceFocusIds.UnionWith(digest.Ids);
            announceFocusUntil = DateTime.UtcNow.AddSeconds(DigestFocusSeconds);

            Ratings?.RevealFeedTop(first);
        }
    }
}
#endif
