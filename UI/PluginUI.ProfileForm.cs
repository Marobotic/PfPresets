#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Numerics;
using System.Threading.Tasks;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;
using NativeMeter.Analysis;
using NativeMeter.Logs;

namespace PfPresets
{
    /// <summary>
    /// Somebody's profile: who they are and how they usually do, the marks of every fight done together as a line that shows
    /// where it is going, what they are good at, and those fights to open.
    ///
    /// All of it but the clears is worked out from the player's own fights on this computer, and none of it is sent anywhere.
    /// </summary>
    public partial class PluginUI
    {
        /// <summary>One raid.</summary>
        /// <param name="Run">The player's own run of it, or null when they weren't there or it is only on FFLogs.</param>
        /// <param name="Saved">Its pulls out of the FFLogs report, when our server has them.</param>
        private sealed record FormRaid(string Name, uint ImageId, DateTime StartUtc, DateTime EndUtc, double? Uptime, uint JobId, int Pulls, bool Cleared, RaidKind Kind,
            FightRun? Run, IReadOnlyList<SavedPull>? Saved);

        /// <summary>One of the ranks, and what it is made of.</summary>
        /// <param name="Raids">What counts, the newest first.</param>
        /// <param name="Rows">What is listed: the player's own runs too that FFLogs doesn't have.</param>
        private sealed record FormGroup(RaidKind Kind, IReadOnlyList<FormRaid> Raids, IReadOnlyList<FormRaid> Rows, double? Uptime, IReadOnlyList<Skill> Skills);

        private sealed record Form(string Name, bool Own, IReadOnlyList<FormGroup> Groups)
        {
            public FormGroup Of(RaidKind kind) => Groups[(int)kind];
        }

        /// <summary>Null without Battle History, where all of it would lead.</summary>
        internal PlayerStats? Stats { get => config.BattleHistory ? stats : null; set => stats = value; }
        private PlayerStats? stats;

        /// <summary>The rank whose raids are shown. Null is the first there is something of.</summary>
        private RaidKind? formKind;

        /// <summary>Where the marks begin, but for the last one.</summary>
        private static readonly double[] GradeSteps = { 60, 70, 80, 90, 95, 99 };

        private Form? form;
        private (string Name, long Reports, object Runs, object? Saved) formOf;
        private Task<Form>? formLoad;
        private int formShown = FormFirst;
        private const int FormFirst = 8, FormSkillPulls = 40, FormRaids = 10;

        private Form? ReadForm(CharacterIdentity who)
        {
            if (!config.BattleHistory || Meter?.Reports is not { } store || Fights == null)
                return null;
            Fights.FfLogs.Look();
            ReadFightRuns(Fights.FfLogs);
            Stats?.Ensure(who);
            IReadOnlyList<SavedPull>? saved = Stats?.Of(who);
            var from = (who.Name, store.Version, (object)fightRuns, (object?)saved);
            if (formOf != from && formLoad is not { IsCompleted: false })
            {
                if (formOf.Name != who.Name)
                    (form, formShown, formKind) = (null, FormFirst, null);
                formOf = from;
                bool own = IsSelf(who);
                List<FightRun> runs = fightRuns;
                FightWatch watch = Fights;
                formLoad = Task.Run(() => MakeForm(store, runs, who.Name, own, saved ?? Array.Empty<SavedPull>(), watch));
            }
            if (formLoad is { IsCompletedSuccessfully: true } done && done.Result.Name == who.Name)
                form = done.Result;
            return form?.Name == who.Name ? form : null;
        }

        private static async Task<Form> MakeForm(ReportStore store, List<FightRun> runs, string name, bool own, IReadOnlyList<SavedPull> saved, FightWatch watch)
        {
            var here = new List<(FormRaid Raid, List<PullReport> Pulls)>();
            foreach (FightRun run in runs)
            {
                var mine = store.For(run.StartUtc.AddSeconds(-5), run.EndUtc.AddSeconds(5)).Where(r => own || r.Party.Any(m => m.Name == name)).ToList();
                // Under another name the reports are of an alt: they are the player's own all the same.
                if (own)
                    mine = mine.Where(r => IsTheirs(r)).ToList();
                if (mine.Count == 0)
                    continue;
                double active = 0, sum = 0;
                uint job = 0;
                foreach (PullReport r in mine)
                {
                    bool theirs = IsTheirs(r);
                    double? up = theirs ? r.Uptime : r.Party.First(m => m.Name == name).Uptime;
                    job = theirs ? r.JobId : r.Party.First(m => m.Name == name).JobId;
                    if (up is { } u)
                        (active, sum) = (active + r.ActiveSeconds, sum + u * r.ActiveSeconds);
                }
                here.Add((new FormRaid(run.Name, run.ImageId, run.StartUtc, run.EndUtc, active > 0 ? sum / active : null, job, mine.Count, run.Cleared,
                    KindOf(mine[0].Territory, mine.Max(r => r.Party.Count)), run, null), mine.AsEnumerable().Reverse().ToList()));
            }

            // The pulls on FFLogs, in one place and without a long break, are a raid like those of the player's own.
            var there = new List<(FormRaid Raid, List<PullReport> Pulls)>();
            foreach (SavedPull pull in saved)
            {
                if (there.Count > 0 && there[^1].Raid is { Saved: { } last } && last[0].Territory == pull.Territory && pull.Report.StartUtc - last[^1].Report.EndUtc < TimeSpan.FromMinutes(30))
                    there[^1] = Raid(last.Append(pull).ToList());
                else
                    there.Add(Raid(new List<SavedPull> { pull }));
            }
            there.Reverse();

            (FormRaid, List<PullReport>) Raid(List<SavedPull> pulls)
            {
                FightWatch.Duty duty = watch.DutyOf(pulls[0].Territory);
                var reports = pulls.Select(p => p.Report).ToList();
                DateTime from = reports[0].StartUtc, to = reports[^1].EndUtc;
                FightRun? run = here.Find(h => h.Raid.StartUtc < to && h.Raid.EndUtc > from).Raid?.Run;
                return (new FormRaid(duty.Name ?? "A duty", duty.ImageId, from, to, Grades.Run(reports), reports[^1].JobId, pulls.Count, pulls.Exists(p => p.Cleared),
                    KindOf(pulls[0].Territory, pulls.Max(p => p.Players)), run, pulls), reports.AsEnumerable().Reverse().ToList());
            }

            var groups = new List<FormGroup>();
            foreach (RaidKind kind in Enum.GetValues<RaidKind>())
            {
                // What is on FFLogs is the same for whoever looks, so it is what counts. Without any of it, what this computer knows.
                var logged = there.Where(t => t.Raid.Kind == kind).ToList();
                var local = here.Where(h => h.Raid.Kind == kind).ToList();
                // How somebody does now, and not a year ago.
                var count = (logged.Count > 0 ? logged : local).Take(FormRaids).ToList();
                var latest = count.SelectMany(c => c.Pulls).Where(r => r.ActiveSeconds >= 45).Take(logged.Count > 0 ? int.MaxValue : FormSkillPulls).ToList();
                var judged = latest.Where(r => logged.Count > 0 || IsTheirs(r)).ToList();
                // The others' checklists are in a file for each pull, so the last ones have to do.
                if (logged.Count == 0)
                    judged.AddRange((await Task.WhenAll(latest.Where(r => !IsTheirs(r)).Select(store.PartyOf)).ConfigureAwait(false)).SelectMany(p => p).Where(r => r.Who == name));
                var told = count.Where(c => c.Raid.Uptime != null).Select(c => (Up: c.Raid.Uptime!.Value, Active: c.Pulls.Where(p => p.Uptime != null).Sum(p => p.ActiveSeconds))).ToList();
                double all = told.Sum(t => t.Active);
                double? usual = all > 0 ? told.Sum(t => t.Up * t.Active) / all : null;
                var rows = logged.Select(l => l.Raid).Concat(logged.Count == 0 ? local.Select(h => h.Raid) : local.Where(h => !logged.Exists(l => l.Raid.Run == h.Raid.Run)).Select(h => h.Raid))
                    .OrderByDescending(r => r.EndUtc).ToList();
                // The uptime over everything, and not only over the pulls the checklists are of: it is the rank's own number.
                var skills = PlayerForm.Skills(judged).Select(s => s.Name == "Uptime" && usual is { } u ? s with { Value = u, Says = UptimeText(u) } : s).ToList();
                groups.Add(new FormGroup(kind, count.Select(c => c.Raid).ToList(), rows, usual, skills));
            }
            return new Form(name, own, groups);

            // Old and hard, but without a full party: it was done unsynced, and FFLogs doesn't rank that.
            RaidKind KindOf(uint territory, int players)
            {
                FightWatch.Duty duty = watch.DutyOf(territory);
                return duty is { Kind: RaidKind.HighEnd, Full: true } && players is > 0 and < 8 ? RaidKind.Other : duty.Kind;
            }

            // A report is of the first in its party. One from before there were parties is the player's.
            bool IsTheirs(PullReport r) => r.Party.Count == 0 ? own : r.Party[0].Name == name;
        }

        // ── The page ──────────────────────────────────────────────

        private const float ProfileGap = 12f, ProfilePad = 18f;

        /// <summary>From here on two cards fit beside each other.</summary>
        private const float ProfileTwoCards = 720f, ProfileRow = 244f;

        /// <summary>Two cards beside each other where there is room, and all of them over the whole width of the page.</summary>
        private void DrawProfilePage(CharacterIdentity who, ClearsResponse? clears, float width)
        {
            // Nobody has looked at them yet, so the first who does has them read. After that it is up to the button.
            if (Stats?.NeverRead(who) == true)
                UpdateProfile(who);
            Form? its = ReadForm(who);
            bool two = width >= ProfileTwoCards;
            float half = (width - ProfileGap) * 0.5f;
            Vector2 at = ImGui.GetCursorScreenPos();
            ImGui.PushStyleVar(ImGuiStyleVar.ItemSpacing, Vector2.Zero);
            try
            {
                ProfileCard("head", string.Empty, width, () => DrawProfileHead(who, its, clears, width));
                at = Below(at);
                FormGroup? group = its == null ? null : DrawRankTiles(its, width, two ? 4 : 2, Stats?.Pending(who) == true);
                at = Below(at);
                bool marks = group?.Raids.Any(r => r.Uptime != null) == true, skills = group?.Skills.Count >= 3;
                if (two && marks && skills)
                {
                    DrawProfileProgress(its!, group!, half, ProfileRow);
                    ImGui.SetCursorScreenPos(new Vector2(at.X + half + ProfileGap, at.Y));
                    DrawProfileSkills(its!, group!, half, ProfileRow);
                    at = Below(at);
                }
                else
                {
                    if (marks)
                        DrawProfileProgress(its!, group!, width, 188f);
                    if (skills)
                        DrawProfileSkills(its!, group!, width, 0f);
                    at = Below(at);
                }

                DrawProfileFights(who, its, group, width, two ? 2 : 1);
                if (IsSelf(who) && Players?.Recent(PlayerHistory.RecentShown) is { Count: > 0 } met)
                    ProfileCard("met", "Everyone you have met", width, () => DrawRecentPlayers(met, width, two ? 2 : 1));
            }
            finally
            {
                ImGui.PopStyleVar();
            }

            static Vector2 Below(Vector2 from) => new(from.X, ImGui.GetCursorScreenPos().Y);
        }

        private static string KindName(RaidKind kind, int level) => kind switch
        {
            RaidKind.HighEnd => "High-end",
            RaidKind.Normal => "Normal",
            RaidKind.Dungeon => $"Level {level} dungeons",
            _ => "Everything else",
        };

        private static string KindAbout(RaidKind kind, int level) => kind switch
        {
            RaidKind.HighEnd => "Extreme, Savage and Ultimate, with Unreal and Chaotic.\nThis is the rank at the top.",
            RaidKind.Normal => "The current normal raids, alliance raids and trials",
            RaidKind.Dungeon => $"Every dungeon at level {level}",
            _ => "Older raids and trials, lower dungeons,\nEureka and the like",
        };

        /// <summary>A rank for each kind of duty. The one that is pressed is what everything under them is about.</summary>
        private FormGroup DrawRankTiles(Form its, float width, int columns, bool reading)
        {
            const float height = 62f, gap = 8f, mark = 40f;
            int level = Fights!.MaxLevel;
            RaidKind picked = formKind ?? its.Groups.FirstOrDefault(g => g.Rows.Count > 0)?.Kind ?? RaidKind.HighEnd;
            float each = (width - gap * (columns - 1)) / columns;
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            for (int i = 0; i < its.Groups.Count; i++)
            {
                FormGroup group = its.Groups[i];
                bool on = group.Kind == picked, any = group.Rows.Count > 0;
                Vector2 a = min + new Vector2(i % columns * (each + gap), i / columns * (height + gap)), b = a + new Vector2(each, height);
                ImGui.SetCursorScreenPos(a);
                if (ImGui.InvisibleButton($"##rank{i}", b - a) && any)
                    (formKind, picked, formShown) = (group.Kind, group.Kind, FormFirst);
                bool hot = ImGui.IsItemHovered();
                if (hot)
                {
                    if (any)
                        ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                    PaddedTooltip(KindAbout(group.Kind, level));
                }
                dl.AddRectFilled(a, b, ImGui.ColorConvertFloat4ToU32(on ? Accent with { W = 0.2f } : hot && any ? Raised : Field), 14f);
                if (on)
                    dl.AddRect(a, b, ImGui.ColorConvertFloat4ToU32(Accent), 14f, ImDrawFlags.None, 1.6f);
                DrawMark(dl, Grades.Of(group.Uptime), a + new Vector2(11f, (height - mark) * 0.5f), mark, UiCardFont);
                float x = a.X + 11f + mark + 11f, room = b.X - 10f - x;
                using (UiNameFont.Push())
                {
                    string name = KindName(group.Kind, level);
                    if (ImGui.CalcTextSize(name).X > room)
                        name = name.Replace("Level ", "Lv. ");
                    dl.AddText(new Vector2(x, a.Y + 12f), ImGui.ColorConvertFloat4ToU32(any ? White : Dim), Fit(name, room));
                }
                string says = group.Uptime is { } up ? $"{UptimeText(up)}, {group.Raids.Count} {(group.Kind is RaidKind.Dungeon or RaidKind.Other ? "run" : "raid")}{(group.Raids.Count == 1 ? string.Empty : "s")}" : any ? "Too short" : reading ? "Reading..." : "None yet";
                using (UiHelpFont.Push())
                    dl.AddText(new Vector2(x, a.Y + 34f), ImGui.ColorConvertFloat4ToU32(Dim), Fit(says, room));
            }
            int lines = (its.Groups.Count + columns - 1) / columns;
            ImGui.SetCursorScreenPos(min);
            ImGui.Dummy(new Vector2(width, lines * (height + gap) - gap + ProfileGap));
            return its.Of(picked);
        }

        private readonly Dictionary<string, float> profileCards = new();

        /// <summary>A card as high as what is drawn in it, which is known from the frame before.</summary>
        private void ProfileCard(string id, string title, float width, Action inside)
        {
            Vector2 min = ImGui.GetCursorScreenPos();
            float height = profileCards.GetValueOrDefault(id, 160f);
            ImGui.GetWindowDrawList().AddRectFilled(min, min + new Vector2(width, height), ImGui.ColorConvertFloat4ToU32(Field), 18f);
            ImGui.PushStyleVar(ImGuiStyleVar.WindowPadding, Vector2.Zero);
            ImGui.BeginChild($"##profile{id}", new Vector2(width, height), false, ImGuiWindowFlags.NoScrollbar | ImGuiWindowFlags.NoScrollWithMouse);
            ImGui.PopStyleVar();
            try
            {
                Vector2 top = ImGui.GetCursorScreenPos();
                if (title.Length > 0)
                {
                    FightTextAt(ImGui.GetWindowDrawList(), UiCardFont, title, White, top + new Vector2(ProfilePad, 15f));
                    ImGui.Dummy(new Vector2(width, 46f));
                }
                inside();
                profileCards[id] = MathF.Ceiling(ImGui.GetCursorScreenPos().Y - top.Y + 14f);
            }
            finally
            {
                ImGui.EndChild();
            }
            ImGui.SetCursorScreenPos(min);
            ImGui.Dummy(new Vector2(width, height + ProfileGap));
        }

        /// <summary>Who it is, how they usually do, and what they have cleared.</summary>
        private void DrawProfileHead(CharacterIdentity who, Form? its, ClearsResponse? clears, float width)
        {
            const float strip = 18f, line = 106f;
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos(), max = min + new Vector2(width, profileCards.GetValueOrDefault("head", 160f));
            float x = min.X + ProfilePad, right = max.X - ProfilePad;
            FormGroup? final = its?.Of(RaidKind.HighEnd);
            string grade = Grades.Of(final?.Uptime);
            if (grade.Length > 0)
            {
                // The rank as at the end of a song: large, by itself, and its colour runs out over the card.
                Vector4 colour = GradeColour(grade);
                uint tint = ImGui.ColorConvertFloat4ToU32(colour with { W = 0.1f }), none = ImGui.ColorConvertFloat4ToU32(colour with { W = 0f });
                dl.AddRectFilledMultiColor(new Vector2(max.X - MathF.Min(420f, width * 0.6f), min.Y), new Vector2(max.X - strip, max.Y), none, tint, tint, none);
                dl.AddRectFilled(new Vector2(max.X - strip, min.Y), max, tint, strip, ImDrawFlags.RoundCornersRight);

                string says = UptimeText(final!.Uptime!.Value);
                float letter, number;
                using (ScoreFont.Push())
                    letter = ImGui.CalcTextSize(grade).X;
                using (UiPlainFont.Push())
                    number = ImGui.CalcTextSize(says).X;
                float block = MathF.Max(letter, number), middle = right - block * 0.5f;
                FightTextAt(dl, ScoreFont, grade, colour, new Vector2(middle, min.Y + 14f), centred: true);
                FightTextAt(dl, UiPlainFont, says, OnPicture, new Vector2(middle, min.Y + 73f), centred: true);
                if (ImGui.IsWindowHovered() && ImGui.IsMouseHoveringRect(new Vector2(right - block, min.Y + 12f), new Vector2(right, min.Y + line - 8f)))
                    PaddedTooltip($"{says} casting uptime on average in Extreme, Savage and Ultimate");
                right -= block + 22f;
            }

            DrawProfileSiteLinks(who, min.Y + 20f, right);
            var (jobId, jobName, jobLevel) = ProfileJob(who);
            // The class belongs to the name: its icon in front, and what it is called behind where there is room.
            float at = x, room = right - 114f;
            if (jobId != 0 && TryGetIconHandle(62100 + jobId, out var job))
            {
                dl.AddImage(job, new Vector2(x, min.Y + 17f), new Vector2(x + 26f, min.Y + 43f));
                at += 34f;
            }
            using (UiPersonFont.Push())
            {
                string name = Fit(DisplayName(who.Name), room - at);
                dl.AddText(new Vector2(at, min.Y + 30f - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(White), name);
                at += ImGui.CalcTextSize(name).X + 12f;
            }
            string about = jobName.Length == 0 ? string.Empty : jobLevel > 0 ? $"Level {jobLevel} {jobName}" : jobName;
            using (UiPlainFont.Push())
            {
                if (at + ImGui.CalcTextSize(about).X <= room)
                    dl.AddText(new Vector2(at, min.Y + 31f - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(Dim), about);
                dl.AddText(new Vector2(x, min.Y + 49f), ImGui.ColorConvertFloat4ToU32(OnPicture), Fit(who.World, right - x));
                int raids = final?.Raids.Count ?? 0;
                string together = final is { Raids: [{ Saved: null }, ..] } && !its!.Own ? " together" : string.Empty;
                string sum = raids >= FormRaids ? $"Rank from the last {raids} high-end raids{together}" : raids > 0 ? $"Rank from {raids} high-end {(raids == 1 ? "raid" : "raids")}{together}"
                    : formLoad is { IsCompleted: false } ? "Reading the fights..." : "No high-end raids yet";
                dl.AddText(new Vector2(x, min.Y + 73f), ImGui.ColorConvertFloat4ToU32(Dim), Fit(sum, right - x));
            }

            dl.AddLine(new Vector2(x, min.Y + line), new Vector2(max.X - ProfilePad, min.Y + line), ImGui.ColorConvertFloat4ToU32(RuleHair));
            ImGui.SetCursorScreenPos(new Vector2(x, min.Y + line + 13f));
            DrawClears(who, clears, width - ProfilePad * 2f, beside: width >= 600f);
        }

        private (uint Id, string Name, int Level) ProfileJob(CharacterIdentity who)
        {
            if (IsSelf(who) && pfAutomation.GetLocalJobAndLevel() is { JobId: not 0 } live)
                return (live.JobId, JobData.FindById(live.JobId)?.Name ?? string.Empty, live.Level);
            var info = Ratings?.CharacterFor(who);
            return info == null ? default((uint, string, int)) with { Item2 = string.Empty } : (info.JobId, info.JobName ?? string.Empty, info.JobLevel);
        }

        // ── Where it is going ─────────────────────────────────────

        private void DrawProfileProgress(Form its, FormGroup group, float width, float height)
        {
            var raids = group.Raids.Where(r => r.Uptime != null).Reverse().TakeLast(30).ToList(); // oldest first
            const float head = 46f, foot = 14f;
            float chart = height - head - foot;
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos(), max = min + new Vector2(width, height);
            dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(Field), 18f);
            float left = min.X + ProfilePad, right = max.X - ProfilePad;
            FightTextAt(dl, UiCardFont, "Progress", White, new Vector2(left, min.Y + 15f));
            var ups = raids.Select(r => r.Uptime!.Value).ToList();
            double? trend = PlayerForm.Trend(ups);
            string says = trend is not { } t ? raids.Count == 1 ? "one raid so far" : $"last {raids.Count} raids"
                : Math.Abs(t) < 0.5 ? "steady" : $"{(t > 0 ? "up" : "down")} {Math.Abs(t).ToString("0.0", CultureInfo.InvariantCulture)} points lately";
            Vector4 colour = trend is > 0.5 ? Positive : trend is < -0.5 ? AccentYellow : Dim;
            using (UiNameFont.Push())
            {
                float w = ImGui.CalcTextSize(says).X;
                dl.AddText(new Vector2(right - w, min.Y + 17f), ImGui.ColorConvertFloat4ToU32(colour), says);
                if (trend is > 0.5 or < -0.5)
                    DrawGlyphAtOn(dl, trend > 0 ? FontAwesomeIcon.ArrowUp : FontAwesomeIcon.ArrowDown, new Vector2(right - w - 18f, min.Y + 19f), 12f, colour, UiIconSmall);
            }
            // The scale ends at the next steps of the marks, so that a line that looks flat is flat.
            double low = GradeSteps.LastOrDefault(s => s < ups.Min() - 1, 0), high = 100;
            low = Math.Max(low, ups.Min() - 25);
            float top = min.Y + head + 4f, bottom = top + chart - 12f, from = left + 34f;
            float X(int i) => raids.Count == 1 ? (from + right) * 0.5f : from + 6f + (right - 12f - from) * i / (raids.Count - 1);
            float Y(double up) => bottom - (float)((up - low) / (high - low)) * (bottom - top);
            float last = float.MinValue;
            using (UiCaptionFont.Push())
                foreach (double step in GradeSteps.Reverse().Where(s => s >= low))
                {
                    float y = Y(step);
                    if (y - last < 18f)
                        continue;
                    last = y;
                    string grade = Grades.Of(step);
                    dl.AddLine(new Vector2(from, y), new Vector2(right, y), ImGui.ColorConvertFloat4ToU32(RuleHair));
                    dl.AddText(new Vector2(left, y - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(GradeColour(grade) with { W = 0.8f }), grade);
                }

            // The ground under the line, a strip for every pixel or two: it runs out towards the foot.
            var points = raids.Select((r, i) => new Vector2(X(i), Y(r.Uptime!.Value))).ToArray();
            uint under = ImGui.ColorConvertFloat4ToU32(Accent with { W = 0.28f }), nothing = ImGui.ColorConvertFloat4ToU32(Accent with { W = 0f });
            for (int i = 1; i < points.Length; i++)
                for (float x = points[i - 1].X; x < points[i].X; x += 2f)
                {
                    float y = Curve(points[i - 1], points[i], x);
                    dl.AddRectFilledMultiColor(new Vector2(x, y), new Vector2(MathF.Min(x + 2f, points[i].X), bottom), under, under, nothing, nothing);
                }
            for (int i = 1; i < points.Length; i++)
                for (float x = points[i - 1].X; x < points[i].X; x += 3f)
                    dl.PathLineTo(new Vector2(x, Curve(points[i - 1], points[i], x)));
            dl.PathLineTo(points[^1]);
            dl.PathStroke(ImGui.ColorConvertFloat4ToU32(Accent), ImDrawFlags.None, 2.4f);

            Vector2 mouse = ImGui.GetMousePos();
            int near = -1;
            if (ImGui.IsWindowHovered() && mouse.X >= from - 8f && mouse.X <= right + 8f && mouse.Y >= top - 8f && mouse.Y <= bottom + 8f)
                near = Enumerable.Range(0, points.Length).MinBy(i => MathF.Abs(points[i].X - mouse.X));
            for (int i = 0; i < points.Length; i++)
                if (i == near || i == points.Length - 1 || points.Length <= 16)
                {
                    float size = i == near ? 6f : 4f;
                    dl.AddCircleFilled(points[i], size + 2f, ImGui.ColorConvertFloat4ToU32(Field), 24);
                    dl.AddCircleFilled(points[i], size, ImGui.ColorConvertFloat4ToU32(GradeColour(Grades.Of(raids[i].Uptime))), 24);
                }
            ImGui.InvisibleButton("##progress", new Vector2(width, height));
            if (near >= 0)
            {
                FormRaid raid = raids[near];
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                PaddedTooltip($"{FightName(raid.Name)}\n{FightDay(raid.StartUtc.ToLocalTime().Date)}\n{Grades.Of(raid.Uptime)}, {UptimeText(raid.Uptime!.Value)}");
                if (ImGui.IsItemClicked())
                    OpenRaidOf(raid, its);
            }
            ImGui.Dummy(new Vector2(0f, ProfileGap));

            // Level where it leaves a point and where it comes to the next.
            static float Curve(Vector2 a, Vector2 b, float x)
            {
                float t = (x - a.X) / MathF.Max(1f, b.X - a.X);
                return a.Y + (b.Y - a.Y) * t * t * (3f - 2f * t);
            }
        }

        /// <summary>That raid in Battle History, at this player's page.</summary>
        private void OpenRaidOf(FormRaid raid, Form its)
        {
            if (raid.Run is { } run)
            {
                OpenRun(run);
                fightWho = its.Own ? string.Empty : its.Name;
            }
            else if (raid.Saved is { } pulls)
            {
                OpenSaved(pulls, null, MainTab.Ratings);
                return;
            }
            else
                return;
            (fightView, fightReturn, activeTab) = (1, MainTab.Ratings, MainTab.Fights);
        }

        // ── What they are good at ─────────────────────────────────

        private void DrawProfileSkills(Form its, FormGroup group, float width, float height)
        {
            int n = group.Skills.Count;
            const float head = 44f, rowH = 30f;
            height = MathF.Max(height, MathF.Max(head + n * rowH + 12f, 232f));
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos(), max = min + new Vector2(width, height);
            dl.AddRectFilled(min, max, ImGui.ColorConvertFloat4ToU32(Field), 18f);
            FightTextAt(dl, UiCardFont, "Skills", White, min + new Vector2(ProfilePad, 15f));

            // The web, with everything under 50 in its middle: nobody's pages differ below that.
            float radius = MathF.Min(width >= 600f ? 76f : 66f, width * 0.17f);
            var centre = new Vector2(min.X + ProfilePad + radius + (width >= 600f ? 40f : 4f), min.Y + head + (height - head) * 0.5f - 4f);
            Vector2 Corner(int i, float share)
            {
                (float sin, float cos) = MathF.SinCos(MathF.Tau * i / n - MathF.PI * 0.5f);
                return centre + new Vector2(cos, sin) * radius * share;
            }
            float Share(double value) => 0.12f + 0.88f * (float)Math.Clamp((value - 50) / 50, 0, 1);
            foreach (float ring in new[] { 0.34f, 0.67f, 1f })
            {
                for (int i = 0; i <= n; i++)
                    dl.PathLineTo(Corner(i % n, ring));
                dl.PathStroke(ImGui.ColorConvertFloat4ToU32(White with { W = ring == 1f ? 0.16f : 0.08f }), ImDrawFlags.None, 1f);
            }
            for (int i = 0; i < n; i++)
            {
                dl.AddLine(centre, Corner(i, 1f), ImGui.ColorConvertFloat4ToU32(White with { W = 0.08f }));
                Vector2 a = Corner(i, Share(group.Skills[i].Value)), b = Corner((i + 1) % n, Share(group.Skills[(i + 1) % n].Value));
                dl.AddTriangleFilled(centre, a, b, ImGui.ColorConvertFloat4ToU32(Accent with { W = 0.3f }));
            }
            for (int i = 0; i <= n; i++)
                dl.PathLineTo(Corner(i % n, Share(group.Skills[i % n].Value)));
            dl.PathStroke(ImGui.ColorConvertFloat4ToU32(Accent), ImDrawFlags.None, 2f);
            for (int i = 0; i < n; i++)
                dl.AddCircleFilled(Corner(i, Share(group.Skills[i].Value)), 3f, ImGui.ColorConvertFloat4ToU32(White), 16);

            float names, values;
            using (UiPlainFont.Push())
                (names, values) = (group.Skills.Max(s => ImGui.CalcTextSize(s.Name).X), group.Skills.Max(s => ImGui.CalcTextSize(s.Says).X));
            float x = centre.X + radius + (width >= 600f ? 48f : 20f), right = max.X - ProfilePad, y = min.Y + head + (height - head - n * rowH) * 0.5f - 4f;
            for (int i = 0; i < n; i++)
            {
                Skill skill = group.Skills[i];
                float cy = y + rowH * 0.5f, name = x + names + 14f, value = right - values - 14f;
                Vector4 tint = skill.Value >= 90 ? Positive : skill.Value >= 70 ? Accent : AccentYellow;
                using (UiPlainFont.Push())
                {
                    dl.AddText(new Vector2(x, cy - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(OnPicture), skill.Name);
                    float w = ImGui.CalcTextSize(skill.Says).X;
                    dl.AddText(new Vector2(right - w, cy - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(White), skill.Says);
                }
                if (value - name > 24f)
                {
                    dl.AddRectFilled(new Vector2(name, cy - 3f), new Vector2(value, cy + 3f), ImGui.ColorConvertFloat4ToU32(White with { W = 0.08f }), 3f);
                    dl.AddRectFilled(new Vector2(name, cy - 3f), new Vector2(name + MathF.Max(6f, (value - name) * (float)skill.Value / 100f), cy + 3f), ImGui.ColorConvertFloat4ToU32(tint), 3f);
                }
                if (ImGui.IsWindowHovered() && ImGui.IsMouseHoveringRect(new Vector2(x, y), new Vector2(right, y + rowH)))
                    PaddedTooltip($"{skill.About}\nIn the last {group.Raids.Count} raids");
                y += rowH;
            }
            ImGui.Dummy(new Vector2(width, height + ProfileGap));
        }

        // ── The fights ────────────────────────────────────────────

        private List<(string Name, DateTime When, FormRaid? Raid)> ProfileFights(CharacterIdentity who, Form? its, RaidKind kind)
        {
            var rows = (its?.Of(kind).Rows ?? Array.Empty<FormRaid>()).Select(r => (Name: FightName(r.Name), When: r.EndUtc, Raid: (FormRaid?)r)).ToList();
            if (its is not { Own: true })
                foreach (var (duty, when, row) in Encounters?.SeenIn(who, 40) ?? new List<(string, DateTime, uint)>())
                    if (Fights!.KindOfDuty(row) == kind && !rows.Exists(r => r.Raid != null && when > r.Raid.StartUtc.AddMinutes(-2) && when < r.Raid.EndUtc.AddMinutes(10)))
                        rows.Add((duty.Length > 0 ? FightName(duty) : "A duty", when, null));
            return rows.OrderByDescending(r => r.When).ToList();
        }

        /// <summary>Every raid done together with their mark, and between them the duties nothing is known about but that both were there.</summary>
        private void DrawProfileFights(CharacterIdentity who, Form? its, FormGroup? group, float width, int columns)
        {
            if (Fights == null)
                return;
            RaidKind kind = group?.Kind ?? RaidKind.HighEnd;
            var rows = ProfileFights(who, its, kind);
            if (rows.Count == 0)
                return;
            const float rowH = 54f, head = 46f;
            int shown = Math.Min(rows.Count, formShown);
            bool more = shown < rows.Count;
            float each = width / columns, list = (shown + columns - 1) / columns * rowH, height = head + list + (more ? 46f : 8f);
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            dl.AddRectFilled(min, min + new Vector2(width, height), ImGui.ColorConvertFloat4ToU32(Field), 18f);
            FightTextAt(dl, UiCardFont, kind switch { RaidKind.HighEnd => "High-end raids", RaidKind.Normal => "Normal raids and trials", _ => KindName(kind, Fights.MaxLevel) }, White, min + new Vector2(ProfilePad, 15f));
            using (UiPlainFont.Push())
            {
                string count = rows.Count.ToString(CultureInfo.InvariantCulture);
                dl.AddText(new Vector2(min.X + width - ProfilePad - ImGui.CalcTextSize(count).X, min.Y + 17f), ImGui.ColorConvertFloat4ToU32(Dim), count);
            }
            for (int i = 0; i < shown; i++)
            {
                var (name, when, raid) = rows[i];
                float from = min.X + i % columns * each, y = min.Y + head + i / columns * rowH, cy = y + rowH * 0.5f, x = from + 12f, right = from + each - ProfilePad;
                if (raid != null)
                {
                    ImGui.SetCursorScreenPos(new Vector2(from + 4f, y));
                    if (ImGui.InvisibleButton($"##together{i}", new Vector2(each - 8f, rowH)))
                        OpenRaidOf(raid, its!);
                    if (ImGui.IsItemHovered())
                    {
                        ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                        dl.AddRectFilled(new Vector2(from + 4f, y), new Vector2(from + each - 4f, y + rowH), ImGui.ColorConvertFloat4ToU32(White with { W = 0.06f }), 12f);
                    }
                }
                if (i >= columns)
                    dl.AddLine(new Vector2(x + 50f, y), new Vector2(right, y), ImGui.ColorConvertFloat4ToU32(RuleHair));
                DrawMark(dl, Grades.Of(raid?.Uptime), new Vector2(x, cy - 19f), 38f, UiCardFont);
                x += 50f;
                if (raid != null && TryGetIconHandle(62100 + raid.JobId, out var job))
                {
                    dl.AddImage(job, new Vector2(x, cy - 13f), new Vector2(x + 26f, cy + 13f));
                    x += 36f;
                }
                using (UiPlainFont.Push())
                {
                    string ago = Ago(when);
                    float w = ImGui.CalcTextSize(ago).X;
                    dl.AddText(new Vector2(right - w, cy - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(Dim), ago);
                    float room = right - w - 14f - x;
                    if (raid == null)
                        dl.AddText(new Vector2(x, cy - ImGui.GetTextLineHeight() * 0.5f), ImGui.ColorConvertFloat4ToU32(OnPicture), Fit(name, room));
                    else
                    {
                        dl.AddText(new Vector2(x, cy - 19f), ImGui.ColorConvertFloat4ToU32(White), Fit(name, room));
                        dl.AddText(new Vector2(x, cy + 1f), ImGui.ColorConvertFloat4ToU32(raid.Cleared ? Positive : Dim),
                            Fit($"{(raid.Cleared ? "Cleared" : raid.Pulls == 1 ? "1 pull" : $"{raid.Pulls} pulls")}{(raid.Uptime is { } up ? $", {UptimeText(up)}" : string.Empty)}{(raid.Run != null && its is { Own: false } ? ", together" : string.Empty)}", room));
                    }
                }
            }
            if (more)
            {
                ImGui.SetCursorScreenPos(new Vector2(min.X + ProfilePad, min.Y + head + list + 2f));
                if (BigButton("##moretogether", "Show more", null, new Vector2(width - ProfilePad * 2f, 34f), false))
                    formShown += 12;
            }
            ImGui.SetCursorScreenPos(min);
            ImGui.Dummy(new Vector2(width, height + ProfileGap));
        }
    }
}
#endif
