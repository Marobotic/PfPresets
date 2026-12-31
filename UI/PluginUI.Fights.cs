#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Numerics;
using System.Threading.Tasks;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using Dalamud.Interface.ManagedFontAtlas;
using NativeMeter.Analysis;
using NativeMeter.Data;
using NativeMeter.Logs;

namespace PfPresets
{
    /// <summary>
    /// The Battle History tab: every run with the game's own picture of the duty, and a page for each with a bar per pull, who was
    /// there, and one button that sends it to FFLogs.
    ///
    /// AS FEW WORDS AS IT CAN DO WITH. Whether a run is up is a mark on its card, how a pull went is its bar. What there
    /// is to explain is said once, when it happens, by <see cref="FfLogs.Job"/>.
    /// </summary>
    public partial class PluginUI
    {
        internal FightWatch? Fights { get; set; }

        private const float FightCardH = 148f, FightCardGap = 12f, FightCardMin = 380f, FightCardRadius = 18f;
        private const float FightMargin = 16f;

        private IFontHandle? uiLargeFont, uiHeroFont, uiCardFont, uiPlainFont;
        private IFontHandle UiLargeFont => Font(ref uiLargeFont, 28f, FontWeight.SemiBold, userText: false);
        private IFontHandle UiHeroFont => Font(ref uiHeroFont, 24f, FontWeight.SemiBold, userText: false);
        private IFontHandle UiCardFont => Font(ref uiCardFont, 18f, FontWeight.SemiBold, userText: false);
        private IFontHandle UiPlainFont => Font(ref uiPlainFont, 15f);

        private static readonly Vector4 White = new(1f, 1f, 1f, 1f);
        private static readonly Vector4 OnPicture = ColorFromHex("#d3d3d8");

        private List<FightRun> fightRuns = new();
        private (HistoryStore? Store, long Version, IReadOnlyList<LogDuty>? Duties) fightRunsFrom;

        /// <summary>The run whose page is open, by when it began: the list is made anew with every battle. Null for the list.</summary>
        private DateTime? fightOpen, fightAtTop;
        private int fightPull;

        private (string Id, Task<MeterSnapshot?> Load)? fightShown;

        private void DrawFightsTab()
        {
            if (Meter == null || Fights == null)
                return;

            FfLogs fflogs = Fights.FfLogs;
            fflogs.Look();
            ReadFightRuns(fflogs);
            JudgeOldFights(fflogs);

            bool opening = DrawClearOpening();
            clearSeen = Motion.To(ImGui.GetID("##clearseen"), 0, opening ? 0f : 1f, 140f, 24f);
            if (opening)
                return;
            if (fightOutside is { } clear)
            {
                if (clearSeen < 1f)
                    DrawClearBones(clear.Run.Name, 1f - clearSeen);
                DrawFightPage(clear.Run, fflogs);
            }
            else if (fightOpen is { } began && fightRuns.Find(r => r.StartUtc == began) is { } run)
                DrawFightPage(run, fflogs);
            else
            {
                fightOpen = fightAtTop = null;
                DrawFightList(fflogs);
            }
        }

        /// <summary>How far a clear from FFLogs has taken the place of the grey shapes that stood for it.</summary>
        private float clearSeen = 1f;

        /// <summary>From the meter's battles, or without the meter from the newest logs.</summary>
        private void ReadFightRuns(FfLogs fflogs)
        {
            HistoryStore? store = Meter!.History;
            if (store == null)
                fflogs.ReadDuties();

            var from = (store, store?.Version ?? 0, store == null ? fflogs.Duties : null);
            if (from == fightRunsFrom)
                return;
            fightRunsFrom = from;
            fightRuns = store != null ? FightRuns.From(store.Entries)
                : FightRuns.From(fflogs.Duties ?? [], territory => Fights!.DutyOf(territory).ImageId);
        }

        // ── All of them ───────────────────────────────────────────

        private void DrawFightList(FfLogs fflogs)
        {
            ImGui.PushStyleVar(ImGuiStyleVar.ItemSpacing, Vector2.Zero);
            ImGui.SetCursorPosX(ImGui.GetCursorPosX() + FightMargin);
            ImGui.BeginChild("##fights", new Vector2(ImGui.GetContentRegionAvail().X, 0f), false);
            try
            {
                float width = ImGui.GetWindowWidth() - FightMargin * 2f;
                float left = ImGui.GetCursorScreenPos().X;
                // The wide window has the page's name over it already.
                bool named = config.Device == DeviceLayout.Landscape;
                ImGui.Dummy(new Vector2(0f, named ? 4f : 20f));
                if (!named)
                {
                    Vector2 title = ImGui.GetCursorScreenPos();
                    FightText(UiLargeFont, "Battle History", White);
                    Vector2 below = ImGui.GetCursorScreenPos();
                    using (UiLargeFont.Push())
                        title += new Vector2(ImGui.CalcTextSize("Battle History").X + 10f, (ImGui.GetTextLineHeight() - ChipHeight) * 0.5f);
                    DrawChip(title, AlphaTag, AccentYellow);
                    ImGui.SetCursorScreenPos(below);
                }

                DrawArchonLine(fflogs, width);
                DrawFightNow(fflogs, width);
                bool reading = fightRuns.Count == 0 && Meter!.History == null && fflogs.Duties == null && fflogs.Files.Count > 0;
                float seen = Motion.To(ImGui.GetID("##fightsseen"), 0, reading ? 0f : 1f, 140f, 24f);
                if (reading)
                {
                    DrawFightBones(width);
                    return;
                }
                if (fightRuns.Count == 0)
                {
                    DrawNoFights(width);
                    return;
                }
                if (seen < 1f)
                {
                    // The grey shapes stay under the cards until those are there.
                    Vector2 back = ImGui.GetCursorScreenPos();
                    DrawFightBones(width, 1f - seen);
                    ImGui.SetCursorScreenPos(back);
                }
                int drawn = Motion.Mark(ImGui.GetWindowDrawList());

                DrawFightsPerPage(width);
                int columns = Math.Max(1, (int)((width + FightCardGap) / (FightCardMin + FightCardGap)));
                float cardW = (width - (columns - 1) * FightCardGap) / columns;
                DateTime day = default;
                int inRow = 0;
                foreach (FightRun run in RunsOnPage())
                {
                    DateTime of = run.StartUtc.ToLocalTime().Date;
                    if (of != day)
                    {
                        if (inRow > 0)
                            ImGui.Dummy(new Vector2(0f, FightCardH + FightCardGap));
                        // The first one has the choice of how many beside it.
                        bool beside = day == default && fightRuns.Count > 10;
                        ImGui.Dummy(new Vector2(0f, beside ? 18f : day == default ? 16f : 12f));
                        FightText(UiCaptionFont, FightDay(of), Dim, 4f);
                        ImGui.Dummy(new Vector2(0f, beside ? 16f : 10f));
                        day = of;
                        inRow = 0;
                    }

                    Vector2 at = ImGui.GetCursorScreenPos();
                    DrawFightCard(run, new Vector2(left + inRow * (cardW + FightCardGap), at.Y), new Vector2(cardW, FightCardH), fflogs);
                    ImGui.SetCursorScreenPos(at);
                    if (++inRow == columns)
                    {
                        ImGui.Dummy(new Vector2(0f, FightCardH + FightCardGap));
                        inRow = 0;
                    }
                }
                ImGui.Dummy(new Vector2(0f, (inRow > 0 ? FightCardH : 0f) + FightMargin));
                DrawFightPager(width);
                Motion.Shape(ImGui.GetWindowDrawList(), drawn, default, alpha: seen);
            }
            finally
            {
                ImGui.EndChild();
                ImGui.PopStyleVar();
            }
        }

        // ── A page at a time ──────────────────────────────────────

        private static readonly string[] FightsPerPage = { "10", "20", "30" };
        private int fightPage;

        private int PageSize => Math.Clamp(config.FightsPerPage, 10, 30);
        private int LastPage => Math.Max(0, (fightRuns.Count - 1) / PageSize);

        private IEnumerable<FightRun> RunsOnPage() => fightRuns.Skip((fightPage = Math.Clamp(fightPage, 0, LastPage)) * PageSize).Take(PageSize);

        private void DrawFightsPerPage(float width)
        {
            if (fightRuns.Count <= 10)
                return;
            // On the line of the first day.
            const float wide = 156f;
            Vector2 before = ImGui.GetCursorScreenPos(), min = before + new Vector2(0f, 9f);
            using (UiPlainFont.Push())
            {
                const string says = "On a page";
                ImGui.GetWindowDrawList().AddText(new Vector2(min.X + width - wide - 12f - ImGui.CalcTextSize(says).X, min.Y + 9f), ImGui.ColorConvertFloat4ToU32(Dim), says);
            }
            int chosen = PageSize / 10 - 1;
            ImGui.SetCursorScreenPos(min + new Vector2(width - wide, 0f));
            if (DrawIosSegmented("##fightsperpage", FightsPerPage, ref chosen, wide))
            {
                fightPage = fightPage * PageSize / ((chosen + 1) * 10); // the same raids stay in sight
                config.FightsPerPage = (chosen + 1) * 10;
                config.Save();
            }
            ImGui.SetCursorScreenPos(before);
        }

        private void DrawFightPager(float width)
        {
            if (LastPage == 0)
                return;
            const float size = 40f;
            Vector2 min = ImGui.GetCursorScreenPos();
            string says = $"{fightPage * PageSize + 1} to {Math.Min(fightRuns.Count, (fightPage + 1) * PageSize)} of {fightRuns.Count}";
            float middle = min.X + width * 0.5f;
            FightTextAt(ImGui.GetWindowDrawList(), UiPlainFont, says, OnPicture, new Vector2(middle, min.Y + 12f), centred: true);
            if (fightPage > 0 && RotationButton("##fightsnewer", FontAwesomeIcon.ChevronLeft, "Newer", new Vector2(middle - 96f - size, min.Y), size))
                Turn(-1);
            if (fightPage < LastPage && RotationButton("##fightsolder", FontAwesomeIcon.ChevronRight, "Older", new Vector2(middle + 96f, min.Y), size))
                Turn(1);
            ImGui.SetCursorScreenPos(min);
            ImGui.Dummy(new Vector2(width, size + FightMargin));

            void Turn(int by)
            {
                fightPage += by;
                ImGui.SetScrollY(0f);
            }
        }

        /// <summary>
        /// The run that is going on: where, which pull, who is there and what they do, and the button that sends it to FFLogs
        /// as it happens. Over the list, and only in a duty.
        /// </summary>
        private void DrawFightNow(FfLogs fflogs, float width)
        {
            if (Fights is not { Here: not 0 } fights)
                return;

            const float headH = 156f, rowH = 40f, pad = 16f, icon = 26f, buttonH = 44f;
            FightWatch.Duty duty = fights.DutyOf(fights.Here);
            MeterSnapshot? fight = Meter!.Now;
            var numbers = new Dictionary<string, int>();
            var deaths = new Dictionary<string, int>();
            foreach (MeterPlayer p in fight?.Players ?? [])
                if (!p.IsEnemy)
                    (numbers[p.Name], deaths[p.Name]) = (p.RDps, p.Deaths);
            // The others come without the player. In an alliance raid the first group is the player's own.
            var party = pfAutomation.GetOtherPartyMemberDetails().Where(m => !m.IsSupportNpc && m.AllianceIndex == 0).ToList();
            if (LocalIdentity?.Invoke() is { } me)
                party.Insert(0, new PartyMemberInfo(1, pfAutomation.GetLocalJobAndLevel().JobId, me.Name, 0, string.Empty, 0, false));
            party = party.OrderByDescending(m => numbers.GetValueOrDefault(m.Name)).ToList();
            int columns = width >= 760f ? 4 : 2, rows = (party.Count + columns - 1) / columns;
            float height = headH + (rows > 0 ? rows * rowH + pad : 0f);

            ImGui.Dummy(new Vector2(0f, 16f));
            FightText(UiCaptionFont, "Now", Dim, 4f);
            ImGui.Dummy(new Vector2(0f, 10f));

            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos(), max = min + new Vector2(width, height), headEnd = new(max.X, min.Y + headH);
            dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(Field), FightCardRadius);
            DrawDutyPicture(dl, duty.ImageId, min, headEnd, FightCardRadius, rows > 0 ? ImDrawFlags.RoundCornersTop : ImDrawFlags.RoundCornersAll, behind: Field);
            Shade(dl, new Vector2(min.X, min.Y + headH * 0.15f), headEnd, rows > 0 ? Field : Ground, 1f);
            dl.AddRect(min, max, ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.12f)), FightCardRadius);

            UploadJob? job = fflogs.Job;
            bool ours = job is { Live: true, Busy: true };
            DrawNowChip(dl, ours && job!.Step == UploadStep.Uploading ? "Live" : fights.InCombat ? "In combat" : "In progress",
                ours && job!.Step == UploadStep.Uploading ? Negative : fights.InCombat ? AccentYellow : Positive, min + new Vector2(14f, 14f));

            float buttonW = 0f;
            string note = string.Empty;
            var at = new Vector2(max.X - pad, headEnd.Y - 14f - buttonH);
            if (ours)
            {
                buttonW = 104f;
                ImGui.SetCursorScreenPos(at - new Vector2(buttonW, 0f));
                if (BigButton("##nowstop", "Stop", FontAwesomeIcon.Times, new Vector2(buttonW, buttonH), false))
                {
                    if (fflogs.LiveSince != null && job!.Step == UploadStep.Uploading)
                        fflogs.EndLive();
                    else
                        fflogs.Cancel(job!);
                }
            }
            else if (fflogs.JobOf(fights.HereSince, DateTime.UtcNow) is { Live: true, Step: UploadStep.Waiting } next)
                note = next.Says;
            else if (fflogs.SentOf(fights.HereSince, DateTime.UtcNow) is { Link: { } report })
            {
                buttonW = 148f;
                ImGui.SetCursorScreenPos(at - new Vector2(buttonW, 0f));
                if (BigButton("##nowreport", "On FFLogs", FontAwesomeIcon.Check, new Vector2(buttonW, buttonH), false))
                    NativeMeter.Logs.Links.Go(report);
            }
            else if (fflogs.CanGoLive && ArchonTakes(fflogs))
            {
                buttonW = 128f;
                ImGui.SetCursorScreenPos(at - new Vector2(buttonW, 0f));
                if (BigButton("##nowlive", "Go live", FontAwesomeIcon.BroadcastTower, new Vector2(buttonW, buttonH), true))
                    fights.GoLive();
            }
            else if (!fflogs.CanGoLive)
                note = config.MeterChoice == MeterChoice.Native ? "No combat log is being written" : "Start ACT to go live";
            if (note.Length > 0)
                using (UiPlainFont.Push())
                {
                    buttonW = ImGui.CalcTextSize(note).X;
                    dl.AddText(new Vector2(at.X - buttonW, headEnd.Y - 32f), ImGui.ColorConvertFloat4ToU32(Dim), note);
                }

            float textW = width - pad * 2f - buttonW - 14f;
            string says = ours && job!.Step != UploadStep.Uploading ? job.Says
                : job is { Live: true, Step: UploadStep.Failed } ? job.Error
                : fights.InCombat ? $"Pull {Math.Max(1, fights.HerePulls)}, {FightLength(fight is { IsActive: true } ? fight.DurationSeconds : 0)}"
                : fights.HerePulls == 0 ? "Before the first pull" : fights.HerePulls == 1 ? "1 pull so far" : $"{fights.HerePulls} pulls so far";
            using (UiPlainFont.Push())
                dl.AddText(new Vector2(min.X + pad, headEnd.Y - 32f), ImGui.ColorConvertFloat4ToU32(job is { Live: true } && says == job.Says ? JobText(job) : OnPicture), Fit(says, textW));
            if (job is { Step: UploadStep.Failed } && says == job.Error && ImGui.IsWindowHovered() && ImGui.IsMouseHoveringRect(new Vector2(min.X + pad, headEnd.Y - 36f), new Vector2(min.X + pad + textW, headEnd.Y - 8f)))
                WrappedTooltip(job.Error);
            // Beside the button if it fits there, else on a line of its own above it.
            string name = FightName(duty.Name ?? string.Empty);
            using (UiHeroFont.Push())
            {
                bool beside = ImGui.CalcTextSize(name).X <= textW;
                float y = headEnd.Y - (beside ? 36f : 14f + buttonH + 4f) - ImGui.GetTextLineHeight();
                dl.AddText(new Vector2(min.X + pad, y), ImGui.ColorConvertFloat4ToU32(White), Fit(name, width - pad * 2f));
            }

            float cellW = (width - pad * 2f - (columns - 1) * 20f) / columns;
            for (int i = 0; i < party.Count; i++)
            {
                PartyMemberInfo member = party[i];
                float x = min.X + pad + i % columns * (cellW + 20f), cy = headEnd.Y + 4f + (i / columns + 0.5f) * rowH, right = x + cellW;
                if (TryGetIconHandle(62100 + member.JobId, out var jobIcon))
                    dl.AddImage(jobIcon, new Vector2(x, cy - icon * 0.5f), new Vector2(x + icon, cy + icon * 0.5f), Vector2.Zero, Vector2.One, member.IsOffline ? 0x66FFFFFF : 0xFFFFFFFF);
                if (numbers.TryGetValue(member.Name, out int number) && number > 0)
                    using (UiNameFont.Push())
                    {
                        string text = FightNumber(number);
                        right -= ImGui.CalcTextSize(text).X;
                        dl.AddText(new Vector2(right, cy - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(White), text);
                        right -= 8f;
                    }
                right -= DrawDeaths(dl, deaths.GetValueOrDefault(member.Name), new Vector2(right, cy));
                using (UiPlainFont.Push())
                {
                    // The first name on its own before a cut one.
                    float room = right - x - icon - 10f;
                    string who = ImGui.CalcTextSize(member.Name).X <= room ? member.Name : member.Name.Split(' ')[0];
                    dl.AddText(new Vector2(x + icon + 10f, cy - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(member.IsOffline ? Faint : Ink), Fit(who, room));
                }
            }

            ImGui.SetCursorScreenPos(min);
            ImGui.Dummy(new Vector2(width, height + 12f));
        }

        private void DrawNowChip(ImDrawListPtr dl, string text, Vector4 dot, Vector2 min)
        {
            using (UiCaptionFont.Push())
            {
                Vector2 ts = ImGui.CalcTextSize(text);
                dl.AddRectFilled(min, min + new Vector2(ts.X + 38f, 26f), ImGui.ColorConvertFloat4ToU32(new Vector4(0f, 0f, 0f, 0.65f)), 13f);
                float pulse = 0.7f + 0.3f * MathF.Sin((float)ImGui.GetTime() * 3f);
                dl.AddCircleFilled(min + new Vector2(16f, 13f), 4f, ImGui.ColorConvertFloat4ToU32(dot with { W = pulse }), 20);
                dl.AddText(min + new Vector2(27f, (26f - ts.Y) * 0.5f), ImGui.ColorConvertFloat4ToU32(White), text);
            }
        }

        /// <summary>How often somebody died: a skull and a number, up to <paramref name="end"/>. Nothing for nobody's death.</summary>
        /// <returns>The room it took.</returns>
        private float DrawDeaths(ImDrawListPtr dl, int deaths, Vector2 end)
        {
            if (deaths == 0)
                return 0f;
            const float skull = 14f, gap = 5f;
            string text = deaths.ToString(CultureInfo.InvariantCulture);
            using (UiNameFont.Push())
            {
                Vector2 ts = ImGui.CalcTextSize(text);
                dl.AddText(new Vector2(end.X - ts.X, end.Y - ts.Y * 0.5f), ImGui.ColorConvertFloat4ToU32(DeathRed), text);
                DrawGlyphAtOn(dl, FontAwesomeIcon.Skull, new Vector2(end.X - ts.X - gap - skull, end.Y - skull * 0.5f), skull, DeathRed, UiIconSmall);
                return ts.X + gap + skull + 12f;
            }
        }

        private static readonly Vector4 DeathRed = ColorFromHex("#ff6961");

        private static string FightNumber(int number) => number >= 1000 ? $"{(number / 1000f).ToString("0.0", CultureInfo.InvariantCulture)}k" : number.ToString(CultureInfo.InvariantCulture);

        /// <summary>The list while the logs are read: its cards, without anything on them yet.</summary>
        private static void DrawFightBones(float width, float alpha = 1f)
        {
            ImGui.Dummy(new Vector2(0f, 42f));
            var dl = ImGui.GetWindowDrawList();
            int drawn = Motion.Mark(dl);
            Vector2 min = ImGui.GetCursorScreenPos();
            int columns = Math.Max(1, (int)((width + FightCardGap) / (FightCardMin + FightCardGap)));
            float cardW = (width - (columns - 1) * FightCardGap) / columns;
            for (int i = 0; i < columns * 3; i++)
            {
                Vector2 at = min + new Vector2(i % columns * (cardW + FightCardGap), i / columns * (FightCardH + FightCardGap));
                Motion.Bone(dl, at, new Vector2(cardW, FightCardH), FightCardRadius);
                Motion.Bone(dl, at + new Vector2(16f, FightCardH - 56f), new Vector2(cardW * 0.45f, 15f), 7f);
                Motion.Bone(dl, at + new Vector2(16f, FightCardH - 32f), new Vector2(cardW * 0.28f, 12f), 6f);
            }
            Motion.Shape(dl, drawn, default, alpha: alpha);
            ImGui.Dummy(new Vector2(width, 3f * (FightCardH + FightCardGap)));
        }

        private void DrawNoFights(float width)
        {
            var dl = ImGui.GetWindowDrawList();
            Vector2 at = ImGui.GetCursorScreenPos() + new Vector2(width * 0.5f, 150f);
            DrawLucide(dl, "swords", at - new Vector2(24f, 60f), 48f, Faint);
            FightTextAt(dl, UiCardFont, "No fights yet", White, at, centred: true);
            FightTextAt(dl, UiPlainFont, "Your next duty shows up here.", Dim, at + new Vector2(0f, 28f), centred: true);
        }

        private void DrawFightCard(FightRun run, Vector2 min, Vector2 size, FfLogs fflogs)
        {
            if (!ImGui.IsRectVisible(min, min + size))
                return;
            var dl = ImGui.GetWindowDrawList();
            var max = min + size;
            const float round = 42f;
            var button = new Vector2(max.X - 14f - round, max.Y - 14f - round);

            // The round button first: the card under it is a button too, and the first one gets the click.
            SentRun? sent = fflogs.SentOf(run.StartUtc, run.EndUtc);
            UploadJob? job = JobOf(run, fflogs);
            bool canUpload = sent?.Link != null || job is { Busy: true } || ArchonTakes(fflogs) && fflogs.LogOf(run.StartUtc, run.EndUtc, run.Character) != null;
            // A run that is live says so, and that is all: it is ended on the card of what goes on now, not here by a slip.
            bool isLive = job is { Live: true, Busy: true };
            bool hot = false;
            if (canUpload && !isLive)
            {
                ImGui.SetCursorScreenPos(button);
                if (ImGui.InvisibleButton($"##up{run.StartUtc.Ticks}", new Vector2(round)))
                    PressUpload(run, sent, job, fflogs);
                hot = ImGui.IsItemHovered();
                if (hot)
                    PaddedTooltip(job is { Step: UploadStep.Waiting } ? "Don't upload" : job is { Busy: true } ? "Stop" : sent?.Link != null ? "Open on FFLogs" : "Upload");
            }

            ImGui.SetCursorScreenPos(min);
            if (ImGui.InvisibleButton($"##run{run.StartUtc.Ticks}", size))
            {
                OpenRun(run);
            }
            bool over = ImGui.IsItemHovered();
            if (over || hot)
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
            if (over && !hot && job is { Step: UploadStep.Failed })
                WrappedTooltip(job.Error); // the card has room for one line

            DrawDutyPicture(dl, run.ImageId, min, max, FightCardRadius);
            Shade(dl, new Vector2(min.X, min.Y + size.Y * 0.2f), max, Ground, 0.92f);
            dl.AddRect(min, max, ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, over ? 0.28f : 0.1f)), FightCardRadius);

            if (run.Cleared)
                DrawFightChip(dl, "Cleared", min + new Vector2(14f, 14f));

            string grade = GradeOfRun(run);
            if (grade.Length > 0)
                using (UiHeroFont.Push())
                {
                    // On a ground of its own, like "Cleared" across from it: some of the pictures are as bright as the letter.
                    Vector2 ts = ImGui.CalcTextSize(grade);
                    var chip = new Vector2(max.X - 12f - ts.X - 20f, min.Y + 12f);
                    dl.AddRectFilled(chip, chip + new Vector2(ts.X + 20f, 34f), ImGui.ColorConvertFloat4ToU32(new Vector4(0f, 0f, 0f, 0.65f)), 12f);
                    dl.AddText(chip + new Vector2(10f, (34f - ts.Y) * 0.5f), ImGui.ColorConvertFloat4ToU32(GradeColour(grade)), grade);
                }

            float textW = size.X - 32f - (canUpload || isLive ? round + 12f : 0f);
            string says = job is null ? string.Empty : CardSays(job);
            using (UiPlainFont.Push())
                dl.AddText(new Vector2(min.X + 16f, max.Y - 34f), ImGui.ColorConvertFloat4ToU32(says.Length > 0 ? JobText(job!) : OnPicture),
                    Fit(says.Length > 0 ? says : FightSummary(run), textW));
            using (UiCardFont.Push())
                dl.AddText(new Vector2(min.X + 16f, max.Y - 36f - ImGui.GetTextLineHeight()), ImGui.ColorConvertFloat4ToU32(White), Fit(FightName(run.Name), textW));

            if (canUpload || isLive)
            {
                bool busy = job is { Busy: true }, up = sent?.Link != null;
                Vector4 fill = busy || up ? new Vector4(1f, 1f, 1f, hot ? 0.28f : 0.17f) : hot ? AccentHover : Accent;
                Vector2 centre = button + new Vector2(round * 0.5f);
                dl.AddCircleFilled(centre, round * 0.5f, ImGui.ColorConvertFloat4ToU32(fill), 40);
                int sign = Motion.Mark(dl);
                if (isLive)
                    dl.AddCircleFilled(centre, 5f + 1.2f * MathF.Sin((float)ImGui.GetTime() * 3f), ImGui.ColorConvertFloat4ToU32(Negative), 24);
                else if (job is { Step: UploadStep.Waiting } && !hot)
                    DrawGlyphAtOn(dl, FontAwesomeIcon.Clock, button + new Vector2(12f), round - 24f, White, UiIconRow);
                else if (busy && !hot)
                    DrawTurning(dl, centre, 11f, White, job is { Step: UploadStep.Installing or UploadStep.Uploading, Live: false, Progress: > 0 and < 1 } ? (float)job.Progress : null);
                else
                    DrawGlyphAtOn(dl, busy ? FontAwesomeIcon.Times : up ? FontAwesomeIcon.Check : FontAwesomeIcon.ArrowUp, button + new Vector2(12f), round - 24f,
                        up && !busy ? Positive : White, UiIconRow);
                Motion.Shape(dl, sign, centre, Motion.Pop(ImGui.GetID($"##up{run.StartUtc.Ticks}"), busy ? 1 : up ? 2 : 0));
            }
        }

        /// <summary>While it goes up: how much of how much, and how fast. The ring in the button says how far.</summary>
        private static string CardSays(UploadJob job) => job is { Step: UploadStep.Uploading, Live: false, Total: > 0 }
            ? $"{Megabytes(job.Bytes)} of {Megabytes(job.Total)} MB{(job.Speed > 0 ? $", {Speed(job)}" : string.Empty)}"
            : job.Says;

        /// <summary>The upload of this run: going on, waiting for that, or just over.</summary>
        private static UploadJob? JobOf(FightRun run, FfLogs fflogs) =>
            fflogs.JobOf(run.StartUtc, run.EndUtc);

        private static Vector4 JobText(UploadJob job) => job.Step switch
        {
            UploadStep.Failed => ColorFromHex("#ff6961"),
            UploadStep.Done => Positive,
            UploadStep.SignIn => AccentYellow,
            _ => OnPicture,
        };

        /// <summary>The circle that turns while something is under way, or fills up when it is known how far that is.</summary>
        private static void DrawTurning(ImDrawListPtr dl, Vector2 centre, float radius, Vector4 colour, float? done = null)
        {
            if (done is { } part)
            {
                dl.AddCircle(centre, radius, ImGui.ColorConvertFloat4ToU32(colour with { W = 0.25f }), 40, 2.4f);
                dl.PathArcTo(centre, radius, -MathF.PI * 0.5f, MathF.PI * (2f * part - 0.5f), 40);
                dl.PathStroke(ImGui.ColorConvertFloat4ToU32(colour), ImDrawFlags.None, 2.4f);
                return;
            }
            float from = (float)(ImGui.GetTime() * 5.0 % (Math.PI * 2));
            dl.PathArcTo(centre, radius, from, from + MathF.PI * 1.4f, 28);
            dl.PathStroke(ImGui.ColorConvertFloat4ToU32(colour), ImDrawFlags.None, 2.4f);
        }

        private static string FightSummary(FightRun run)
        {
            string length = FightLength(run.Pulls[run.Best].Seconds);
            return run.Pulls.Count == 1 ? $"1 pull, {length}" : $"{run.Pulls.Count} pulls, {(run.Cleared ? length : $"best {length}")}";
        }

        /// <summary>When which run was last pressed: a second press of a quick hand must not take it back.</summary>
        private (DateTime Run, DateTime At) uploadPressed;

        /// <summary>On FFLogs already: opens it there. On its way: stops it. Else sends it, and its card says how that goes.</summary>
        private void PressUpload(FightRun run, SentRun? sent, UploadJob? job, FfLogs fflogs)
        {
            if (uploadPressed.Run == run.StartUtc && DateTime.UtcNow - uploadPressed.At < TimeSpan.FromSeconds(1))
                return;
            uploadPressed = (run.StartUtc, DateTime.UtcNow);
            if (job is { Busy: true })
                fflogs.Cancel(job);
            else if (sent?.Link is { } link)
                NativeMeter.Logs.Links.Go(link);
            else
                fflogs.Upload(run.StartUtc, run.EndUtc, run.Character);
        }

        // ── One of them ───────────────────────────────────────────

        private void DrawFightPage(FightRun run, FfLogs fflogs)
        {
            const float footH = 78f, round = 38f;
            FollowTeam(run);
            ReadAnalysis(run);
            // A player's page needs the room more than the picture does.
            bool tight = OnPlayerPage;
            float heroH = tight ? 72f : 190f;
            FollowPulls(run);
            fightPull = Math.Clamp(fightPull, 0, run.Pulls.Count - 1);

            ImGui.PushStyleVar(ImGuiStyleVar.ItemSpacing, Vector2.Zero);
            Vector2 page = ImGui.GetCursorScreenPos();
            Vector2 all = ImGui.GetContentRegionAvail();
            SentRun? sent = fflogs.SentOf(run.StartUtc, run.EndUtc);
            UploadJob? job = JobOf(run, fflogs);
            // While one is under way, or has failed, its card stands where the buttons are.
            bool card = job is { Step: not (UploadStep.Done or UploadStep.NeedsApp or UploadStep.NeedsLogin) };
            bool canUpload = fightOutside == null && ArchonTakes(fflogs) && fflogs.LogOf(run.StartUtc, run.EndUtc, run.Character) != null;
            bool foot = (!tight || fightOutside is { Alone: true }) && (fightOutside != null || canUpload || sent?.Link != null || Meter!.History != null);
            // The button that was pressed grows into that card, and the card back into the button that opens the report.
            float grown = Math.Clamp(Motion.To(ImGui.GetID($"##grown{run.StartUtc.Ticks}"), 0, card ? 1f : 0f, 240f, 27f), 0f, 1f);
            float cardH = JobCardH + FightMargin * 1.5f, buttonsH = foot ? footH : FightMargin;
            float below = buttonsH + (cardH - buttonsH) * grown;

            // Without a scrollbar, so that the page and the buttons under it are one column.
            ImGui.BeginChild("##fight", new Vector2(all.X, all.Y - below), false,
                ImGuiWindowFlags.NoScrollbar | (RotationTakesWheel() ? ImGuiWindowFlags.NoScrollWithMouse : ImGuiWindowFlags.None));
            rotationHovered = false;
            if (fightAtTop != run.StartUtc)
            {
                fightAtTop = run.StartUtc;
                ImGui.SetScrollY(0f);
            }
            try
            {
                var dl = ImGui.GetWindowDrawList();
                int drawn = Motion.Mark(dl);
                Vector2 min = ImGui.GetCursorScreenPos();
                float width = ImGui.GetWindowWidth();
                float column = MathF.Min(width, FightColumnMax) - FightMargin * 2f, left = min.X + (width - column) * 0.5f;
                Vector2 title = tight ? new Vector2(left + round + 12f, min.Y + 14f) : new Vector2(left, min.Y + heroH - 24f);

                DrawDutyPicture(dl, run.ImageId, min, new Vector2(min.X + width, min.Y + heroH), 0f);
                Shade(dl, min, new Vector2(min.X + width, min.Y + heroH + 1f), Ground, 1f);
                ImGui.SetCursorScreenPos(new Vector2(left - 2f, min.Y + 14f));
                if (RoundButton("##fightback", FontAwesomeIcon.ChevronLeft, round)
                    || (ImGui.IsWindowFocused(ImGuiFocusedFlags.RootAndChildWindows) && ImGui.IsKeyPressed(ImGuiKey.Escape)))
                {
                    // From a player back to the party, and from there to the list, or to the clear it was opened from.
                    if (tight && fightOutside is not { Alone: true })
                        (fightView, fightAtTop) = (0, null);
                    else
                        CloseFight();
                }

                using ((tight ? UiCardFont : UiHeroFont).Push())
                    dl.AddText(tight ? title : title - new Vector2(0f, ImGui.GetTextLineHeight()), ImGui.ColorConvertFloat4ToU32(White), Fit(FightName(run.Name), left + column - title.X));
                FightTextAt(dl, UiPlainFont, $"{FightDay(run.StartUtc.ToLocalTime().Date)}, {FightClock(run.StartUtc)} to {FightClock(run.EndUtc)}", OnPicture, tight ? title + new Vector2(0f, 21f) : title + new Vector2(0f, 2f));

                float top = min.Y + heroH + (tight ? 6f : 18f);
                ImGui.SetCursorScreenPos(new Vector2(left, top));
                // Every row begins where the first one does, not at the window's edge.
                ImGui.BeginGroup();
                if (tight)
                    DrawPlayerPage(run, column);
                else
                    DrawRunPage(run, column);
                ImGui.EndGroup();
                ImGui.Dummy(new Vector2(0f, FightMargin));

                // What is longer than the page runs out at its foot instead of being cut.
                Vector2 fade = ImGui.GetWindowPos() + new Vector2(0f, ImGui.GetWindowHeight() - 48f);
                if (ImGui.GetScrollY() < ImGui.GetScrollMaxY() - 1f)
                    dl.AddRectFilledMultiColor(fade, fade + new Vector2(width, 48f), ImGui.ColorConvertFloat4ToU32(Ground with { W = 0f }), ImGui.ColorConvertFloat4ToU32(Ground with { W = 0f }),
                        ImGui.ColorConvertFloat4ToU32(Ground), ImGui.ColorConvertFloat4ToU32(Ground));
                Motion.Shape(dl, drawn, default, alpha: clearSeen);
            }
            finally
            {
                ImGui.EndChild();
            }

            float pageW = MathF.Min(all.X, FightColumnMax) - FightMargin * 2f, pageL = page.X + (all.X - pageW) * 0.5f;
            var under = ImGui.GetWindowDrawList();
            var cardMin = new Vector2(pageL, page.Y + all.Y - cardH + FightMargin * 0.5f);
            var buttonMin = new Vector2(pageL, page.Y + all.Y - footH + 12f);
            bool grows = grown is > 0f and < 1f;
            float lower = 0f;
            if (grows)
            {
                Vector2 from = Vector2.Lerp(buttonMin, cardMin, grown), size = Vector2.Lerp(new Vector2(pageW - (canUpload ? 60f : 0f), 50f), new Vector2(pageW, JobCardH), grown);
                Vector4 fill = foot ? Vector4.Lerp(Accent, Field, MathF.Min(1f, grown * 1.6f)) : Field with { W = Field.W * grown };
                under.AddRectFilled(from, from + size, ImGui.ColorConvertFloat4ToU32(fill), 14f + 10f * grown);
                lower = from.Y + size.Y * 0.5f - cardMin.Y - JobCardH * 0.5f;
            }
            int above = Motion.Mark(under);
            if (card)
                DrawJobCard(under, fflogs, job!, cardMin, pageW, filled: !grows);
            else if (foot)
                DrawFightButtons(run, sent, job, canUpload, fflogs, buttonMin, pageW);
            // The card's words stay in the middle of it. The button's own box only comes when this one is as small.
            Motion.Shape(under, above, default, alpha: card ? grown * 2f - 1f : 1f - grown * 6f, move: new Vector2(0f, card ? lower : 0f));
            ImGui.PopStyleVar();
        }

        /// <summary>The pulls, how the one that is lit went, and everybody who was in it.</summary>
        private void DrawRunPage(FightRun run, float width)
        {
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            float top = min.Y + DrawBosses(run, min, width);
            if (run.Pulls.Count > 1)
            {
                ImGui.SetCursorScreenPos(new Vector2(min.X, top));
                DrawPullMarks(run, width);
                top += PullMarksH + 10f;
            }
            RunPull pull = run.Pulls[fightPull];
            PullReport? report = analysisMine[fightPull];
            var line = new Vector2(min.X, top);
            float x = line.X, right = line.X + width;
            using (UiPersonFont.Push())
            {
                string label = run.Pulls.Count > 1 ? $"Pull {fightPull + 1}" : FightLength(pull.Seconds);
                dl.AddText(line, ImGui.ColorConvertFloat4ToU32(White), label);
                x += ImGui.CalcTextSize(label).X + 10f;
            }
            string result = report?.Enrage != null ? "Enrage" : pull.Result;
            using (UiPlainFont.Push())
            {
                right -= ImGui.CalcTextSize(result).X;
                dl.AddText(new Vector2(right, line.Y + 4f), ImGui.ColorConvertFloat4ToU32(result is "Cleared" or "Killed" ? Positive : result == "Enrage" ? AccentYellow : Dim), result);
                right -= 14f;
            }
            // Everybody's in that pull.
            right -= DrawDeaths(dl, ShownFight(pull)?.Players.Where(p => !p.IsEnemy).Sum(p => p.Deaths) ?? 0, new Vector2(right, line.Y + 14f));
            string about = string.Join(", ", new[] { run.Pulls.Count > 1 ? FightLength(pull.Seconds) : string.Empty, BossOf(run, fightPull), LeftOf(run, fightPull) }.Where(t => t.Length > 0));
            using (UiPlainFont.Push())
                dl.AddText(new Vector2(x, line.Y + 4f), ImGui.ColorConvertFloat4ToU32(OnPicture), Fit(about, right - x));
            ImGui.SetCursorScreenPos(line);
            ImGui.Dummy(new Vector2(width, 40f));

            if (report != null)
                DrawEnrage(report, ShownFight(pull), width);
            if (TeamReading)
                DrawTeamBones(width);
            else
            {
                DrawFightParty(pull, report, width);
                DrawTeamError(width);
            }
            if (Array.TrueForAll(analysisMine, r => r == null))
            {
                if (Meter!.OldPulls?.Reading == run.StartUtc)
                    DrawAnalysisNote("Reading this fight from its log...", width);
                else if (Meter.FfLogs.Files.Count > 0 && Meter.FfLogs.LogOf(run.StartUtc, run.EndUtc, run.Character) == null)
                    DrawAnalysisNote("Its log is gone, so there are no marks.", width);
            }
        }

        private const float PullMarksH = 26f, PullMarkH = 5f, PullMarkMax = 54f;

        /// <summary>
        /// A thin mark for every pull, filled as far as it came and green for a kill. The one looked at is lit, and the line under them says
        /// the rest of it. They were bars as high as 84 (Maro, 2026-12-31: "the big lines are kinda terrible looking").
        /// </summary>
        private void DrawPullMarks(FightRun run, float width)
        {
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            var pulls = PullsShown(run);
            float wide = PullMarkWidth(pulls.Count, width, out float gap);
            double longest = run.Pulls.Max(p => p.Seconds);
            int phases = analysisMine.Max(r => (int?)r?.Phases.Count) ?? 1;
            for (int place = 0; place < pulls.Count; place++)
            {
                int i = pulls[place];
                RunPull pull = run.Pulls[i];
                float x = min.X + place * (wide + gap);
                ImGui.SetCursorScreenPos(new Vector2(x - gap * 0.5f, min.Y));
                if (ImGui.InvisibleButton($"##pull{i}", new Vector2(MathF.Max(1f, wide + gap), PullMarksH)))
                    fightPull = i;
                bool hot = ImGui.IsItemHovered();
                if (hot)
                {
                    ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                    PaddedTooltip($"Pull {i + 1}, {FightLength(pull.Seconds)}{(BossOf(run, i) is { Length: > 0 } boss ? $"\n{boss}" : string.Empty)}{(LeftOf(run, i) is { Length: > 0 } left ? $", {left}" : string.Empty)}{(i < analysisMine.Length && analysisMine[i]?.Enrage != null ? "\nEnrage" : string.Empty)}");
                }

                float came = pull.Result is "Cleared" or "Killed" ? 1f
                    : i < analysisMine.Length && analysisMine[i] is { Phases: { Count: > 0 } of } && of[^1].Hp > 0
                        ? (float)((HasPhases ? of.Count - 1 : 0) + 1 - of[^1].PercentLeft / 100) / (HasPhases ? phases : 1)
                        : (float)(pull.Seconds / Math.Max(1, longest));
                // Never quite full: that is what a kill looks like.
                DrawPullMark(dl, new Vector2(x, min.Y + PullMarksH * 0.5f), wide, pull.Result is "Cleared" or "Killed" ? 1f : Math.Clamp(came, 0.06f, 0.96f), i == fightPull, hot, ImGui.GetID($"##mark{i}"));
            }
        }

        private static float PullMarkWidth(int pulls, float room, out float gap)
        {
            gap = pulls > 40 ? 2f : pulls > 20 ? 3f : 5f;
            return MathF.Min(PullMarkMax, (room - gap * (pulls - 1)) / pulls);
        }

        /// <param name="at">Its left end, in the middle of its height.</param>
        /// <param name="came">How far the pull came. 1 is a kill.</param>
        private static void DrawPullMark(ImDrawListPtr dl, Vector2 at, float width, float came, bool lit, bool hot = false, uint id = 0)
        {
            float half = PullMarkH * 0.5f + (id == 0 ? 0f : Motion.To(id, 0, hot ? 1.5f : id != 0 && lit ? 1f : 0f, 500f, 30f));
            bool kill = came >= 1f;
            Vector4 fill = kill ? Positive with { W = lit || hot ? 1f : 0.55f } : id != 0 && lit ? Accent : new Vector4(1f, 1f, 1f, hot ? 0.6f : 0.38f);
            Vector2 min = at - new Vector2(0f, half), max = at + new Vector2(width, half);
            dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, 0.12f)), half);
            dl.AddRectFilled(min, new Vector2(min.X + MathF.Max(MathF.Min(width, half * 2f), width * came), max.Y), ImGui.ColorConvertFloat4ToU32(fill), half);
        }

        /// <summary>What the meter saved of a pull. Null until it is there, and for a run that is only in a log.</summary>
        private MeterSnapshot? ShownFight(RunPull pull)
        {
            if (fightOutside is { } clear)
                return clear.Fights[Math.Clamp(clear.Run.Pulls.ToList().IndexOf(pull), 0, clear.Fights.Length - 1)];
            if (pull.Record.Length == 0 || Meter!.History is not { } store)
                return null;
            if (fightShown?.Id != pull.Record)
                fightShown = (pull.Record, Task.Run(() => store.Load(pull.Record)));
            return fightShown is { Load: { IsCompletedSuccessfully: true, Result: { } model } } ? model : null;
        }

        private void DrawFightButtons(FightRun run, SentRun? sent, UploadJob? job, bool canUpload, FfLogs fflogs, Vector2 min, float width)
        {
            const float height = 50f, gap = 10f;
            RunPull pull = run.Pulls[fightPull];
            bool record = pull.Record.Length > 0 && Meter!.OnScreen, more = canUpload || record;
            float main = width - (more ? height + gap : 0f);

            ImGui.SetCursorScreenPos(min);
            if (fightOutside is { } clear)
            {
                if (BigButton("##fightmain", "Open on FFLogs", FontAwesomeIcon.ExternalLinkAlt, new Vector2(width, height), true))
                    NativeMeter.Logs.Links.Go(clear.Links[Math.Min(fightPull, clear.Links.Count - 1)]);
                return;
            }
            if (job is { Busy: true })
            {
                if (BigButton("##fightmain", "Stop", FontAwesomeIcon.Times, new Vector2(main, height), false))
                    fflogs.Cancel(job);
            }
            else if (sent?.Link is { } link)
            {
                if (BigButton("##fightmain", "Open on FFLogs", FontAwesomeIcon.ExternalLinkAlt, new Vector2(main, height), true))
                    NativeMeter.Logs.Links.Go(link);
            }
            else if (canUpload)
            {
                if (BigButton("##fightmain", job is { Step: UploadStep.Failed } ? "Try again" : "Upload", FontAwesomeIcon.ArrowUp, new Vector2(main, height), true))
                    fflogs.Upload(run.StartUtc, run.EndUtc, run.Character);
            }
            else if (record)
            {
                if (BigButton("##fightmain", "Battle Record", FontAwesomeIcon.ExternalLinkAlt, new Vector2(main, height), false))
                    Meter!.ShowBattle(pull.Record);
            }

            if (!more)
                return;
            ImGui.SetCursorScreenPos(min + new Vector2(main + gap, 0f));
            if (BigButton("##fightmore", string.Empty, FontAwesomeIcon.EllipsisH, new Vector2(height), false))
                ImGui.OpenPopup("##fightmenu");
            if (BeginIosMenu("##fightmenu"))
            {
                if (record && IosMenuItem("Open in Battle Record", FontAwesomeIcon.ExternalLinkAlt))
                    Meter!.ShowBattle(pull.Record);
                if (canUpload && sent != null && IosMenuItem("Upload again", FontAwesomeIcon.ArrowUp))
                    fflogs.Upload(run.StartUtc, run.EndUtc, run.Character);
                if (sent?.Link is { } copy && IosMenuItem("Copy link", FontAwesomeIcon.Copy))
                    ImGui.SetClipboardText(copy);
                EndIosMenu();
            }
        }

        // ── Pieces ────────────────────────────────────────────────

        /// <summary>
        /// Duties that have a picture of ours, by the game's own, and what part of its height a wide box shows: 0 the top, 1 the
        /// foot. Dancing Mad's shows a statue far away in the dark, and Kefka is what people know it by. (© SQUARE ENIX, from the notes of patch 7.51.)
        /// </summary>
        private static readonly Dictionary<uint, float> OwnDutyPictures = new() { [112658] = 0.06f };

        /// <summary>The Duty Finder's picture, filling the box without being stretched. It is 1128 by 360.</summary>
        private void DrawDutyPicture(ImDrawListPtr dl, uint imageId, Vector2 min, Vector2 max, float radius, ImDrawFlags corners = ImDrawFlags.RoundCornersAll, float alpha = 1f, Vector4? behind = null)
        {
            if (imageId == 0 || !TryGetIconHandle(imageId, out var picture))
            {
                dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(Field with { W = Field.W * alpha }), radius, corners);
                return;
            }
            Vector2 size = max - min;
            float box = size.X / size.Y;
            if (OwnDutyPictures.TryGetValue(imageId, out float focus) && EmbeddedTexture($"PfPresets.Data.Icons.duties.{imageId}.jpg") is { } own)
            {
                float wide = own.Width / (float)own.Height;
                // A box so wide that it would cut the face off gets the picture on its right, running out towards the words.
                const float leastHeight = 0.62f;
                float whole = size.Y * wide / leastHeight;
                if (whole < size.X * 0.85f)
                {
                    Vector4 ground = behind ?? Ground;
                    dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(ground with { W = alpha }), radius, corners);
                    var start = new Vector2(max.X - whole, min.Y);
                    dl.AddImageRounded(own.Handle, start, max, new Vector2(0f, (1f - leastHeight) * focus), new Vector2(1f, (1f - leastHeight) * focus + leastHeight),
                        ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, alpha)), radius, corners & ImDrawFlags.RoundCornersRight);
                    uint solid = ImGui.ColorConvertFloat4ToU32(ground with { W = alpha }), clear = ImGui.ColorConvertFloat4ToU32(ground with { W = 0f });
                    dl.AddRectFilledMultiColor(start - new Vector2(1f, 0f), new Vector2(start.X + whole * 0.4f, max.Y), solid, clear, clear, solid);
                    return;
                }
                Vector2 part = box < wide ? new Vector2(box / wide, 1f) : new Vector2(1f, wide / box);
                Vector2 from = (Vector2.One - part) * new Vector2(0.45f, focus);
                dl.AddImageRounded(own.Handle, min, max, from, from + part, ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, alpha)), radius, corners);
                return;
            }
            const float aspect = 1128f / 360f;
            Vector2 cut = box < aspect ? new Vector2((1f - box / aspect) * 0.5f, 0f) : new Vector2(0f, (1f - aspect / box) * 0.5f);
            // It fades out along its edge, which would be a grey rim here.
            cut = Vector2.Max(cut, new Vector2(16f / 1128f, 16f / 360f));
            dl.AddImageRounded(picture, min, max, cut, Vector2.One - cut, ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, alpha)), radius, corners);
        }

        /// <summary>Darkens a picture towards its foot, so that words on it can be read.</summary>
        private static void Shade(ImDrawListPtr dl, Vector2 min, Vector2 max, Vector4 into, float strength)
        {
            uint none = ImGui.ColorConvertFloat4ToU32(into with { W = 0f }), most = ImGui.ColorConvertFloat4ToU32(into with { W = strength }), half = ImGui.ColorConvertFloat4ToU32(into with { W = strength * 0.72f });
            float middle = min.Y + (max.Y - min.Y) * 0.6f;
            dl.AddRectFilledMultiColor(min, new Vector2(max.X, middle), none, none, half, half);
            dl.AddRectFilledMultiColor(new Vector2(min.X, middle), max, half, half, most, most);
        }

        private void DrawFightChip(ImDrawListPtr dl, string text, Vector2 min)
        {
            using (UiCaptionFont.Push())
            {
                Vector2 ts = ImGui.CalcTextSize(text);
                var max = min + new Vector2(ts.X + 22f, 26f);
                dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(new Vector4(0f, 0f, 0f, 0.65f)), 13f);
                dl.AddText(min + new Vector2(11f, (26f - ts.Y) * 0.5f), ImGui.ColorConvertFloat4ToU32(Positive), text);
            }
        }

        private bool RoundButton(string id, FontAwesomeIcon icon, float size)
        {
            Vector2 min = ImGui.GetCursorScreenPos();
            bool pressed = ImGui.InvisibleButton(id, new Vector2(size));
            bool hot = ImGui.IsItemHovered();
            if (hot)
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
            var dl = ImGui.GetWindowDrawList();
            bool held = ImGui.IsItemActive();
            int drawn = Motion.Mark(dl);
            dl.AddCircleFilled(min + new Vector2(size * 0.5f), size * 0.5f, ImGui.ColorConvertFloat4ToU32(hot ? Raised : new Vector4(0f, 0f, 0f, 0.63f)), 40);
            DrawGlyphAtOn(dl, icon, min + new Vector2(size * 0.3f), size * 0.4f, White, UiIconSmall);
            Motion.Press(dl, ImGui.GetID(id), drawn, drawn, min, new Vector2(size), held, leans: false);
            return pressed;
        }

        /// <summary>The one big button at the foot of a page or a window.</summary>
        private bool BigButton(string id, string label, FontAwesomeIcon? icon, Vector2 size, bool primary, bool enabled = true)
        {
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            bool pressed = ImGui.InvisibleButton(id, size) && enabled;
            bool hot = ImGui.IsItemHovered() && enabled;
            if (hot)
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
            bool held = ImGui.IsItemActive() && enabled;
            int drawn = Motion.Mark(dl);
            float alpha = enabled ? 1f : 0.5f;
            Vector4 fill = primary ? (hot ? AccentHover : Accent) : hot ? BorderControl : RuleStrong;
            dl.AddRectFilled(min, min + size, ImGui.ColorConvertFloat4ToU32(fill with { W = alpha }), 14f);

            int words = Motion.Mark(dl);
            const float glyph = 16f, gap = 9f;
            using (UiHeadingFont.Push())
            {
                Vector2 ts = ImGui.CalcTextSize(label);
                float x = min.X + (size.X - ts.X - (icon != null ? glyph + (ts.X > 0f ? gap : 0f) : 0f)) * 0.5f;
                if (icon is { } i)
                {
                    DrawGlyphAtOn(dl, i, new Vector2(x, min.Y + (size.Y - glyph) * 0.5f), glyph, White with { W = alpha }, UiIconRow);
                    x += glyph + gap;
                }
                dl.AddText(new Vector2(x, min.Y + (size.Y - ts.Y) * 0.5f), ImGui.ColorConvertFloat4ToU32(White with { W = alpha }), label);
            }
            Motion.Press(dl, ImGui.GetID(id), drawn, words, min, size, held, leans: primary && enabled);
            return pressed;
        }

        private static void FightText(IFontHandle font, string text, Vector4 colour, float indent = 0f)
        {
            using (font.Push())
            {
                ImGui.GetWindowDrawList().AddText(ImGui.GetCursorScreenPos() + new Vector2(indent, 0f), ImGui.ColorConvertFloat4ToU32(colour), text);
                ImGui.Dummy(new Vector2(0f, ImGui.GetTextLineHeight()));
            }
        }

        private static void FightTextAt(ImDrawListPtr dl, IFontHandle font, string text, Vector4 colour, Vector2 at, bool centred = false)
        {
            using (font.Push())
                dl.AddText(centred ? at - new Vector2(ImGui.CalcTextSize(text).X * 0.5f, 0f) : at, ImGui.ColorConvertFloat4ToU32(colour), text);
        }

        private static string FightName(string name) => DutyDataHelper.Capital(name);

        private static string FightDay(DateTime day)
        {
            DateTime today = DateTime.Now.Date;
            return day == today ? "Today" : day == today.AddDays(-1) ? "Yesterday"
                : day.ToString(day.Year == today.Year ? "dddd, d MMMM" : "d MMMM yyyy", CultureInfo.InvariantCulture);
        }

        private static string FightClock(DateTime utc) => utc.ToLocalTime().ToString("HH:mm", CultureInfo.InvariantCulture);
        private static string FightLength(double seconds) => $"{(int)seconds / 60}:{(int)seconds % 60:00}";
    }
}
#endif
