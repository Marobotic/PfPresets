using System;
using System.Collections.Generic;
using System.Linq;
using NativeMeter.Callouts;
using NativeMeter.Combat;
using NativeMeter.Logs;

namespace NativeMeter.Analysis;

/// <summary>
/// Watches the player and their party through the log's lines, and says after every pull what each of them did in it, and how
/// far the boss was. Pulls begin and end where the meter's battles do: it is the same code that decides it. No game
/// dependencies; give it one line at a time.
/// </summary>
public sealed class PullAnalyzer : ILogLineSink {
    /// <summary>Anything shorter says nothing about anybody.</summary>
    private static readonly TimeSpan Shortest = TimeSpan.FromSeconds(15);

    private readonly IGameFacts facts;
    private readonly Func<DateTime> clock;
    private readonly Action<Exception> failed;
    private readonly ActLogReader reader;
    private readonly EncounterManager encounters;

    private readonly Dictionary<uint, Track> tracks = []; // the player's own, and one for each of their party
    private readonly Dictionary<(uint Status, uint Bearer, uint Source), Happening> up = []; // on players, and theirs on enemies
    private readonly BossWatch bosses = new();
    private const long Longest = 300_000; // no cooldown is longer that anybody is judged by
    private const int MostOthers = 7; // a full party: nobody looks up a whole alliance
    private uint[] members = [];
    private (int Skill, int Spell) stats;
    private int party;
    private uint player;
    private long sequence;
    private TimeSpan offset = TimeSpan.MaxValue; // this computer's clock against the log's

    /// <summary>One player: what they do, and what the enemies they may hit are up to. For everybody the same as if the log were their own.</summary>
    private sealed class Track(uint id) {
        public readonly uint Id = id;
        public readonly List<Happening> Events = [];
        public readonly Dictionary<uint, long> Hit = []; // when each enemy's last Hit was written down
        public readonly Queue<(uint Id, long At)> Used = []; // their actions of the last minutes, across pulls
        public List<(uint Id, long At)> Earlier = []; // the same as the pull began
        public (uint Sequence, int Index) Action; // their last action, whose other targets are still coming

        /// <summary>Another place: whoever was there isn't here, and the game says again what everybody has on them.</summary>
        public void Forget() {
            Events.Clear();
            Hit.Clear();
            Used.Clear();
            Action = default;
        }
    }

    /// <param name="clock">This computer's time, UTC. For a saved log, the time of the line that is given next.</param>
    /// <param name="failed">Told about an error, which never leaves <see cref="Line"/>.</param>
    public PullAnalyzer(IGameFacts facts, Func<DateTime> clock, Action<Exception>? failed = null) {
        (this.facts, this.clock, this.failed) = (facts, clock, failed ?? (_ => { }));
        encounters = new EncounterManager(() => ++sequence, maxHistory: 0, keepEvents: false);
        encounters.EncounterFinished += OnFinished;
        reader = new ActLogReader(id => new ZoneInfo(id, 0, string.Empty), _ => 0, () => ++sequence) { Emit = OnEvent };
    }

    /// <summary>Every pull that was long enough, as soon as it is over. On the thread that gives the lines.</summary>
    public event Action<PullReport>? Finished;

    /// <summary>The same with what it was made from, for the tests.</summary>
    internal event Action<PullReport, PullRecord>? Analysed;

    public void Line(ReadOnlySpan<byte> utf8Line, int type, DateTime serverTimeUtc) {
        try {
            if (encounters.IsActive) {
                // A line comes a little late, never early. So the smallest difference is the clocks' own.
                var apart = clock() - serverTimeUtc;
                if (apart < offset) offset = apart;
                encounters.Tick(serverTimeUtc);
            }
            if (type is not (1 or 2 or 3 or 4 or 11 or 12 or 20 or 21 or 22 or 23 or 24 or 25 or 26 or 30 or 33 or 34 or 37 or 39 or 260)) return;
            if (type is 37 or 39 && !IsOfNpc(utf8Line)) return;
            reader.Read(utf8Line);
            if (type is 1 or 2 or 4 or 11 or 12 or >= 20 and <= 26 or 30 or 34 or 37 or 39) Read(utf8Line, type, new DateTimeOffset(serverTimeUtc).ToUnixTimeMilliseconds());
        } catch (Exception ex) {
            failed(ex);
        }
    }

    /// <summary>The log ends here, and so does the pull that is still going on.</summary>
    public void End() {
        try {
            encounters.EndCurrent(EncounterEndReason.OutOfCombat, reader.Time);
        } catch (Exception ex) {
            failed(ex);
        }
    }

    private void OnEvent(CombatEvent e) {
        var active = encounters.IsActive;
        encounters.Process(e);
        if (e is DutyStateChanged { Signal: DutySignal.Wiped or DutySignal.Recommenced }) foreach (var track in tracks.Values) track.Used.Clear(); // everything is ready again after a wipe
        if (active || !encounters.IsActive) return;
        offset = TimeSpan.MaxValue;
        foreach (var track in tracks.Values) track.Earlier = [.. track.Used];
    }

    /// <summary>These lines come for everybody and all the time, and only an enemy's say something here.</summary>
    private static bool IsOfNpc(ReadOnlySpan<byte> line) {
        for (var bars = 0; bars < 2; bars++) {
            var bar = line.IndexOf((byte)'|');
            if (bar < 0) return false;
            line = line[(bar + 1)..];
        }
        return line is [(byte)'4', ..];
    }

    private void Read(ReadOnlySpan<byte> line, int type, long at) {
        line = line.TrimEnd((byte)'\r');
        var f = new ActLogReader.Fields(line, stackalloc Range[ActLogReader.Fields.Max]);
        if (!f.IsWhole) return;
        switch (type) {
            case 1:
                Forget();
                break;
            case 2 when f.Hex(2, out var id) && id != player: // somebody else plays now
                player = id;
                stats = default;
                Forget();
                Follow();
                break;
            // Between two phases a boss may just be taken away, without a word that it can't be targeted (Dancing Mad, before Exdeath and Chaos).
            case 4 when f.Hex(2, out var gone) && IsNpc(gone):
                Add(new Happening(at, What.Untargetable, 0, gone));
                break;
            case 11 when f.Number(2, out var size):
                party = f.Count - 4; // with everybody else of an alliance
                if (size > party) party = (int)size;
                members = Members(f, (int)size);
                Follow();
                break;
            case 12 when f.Number(15, out var skill) && f.Number(16, out var spell):
                stats = ((int)skill, (int)spell);
                break;
            case 20 when f.Hex(2, out var caster) && f.Hex(4, out var cast) && f.Hex(6, out var target):
                foreach (var track in tracks.Values) {
                    if (caster == track.Id) Add(track, new Happening(at, What.Begin, cast, target));
                    else Hit(track, at, caster, target);
                }
                if (IsNpc(caster) && BossWatch.IsEnrage(encounters.TerritoryId, cast)) bosses.Rage(f.Text(5), cast, at);
                break;
            case 21 or 22 when f.Count >= 47 && f.Hex(2, out var source) && f.Hex(4, out var used) && f.Hex(6, out var target):
                ReadAction(f, at, source, used, target);
                break;
            case 23 when f.Hex(2, out var caster) && tracks.TryGetValue(caster, out var broke) && f.Hex(4, out var cast):
                Add(broke, new Happening(at, What.Cancel, cast, caster));
                break;
            case 24 or 37 or 39 when f.Hex(2, out var who) && IsNpc(who): {
                var (now, most) = type switch { 24 => (7, 8), 37 => (5, 6), _ => (4, 5) };
                if (!f.Number(now, out var hp)) break;
                bosses.Hp(who, hp, f.Number(most, out var maxHp) ? maxHp : 0);
                break;
            }
            case 25 when f.Hex(2, out var dead):
                bosses.Died(dead, at);
                if (IsNpc(dead)) Add(new Happening(at, What.Death, 0, dead));
                else if (tracks.TryGetValue(dead, out var fallen)) Add(fallen, new Happening(at, What.Death, 0, dead));
                break;
            case 26 or 30 when f.Hex(2, out var status) && f.Seconds(4, out var seconds) && f.Hex(5, out var source) && f.Hex(7, out var bearer) && f.Hex(9, out var stacks):
                if (IsNpc(bearer) ? !IsPlayer(source) : !IsPlayer(bearer)) break;
                var change = new Happening(at, type == 26 ? What.Gain : What.Lose, status, bearer, source, (int)stacks, seconds);
                if (type == 26) up[(status, bearer, source)] = change;
                else up.Remove((status, bearer, source));
                if (tracks.TryGetValue(IsNpc(bearer) ? source : bearer, out var whose)) Add(whose, change);
                break;
            case 34 when f.Hex(2, out var who) && IsNpc(who):
                Add(new Happening(at, f[6].SequenceEqual("01"u8) ? What.Targetable : What.Untargetable, 0, who));
                break;
        }
    }

    /// <summary>The player's own party comes first in the line, before the others of an alliance.</summary>
    private static uint[] Members(in ActLogReader.Fields f, int size) {
        var ids = new List<uint>();
        for (var i = 3; i < f.Count - 1 && ids.Count < size; i++) if (f.Hex(i, out var id) && IsPlayer(id)) ids.Add(id);
        return [.. ids];
    }

    /// <summary>Everybody of the party gets a track. Whoever leaves in the middle of a pull keeps theirs until it is over.</summary>
    private void Follow() {
        if (player == 0) return;
        uint[] now = [player, .. members.Where(m => m != player).Take(MostOthers)];
        if (!encounters.IsActive) foreach (var gone in tracks.Keys.Except(now).ToList()) tracks.Remove(gone);
        foreach (var id in now) {
            if (tracks.ContainsKey(id)) continue;
            var track = tracks[id] = new Track(id);
            // Who is in the party is said after what everybody has on them.
            foreach (var status in up.Values.Where(u => IsOf(u, id)).OrderBy(u => u.At)) Add(track, status);
        }
    }

    /// <summary>On that player, or theirs on an enemy.</summary>
    private static bool IsOf(in Happening status, uint id) => status.Who == id || (status.Source == id && IsNpc(status.Who));

    /// <summary>One line for each target. The first makes the action, the others only add to it.</summary>
    private void ReadAction(in ActLogReader.Fields f, long at, uint source, uint id, uint target) {
        bool landed = false, hitAny = false;
        var bonus = 0;
        if (IsPlayer(source)) {
            for (var i = 8; i < 24; i += 2) {
                if (!f.Hex(i, out var flags)) break;
                hitAny |= (flags & 0xFF) is 1 or 2 or 3 or 5 or 6 or 7;
                if (!EffectDecoding.IsDamage((byte)flags)) continue;
                landed = true;
                bonus = Math.Max(bonus, (sbyte)(flags >> 24)); // see EffectDecoding.BonusPercent
            }
            if (landed && IsNpc(target)) bosses.Struck(target, at, f.Number(24, out var hp) ? hp : 0, f.Number(25, out var maxHp) ? maxHp : 0);
        } else if (IsNpc(source)) {
            if (BossWatch.IsEnrage(encounters.TerritoryId, id)) bosses.Rage(f.Text(5), id, at);
            if (f.Number(34, out var hp) && f.Number(35, out var maxHp) && maxHp > 0) bosses.Hp(source, hp, maxHp);
        }
        foreach (var track in tracks.Values) if (track.Id != source) Hit(track, at, source, target);
        if (!tracks.TryGetValue(source, out var own) || !f.Hex(44, out var sequence)) return;

        var action = own.Action;
        if (action.Sequence == sequence && action.Index < own.Events.Count && own.Events[action.Index] is { What: What.Action } first && first.Id == id) {
            own.Events[action.Index] = first with { Value = first.Value + (hitAny ? 1 : 0), Landed = first.Landed || landed, Bonus = Math.Max(first.Bonus, bonus) };
            Hit(own, at, source, target);
            return;
        }
        Add(own, new Happening(at, What.Action, id, target, source, hitAny ? 1 : 0, Bonus: bonus, Landed: landed));
        own.Action = (sequence, own.Events.Count - 1);
        own.Used.Enqueue((id, at));
        while (own.Used.Peek().At < at - Longest) own.Used.Dequeue();
    }

    /// <summary>Somebody of ours does something to an enemy. Once a second will do. What enemies do to each other says nothing about whether we could.</summary>
    private void Hit(Track track, long at, uint source, uint target) {
        if (!IsNpc(target) || source == target || (track.Hit.TryGetValue(target, out var last) && at - last < 1000 && at >= last)) return;
        if (encounters.Combatants.TryGetValue(source, out var who) && who.Kind == CombatantKind.Enemy) return;
        track.Hit[target] = at;
        Add(track, new Happening(at, What.Hit, 0, target));
    }

    /// <summary>The log doesn't say that a status is gone from an enemy that is gone itself, as after a wipe. The time it had does.</summary>
    internal static long? Until(in Happening gain) => IsNpc(gain.Who) && gain.Seconds > 0 ? gain.At + (long)(gain.Seconds * 1000) : null;

    private static bool IsNpc(uint id) => id >> 28 == 4;
    private static bool IsPlayer(uint id) => id >> 28 == 1;

    /// <summary>What an enemy does is the same for everybody.</summary>
    private void Add(in Happening e) {
        foreach (var track in tracks.Values) Add(track, e);
    }

    private void Add(Track track, in Happening e) {
        var (events, since) = (track.Events, e.At - PullRecord.Before);
        // Out of a fight only the last seconds are kept, for the pull they may turn out to belong to.
        if (!encounters.IsActive && events.Count >= 512 && events[0].At < since) {
            var old = events.FindIndex(o => o.At >= since);
            old = old < 0 ? events.Count : old;
            events.RemoveRange(0, old);
            track.Action.Index -= old;
            if (track.Action.Index < 0) track.Action = default;
        }
        events.Add(e);
    }

    private void Forget() {
        foreach (var track in tracks.Values) track.Forget();
        up.Clear();
        bosses.Clear();
    }

    private void OnFinished(EncounterSummary fight) {
        var end = Ms(fight.EndUtc);
        try {
            if (fight.Duration < Shortest || !tracks.TryGetValue(reader.PlayerId, out var me) || Record(fight, me) is not { } pull) return;
            var apart = offset == TimeSpan.MaxValue ? TimeSpan.Zero : offset;
            var phases = bosses.Phases(pull.Start, end, pull.Won, encounters.Combatants);
            if (Judge.Report(pull, facts, fight.TerritoryId, apart, phases) is not { } report) return;

            var others = new List<PartyPull>();
            foreach (var track in tracks.Values.Where(t => t != me)) {
                if (Record(fight, track) is { } theirs && Judge.Report(theirs, facts, fight.TerritoryId, apart, phases) is { } one)
                    others.Add(new PartyPull(encounters.Combatants[track.Id].Name, one, encounters.Combatants[track.Id].World));
            }
            report = report with {
                Others = others,
                Party = [new PartyMark(encounters.Combatants[me.Id].Name, report.JobId, report.Uptime, encounters.Combatants[me.Id].World), .. others.Select(o => new PartyMark(o.Name, o.Report.JobId, o.Report.Uptime, o.World))],
                Enrage = pull.Won ? null : bosses.Ended(pull.Start, end, fight.TerritoryId, [.. tracks.Keys], phases),
            };
            Finished?.Invoke(report);
            Analysed?.Invoke(report, pull);
        } finally {
            foreach (var track in tracks.Values) {
                track.Events.RemoveAll(e => e.At < end - PullRecord.Before); // the next one may begin at once, with this one's last GCD still going
                track.Hit.Clear();
                track.Action = default;
            }
            bosses.Clear();
            Follow(); // whoever left while it went on
        }
    }

    private static long Ms(DateTime utc) => new DateTimeOffset(utc).ToUnixTimeMilliseconds();

    private PullRecord? Record(EncounterSummary fight, Track track) {
        if (!encounters.Combatants.TryGetValue(track.Id, out var me) || me.ClassJobId == 0) return null;
        long start = Ms(fight.StartUtc), end = Ms(fight.EndUtc);
        // Only the log's own player's speed is in it. The others' is told from what they do.
        var (skill, spell) = track.Id == reader.PlayerId ? stats : default;
        var from = start - PullRecord.Before;

        // Lines come up to a second out of order.
        var mine = track.Events.Where(e => e.At >= from && e.At <= end).OrderBy(e => e.At).ToList();
        // What was up before that and has not been heard of since, or was lost since: it was there from the beginning.
        var known = new HashSet<(uint, uint, uint)>();
        var before = new List<Happening>();
        bool RanOut(in Happening gain) => Until(gain) < from;
        foreach (var e in mine) {
            if (e.What is What.Gain or What.Lose && known.Add((e.Id, e.Who, e.Source)) && e.What == What.Lose) before.Add(e with { At = from, What = What.Gain, Seconds = 0 });
        }
        before.AddRange(up.Where(u => IsOf(u.Value, track.Id) && u.Value.At < from && !known.Contains(u.Key) && !RanOut(u.Value)).Select(u => u.Value with { At = from, Seconds = Until(u.Value) is { } until ? (until - from) / 1000f : u.Value.Seconds }));
        var foes = mine.Select(e => e.Who).Distinct().Where(id => encounters.Combatants.TryGetValue(id, out var c) && c.Kind == CombatantKind.Enemy).ToHashSet();
        return new PullRecord(start, end, track.Id, me.ClassJobId, me.Level, skill, spell, party, fight.Killed || fight.EndReason == EncounterEndReason.Cleared, foes, [.. before, .. mine]) { Earlier = [.. track.Earlier.Where(u => u.At < from)] };
    }
}
