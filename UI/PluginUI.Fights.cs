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
        private const float FightMargin = 16f, FightPageMax = 640f;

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
        private DateTime? fightOpen;
        private int fightPull;

        /// <summary>The pulls ticked, while only some of a run are to go up. Null otherwise.</summary>
        private HashSet<int>? fightPicked;

        private (string Id, Task<MeterSnapshot?> Load)? fightShown;

        private void DrawFightsTab()
        {
            if (Meter == null || Fights == null)
                return;

            FfLogs fflogs = Fights.FfLogs;
            fflogs.Look();
            ReadFightRuns(fflogs);

            if (fightOpen is { } began && fightRuns.Find(r => r.StartUtc == began) is { } run)
                DrawFightPage(run, fflogs);
            else
            {
                fightOpen = null;
                DrawFightList(fflogs);
            }
        }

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
                    FightText(UiLargeFont, "Battle History", White);

                DrawFightNow(fflogs, width);
                if (fightRuns.Count == 0)
                {
                    DrawNoFights(width, Meter!.History == null && fflogs.Duties == null && fflogs.Files.Count > 0);
                    return;
                }

                int columns = Math.Max(1, (int)((width + FightCardGap) / (FightCardMin + FightCardGap)));
                float cardW = (width - (columns - 1) * FightCardGap) / columns;
                DateTime day = default;
                int inRow = 0;
                foreach (FightRun run in fightRuns)
                {
                    DateTime of = run.StartUtc.ToLocalTime().Date;
                    if (of != day)
                    {
                        if (inRow > 0)
                            ImGui.Dummy(new Vector2(0f, FightCardH + FightCardGap));
                        ImGui.Dummy(new Vector2(0f, day == default ? 16f : 12f));
                        FightText(UiCaptionFont, FightDay(of), Dim, 4f);
                        ImGui.Dummy(new Vector2(0f, 10f));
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
            }
            finally
            {
                ImGui.EndChild();
                ImGui.PopStyleVar();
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
            DrawDutyPicture(dl, duty.ImageId, min, headEnd, FightCardRadius, rows > 0 ? ImDrawFlags.RoundCornersTop : ImDrawFlags.RoundCornersAll);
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
                        fflogs.Cancel();
                }
            }
            else if (job is { Busy: true })
                note = "Another run is going up";
            else if (fflogs.SentOf(fights.HereSince, DateTime.UtcNow) is { Link: { } report })
            {
                buttonW = 148f;
                ImGui.SetCursorScreenPos(at - new Vector2(buttonW, 0f));
                if (BigButton("##nowreport", "On FFLogs", FontAwesomeIcon.Check, new Vector2(buttonW, buttonH), false))
                    Dalamud.Utility.Util.OpenLink(report);
            }
            else if (fflogs.IsLogging)
            {
                buttonW = 128f;
                ImGui.SetCursorScreenPos(at - new Vector2(buttonW, 0f));
                if (BigButton("##nowlive", "Go live", FontAwesomeIcon.BroadcastTower, new Vector2(buttonW, buttonH), true))
                    fights.GoLive();
            }
            else
                note = "Start ACT or IINACT to go live";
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

        private void DrawNoFights(float width, bool reading)
        {
            var dl = ImGui.GetWindowDrawList();
            Vector2 at = ImGui.GetCursorScreenPos() + new Vector2(width * 0.5f, 150f);
            DrawLucide(dl, "swords", at - new Vector2(24f, 60f), 48f, Faint);
            FightTextAt(dl, UiCardFont, reading ? "Reading your logs" : "No fights yet", White, at, centred: true);
            if (!reading)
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
            bool canUpload = sent?.Link != null || fflogs.LogOf(run.StartUtc, run.EndUtc) != null;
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
                    PaddedTooltip(job is { Busy: true } ? "Stop" : sent?.Link != null ? "Open on FFLogs" : "Upload");
            }

            ImGui.SetCursorScreenPos(min);
            if (ImGui.InvisibleButton($"##run{run.StartUtc.Ticks}", size))
            {
                fightOpen = run.StartUtc;
                fightPull = run.Best;
                fightPicked = null;
            }
            bool over = ImGui.IsItemHovered();
            if (over || hot)
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);

            DrawDutyPicture(dl, run.ImageId, min, max, FightCardRadius);
            Shade(dl, new Vector2(min.X, min.Y + size.Y * 0.2f), max, Ground, 0.92f);
            dl.AddRect(min, max, ImGui.ColorConvertFloat4ToU32(new Vector4(1f, 1f, 1f, over ? 0.28f : 0.1f)), FightCardRadius);

            if (run.Cleared)
                DrawFightChip(dl, "Cleared", min + new Vector2(14f, 14f));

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
                if (isLive)
                    dl.AddCircleFilled(centre, 5f + 1.2f * MathF.Sin((float)ImGui.GetTime() * 3f), ImGui.ColorConvertFloat4ToU32(Negative), 24);
                else if (busy && !hot)
                    DrawTurning(dl, centre, 11f, White, job is { Step: UploadStep.Installing or UploadStep.Uploading, Live: false, Progress: > 0 and < 1 } ? (float)job.Progress : null);
                else
                    DrawGlyphAtOn(dl, busy ? FontAwesomeIcon.Times : up ? FontAwesomeIcon.Check : FontAwesomeIcon.ArrowUp, button + new Vector2(12f), round - 24f,
                        up && !busy ? Positive : White, UiIconRow);
            }
        }

        /// <summary>While it goes up: how much of how much, and how fast. The ring in the button says how far.</summary>
        private static string CardSays(UploadJob job) => job is { Step: UploadStep.Uploading, Live: false, Total: > 0 }
            ? $"{Megabytes(job.Bytes)} of {Megabytes(job.Total)} MB{(job.Speed > 0 ? $", {Speed(job)}" : string.Empty)}"
            : job.Says;

        /// <summary>The upload of this run, going on or just over.</summary>
        private static UploadJob? JobOf(FightRun run, FfLogs fflogs) =>
            fflogs.Job is { } job && FightRuns.Overlap(job.FromUtc, job.ToUtc, run.StartUtc, run.EndUtc) ? job : null;

        private static Vector4 JobText(UploadJob job) => job.Step switch
        {
            UploadStep.Failed => ColorFromHex("#ff6961"),
            UploadStep.Done => Positive,
            UploadStep.SignIn or UploadStep.Pick => AccentYellow,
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

        /// <summary>On FFLogs already: opens it there. On its way: stops it. Else sends it, and its card says how that goes.</summary>
        private static void PressUpload(FightRun run, SentRun? sent, UploadJob? job, FfLogs fflogs)
        {
            if (job is { Busy: true })
                fflogs.Cancel();
            else if (sent?.Link is { } link)
                Dalamud.Utility.Util.OpenLink(link);
            else
                fflogs.Upload(run.StartUtc, run.EndUtc);
        }

        // ── One of them ───────────────────────────────────────────

        private void DrawFightPage(FightRun run, FfLogs fflogs)
        {
            const float heroH = 208f, footH = 78f, round = 38f;
            fightPull = Math.Clamp(fightPull, 0, run.Pulls.Count - 1);

            ImGui.PushStyleVar(ImGuiStyleVar.ItemSpacing, Vector2.Zero);
            Vector2 page = ImGui.GetCursorScreenPos();
            Vector2 all = ImGui.GetContentRegionAvail();
            SentRun? sent = fflogs.SentOf(run.StartUtc, run.EndUtc);
            UploadJob? job = JobOf(run, fflogs);
            // While one is under way, or has failed, its card stands where the buttons are.
            bool card = job is { Step: not (UploadStep.Done or UploadStep.NeedsApp) };
            bool canUpload = fflogs.LogOf(run.StartUtc, run.EndUtc) != null;
            bool foot = canUpload || sent?.Link != null || Meter!.History != null;
            float below = card ? JobCardH + FightMargin * 1.5f : foot ? footH : FightMargin;

            // Without a scrollbar, so that the page and the buttons under it are one column.
            ImGui.BeginChild("##fight", new Vector2(all.X, all.Y - below), false, ImGuiWindowFlags.NoScrollbar);
            try
            {
                var dl = ImGui.GetWindowDrawList();
                Vector2 min = ImGui.GetCursorScreenPos();
                float width = ImGui.GetWindowWidth();
                float column = MathF.Min(width, FightPageMax) - FightMargin * 2f, left = min.X + (width - column) * 0.5f;

                DrawDutyPicture(dl, run.ImageId, min, new Vector2(min.X + width, min.Y + heroH), 0f);
                Shade(dl, min, new Vector2(min.X + width, min.Y + heroH + 1f), Ground, 1f);
                ImGui.SetCursorScreenPos(new Vector2(left - 2f, min.Y + 14f));
                if (RoundButton("##fightback", FontAwesomeIcon.ChevronLeft, round)
                    || (ImGui.IsWindowFocused(ImGuiFocusedFlags.RootAndChildWindows) && ImGui.IsKeyPressed(ImGuiKey.Escape)))
                    fightOpen = null;

                using (UiHeroFont.Push())
                    dl.AddText(new Vector2(left, min.Y + heroH - 24f - ImGui.GetTextLineHeight()), ImGui.ColorConvertFloat4ToU32(White), Fit(FightName(run.Name), column));
                FightTextAt(dl, UiPlainFont, $"{FightDay(run.StartUtc.ToLocalTime().Date)}, {FightClock(run.StartUtc)} to {FightClock(run.EndUtc)}", OnPicture, new Vector2(left, min.Y + heroH - 22f));

                ImGui.SetCursorScreenPos(new Vector2(left, min.Y + heroH + 22f));
                DrawPullBars(run, column, 112f);

                RunPull pull = run.Pulls[fightPull];
                Vector2 line = new(left, min.Y + heroH + 22f + 112f + 14f);
                float x = left;
                using (UiPersonFont.Push())
                {
                    string label = $"Pull {fightPull + 1}";
                    dl.AddText(line, ImGui.ColorConvertFloat4ToU32(White), label);
                    x += ImGui.CalcTextSize(label).X + 10f;
                }
                FightTextAt(dl, UiPlainFont, FightLength(pull.Seconds), Dim, new Vector2(x, line.Y + 4f));
                float resultW;
                using (UiPlainFont.Push())
                {
                    resultW = ImGui.CalcTextSize(pull.Result).X;
                    dl.AddText(new Vector2(left + column - resultW, line.Y + 4f), ImGui.ColorConvertFloat4ToU32(pull.Result is "Cleared" or "Killed" ? Positive : Dim), pull.Result);
                }
                // Everybody's in that pull.
                DrawDeaths(dl, ShownFight(pull)?.Players.Where(p => !p.IsEnemy).Sum(p => p.Deaths) ?? 0, new Vector2(left + column - resultW - 14f, line.Y + 14f));

                ImGui.SetCursorScreenPos(new Vector2(left, line.Y + 40f));
                DrawFightPlayers(pull, column);
                ImGui.Dummy(new Vector2(0f, FightMargin));

                // What is longer than the page runs out at its foot instead of being cut.
                Vector2 fade = ImGui.GetWindowPos() + new Vector2(0f, ImGui.GetWindowHeight() - 48f);
                if (ImGui.GetScrollY() < ImGui.GetScrollMaxY() - 1f)
                    dl.AddRectFilledMultiColor(fade, fade + new Vector2(width, 48f), ImGui.ColorConvertFloat4ToU32(Ground with { W = 0f }), ImGui.ColorConvertFloat4ToU32(Ground with { W = 0f }),
                        ImGui.ColorConvertFloat4ToU32(Ground), ImGui.ColorConvertFloat4ToU32(Ground));
            }
            finally
            {
                ImGui.EndChild();
            }

            float pageW = MathF.Min(all.X, FightPageMax) - FightMargin * 2f, pageL = page.X + (all.X - pageW) * 0.5f;
            if (card)
                DrawJobCard(ImGui.GetWindowDrawList(), fflogs, job!, new Vector2(pageL, page.Y + all.Y - below + FightMargin * 0.5f), pageW);
            else if (foot)
                DrawFightButtons(run, sent, job, canUpload, fflogs, new Vector2(pageL, page.Y + all.Y - footH + 12f), pageW);
            ImGui.PopStyleVar();
        }

        /// <summary>A bar for every pull, as high as it was long. The one looked at is lit; while picking, the ones that go up are.</summary>
        private void DrawPullBars(FightRun run, float width, float height)
        {
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            int n = run.Pulls.Count;
            float gap = n > 40 ? 2f : n > 20 ? 4f : 7f;
            float bar = MathF.Min(72f, (width - gap * (n - 1)) / n);
            double longest = run.Pulls.Max(p => p.Seconds);
            for (int i = 0; i < n; i++)
            {
                RunPull pull = run.Pulls[i];
                float x = min.X + i * (bar + gap), h = MathF.Max(14f, (float)(pull.Seconds / longest) * height);
                ImGui.SetCursorScreenPos(new Vector2(x, min.Y));
                if (ImGui.InvisibleButton($"##pull{i}", new Vector2(MathF.Max(1f, bar), height)))
                {
                    fightPull = i;
                    if (fightPicked != null && !fightPicked.Remove(i))
                        fightPicked.Add(i);
                }
                bool hot = ImGui.IsItemHovered();
                if (hot)
                    ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);

                bool lit = fightPicked?.Contains(i) ?? i == fightPull, cleared = pull.Result is "Cleared" or "Killed";
                Vector4 fill = cleared ? Positive with { W = lit ? 1f : 0.5f } : lit ? Accent : hot ? BorderControl : RuleStrong;
                dl.AddRectFilled(new Vector2(x, min.Y + height - h), new Vector2(x + bar, min.Y + height), ImGui.ColorConvertFloat4ToU32(fill), MathF.Min(7f, bar * 0.35f));
            }
        }

        /// <summary>What the meter saved of a pull. Null until it is there, and for a run that is only in a log.</summary>
        private MeterSnapshot? ShownFight(RunPull pull)
        {
            if (pull.Record.Length == 0 || Meter!.History is not { } store)
                return null;
            if (fightShown?.Id != pull.Record)
                fightShown = (pull.Record, Task.Run(() => store.Load(pull.Record)));
            return fightShown is { Load: { IsCompletedSuccessfully: true, Result: { } model } } ? model : null;
        }

        /// <summary>Who was there, by what they added. Only the meter knows: a run out of a log has its pulls and no more.</summary>
        private void DrawFightPlayers(RunPull pull, float width)
        {
            if (ShownFight(pull) is not { } model)
                return;

            const float rowH = 46f, icon = 28f, padX = 14f, padY = 4f;
            List<MeterPlayer> players = model.Players.Where(p => !p.IsEnemy).OrderByDescending(p => p.RDps).ToList();
            if (players.Count == 0)
                return;
            float most = MathF.Max(1f, players[0].RDps), deathsW = players.Exists(p => p.Deaths > 0) ? 46f : 0f;
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            float height = players.Count * rowH + padY * 2f;
            dl.AddRectFilled(min, min + new Vector2(width, height), ImGui.ColorConvertFloat4ToU32(Field), 16f);
            float nameW = MathF.Min(170f, width * 0.36f);

            for (int i = 0; i < players.Count; i++)
            {
                MeterPlayer p = players[i];
                float y = min.Y + padY + i * rowH, cy = y + rowH * 0.5f;
                if (i > 0)
                    dl.AddLine(new Vector2(min.X + padX, y), new Vector2(min.X + width - padX, y), ImGui.ColorConvertFloat4ToU32(RuleHair));
                if (TryGetIconHandle(p.FramedJobIcon, out var job))
                    dl.AddImage(job, new Vector2(min.X + padX, cy - icon * 0.5f), new Vector2(min.X + padX + icon, cy + icon * 0.5f));

                string number = FightNumber(p.RDps);
                float nameX = min.X + padX + icon + 12f, right = min.X + width - padX;
                float barL = nameX + nameW + 10f, barR = right - 66f;
                DrawDeaths(dl, p.Deaths, new Vector2(barR, cy));
                barR -= deathsW; // for everybody, or the bars could not be compared
                using (UiPlainFont.Push())
                    dl.AddText(new Vector2(nameX, cy - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(Ink), Fit(p.Name, nameW));
                using (UiNameFont.Push())
                    dl.AddText(new Vector2(right - ImGui.CalcTextSize(number).X, cy - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(White), number);

                if (barR - barL < 20f)
                    continue;
                dl.AddRectFilled(new Vector2(barL, cy - 3f), new Vector2(barR, cy + 3f), ImGui.ColorConvertFloat4ToU32(Raised), 3f);
                Vector4 tint = p.Role switch { Role.Tank => SplitTank, Role.Healer => SplitHealer, _ => SplitDPS };
                dl.AddRectFilled(new Vector2(barL, cy - 3f), new Vector2(barL + MathF.Max(6f, (barR - barL) * p.RDps / most), cy + 3f), ImGui.ColorConvertFloat4ToU32(tint), 3f);
            }
            ImGui.Dummy(new Vector2(width, height));
        }

        private void DrawFightButtons(FightRun run, SentRun? sent, UploadJob? job, bool canUpload, FfLogs fflogs, Vector2 min, float width)
        {
            const float height = 50f, gap = 10f;
            RunPull pull = run.Pulls[fightPull];
            bool picking = fightPicked != null, more = canUpload || pull.Record.Length > 0;
            float main = width - (more ? height + gap : 0f);

            ImGui.SetCursorScreenPos(min);
            if (picking)
            {
                int n = fightPicked!.Count;
                if (BigButton("##fightmain", n == 0 ? "Pick your pulls" : n == 1 ? "Upload 1 pull" : $"Upload {n} pulls", FontAwesomeIcon.ArrowUp, new Vector2(main, height), true, n > 0))
                {
                    fflogs.Upload(run.StartUtc, run.EndUtc, onlySome: n < run.Pulls.Count);
                    fightPicked = null;
                }
            }
            else if (job is { Busy: true })
            {
                if (BigButton("##fightmain", "Stop", FontAwesomeIcon.Times, new Vector2(main, height), false))
                    fflogs.Cancel();
            }
            else if (sent?.Link is { } link)
            {
                if (BigButton("##fightmain", "Open on FFLogs", FontAwesomeIcon.ExternalLinkAlt, new Vector2(main, height), true))
                    Dalamud.Utility.Util.OpenLink(link);
            }
            else if (canUpload)
            {
                // One at a time: the app takes no more.
                bool free = fflogs.Job is not { Busy: true };
                if (BigButton("##fightmain", job is { Step: UploadStep.Failed } ? "Try again" : "Upload", FontAwesomeIcon.ArrowUp, new Vector2(main, height), true, free))
                    fflogs.Upload(run.StartUtc, run.EndUtc);
            }
            else if (pull.Record.Length > 0)
            {
                if (BigButton("##fightmain", "Battle Record", FontAwesomeIcon.ExternalLinkAlt, new Vector2(main, height), false))
                    Meter!.ShowBattle(pull.Record);
            }

            if (!more)
                return;
            ImGui.SetCursorScreenPos(min + new Vector2(main + gap, 0f));
            if (BigButton("##fightmore", string.Empty, picking ? FontAwesomeIcon.Times : FontAwesomeIcon.EllipsisH, new Vector2(height), false))
            {
                if (picking)
                    fightPicked = null;
                else
                    ImGui.OpenPopup("##fightmenu");
            }
            PushIosMenuStyle();
            if (ImGui.BeginPopup("##fightmenu"))
            {
                ImGui.PushStyleVar(ImGuiStyleVar.ItemSpacing, Vector2.Zero);
                if (pull.Record.Length > 0 && IosMenuItem("Open in Battle Record", FontAwesomeIcon.ExternalLinkAlt))
                    Meter!.ShowBattle(pull.Record);
                if (canUpload && run.Pulls.Count > 1 && IosMenuItem("Pick pulls to upload", FontAwesomeIcon.CheckDouble))
                    fightPicked = new HashSet<int>();
                if (canUpload && sent != null && IosMenuItem("Upload again", FontAwesomeIcon.ArrowUp))
                    fflogs.Upload(run.StartUtc, run.EndUtc);
                if (sent?.Link is { } copy && IosMenuItem("Copy link", FontAwesomeIcon.Copy))
                    ImGui.SetClipboardText(copy);
                ImGui.PopStyleVar();
                ImGui.EndPopup();
            }
            PopIosMenuStyle();
        }

        // ── Pieces ────────────────────────────────────────────────

        /// <summary>The Duty Finder's picture, filling the box without being stretched. It is 1128 by 360.</summary>
        private void DrawDutyPicture(ImDrawListPtr dl, uint imageId, Vector2 min, Vector2 max, float radius, ImDrawFlags corners = ImDrawFlags.RoundCornersAll, float alpha = 1f)
        {
            if (imageId == 0 || !TryGetIconHandle(imageId, out var picture))
            {
                dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(Field with { W = Field.W * alpha }), radius, corners);
                return;
            }
            const float aspect = 1128f / 360f;
            Vector2 size = max - min;
            float box = size.X / size.Y;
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
            dl.AddCircleFilled(min + new Vector2(size * 0.5f), size * 0.5f, ImGui.ColorConvertFloat4ToU32(hot ? Raised : new Vector4(0f, 0f, 0f, 0.63f)), 40);
            DrawGlyphAtOn(dl, icon, min + new Vector2(size * 0.3f), size * 0.4f, White, UiIconSmall);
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
            float alpha = enabled ? 1f : 0.5f;
            Vector4 fill = primary ? (hot ? AccentHover : Accent) : hot ? BorderControl : RuleStrong;
            dl.AddRectFilled(min, min + size, ImGui.ColorConvertFloat4ToU32(fill with { W = alpha }), 14f);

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

        /// <summary>The game's sheets have "the Dancing Plague", for the middle of a sentence.</summary>
        private static string FightName(string name) => name.Length > 0 ? char.ToUpperInvariant(name[0]) + name[1..] : name;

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
