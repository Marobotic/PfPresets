using System;
using System.Buffers.Text;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using NativeMeter.Combat;

namespace NativeMeter.Logs;

/// <summary>
/// Reads the network log ACT and IINACT write and tells it as the meter's own events, so everything after the capture
/// is the same for both. Give it whole lines, in order; one object is one file. No game dependencies, not thread-safe.
///
/// A line that is cut off, damaged or not from such a log changes nothing: every field that is used has to read as what
/// it should be before any of the line counts. Hits come without the statuses of caster and target, which nothing reads.
/// </summary>
/// <remarks>The format is in cactbot's LogGuide.md; where that is out of date, this follows real logs of plugin 3.0.3.7.</remarks>
/// <param name="zoneOf">Territory id to duty.</param>
/// <param name="categoryOf">Action id to its ActionCategory row.</param>
public sealed class ActLogReader(Func<uint, ZoneInfo> zoneOf, Func<uint, uint> categoryOf, Func<long> nextSequence) {
    // A log of ACT without OverlayPlugin doesn't say when a fight is over. The longest a party went without a hit in
    // one ultimate was 46 seconds.
    // shortcut: two pulls less than this apart are one fight in such a log, if nobody wiped between them.
    private static readonly TimeSpan FightPause = TimeSpan.FromSeconds(60);

    /// <summary>A line this much older than the one before it has a wrong date, unless the next one agrees with it.</summary>
    private static readonly TimeSpan TimeJump = TimeSpan.FromMinutes(10);

    private readonly Dictionary<uint, CombatantSeen> actors = [];
    private readonly Dictionary<uint, int> groups = []; // 1 = my party, 2+ = the alliance's others
    private readonly Dictionary<uint, Dictionary<(uint Status, uint Source), StatusGained>> statuses = []; // per actor that has them
    private bool completed; // this duty; the game says so twice
    private bool saysCombat; // the log has lines for it (OverlayPlugin and IINACT write them)
    private DateTime lastHostile;
    private DateTime oddTime;

    /// <summary>Gets every event; null while only catching up on a log that has been written for a while.</summary>
    public Action<CombatEvent>? Emit { get; set; }

    /// <summary>The time of the newest line. The game server's clock, which this computer's may be away from.</summary>
    public DateTime Time { get; private set; }

    /// <summary>The character whose game the log is of; 0 before it has said so.</summary>
    public uint PlayerId { get; private set; }
    public string PlayerName { get; private set; } = string.Empty;

    /// <summary>That character's stats, as the rDPS engine wants them.</summary>
    public PlayerStatsChanged? PlayerStats { get; private set; }

    public ZoneInfo Zone { get; private set; } = new(0, 0, string.Empty);
    public bool InCombat { get; private set; }

    /// <summary>How many lines about an action there were.</summary>
    public long Actions { get; private set; }

    /// <summary>One line, without its line break.</summary>
    public void Read(ReadOnlySpan<byte> line) {
        line = line.TrimEnd((byte)'\r');
        var bar = line.IndexOf((byte)'|');
        if (bar < 1 || !Utf8Parser.TryParse(line[..bar], out uint type, out var used) || used != bar) return;
        // Everything else is skipped before anything is done with it: most of a log is.
        if (type is not (1 or 2 or 3 or 4 or 11 or 12 or 21 or 22 or 24 or 25 or 26 or 30 or 33 or 260)) return;

        var f = new Fields(line, stackalloc Range[Fields.Max]);
        if (!f.IsWhole || !f.Time(1, out var t) || !IsNow(t)) return;

        // A pause that long is the end of a fight, whatever this line is about.
        if (!saysCombat && InCombat && t - lastHostile > FightPause) SetCombat(false, lastHostile);

        switch (type) {
            case 1 when f.Hex(2, out var territory): EnterZone(territory, f.Text(3), t); break;
            case 2 when f.Hex(2, out var player): SetPlayer(player, f.Text(3), t); break;
            case 3: ReadCombatant(f, t); break;
            case 4 when f.Hex(2, out var gone): Leave(gone, t); break;
            case 11: ReadParty(f, t); break;
            case 12: ReadStats(f, t); break;
            case 21 or 22: ReadAction(f, t); break;
            case 24: ReadTick(f, t); break;
            case 25: ReadDeath(f, t); break;
            case 26 or 30: ReadStatus(f, t, gained: type == 26); break;
            case 33 when f.Hex(3, out var command): ReadDirector(command, t); break;
            case 260:
                saysCombat = true;
                SetCombat(f[3].SequenceEqual("1"u8), t);
                break;
        }
    }

    /// <summary>What somebody who only starts to listen now has to know: who is there, and what they have on them.</summary>
    public IEnumerable<CombatEvent> Present() =>
        actors.Values.Select(a => (CombatEvent)(a with { Sequence = nextSequence() }))
            .Concat(statuses.Values.SelectMany(s => s.Values).Select(s => s with { Sequence = nextSequence() }));

    private bool IsNow(DateTime t) {
        if (t > DateTime.UtcNow.AddDays(1)) return false;
        if (Time - t > TimeJump) {
            var again = (t - oddTime).Duration() < TimeJump;
            oddTime = t;
            if (!again) return false;
            Time = t;
        }
        if (t > Time) Time = t; // lines come up to a second out of order
        return true;
    }

    // ---------------------------------------------------------------- who and where

    private void EnterZone(uint territory, string name, DateTime t) {
        Zone = zoneOf(territory);
        if (Zone.DutyName.Length == 0) Zone = Zone with { DutyName = name };
        statuses.Clear();
        completed = false;
        SetCombat(false, t);
        // The zone's own ones; who is in the next one is said right after this.
        foreach (var id in actors.Keys.Where(id => !IsPlayer(id)).ToList()) actors.Remove(id);
        Emit?.Invoke(new TerritoryChanged(nextSequence(), t, Zone.TerritoryId, Zone.ContentFinderConditionId, Zone.DutyName) { IsPvP = Zone.IsPvP });
        PlaceEverybody(t);
    }

    private void SetPlayer(uint id, string name, DateTime t) {
        if (id == PlayerId) return;
        PlayerId = id;
        PlayerName = name;
        PlayerStats = null;
        PlaceEverybody(t);
    }

    private void ReadParty(in Fields f, DateTime t) {
        if (!f.Number(2, out var size)) return;
        var members = new List<uint>();
        for (var i = 3; i < f.Count - 1; i++) if (f.Hex(i, out var id)) members.Add(id);
        groups.Clear();
        // Mine comes first, then the alliance's other parties.
        for (var i = 0; i < members.Count; i++) groups[members[i]] = i < size ? 1 : 2 + (i - (int)size) / 8;
        PlaceEverybody(t);
    }

    private void ReadCombatant(in Fields f, DateTime t) {
        if (f.Count < 13 || !f.Hex(2, out var id) || !f.Hex(4, out var job) || !f.Hex(5, out var level) || !f.Hex(6, out var owner)) return;
        f.Number(10, out var baseId);
        f.Number(12, out var maxHp);
        See(id, f.Text(3), owner, t, job, (byte)level, baseId, maxHp, f.Text(8));
    }

    /// <summary>Makes sure somebody is known by the time something is said about them, and gives who it belongs to: a pet's owner, else the one asked about.</summary>
    private uint Meet(uint id, in Fields f, int name, uint owner, DateTime t) {
        if (!EntityIds.IsValid(id)) return id;
        if (!actors.TryGetValue(id, out var known)) known = See(id, f.Text(name), owner, t);
        return known.OwnerEntityId;
    }

    private CombatantSeen See(uint id, string name, uint owner, DateTime t, uint job = 0, byte level = 0, uint baseId = 0, uint maxHp = 0, string world = "") {
        var hasOwner = EntityIds.IsValid(owner) && owner != id;
        // Summons of summons (rare): one more level.
        if (hasOwner && actors.TryGetValue(owner, out var parent)) owner = parent.OwnerEntityId;
        var kind = IsPlayer(id) ? CombatantKind.Player
            : id >> 28 != 4 ? CombatantKind.Other
            : hasOwner ? CombatantKind.Pet
            : job != 0 ? CombatantKind.FriendlyNpc // enemies have no job; ReadAction puts it right for one that does
            : CombatantKind.Enemy;
        return Keep(Place(new CombatantSeen(0, t, id, hasOwner ? owner : id, name, kind, job, level, kind == CombatantKind.Player ? 0 : baseId, false, false, maxHp) { World = kind == CombatantKind.Player ? world : "" }), t);
    }

    private static bool IsPlayer(uint id) => id >> 28 == 1;

    /// <summary>Remembers somebody, and says so if it is news.</summary>
    private CombatantSeen Keep(CombatantSeen who, DateTime t) {
        if (actors.TryGetValue(who.EntityId, out var known) && who with { TimeUtc = known.TimeUtc, MaxHp = known.MaxHp } == known) return known;
        actors[who.EntityId] = who;
        Emit?.Invoke(who with { Sequence = nextSequence(), TimeUtc = t });
        return who;
    }

    private bool IsOurs(uint id) => id == PlayerId || groups.ContainsKey(id);

    /// <summary>Whose side somebody is on, by the same rules as ActorRegistry.</summary>
    private CombatantSeen Place(CombatantSeen who) {
        var group = groups.GetValueOrDefault(who.OwnerEntityId, who.OwnerEntityId == PlayerId ? 1 : 0);
        var player = who.Kind == CombatantKind.Player;
        return who with {
            IsLocalPlayer = player && who.EntityId == PlayerId,
            IsPartyMember = player && group == 1,
            Group = player ? group : 0,
            Team = Zone.IsPvP && who.Kind is CombatantKind.Player or CombatantKind.Pet ? group > 0 ? 1 : 2 : 0,
        };
    }

    private void PlaceEverybody(DateTime t) {
        foreach (var who in actors.Values.ToList()) Keep(Place(who), t);
    }

    private void ReadStats(in Fields f, DateTime t) {
        // Field 17 was always 0 and is gone in newer logs; what comes after isn't needed.
        Span<int> s = stackalloc int[15];
        for (var i = 0; i < s.Length; i++) {
            if (!f.Number(2 + i, out var value)) return;
            s[i] = (int)value;
        }
        if (PlayerId == 0 || !actors.TryGetValue(PlayerId, out var me)) return;
        if (me.ClassJobId != s[0]) me = Keep(me with { ClassJobId = (uint)s[0] }, t);
        int dh = s[8], crit = s[9], det = s[12];
        PlayerStats = new PlayerStatsChanged(nextSequence(), t, PlayerId, me.ClassJobId, me.Level, false,
            s[1], s[2], s[3], s[4], s[5], s[6], s[7], s[10], s[11], crit, dh, det, s[13], s[14], 0,
            StatMath.CritRate(crit, me.Level), StatMath.CritMultiplier(crit, me.Level),
            StatMath.DirectHitRate(dh, me.Level), StatMath.DeterminationMultiplier(det, me.Level));
    }

    // ---------------------------------------------------------------- what they do

    private void ReadAction(in Fields f, DateTime t) {
        if (f.Count < 47 || !f.Hex(2, out var source) || !f.Hex(4, out var action) || !f.Hex(6, out var target) || !f.Hex(44, out var sequence)) return;
        Span<RawEffect> effects = stackalloc RawEffect[8];
        for (var i = 0; i < effects.Length; i++) {
            if (!f.Hex(8 + 2 * i, out var flags) || !f.Hex(9 + 2 * i, out var value)) return;
            effects[i] = new RawEffect((byte)flags, (byte)(flags >> 8), (byte)(flags >> 16), (byte)(flags >> 24), (byte)value, (byte)(value >> 8), (ushort)(value >> 16));
        }

        // Older logs end after the target count, and mark an item in the id itself.
        var kind = ActionKind.Action;
        if (f.Count > 51 && f.Hex(49, out var type) && f.Hex(50, out var plain)) (kind, action) = ((ActionKind)type, plain);
        else if (action >= 0x2000000) (kind, action) = (ActionKind.Item, action - 0x2000000);
        var owner = f.Count > 51 && f.Hex(47, out var said) ? said : 0;

        Actions++;
        owner = Meet(source, f, 3, owner, t);
        var targetOwner = Meet(target, f, 7, 0, t);
        f.Number(24, out var hp);
        f.Number(25, out var maxHp);
        var category = kind == ActionKind.Action ? categoryOf(action) : 0;
        var reflected = false;

        foreach (ref readonly var e in effects) {
            var recipient = EffectDecoding.LandsOnSource(e) ? source : target;
            switch ((EffectType)e.Type) {
                case EffectType.ReflectMarker:
                    reflected = true;
                    break;

                case EffectType.Damage or EffectType.BlockedDamage or EffectType.ParriedDamage or EffectType.InstantDeath: {
                    var flags = EffectDecoding.DamageFlags(e);
                    if (e.Type == (byte)EffectType.InstantDeath) flags |= HitFlags.InstantDeath;
                    if (reflected) flags |= HitFlags.Reflected;
                    if (category == AutoHitTable.LimitBreakCategory) flags |= HitFlags.LimitBreak;
                    reflected = false;
                    // Whatever guarantees anything guarantees a critical hit.
                    if (kind == ActionKind.Action && (flags & HitFlags.Critical) != 0) {
                        flags |= AutoHitTable.Resolve(action, category == AutoHitTable.WeaponskillCategory, flags,
                            statuses.TryGetValue(source, out var on) ? on.Values.Select(s => new StatusSnapshot(s.StatusId, s.SourceId, s.Stacks, 0)) : []);
                    }

                    var amount = EffectDecoding.Amount(e);
                    if (amount > 0 && IsOurs(owner) && actors.TryGetValue(target, out var hit) && hit.Kind == CombatantKind.FriendlyNpc) Keep(hit with { Kind = CombatantKind.Enemy }, t);
                    if (amount > 0 && IsOurs(owner) != IsOurs(targetOwner)) Fight(t);
                    Emit?.Invoke(new DamageDone(nextSequence(), t, source, owner, recipient, action, kind, sequence, amount, flags, EffectDecoding.BonusPercent(e), []));
                    break;
                }

                case EffectType.Heal:
                    Emit?.Invoke(new HealDone(nextSequence(), t, source, owner, recipient, action, kind, sequence,
                        EffectDecoding.Amount(e), EffectDecoding.IsCriticalHeal(e), recipient == target ? hp : 0, recipient == target ? maxHp : 0));
                    break;

                case EffectType.Miss or EffectType.FullResist or EffectType.Invulnerable or EffectType.NoEffectText:
                    Emit?.Invoke(new DamageAvoided(nextSequence(), t, source, owner, target, action, kind, sequence, (AvoidKind)e.Type));
                    break;

                case EffectType.StatusOnTarget or EffectType.StatusOnSource: {
                    var onCaster = e.Type == (byte)EffectType.StatusOnSource || EffectDecoding.LandsOnSource(e);
                    Emit?.Invoke(new StatusApplied(nextSequence(), t, source, owner, onCaster ? source : target,
                        action, sequence, e.Value, onCaster, e.Param0, e.Param1, e.Param2, e.Param3, e.Param4));
                    break;
                }
            }
        }
    }

    private void ReadTick(in Fields f, DateTime t) {
        if (f.Count < 8 || !f.Hex(2, out var target) || !f.Hex(5, out var status) || !f.Hex(6, out var amount) || amount == 0) return;
        PeriodicKind kind;
        if (f[4].SequenceEqual("DoT"u8)) kind = PeriodicKind.Dot;
        else if (f[4].SequenceEqual("HoT"u8)) kind = PeriodicKind.Hot;
        else return;
        if (f.Count < 20 || !f.Hex(17, out var source)) source = EntityIds.Invalid;

        var targetOwner = Meet(target, f, 3, 0, t);
        var owner = EntityIds.IsValid(source) ? Meet(source, f, 18, 0, t) : EntityIds.Invalid;
        if (kind == PeriodicKind.Dot && IsOurs(owner) != IsOurs(targetOwner)) Fight(t);
        Emit?.Invoke(new PeriodicTick(nextSequence(), t, target, source, owner, status, kind, amount, 0, 0, 0, 0, []));
    }

    private void ReadDeath(in Fields f, DateTime t) {
        if (f.Count < 6 || !f.Hex(2, out var target)) return;
        Meet(target, f, 3, 0, t);
        if (f.Hex(4, out var killer)) Meet(killer, f, 5, 0, t);
        Emit?.Invoke(new Death(nextSequence(), t, target, killer));
    }

    private void ReadStatus(in Fields f, DateTime t, bool gained) {
        if (f.Count < 11 || !f.Hex(2, out var status) || !f.Seconds(4, out var seconds) || !f.Hex(5, out var source) || !f.Hex(7, out var target) || !f.Hex(9, out var stacks)) return;
        var targetOwner = Meet(target, f, 8, 0, t);
        if (IsPlayer(targetOwner) && !IsOurs(targetOwner)) return; // strangers and their pets: a city is full of them
        var owner = Meet(source, f, 6, 0, t);

        if (!statuses.TryGetValue(target, out var on)) statuses[target] = on = [];
        if (gained) {
            var now = new StatusGained(nextSequence(), t, target, source, owner, status, (ushort)stacks, seconds);
            var known = on.ContainsKey((status, source));
            on[(status, source)] = now;
            Emit?.Invoke(known ? new StatusRefreshed(now.Sequence, t, target, source, owner, status, (ushort)stacks, seconds) : now);
        } else if (on.Remove((status, source))) {
            Emit?.Invoke(new StatusLost(nextSequence(), t, target, source, owner, status, StatusLossReason.Removed));
        }
    }

    /// <summary>Somebody went out of sight, and what they had on them with them.</summary>
    private void Leave(uint id, DateTime t) {
        if (!statuses.Remove(id, out var on)) return;
        foreach (var s in on.Values) Emit?.Invoke(new StatusLost(nextSequence(), t, id, s.SourceId, s.SourceOwnerId, s.StatusId, StatusLossReason.ActorGone));
    }

    // ---------------------------------------------------------------- when a fight starts and ends

    /// <summary>The commands Dalamud's IDutyState goes by, which the meter's own capture listens to.</summary>
    private void ReadDirector(uint command, DateTime t) {
        DutySignal signal;
        switch (command) {
            case 0x40000001: signal = DutySignal.Started; break;
            case 0x40000002 or 0x40000003 when !completed: signal = DutySignal.Completed; completed = true; break;
            case 0x40000005: signal = DutySignal.Wiped; break;
            case 0x40000006: signal = DutySignal.Recommenced; break;
            default: return;
        }
        Emit?.Invoke(new DutyStateChanged(nextSequence(), t, signal));
        if (!saysCombat) SetCombat(false, t);
    }

    private void SetCombat(bool on, DateTime t) {
        if (on == InCombat) return;
        InCombat = on;
        Emit?.Invoke(new CombatStateChanged(nextSequence(), t, on));
    }

    /// <summary>Somebody of ours hit an enemy, or the other way round.</summary>
    private void Fight(DateTime t) {
        lastHostile = t;
        if (!saysCombat) SetCombat(true, t);
    }

    // ---------------------------------------------------------------- fields

    /// <summary>A line's fields. One that isn't there, or doesn't read as what is asked for, gives false.</summary>
    internal readonly ref struct Fields {
        /// <summary>An action has 55. A line with more than this is two that ran into each other.</summary>
        public const int Max = 64;

        private readonly ReadOnlySpan<byte> line;
        private readonly Span<Range> at;
        public readonly int Count;

        public Fields(ReadOnlySpan<byte> line, Span<Range> at) {
            this.line = line;
            this.at = at;
            var start = 0;
            while (Count < Max) {
                var length = line[start..].IndexOf((byte)'|');
                at[Count++] = start..(length < 0 ? line.Length : start + length);
                if (length < 0) return;
                start += length + 1;
            }
            Count = 0;
        }

        /// <summary>Every line ends in a checksum of 16 digits (32 in older logs), so one without was cut off.</summary>
        public bool IsWhole => Count > 2 && this[Count - 1] is { Length: 16 or 32 } hash && hash.IndexOfAnyExcept("0123456789abcdef"u8) < 0;

        public ReadOnlySpan<byte> this[int i] => i < Count ? line[at[i]] : default;
        public string Text(int i) => Encoding.UTF8.GetString(this[i]);
        public bool Hex(int i, out uint value) => Utf8Parser.TryParse(this[i], out value, out var used, 'X') && used == this[i].Length;
        public bool Number(int i, out uint value) => Utf8Parser.TryParse(this[i], out value, out var used) && used == this[i].Length;
        public bool Seconds(int i, out float value) => Utf8Parser.TryParse(this[i], out value, out var used) && used == this[i].Length;

        public bool Time(int i, out DateTime utc) {
            var ok = Utf8Parser.TryParse(this[i], out DateTimeOffset at, out var used, 'O') && used == this[i].Length;
            utc = at.UtcDateTime;
            return ok;
        }
    }
}
