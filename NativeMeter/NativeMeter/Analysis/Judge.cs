using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;

namespace NativeMeter.Analysis;

/// <summary>
/// Says what went wrong and what went well in a pull. Every job goes by the same rules, with what is special about it from
/// <see cref="JobBook"/>. In doubt it says nothing: a mistake that is missed is better than one that never was.
/// </summary>
internal sealed class Judge {
    private const int Most = 12, MostGood = 3;
    private const uint WellFed = 48, Medicated = 49, Transcendent = 418, SixSidedStar = 16476, UncoiledFury = 34633, Stardiver = 16480;

    /// <summary>What the party's damage buffs put on the player. Two of them at once is the moment the whole party hits hardest.</summary>
    internal static readonly HashSet<uint> PartyBuffs = [141, 786, 1185, 1297, 1822, 1878, 2599, 2703, 2964, 3685];

    /// <summary>Second effects that the log has as actions of their own: Pneuma's and Star Prism's healing.</summary>
    internal static readonly HashSet<uint> NoActions = [27524, 34682];

    private readonly PullRecord pull;
    private readonly IGameFacts facts;
    private readonly Casting casting;
    private readonly JobGuide? job;
    private readonly List<Span> dead;
    private readonly List<Span> idle; // nothing to do, or dead
    private readonly double active; // seconds without those
    private readonly List<(double Cost, Finding Finding)> wrong = [];
    private readonly List<(double Worth, Finding Finding)> well = [];
    private readonly List<Check> first = [], pressed = [], kept = [], last = []; // the checklist, in the order it is read

    /// <param name="offset">This computer's clock less the log's.</param>
    /// <returns>Null when the player did nothing at all.</returns>
    /// <param name="phases">The pull's bosses. Each gets the uptime of its time.</param>
    public static PullReport? Report(PullRecord pull, IGameFacts facts, uint territory, TimeSpan offset, IReadOnlyList<BossPhase>? phases = null) {
        var casting = new Casting(pull, Downtime.Of(pull, facts), facts);
        if (casting.All.Count == 0) return null;
        var judge = new Judge(pull, casting, facts, JobBook.Of(pull.JobId));
        return new PullReport(Clock(pull.Start), Clock(pull.End), territory, pull.JobId, casting.Uptime, casting.Active / 1000.0, judge.Findings()) {
            Checks = judge.Checks(),
            Rotation = judge.Rotation(),
            Version = PullReport.Current,
            Phases = phases is not { Count: > 1 } ? [.. (phases ?? []).Select(p => p with { Uptime = casting.Uptime, PausedSeconds = (pull.End - pull.Start - casting.Active) / 1000.0 })] : [.. phases.Select(Phase)],
        };

        // Each boss as if it were a pull of its own. What is eaten and drunk is for the whole of it.
        BossPhase Phase(BossPhase p) {
            long from = pull.Start + (long)(p.From * 1000), to = pull.Start + (long)(p.To * 1000);
            var part = pull.Part(from, to, casting.Speeds);
            var own = new Casting(part, Downtime.Of(part, facts), facts);
            if (own.All.Count == 0) return p;
            var one = new Judge(part, own, facts, JobBook.Of(pull.JobId));
            var found = one.Findings();
            return p with {
                Uptime = own.Uptime, PausedSeconds = (to - from - own.Active) / 1000.0,
                Checks = [.. one.Checks().Where(c => c.Key is not ("food" or "potion"))],
                Findings = [.. found.Where(f => f.Key is not ("food" or "potion")).Select(f => f with {
                    AtSeconds = [.. f.AtSeconds.Select(at => Math.Round(at + p.From, 2))],
                    Moments = [.. f.Moments.Select(m => new RotationStretch(Math.Round(m.From + p.From, 2), Math.Round(m.To + p.From, 2)))],
                })],
            };
        }

        DateTime Clock(long at) => DateTimeOffset.FromUnixTimeMilliseconds(at).UtcDateTime + offset;
    }

    internal Judge(PullRecord pull, Casting casting, IGameFacts facts, JobGuide? job) {
        (this.pull, this.casting, this.facts, this.job) = (pull, casting, facts, job);
        dead = Dead();
        idle = Spans.Merge(casting.Downtime.Concat(dead));
        active = Active(pull.Start, pull.End);
    }

    internal IReadOnlyList<Finding> Findings() {
        if (casting.Uptime is null) return [];
        first.Add(new Check("uptime", "Casting uptime", 0, CheckKind.Percent, casting.Uptime.Value, 95, casting.Uptime >= 94.95));
        Deaths();
        Weaves();
        Gaps();
        DroppedCasts();
        Food();
        if (job is not null && pull.Level > 0) {
            foreach (var dot in job.Dots) KeptUp(dot, "dot", onPlayer: false);
            foreach (var buff in job.Buffs) KeptUp(buff, "buff", onPlayer: true);
            foreach (var dot in job.IfUsed?.Dots ?? []) if (Up(dot.Status, onPlayer: false).Count > 0) KeptUp(dot, "dot", onPlayer: false);
            Cooldowns(job);
            foreach (var proc in job.Procs) RanOut(proc);
            Combos(job);
            foreach (var gauge in job.Gauge) Overflowed(gauge);
            PartyWindows(job);
        }

        var good = well.OrderByDescending(w => w.Worth).Take(MostGood).Select(w => w.Finding).ToList();
        return [.. wrong.OrderByDescending(w => w.Cost).Take(Most - good.Count).Select(w => w.Finding), .. good];
    }

    /// <summary>Everything the player used and when, for the time line. In seconds from the pull's beginning.</summary>
    internal Rotation Rotation() {
        var steps = casting.All.Where(u => !u.Fact.IsAutoAttack && !NoActions.Contains(u.Fact.Id)).ToList();
        var lanes = new List<RotationLane>();
        foreach (var dot in (job?.Dots ?? []).Concat(job?.IfUsed?.Dots ?? [])) Lane(dot.Name, dot.Status, onPlayer: false, [dot.Status, .. dot.StatusAlso]);
        foreach (var buff in job?.Buffs ?? []) Lane(buff.Name, buff.Status, onPlayer: true, [buff.Status, .. buff.StatusAlso]);
        var party = PartyBuffs.Where(id => pull.Events.Any(e => e.What == What.Gain && e.Id == id && e.Who == pull.Player)).ToArray();
        if (party.Length > 0) lanes.Add(new RotationLane("Party buffs", Icon(party[0]), Stretches(party.SelectMany(id => Up(id, onPlayer: true)))));
        var potion = Stretches(Up(Medicated, onPlayer: true));
        if (potion.Length > 0) lanes.Add(new RotationLane("Potion", Icon(Medicated), potion));

        var (nobody, stunned) = Downtime.Parts(pull, facts);
        return new Rotation(pull.JobId, pull.Level, At(pull.End),
            [.. steps.Select(u => new RotationStep(u.Fact.Id, At(u.Began), u.Cast / 1000.0, u.Fact.OnGcd ? u.Recast / 1000.0 : 0, u.Fact.OnGcd))],
            [.. pull.Earlier.Select(u => new RotationStep(u.Id, At(u.At), 0, 0, false))],
            lanes, Stretches(nobody), Stretches(dead),
            steps.Select(u => u.Fact).DistinctBy(f => f.Id).ToDictionary(f => f.Id, f => new RotationLabel(f.Name, f.IconId))) { Held = Stretches(stunned) };

        double At(long at) => Math.Round(pull.Seconds(at), 2);
        RotationStretch[] Stretches(IEnumerable<Span> spans) => [.. Spans.Merge(spans).Select(s => new RotationStretch(At(s.From), At(s.To)))];

        void Lane(string name, uint status, bool onPlayer, uint[] ids) {
            var up = Stretches(ids.SelectMany(id => Up(id, onPlayer)));
            if (up.Length > 0) lanes.Add(new RotationLane(Name(facts.Status(status)?.Name, name), Icon(status), up));
        }
    }

    /// <summary>After <see cref="Findings"/>, which counts what is in it.</summary>
    internal IReadOnlyList<Check> Checks() => [.. first, .. pressed, .. kept, .. last];

    // ---------------------------------------------------------------- for every job

    private void Deaths() {
        // Everybody is dead at the end of a wipe. That is no mistake of one's own, but the time still counts.
        var counted = dead.Where(d => d.To < pull.End || pull.Won).ToList();
        last.Add(new Check("death", "Deaths", 0, CheckKind.Times, counted.Count, 0, counted.Count == 0));
        if (counted.Count == 0) {
            if (dead.Count > 0 && dead[^1].Length >= 5000) Wrong("wiped", 0.5, "Down before the wipe was over", $"{Time(dead[^1].Length / 1000.0)} dead", $"You were dead for the last {Time(dead[^1].Length / 1000.0)}.", "That takes some of your uptime, whoever's fault the wipe was.", 0, [dead[^1]], Weight.Small);
            return;
        }
        var lost = counted.Sum(d => d.Length) / 1000.0;
        Wrong("death", 1000 + lost, $"Died {Times(counted.Count, "once")}",
            $"{Time(lost)} dead", $"That was {Time(lost)} on the floor, and the damage penalty after a raise comes on top.", "Staying alive is worth more than any hit you squeeze in.", 0, counted, Weight.Big);
    }

    /// <summary>xivanalysis's weaving rule, with the jobs' exceptions from it.</summary>
    private void Weaves() {
        double lost = 0;
        var at = new List<long>();
        var clips = new List<Span>();
        foreach (var (gcd, between, next) in Weaved()) {
            var late = next.Began - gcd.Ready;
            var cast = gcd.Began < gcd.At ? gcd.Cast : 0; // some are instant by a trait
            var room = gcd.Fact.Id == SixSidedStar ? 4
                : between.Exists(b => b.Fact.Id == Stardiver) ? 1
                : cast >= 2500 ? 0 : cast >= 1000 ? 1 : 2;
            if (gcd.Recast < 1800 && gcd.Fact.Id != SixSidedStar) room--;
            if (gcd.Fact.Id == UncoiledFury) room++;
            // A long global cooldown has room for more.
            if (cast > 0 && gcd.Recast > 2600) room = Math.Max(room, (gcd.Recast - cast) / 700);
            if (late < 300 || between.Count <= Math.Max(0, room) || Active(gcd.At, next.Began) * 1000 < next.Began - gcd.At) continue;
            lost += late / 1000.0;
            at.Add(gcd.At);
            clips.Add(new Span(gcd.Ready, next.Began));
        }
        weaved = [.. at];
        var good = lost * 1000 < casting.Gcd;
        first.Add(new Check("weave", "GCDs clipped", 0, CheckKind.Times, clips.Count, 0, good));
        if (good) return;
        Wrong("weave", lost * 1000 / casting.Gcd, clips.Count == 1 ? "1 GCD clipped" : $"{clips.Count} GCDs clipped", $"{lost:0.0} s lost",
            $"{Times(at.Count)} you used more abilities between two GCDs than there was room for, and lost {lost:0.0} s.",
            Do("weave", "Two after an instant GCD, one after a short cast and none after a long one."), 0, clips.OrderByDescending(c => c.Length));
    }
    private HashSet<long> weaved = [];

    /// <summary>Each GCD of the pull with the abilities after it and the GCD that came next.</summary>
    private IEnumerable<(Used Gcd, List<Used> Between, Used Next)> Weaved() {
        Used? gcd = null;
        var between = new List<Used>();
        // With a dropped cast in between, the time went there.
        var dropped = pull.Events.Where(e => e.What == What.Cancel).Select(e => e.At).ToList();
        foreach (var used in casting.All) {
            if (!used.Fact.OnGcd) {
                if (!used.Fact.IsAutoAttack && !NoActions.Contains(used.Fact.Id)) between.Add(used);
                continue;
            }
            if (gcd is not null && gcd.At >= pull.Start && !dropped.Exists(d => d > gcd.At && d < used.At)) yield return (gcd, between, used);
            gcd = used;
            between = [];
        }
    }

    /// <summary>Between the moment a GCD was over and the next one, or the next cast, even one that was dropped.</summary>
    private void Gaps() {
        var gaps = new List<Span>();
        long? ready = pull.Start + 3000; // somebody else may have pulled, and one has to get there
        long last = 0;
        Happening? cast = null;
        var used = casting.All.Where(u => u.Fact.OnGcd).ToLookup(u => u.At);
        uint target = 0;
        var gone = false; // the enemy that was being hit, although there may be others
        foreach (var e in pull.Events) {
            if (e.What is What.Begin or What.Action && facts.Action(e.Id) is not { OnGcd: true }) continue;
            switch (e.What) {
                case What.Begin:
                    Close(e.At);
                    cast = e;
                    break;
                case What.Action when used[e.At].FirstOrDefault(u => u.Fact.Id == e.Id) is { } u:
                    if (cast is null) Close(e.At);
                    (ready, last, cast) = (u.Ready, u.At, null);
                    if (pull.Foes.Contains(e.Who)) (target, gone) = (e.Who, false);
                    break;
                case What.Cancel when cast is not null:
                    (ready, last, cast) = (e.At, e.At, null); // the global cooldown starts anew with the next one
                    break;
                case What.Death when e.Who == pull.Player:
                    (ready, cast) = (null, null);
                    break;
                case What.Death or What.Untargetable when e.Who == target:
                    gone = true;
                    break;
            }
        }
        if (cast is null && pull.Won) Close(pull.End); // at the end of a wipe nobody has anything left to do

        // Whoever comes back from downtime or a raise needs a moment, so does the way to another enemy, and nobody is blamed for less than a second.
        var lost = gaps.Sum(g => g.Length) / 1000.0;
        var good = lost * 1000 < casting.Gcd;
        first.Add(new Check("gap", "Stopped casting", 0, CheckKind.Times, gaps.Count, 0, good));
        if (!good) {
            var longest = gaps.MaxBy(g => g.Length);
            Wrong("gap", lost * 1000 / casting.Gcd, "Stopped casting", $"{lost:0.0} s lost",
                gaps.Count == 1 ? $"Nothing was cast for {lost:0.0} s at {At(longest.From)}."
                    : $"{Times(gaps.Count)} nothing was cast for a second or more, {lost:0} s in all. The longest was {longest.Length / 1000.0:0.0} s at {At(longest.From)}.",
                Do("gap", "Always have the next GCD ready, even if it isn't the perfect one."), 0, gaps.OrderByDescending(g => g.Length));
        }
        if (casting.Uptime >= 95 && active >= 30) Well("uptime", 100, "Kept casting", $"Something was being cast {casting.Uptime:0.0}% of the time there was something to hit.", 0);

        void Close(long at) {
            if (ready is { } from && at >= pull.Start) {
                from = Math.Max(from, pull.Start);
                if (at - from >= (gone ? 5000 : 1000) && !weaved.Contains(last) && Spans.Within(idle, from - 1000, at + 1000) == 0) gaps.Add(new Span(from, at));
            }
            ready = null;
        }
    }

    private void DroppedCasts() {
        double lost = 0;
        var at = new List<Span>();
        Happening? cast = null;
        foreach (var e in pull.Events) {
            if (e.What == What.Begin) cast = e;
            else if (e.What == What.Cancel && cast is { } begun) {
                cast = null;
                // Not when there was nothing left to hit, or the player was stunned or killed in the middle of it.
                if (begun.At < pull.Start || facts.Action(begun.Id) is not { OnGcd: true } || Spans.Within(idle, begun.At - 500, e.At + 1500) > 0 || pull.End - e.At < 1500) continue;
                lost += (e.At - begun.At) / 1000.0;
                at.Add(new Span(begun.At, e.At));
            }
        }
        var good = lost * 1000 < casting.Gcd;
        if (pull.Events.Any(e => e.What == What.Begin)) first.Add(new Check("dropped", "Casts cancelled", 0, CheckKind.Times, at.Count, 0, good));
        if (good) return;
        Wrong("dropped", lost * 1000 / casting.Gcd, at.Count == 1 ? "A cast was cancelled" : $"{at.Count} casts were cancelled", $"{lost:0.0} s lost",
            $"Moving or cancelling threw away {lost:0.0} s of casting.", Do("dropped", "Move in the last half second of a cast, when it is already safe, and keep instant ones for longer ways."), 0, at.OrderByDescending(c => c.Length));
    }

    /// <summary>Only where eight go in: nobody eats for a dungeon.</summary>
    private void Food() {
        if (pull.PartySize != 8 || active < 60) return;
        var fed = pull.Events.Any(e => e.What == What.Gain && e.Who == pull.Player && e.Id == WellFed);
        last.Add(new Check("food", "Food", Icon(WellFed), CheckKind.Uses, fed ? 1 : 0, 1, fed));
        if (!fed) Wrong("food", 4, "No food", "", "You had no Well Fed at the pull.", "Eat before the next one: it lasts 30 minutes and through every wipe.", Icon(WellFed), [], Weight.Medium);
        if (active < 120) return;
        // One in the opener, and one at every sixth minute.
        var potions = pull.Events.Count(e => e.What == What.Gain && e.Who == pull.Player && e.Id == Medicated);
        var could = 1 + (int)Math.Max(0, (pull.Seconds(pull.End) - 30) / 360);
        last.Add(new Check("potion", "Potion", Icon(Medicated), CheckKind.Uses, potions, Math.Max(could, potions), potions >= could));
        if (potions == 0) Wrong("potion", 2, "No potion", $"0 of {could}", $"You used none in {Time(active)}.", "One in the opener, together with your strongest hits, is worth the most.", Icon(Medicated), [], Weight.Small);
    }

    // ---------------------------------------------------------------- from the job's guide

    private void KeptUp(Upkeep keep, string kind, bool onPlayer) {
        if (!Has(keep.MinLevel) || active < 45) return;
        // With several enemies at once other things matter more, and a DoT on each of them mostly doesn't pay.
        if (!onPlayer && ManyEnemies) return;
        uint[] ids = [keep.Status, .. keep.StatusAlso];
        var up = Spans.Merge(ids.SelectMany(id => Up(id, onPlayer)));
        // Up to ten seconds to get it going. And a DoT put up at the very end doesn't pay any more.
        var from = Math.Min(up.FirstOrDefault(s => s.To > pull.Start, new Span(long.MaxValue, 0)).From, pull.Start + 10_000);
        from = Math.Max(from, pull.Start);
        var to = pull.End - 10_000;
        var off = Off(up, from, to).Select(s => (Span: s, Lost: Active(s.From, s.To))).Where(s => s.Lost >= 1).ToList();
        double could = Active(from, to), lost = off.Sum(s => s.Lost);
        if (could < 30) return;
        var percent = 100 * (1 - lost / could);
        var name = Name(facts.Status(keep.Status)?.Name, keep.Name);
        var key = $"{kind}.{keep.Status}";
        kept.Add(new Check(key, name, Icon(keep.Status), CheckKind.Percent, percent, keep.Target, percent >= keep.Target - 0.5 || lost < 8));
        if (percent >= keep.Target - 0.5) {
            Well(key, 20 + active / 60, $"{name} stayed up", $"It was up {percent:0}% of the time.", Icon(keep.Status));
            return;
        }
        if (lost < 8) return;
        Wrong(key, lost / 6, up.Count == 0 ? $"{name} was never up" : $"{name} fell off",
            $"{Math.Floor(percent):0}% of {keep.Target:0}%",
            up.Count == 0 ? $"You didn't use it once in {Time(could)}." : $"It was up {Math.Floor(percent):0}% of the time, {keep.Target:0}% is the goal, and missing for {lost:0} s.",
            Do(key, up.Count == 0 ? "Put it up at the start and renew it just before it runs out." : "Renew it just before it runs out."),
            Icon(keep.Status), off.OrderByDescending(s => s.Lost).Select(s => s.Span));
    }

    private void Cooldowns(JobGuide job) {
        var all = job.Cooldowns.ToList();
        if (job.RaidBuff is { } raid && all.TrueForAll(c => c.Action != raid.Action)) all.Add(new Cooldown(raid.Action, raid.Name, raid.Recast, 1, true, 10, raid.MinLevel));
        all.AddRange((job.IfUsed?.Cooldowns ?? []).Where(c => casting.All.Exists(u => u.Fact.Id == c.Action || c.Shares.Contains(u.Fact.Id))));
        int judged = 0, clean = 0;
        foreach (var cd in all) {
            if (!Has(cd.MinLevel) || cd.Recast <= 0) continue;
            uint[] ids = [cd.Action, .. cd.Shares];
            var recast = (long)(1000 * cd.Recast);
            // Packs in a dungeon aren't worth the big ones, and a pull that is over at once isn't either.
            if (active < (pull.PartySize == 8 ? Math.Min(cd.Recast, 45) : cd.Recast)) continue;
            var uses = pull.Earlier.Where(u => ids.Contains(u.Id)).Select(u => u.At).Concat(casting.All.Where(u => ids.Contains(u.Fact.Id)).Select(u => u.At)).ToList();
            var (could, waits) = cd.Charges > 1 ? Charges(uses, recast, cd) : Uses(uses, recast, cd);
            var did = uses.Count(u => u >= pull.Start);
            if (could + did == 0) continue;
            judged++;
            var name = Name(facts.Action(cd.Action)?.Name, cd.Name);
            var key = $"cooldown.{cd.Action}";
            var icon = facts.Action(cd.Action)?.IconId ?? 0;
            pressed.Add(new Check(key, name, icon, CheckKind.Uses, did, did + could, could == 0));
            if (could == 0) {
                clean++;
                continue;
            }
            Wrong(key, could * Math.Clamp(cd.Recast / 30, 0.5, 4), did == 0 ? $"{name} was never used" : $"{name} sat unused", $"{did} of {did + could}",
                (did == 0 ? $"There was time for {Uses(could)}." : $"You used it {Times(did, "once")} and there was time for {could} more.")
                    + (did > 0 && waits.Count > 0 ? $" The longest it lay ready was {Time(waits[0].Waited)}, from {At(waits[0].At)} on." : ""), Do(key, "Press it as soon as it is back."),
                icon, waits.Select(w => new Span(w.At, uses.Where(u => u > w.At).Append(pull.End).Min())));
        }
        if (judged >= 2 && clean == judged && active >= 60) Well("cooldowns", 50, "Cooldowns used on time", "None of your damage cooldowns sat long enough to lose a use.", 0);
    }

    /// <summary>How many more times one with a single charge could have been used by somebody who lets it wait its slack every time, and where the long waits began.</summary>
    private (int More, List<(long At, double Waited)> Waits) Uses(List<long> uses, long recast, Cooldown cd) {
        var slack = Math.Max(3, cd.Slack);
        var before = uses.LastOrDefault(u => u < pull.Start, long.MinValue);
        var ready = before == long.MinValue ? pull.Start : Math.Max(pull.Start, before + recast);
        var first = ready;
        var could = 0;
        while (Later(ready, slack) is { } at && Active(at, pull.End) >= 15) {
            could++;
            ready = at + recast;
        }
        var waits = new List<(long At, double Waited)>();
        ready = first;
        foreach (var use in uses.Where(u => u >= pull.Start).Append(pull.End)) {
            if (use > ready && Active(ready, use) > slack) waits.Add((ready, Active(ready, use)));
            ready = use + recast;
        }
        return (Math.Max(0, could - uses.Count(u => u >= pull.Start)), [.. waits.OrderByDescending(w => w.Waited)]);
    }

    /// <summary>The same with charges: what is lost is the time all of them were there and none came back.</summary>
    private (int More, List<(long At, double Waited)> Waits) Charges(List<long> uses, long recast, Cooldown cd) {
        var waits = new List<(long At, double Waited)>();
        // When all charges are back. Whatever was used minutes before the pull is known; more than that would be back by then.
        var full = long.MinValue;
        double lost = 0;
        foreach (var use in uses.Where(u => u < pull.Start)) full = Math.Max(full, use) + recast;
        full = Math.Max(full, pull.Start);
        foreach (var use in uses.Where(u => u >= pull.Start).Append(pull.End)) {
            if (use >= full) {
                var waited = Active(full, use);
                if (waited > cd.Slack) {
                    lost += waited - cd.Slack;
                    waits.Add((full, waited));
                }
            }
            full = Math.Max(full, use) + recast;
        }
        return ((int)(lost * 1000 / recast), [.. waits.OrderByDescending(w => w.Waited)]);
    }

    private void RanOut(Proc proc) {
        if (!Has(proc.MinLevel) || proc.Use.Length == 0) return;
        List<Span> ranOut = [], renewed = [];
        Happening? up = null;
        var used = false;
        foreach (var e in pull.Events) {
            if (e.What == What.Action && proc.Use.Contains(e.Id)) used = true;
            if (e.What == What.Death && e.Who == pull.Player) up = null;
            if (e.Id != proc.Status || e.Who != pull.Player) continue;
            if (e.What == What.Gain) {
                // The log also says it again when only its stacks change. Then it isn't there for longer.
                if (up is { } before && !used && e.Value == before.Value && e.Value <= 1 && e.At > pull.Start && e.Seconds > 0
                    && e.Seconds - (before.Seconds - (e.At - before.At) / 1000.0) > 3) renewed.Add(new Span(before.At, e.At));
                if (up is null || e.Value >= up.Value.Value) used = false;
                up = e;
            } else if (e.What == What.Lose) {
                if (up is { } was && !used && was.Seconds > 0 && e.At - was.At >= was.Seconds * 1000 - 1000 && Spans.Within(idle, e.At - 3000, e.At + 1) == 0 && e.At > pull.Start) ranOut.Add(new Span(was.At, e.At));
                up = null;
            }
        }
        var name = Name(facts.Status(proc.Status)?.Name, proc.Name);
        var key = $"proc.{proc.Status}";
        if (ranOut.Count > 0) {
            Wrong(key, ranOut.Count, $"{name} ran out", Count(ranOut.Count), $"{Times(ranOut.Count)} it was gone before you used it.", Do(key, $"Use {Used(proc)} while it is up."), Icon(proc.Status), ranOut, atEnd: true);
        }
        if (renewed.Count > 0) {
            Wrong($"overwritten.{proc.Status}", renewed.Count * 0.9, $"{name} was overwritten", Count(renewed.Count), $"{Times(renewed.Count)} you got it again while you still had it, so the first was wasted.", Do(key, $"Use {Used(proc)} first."), Icon(proc.Status), renewed, atEnd: true);
        }
    }

    private string Used(Proc proc) => Name(proc.Use.Select(id => casting.All.Find(u => u.Fact.Id == id)?.Fact.Name).FirstOrDefault(n => n is not null) ?? facts.Action(proc.Use[0])?.Name, "it");

    /// <summary>A later step of a combo without the one before it; what doesn't belong to any may come between them. The game says itself whether it counted: then its hit is stronger.</summary>
    private void Combos(JobGuide job) {
        if (job.Combos.Length == 0 || ManyEnemies) return;
        var broken = new List<Span>();
        var icon = 0u;
        uint last = 0;
        foreach (var used in casting.All.Where(u => u.Fact.OnGcd)) {
            var id = used.Fact.Id;
            var steps = job.Combos.Where(c => Array.IndexOf(c, id) > 0).ToList();
            var inCombo = steps.Count > 0 || job.Combos.Any(c => c.Length > 0 && c[0] == id);
            if (!inCombo) continue;
            if (steps.Count > 0 && used.At >= pull.Start && used.Hits > 0 && used.Bonus <= 0 && !job.Combos.Any(c => c.Length > 0 && c[0] == id)
                && steps.TrueForAll(c => c[Array.IndexOf(c, id) - 1] != last)) {
                broken.Add(new Span(used.Began, used.Ready));
                icon = used.Fact.IconId;
            }
            last = id;
        }
        first.Add(new Check("combo", "Combos broken", 0, CheckKind.Times, broken.Count, 0, broken.Count == 0));
        if (broken.Count == 0) return;
        Wrong("combo", broken.Count, broken.Count == 1 ? "A combo was broken" : $"{broken.Count} combos were broken",
            Count(broken.Count), $"{Times(broken.Count)} a combo's later hit came without the one before it, and did much less.", Do("combo", "Finish a combo before you start the next."), icon, broken);
    }

    /// <summary>What was gained above the most it holds. What it had at the pull isn't known, so it is taken for empty.</summary>
    private void Overflowed(Gauge gauge) {
        if (gauge.Max <= 0 || gauge.Spend.Count == 0 || !Has(gauge.MinLevel)) return;
        int has = 0, over = 0;
        var at = new List<long>();
        foreach (var e in pull.Events) {
            if (e.What == What.Death && e.Who == pull.Player) has = 0;
            if (e.What != What.Action) continue;
            if (gauge.Spend.TryGetValue(e.Id, out var spent)) has = Math.Max(0, has - spent);
            if (!gauge.Gain.TryGetValue(e.Id, out var gained)) continue;
            has += gained;
            if (has <= gauge.Max) continue;
            if (e.At >= pull.Start) {
                over += has - gauge.Max;
                at.Add(e.At);
            }
            has = gauge.Max;
        }
        var cheapest = gauge.Spend.Values.Where(v => v > 0).DefaultIfEmpty(gauge.Max).Min();
        if (over < cheapest) return;
        var key = $"gauge.{gauge.Name}";
        Wrong(key, 1.5 * over / cheapest, $"{gauge.Name} was full", $"{over} wasted", $"You gained {over} of it while it was already full, enough for {Uses(over / cheapest)} of what it pays for.", Do(key, "Spend some before you fill it up."), 0, at.Select(a => new Span(a, a)));
    }

    /// <summary>The strongest cooldowns belong under the party's buffs, and only where they were ready.</summary>
    private void PartyWindows(JobGuide job) {
        var burst = job.Cooldowns.Where(c => c is { Burst: true, Recast: >= 60, Charges: 1 } && Has(c.MinLevel)).ToList();
        if (burst.Count == 0) return;
        var up = PartyBuffs.Select(id => Up(id, onPlayer: true)).Where(s => s.Count > 0).ToList();
        var windows = new List<Span>();
        for (var i = 0; i < up.Count; i++) for (var j = i + 1; j < up.Count; j++) windows.AddRange(Spans.Both(up[i], up[j]));
        windows = [.. Spans.Merge(windows).Where(w => w.From >= pull.Start && Active(w.From, w.To) >= 10)];
        var uses = burst.ToDictionary(cd => cd.Action, cd => pull.Earlier.Concat(casting.All.Select(u => (u.Fact.Id, u.At))).Where(u => u.Item1 == cd.Action || cd.Shares.Contains(u.Item1)).Select(u => u.Item2).ToList());
        var missed = new Dictionary<uint, int>();
        var windowsMissed = new List<Span>();
        var windowsUsed = 0;
        foreach (var w in windows) {
            // One of them is enough. What the player doesn't use at all is said elsewhere.
            if (uses.Values.Any(u => u.Exists(at => at >= w.From - 10_000 && at <= w.To))) {
                windowsUsed++;
                continue;
            }
            var ready = burst.Where(cd => uses[cd.Action].Count > 0 && !uses[cd.Action].Exists(at => at > w.From - (long)(1000 * cd.Recast) && at <= w.To)).ToList();
            if (ready.Count == 0) continue;
            windowsMissed.Add(w);
            foreach (var cd in ready) missed[cd.Action] = missed.GetValueOrDefault(cd.Action) + 1;
        }
        if (windowsUsed + windowsMissed.Count > 0) pressed.Add(new Check("burst", "Party buff bursts", 0, CheckKind.Uses, windowsUsed, windowsUsed + windowsMissed.Count, windowsMissed.Count == 0));
        if (windowsMissed.Count == 0) return;
        var names = string.Join(" and ", missed.OrderByDescending(m => m.Value).Take(2).Select(m => Name(facts.Action(m.Key)?.Name, "it")));
        Wrong("burst", windowsMissed.Count * 2, "Nothing strong under the party's buffs",
            $"{windowsMissed.Count} of {windowsUsed + windowsMissed.Count} missed",
            $"{Times(windowsMissed.Count)} the party's damage buffs were up and {names} stayed unused although {(missed.Count == 1 ? "it was" : "they were")} ready.", Do("burst", "Keep your strongest hits for those 20 seconds."),
            facts.Action(missed.Keys.First())?.IconId ?? 0, windowsMissed);
    }

    // ---------------------------------------------------------------- time

    /// <summary>From a death until the raise is taken: then the player is untouchable for a moment, or does something.</summary>
    private List<Span> Dead() {
        var spans = new List<Span>();
        long? since = null;
        foreach (var e in pull.Events) {
            if (e.What == What.Death && e.Who == pull.Player && e.At >= pull.Start) since ??= e.At;
            else if (since is { } from && e.At > from && (e.What is What.Action or What.Begin || (e.What == What.Gain && e.Who == pull.Player && e.Id == Transcendent))) {
                spans.Add(new Span(from, e.At));
                since = null;
            }
        }
        if (since is { } still) spans.Add(new Span(still, pull.End));
        return spans;
    }

    /// <summary>Seconds in which there was something to hit and the player was alive.</summary>
    private double Active(long from, long to) => to <= from ? 0 : (to - from - Spans.Within(idle, from, to)) / 1000.0;

    /// <summary>The moment so many active seconds after another one, or null when the pull is over by then.</summary>
    private long? Later(long from, double seconds) {
        var left = (long)(seconds * 1000);
        foreach (var gone in idle) {
            if (gone.To <= from) continue;
            var free = Math.Max(0, gone.From - from);
            if (free >= left) break;
            left -= free;
            from = gone.To;
        }
        return from + left < pull.End ? from + left : null;
    }

    /// <summary>When a status was up: on the player whoever gave it, on enemies only the player's own, on any of them.</summary>
    private List<Span> Up(uint status, bool onPlayer) {
        var spans = new List<Span>();
        var since = new Dictionary<(uint, uint), long>();
        var until = new Dictionary<(uint, uint), long>(); // on an enemy that vanishes nothing says that it ends
        foreach (var e in pull.Events) {
            if (e.What == What.Death && since.Count > 0) {
                foreach (var key in since.Keys.Where(k => k.Item1 == e.Who).ToList()) End(key, e.At);
            }
            if (e.Id != status || e.Who == pull.Player != onPlayer) continue;
            var its = (e.Who, e.Source);
            if (e.What == What.Gain) {
                if (until.TryGetValue(its, out var over) && over + 1000 < e.At) End(its, e.At);
                since.TryAdd(its, e.At);
                if (PullAnalyzer.Until(e) is { } then) until[its] = then;
            } else if (e.What == What.Lose) End(its, e.At);
        }
        foreach (var key in since.Keys.ToList()) End(key, pull.End);
        return Spans.Merge(spans);

        void End((uint, uint) key, long at) {
            if (since.Remove(key, out var from)) spans.Add(new Span(from, Math.Max(from, until.Remove(key, out var then) ? Math.Min(at, then + 1000) : at)));
        }
    }

    private static IEnumerable<Span> Off(List<Span> up, long from, long to) {
        foreach (var s in up) {
            if (s.From > from) yield return new Span(from, Math.Min(s.From, to));
            from = Math.Max(from, s.To);
            if (from >= to) yield break;
        }
        yield return new Span(from, to);
    }

    /// <summary>Three or more at once in a good part of the pull.</summary>
    private bool ManyEnemies => manyEnemies ??= casting.All.Count(u => u is { Fact.OnGcd: true, Hits: >= 3 }) > 0.25 * casting.All.Count(u => u is { Fact.OnGcd: true, Hits: > 0 });
    private bool? manyEnemies;

    /// <summary>Whether the player's level has it. Below the cap only what is known to be there counts.</summary>
    private bool Has(int minLevel) => pull.Level >= 100 || (minLevel > 0 && pull.Level >= minLevel);

    // ---------------------------------------------------------------- words

    /// <param name="cost">In GCDs, more or less: it decides what comes first and how bad it is for a pull this long.</param>
    /// <param name="at">What was lost, from when to when: the worst first.</param>
    /// <param name="atEnd">It went wrong at the end of that.</param>
    private void Wrong(string key, double cost, string title, string brief, string detail, string tip, uint icon, IEnumerable<Span> at, Weight? weight = null, bool atEnd = false) {
        var share = cost * casting.Gcd / 1000 / Math.Max(active, 30);
        var moments = at.Select(m => new RotationStretch(Math.Round(Math.Max(0, pull.Seconds(m.From)), 2), Math.Round(Math.Max(0, pull.Seconds(m.To)), 2))).ToList();
        wrong.Add((cost, new Finding(key, weight ?? (share >= 0.04 && cost >= 3 ? Weight.Big : share >= 0.015 && cost >= 1 ? Weight.Medium : Weight.Small), title, $"{detail} {tip}".Trim(), icon, [.. moments.Select(m => Math.Round(atEnd ? m.To : m.From, 1))]) {
            Short = brief, Tip = tip.Trim(), Moments = moments,
        }));
    }

    private void Well(string key, double worth, string title, string detail, uint icon) => well.Add((worth, new Finding(key, Weight.Good, title, detail, icon, [])));

    /// <summary>What to do instead: the job's own tip if it has one. Those that aren't about one action may name some that a lower level doesn't have yet.</summary>
    private string Do(string key, string otherwise) => (pull.Level >= 100 || key.Contains('.') ? job?.Tip(key) : null) ?? otherwise;

    private uint Icon(uint status) => facts.Status(status)?.IconId ?? 0;
    private static string Name(string? ofTheGame, string otherwise) => string.IsNullOrEmpty(ofTheGame) ? otherwise : ofTheGame;
    private static string Times(int n, string once = "Once") => n switch { 1 => once, 2 => once == "Once" ? "Twice" : "twice", _ => $"{n} times" };
    private static string Count(int n) => n == 1 ? "once" : $"{n} times";
    private static string Uses(int n) => n == 1 ? "one use" : $"{n} uses";
    private static string Time(double seconds) => seconds < 90 ? $"{seconds:0} s" : $"{(int)seconds / 60}:{(int)seconds % 60:00}";
    private string At(long at) => $"{(at - pull.Start) / 60_000}:{(at - pull.Start) / 1000 % 60:00}";
}
