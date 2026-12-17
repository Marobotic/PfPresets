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
    /// The catch-up: one line for every clear that was waiting.
    ///
    /// WHY THIS EXISTS. Clears queue up while somebody cannot be shown them - logged out, inside a
    /// duty, in combat - and they used to come out as a banner each, one after another. Coming back
    /// to ten missed clears meant ten banners at ten seconds apiece, or ten presses on the close.
    /// That is the one thing an announcement must never be: a chore. So anything more than a
    /// single waiting clear is this instead: one line saying how many there were.
    ///
    /// ONE LINE, NOT A LIST. The first version of this listed the clears - a heading and a row
    /// each, with the fight, the name and how long ago. It was a panel of other people's evenings
    /// laid over the game, and the feed already is that list, with the art and the hearts. So the
    /// notice only counts, and pressing it opens the feed with every one of the clears it counted
    /// lit up - which is where somebody who wants the names was going anyway.
    ///
    /// It is the single banner in every other respect: the same ground, the same place, the same
    /// face, the same rise and drift, the same close, the same click-through setting.
    /// PluginUI.ClearAnnounce.cs owns the clock and the hold; this file decides what the line says
    /// and what pressing it does.
    /// </summary>
    public partial class PluginUI
    {
        /// <summary>
        /// How long the feed keeps the cards lit after a catch-up is pressed. Much longer than the
        /// single banner's twelve seconds: there are several to find, they can be on two lists,
        /// and reading down a column takes the time it takes.
        /// </summary>
        private const float DigestFocusSeconds = 90f;

        /// <summary>A catch-up on screen. Built once when it starts; nothing in it changes while
        /// it is up, so nothing is formatted per frame.</summary>
        private sealed class AnnounceDigest
        {
            /// <summary>Every clear it stands for, so the feed can light all of them.</summary>
            public HashSet<string> Ids = new(StringComparer.Ordinal);

            /// <summary>"12 clears" - the part worth reading.</summary>
            public string Count = string.Empty;

            /// <summary>" while you were away" - joining words, drawn stepped back like the
            /// single banner's verb.</summary>
            public string Tail = string.Empty;

            /// <summary>Whether any of them is an Ultimate, which decides the list pressing it
            /// opens.</summary>
            public bool AnyUltimate;
        }

        /// <summary>The catch-up on screen, or null. Never set together with announcePost: the
        /// slot holds one notification, and it is either one clear or a count of several.</summary>
        private AnnounceDigest? announceDigest;

        /// <summary>The Preview button's catch-up, built on first press.</summary>
        private AnnounceDigest? digestPreview;

        // ══════════════════════════════════════════════════════════
        //  BUILDING ONE
        // ══════════════════════════════════════════════════════════

        private static AnnounceDigest BuildDigest(AnnouncementBatch batch)
        {
            var digest = new AnnounceDigest();

            foreach (var post in batch.Posts)
            {
                digest.Ids.Add(post.Id);
                digest.AnyUltimate |= post.Kind.StartsWith("ultimate", StringComparison.Ordinal);
            }

            // Counted in clears: the ones still held by name, plus the ones the queue's cap pushed
            // out before anybody could be shown them.
            int total = batch.Posts.Count + batch.Earlier;

            // "16+" when the login read was a full page of clears this client had never seen: the
            // read is one page, so the true number is that or more, and a bare 16 would be a guess
            // presented as a count.
            digest.Count = batch.MayBeMore ? $"{total}+ clears" : $"{total} clears";

            // Away is what logging out is; busy is a duty or a fight. Both are true and neither
            // pretends to know more than which of the two it was.
            digest.Tail = batch.CatchUp ? " while you were away" : " while you were busy";

            return digest;
        }

        /// <summary>Puts a catch-up on screen from the top of its entrance, through the same reset
        /// the single banner uses so the two cannot start out of step.</summary>
        private void StartDigest(AnnounceDigest digest, bool sample)
        {
            announcePost = null;
            announceDigest = digest;
            ResetAnnouncementClock(sample);
        }

        /// <summary>The Preview button's catch-up. Built through BuildDigest rather than by hand,
        /// so the sample is worded and drawn by exactly the code a real one goes through.</summary>
        private AnnounceDigest PreviewDigest()
        {
            if (digestPreview != null)
                return digestPreview;

            var posts = new AchievementPost[12];
            for (int i = 0; i < posts.Length; i++)
                posts[i] = new AchievementPost { Id = "##preview" + i, Kind = "ultimate_reclear" };

            return digestPreview = BuildDigest(new AnnouncementBatch(posts, 0, false, true));
        }

        // ══════════════════════════════════════════════════════════
        //  MEASURING AND DRAWING
        // ══════════════════════════════════════════════════════════

        private readonly record struct DigestLayout(
            IFontHandle Font, float CountW, float TextH, Vector2 Size);

        /// <summary>Room for the close at the right end, or none in click-through, where the
        /// button does not exist. One button, not the single banner's two: a heart belongs to one
        /// post, and this is about several.</summary>
        private float DigestCloseReserve
            => config.ClearAnnouncementClickThrough ? 0f : AnnounceActionInset + AnnounceActionSize;

        private DigestLayout MeasureDigest(AnnounceDigest d)
        {
            // Digits and plain words, so whichever face the setting names can draw all of it.
            var font = AnnTextFont;
            float countW, tailW, textH;

            using (font.Push())
            {
                countW = ImGui.CalcTextSize(d.Count).X;
                tailW = ImGui.CalcTextSize(d.Tail).X;
                textH = ImGui.GetTextLineHeight();
            }

            float bodyH = MathF.Max(textH, AnnounceActionSize);

            return new DigestLayout(font, countW, textH, new Vector2(
                countW + tailW + DigestCloseReserve + AnnouncePadX * 2f,
                bodyH + AnnouncePadY * 2f));
        }

        private void DrawDigestBanner(AnnounceDigest digest, AnnounceMotion motion, bool sample)
        {
            var layout = MeasureDigest(digest);

            // Exactly where the single banner sits, by the same arithmetic: the sentence centred,
            // the reserved button space hanging off the right end. See DrawAnnouncementBanner.
            var vp = ImGui.GetMainViewport();
            var centre = new Vector2(
                vp.Pos.X + vp.Size.X * 0.5f + DigestCloseReserve * 0.5f + config.ClearAnnouncementOffsetX,
                vp.Pos.Y + vp.Size.Y * ClearAnnounceTopFraction + config.ClearAnnouncementOffsetY
                    + motion.OffsetY);

            bool clickThrough = config.ClearAnnouncementClickThrough;
            Vector2 min = centre - layout.Size * 0.5f;
            bool hot = false, pressed = false, onClose = false;

            // The paint goes on the foreground list and the click is caught by an empty window laid
            // over the same rectangle - the split DrawAnnouncementBanner explains at length, and
            // for the same reasons. Click-through is the same one thing here too: no window.
            if (!clickThrough)
            {
                ImGui.SetNextWindowPos(centre, ImGuiCond.Always, new Vector2(0.5f, 0.5f));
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
                        DigestCloseRect(min, layout.Size, out var closeMin, out var closeMax);
                        onClose = ImGui.IsMouseHoveringRect(closeMin, closeMax);
                        ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                    }
                }

                ImGui.End();
            }

            announceHovered = hot;

            float dt = ImGui.GetIO().DeltaTime;
            announceActionFade = clickThrough
                ? 0f
                : Math.Clamp(announceActionFade + (hot ? 1f : -1f) * dt / AnnounceActionFadeTime, 0f, 1f);

            PaintDigest(ImGui.GetForegroundDrawList(), digest, min, layout, motion.Alpha,
                hot, announceActionFade, onClose);

            if (!pressed)
                return;

            // The sample has no posts behind it, so any press sends it away - the same honest
            // local equivalent the single sample uses.
            if (sample || onClose)
            {
                DismissAnnouncement();
                return;
            }

            OpenAnnouncedDigest(digest);
        }

        /// <summary>Where the close sits. One place, so the hit test and the paint cannot disagree.</summary>
        private static void DigestCloseRect(Vector2 min, Vector2 size, out Vector2 closeMin, out Vector2 closeMax)
        {
            float right = min.X + size.X - AnnouncePadX;
            float centreY = min.Y + size.Y * 0.5f;
            float half = AnnounceActionSize * 0.5f;

            closeMax = new Vector2(right, centreY + half);
            closeMin = new Vector2(right - AnnounceActionSize, centreY - half);
        }

        private void PaintDigest(ImDrawListPtr dl, AnnounceDigest d, Vector2 min, DigestLayout l,
            float alpha, bool hot, float actionFade, bool onClose)
        {
            // The single banner's ground and the single banner's reasoning - see PaintAnnouncement.
            var ground = new Vector4(0.10f, 0.10f, 0.12f, 1f);
            dl.AddRectFilled(min, min + l.Size,
                ImGui.ColorConvertFloat4ToU32(ground with { W = (hot ? 0.97f : 0.88f) * alpha }), Radius.Control);

            float x = min.X + AnnouncePadX;
            float y = min.Y + l.Size.Y * 0.5f - l.TextH * 0.5f;

            using (l.Font.Push())
            {
                dl.AddText(new Vector2(x, y), ImGui.ColorConvertFloat4ToU32(Ink with { W = alpha }), d.Count);
                dl.AddText(new Vector2(x + l.CountW, y), ImGui.ColorConvertFloat4ToU32(Dim with { W = alpha }), d.Tail);
            }

            if (actionFade <= 0f)
                return;

            DigestCloseRect(min, l.Size, out var closeMin, out var closeMax);
            AnnounceGlyph(dl, FontAwesomeIcon.Times, closeMin, closeMax,
                (onClose ? Ink : Faint) with { W = alpha * actionFade });
        }

        /// <summary>
        /// Opens the feed with every clear the catch-up counted lit up.
        ///
        /// The same journey as pressing the single banner - the window, the tab, a read that lands
        /// on screen - with a set of cards marked instead of one. On the Ultimates list when any
        /// of them was an Ultimate, because that list carries first clears and reclears alike; on
        /// First clears otherwise, which is where a savage first is. The cards stay lit on both
        /// lists for as long as the mark lasts, so switching between them loses nothing.
        /// </summary>
        private void OpenAnnouncedDigest(AnnounceDigest digest)
        {
            announceDigest = null;

            isMainWindowVisible = true;
            activeTab = MainTab.Achievements;
            clearsView = digest.AnyUltimate ? ClearsView.Ultimate : ClearsView.First;
            ScrollFor(clearsView).ToTop = true;

            announceFocusIds.Clear();
            announceFocusIds.UnionWith(digest.Ids);
            announceFocusUntil = DateTime.UtcNow.AddSeconds(DigestFocusSeconds);

            Ratings?.RevealFeedTop(clearsView == ClearsView.First);
        }
    }
}
#endif
