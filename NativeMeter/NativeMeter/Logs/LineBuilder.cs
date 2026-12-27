using System;
using System.Collections.Frozen;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
using NativeMeter.Combat;

namespace NativeMeter.Logs;

/// <summary>The game's own names. Asked for on the log's thread.</summary>
public interface ILogNames {
    string Action(uint id);
    string Status(uint id);
    string World(uint id);
    string Zone(uint territory);
    (string Region, string Place, string SubPlace) Map(uint id);
    /// <summary>A free company's buff, which ACT leaves out.</summary>
    bool IsCompanyBuff(uint status);
    /// <summary>The language of all this, such as "en".</summary>
    string Language { get; }
}

/// <summary>
/// Turns the <see cref="Feed"/> into the lines IINACT writes for it, in its order. No game types, so that real logs can
/// test it. Everything ACT's parser says about HP, names and places comes from the copy of the actors it takes every few
/// frames (<see cref="FrameData.IsScan"/>), and here as well.
/// </summary>
public sealed unsafe class LineBuilder(NetworkLog log, ILogNames names) {
    /// <summary>
    /// The types of line there are in the log. Of those IINACT writes, these are not: 42 (a blue mage's chosen spells), 251
    /// and the like (how ACT found its way in the game's memory) and 259 (critical engagements).
    /// </summary>
    public static readonly IReadOnlySet<int> Types = new[] {
        0, 1, 2, 3, 4, 11, 12, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 33, 34, 35, 36, 37, 38, 39, 40, 41, 249, 250, 253,
        256, 257, 258, 260, 261, 262, 263, 264, 265, 266, 267, 268, 269, 270, 271, 272, 273, 274,
    }.ToFrozenSet();

    private const uint Nobody = 0xE0000000;
    private const byte Player = 1, Monster = 2; // ObjectKind
    private const uint MaxMp = 10000; // ACT says so of everybody, crafters too
    private const int CombatPollMs = 100, CombatEndsMs = 5000;

    // ActorControl categories
    private const uint Death = 6, CancelCast = 15, UpdateEffect = 22, TargetIcon = 34, Tether = 35, Targetable = 54,
        DirectorUpdate = 109, TargetSign = 502, LimitBreakGauge = 505, LogMessage = 527, LogMessageParams = 528, FateAdd = 2370, FateRemove = 2357, FateUpdate = 2364;
    private const uint CommandWipe = 0x4000000F, CommandReset = 0x40000010;

    private sealed class Combatant {
        public ActorData Data;
        public string Name = string.Empty;
    }

    private readonly Dictionary<uint, Combatant> combatants = [];
    private Combatant?[] places = []; // the same, by their slot in the game's list
    private readonly StatusTable statuses = new();
    private readonly MemoryLines memory = new(log);
    private readonly Dictionary<string, string> serverNames = []; // what the server calls things the game files keep secret
    private readonly Dictionary<uint, uint> fates = [];
    private readonly LogStatus[] slots = new LogStatus[60];

    private bool started; // the lines after the first zone are out
    private uint zone, map, me;
    private FrameData last, scanned; // the frame before this one, and the one the parser last looked at
    private uint controlPadding;

    private bool fighting, saidFighting, gameFighting; // ACT's idea of a fight, what the log last said of it, and the game's
    private bool firstCombat = true; // the first line counts as a change of both
    private long nextCombatPoll, fightEndsAt = long.MaxValue;

    private static DateTimeOffset Local(long ms) => DateTimeOffset.FromUnixTimeMilliseconds(ms).ToLocalTime();

    /// <summary>One record of the feed.</summary>
    public void Take(in FeedHeader header, ReadOnlySpan<byte> data) {
        if (!started && header.Kind != FeedKind.Frame) return; // the log begins with the zone and who is there
        var at = Local(header.At);
        switch (header.Kind) {
            case FeedKind.Frame: Frame(header.At, at, data); break;
            case FeedKind.Chat: Chat(at, header.Actor, data); break;
            case FeedKind.Control when data.Length >= sizeof(ControlData): Control(header.At, at, header.Actor, MemoryMarshal.Read<ControlData>(data)); break;
            case FeedKind.Packet: Packet(header, at, data); break;
        }
        if (header.Kind is FeedKind.Packet or FeedKind.Control && header.Actor != me && header.Packet != PacketKind.Control) memory.Look(header.Actor, header.At, at, gameFighting);
    }

    // ---------------------------------------------------------------- packets

    private void Packet(in FeedHeader header, DateTimeOffset at, ReadOnlySpan<byte> d) {
        var actor = header.Actor;
        switch (header.Packet) {
            case PacketKind.Cast when d.Length == 0x20: Cast(at, actor, d); break;
            case PacketKind.Action: Action(at, actor, d); break;
            case PacketKind.EffectResult: EffectResult(at, header.At, actor, d); break;
            case PacketKind.EffectResultBasic: EffectResultBasic(at, actor, d); break;
            case PacketKind.StatusList: StatusList(at, header.At, actor, d); break;
            case PacketKind.Vitals when d.Length == 8: Vitals(at, actor, d); break;
            case PacketKind.Gauge when d.Length == 16:
                log.Gauge(at, actor, MemoryMarshal.Cast<byte, uint>(d));
                break;
            case PacketKind.Control when d.Length >= 0x18: controlPadding = U32(d, 0x14); break;
            case PacketKind.SpawnNpc when d.Length > 0x95: log.SpawnExtra(at, actor, U32(d, 0x58), U16(d, 0x7C), d[0x95]); break;
            case PacketKind.Move when d.Length == 0x10 && actor >= 0x40000000:
                log.Move(at, actor, Heading(U16(d, 0)), U16(d, 2), U16(d, 4), Coordinate(U16(d, 6)), Coordinate(U16(d, 10)), Coordinate(U16(d, 8)));
                break;
            case PacketKind.SetPosition when d.Length == 0x18:
                log.SetPosition(at, actor, Heading(U16(d, 0)), d[2], d[3], F32(d, 8), F32(d, 16), F32(d, 12));
                break;
            case PacketKind.MapEffect when d.Length >= 9:
                log.MapEffect(at, U32(d, 0), U16(d, 6), U16(d, 4), d[8]);
                break;
            case PacketKind.MapEffects: MapEffects(at, d); break;
            case PacketKind.SystemMessage when d.Length >= 0x10: SystemMessage(at, d); break;
            case PacketKind.BattleTalk when d.Length == 40:
                log.BattleTalk(at, U32(d, 0), U32(d, 8), U32(d, 12), U32(d, 16), U32(d, 20), U32(d, 24), U32(d, 28), U32(d, 32), U32(d, 36));
                break;
            case PacketKind.NpcYell when d.Length >= 0x10: log.NpcYell(at, U32(d, 0), U16(d, 8), U16(d, 12)); break;
            case PacketKind.Countdown when d.Length >= 0x3B: log.Countdown(at, U32(d, 0x10), U16(d, 0x14), U16(d, 0x16), d[0x18], Text(d.Slice(0x1B, 32))); break;
            case PacketKind.CountdownCancel when d.Length >= 0x38: log.CountdownCancel(at, U32(d, 0x10), U16(d, 0x14), Text(d.Slice(0x18, 32))); break;
            case PacketKind.Rsv when d.Length > 0x34: Rsv(at, d); break;
        }
    }

    private void Cast(DateTimeOffset at, uint actor, ReadOnlySpan<byte> d) {
        var (spell, target) = (U16(d, 0), U32(d, 12));
        log.StartsCasting(at, actor, Name(actor), spell, ActionName(spell), target, Name(target), F32(d, 8), PlaceOf(actor));
        log.CastExtra(at, actor, spell, Coordinate(U16(d, 24)), Coordinate(U16(d, 28)), Coordinate(U16(d, 26)), Heading(U16(d, 16)));
    }

    private void Action(DateTimeOffset at, uint actor, ReadOnlySpan<byte> d) {
        // Header, eight effects for each target there is room for, the targets, and where it was aimed.
        const int effectsAt = 0x2A;
        var room = d.Length switch { 0x78 => 1, 0x278 => 8, 0x4B8 => 16, 0x6F8 => 24, 0x938 => 32, _ => 0 };
        if (room == 0) return;
        var targetsAt = effectsAt + room * 64 + 6;
        var (action, sequence, kind, spell) = (U32(d, 8), U32(d, 12), d[0x1F], U16(d, 0x1C));
        var count = Math.Min((int)d[0x21], room);
        var owner = OwnerOf(actor);
        var use = new AbilityUse(actor, Name(actor), action, ActionName(action, kind), sequence, count, owner, Name(owner), kind, spell, F32(d, 16), U16(d, 0x1A), VitalsOf(actor));
        if (count == 0) log.Ability(at, use, false, Nobody, string.Empty, 0, stackalloc ulong[8], null);
        for (var i = 0; i < count; i++) {
            var target = U32(d, targetsAt + i * 8);
            var effects = MemoryMarshal.Cast<byte, ulong>(d.Slice(effectsAt + i * 64, 64));
            log.Ability(at, use, room > 1, target, Name(target), i, effects, VitalsOf(target));
            foreach (var e in effects) if ((byte)e is 3 or 5 or 6 && target != actor) fighting = true;
        }
        (float, float, float)? ground = room == 1 ? null : (Coordinate(U16(d, targetsAt + room * 8)), Coordinate(U16(d, targetsAt + room * 8 + 4)), Coordinate(U16(d, targetsAt + room * 8 + 2)));
        log.AbilityExtra(at, actor, action, sequence, ground, Heading(U16(d, 0x1A)), U32(d, 0));
    }

    private void EffectResult(DateTimeOffset at, long ms, uint actor, ReadOnlySpan<byte> d) {
        const int size = 0x58;
        Span<uint> words = stackalloc uint[4 + 4 * 4];
        for (var i = 0; i < d[0] && 4 + (i + 1) * size <= d.Length; i++) {
            var e = d.Slice(4 + i * size, size);
            var count = Math.Min((int)e[0x15], 4);
            (words[0], words[1], words[2], words[3]) = ((uint)(e[0x13] << 8 | e[0x12]), 0, 0, (uint)count);
            var used = count == 0 && words[0] == 0 ? 0 : 4 + count * 4; // ACT leaves them out when there is nothing in them
            for (var s = 0; s < count; s++) {
                var fx = e.Slice(0x18 + s * 16, 16);
                words[4 + s * 4] = (uint)(fx[0] << 24 | fx[1] << 16 | U16(fx, 2));
                words[5 + s * 4] = U32(fx, 4);
                words[6 + s * 4] = U32(fx, 8);
                words[7 + s * 4] = U32(fx, 12);
            }
            log.EffectResult(at, actor, Name(actor), U32(e, 0), U32(e, 8), new ResultState(U32(e, 12), U16(e, 16), MaxMp, e[0x14]), PlaceOf(actor), words[..used]);
            for (var s = 0; s < count && Find(actor) is not null; s++) {
                var fx = e.Slice(0x18 + s * 16, 16);
                var status = new LogStatus(U16(fx, 2), U16(fx, 4), F32(fx, 8), U32(fx, 12));
                if (status.Id != 0) statuses.Result(actor, status, fx[0], ms, (bool gained, in LogStatus s) => Say(at, actor, gained, s));
            }
        }
    }

    private void EffectResultBasic(DateTimeOffset at, uint actor, ReadOnlySpan<byte> d) {
        for (var i = 0; i < d[0] && 4 + (i + 1) * 16 <= d.Length; i++) {
            var e = d.Slice(4 + i * 16, 16);
            log.EffectResult(at, actor, Name(actor), U32(e, 0), U32(e, 8), null, PlaceOf(actor), []);
        }
    }

    private void StatusList(DateTimeOffset at, long ms, uint actor, ReadOnlySpan<byte> d) {
        // Field operations put a few bytes of their own before it, and a second list of thirty goes before the first.
        const int size = 0x180, each = 12;
        if (d.Length < size) return;
        var second = d.Length >= size + 30 * each ? d[..(30 * each)] : default;
        d = d[^size..];
        var count = second.IsEmpty ? 30 : 60;
        Span<uint> words = stackalloc uint[3 + 60 * 3];
        words[..3].Clear();
        var used = 3;
        for (var i = 0; i < count; i++) {
            var s = i < 30 ? d.Slice(0x14 + i * each, each) : second.Slice((i - 30) * each, each);
            slots[i] = new LogStatus(U16(s, 0), U16(s, 2), F32(s, 4), U32(s, 8));
            var w = 3 + i * 3;
            (words[w], words[w + 1], words[w + 2]) = slots[i].Id == 0 ? (0, 0, 0) : (U32(s, 0), U32(s, 4), U32(s, 8));
            if (slots[i].Id != 0) used = w + 3;
        }
        log.StatusList(at, actor, Name(actor), U32(d, 0), U32(d, 4), new ResultState(U32(d, 8), U16(d, 12), U16(d, 14), U16(d, 16)), PlaceOf(actor), words[..used]);
        if (Find(actor) is null) return; // ACT keeps no statuses of somebody it hasn't seen
        statuses.List(actor, slots.AsSpan(0, count), ms, names.IsCompanyBuff, (bool gained, in LogStatus s) => Say(at, actor, gained, s));
    }

    private void Vitals(DateTimeOffset at, uint actor, ReadOnlySpan<byte> d) =>
        log.VitalsUpdate(at, actor, Name(actor), U32(d, 0), MaxHpOf(actor), U16(d, 4), Find(actor) is null ? null : MaxMp, PlaceOf(actor));

    private void MapEffects(DateTimeOffset at, ReadOnlySpan<byte> d) {
        // A count, then room for 4, 8 or 12 of each: two halves of the flags, and the places.
        var room = d.Length switch { < 26 => 4, < 46 => 8, _ => 12 };
        for (var i = 0; i < U16(d, 0) && i < room; i++) log.MapEffect(at, 0, U16(d, 2 + room * 2 + i * 2), U16(d, 2 + i * 2), d[2 + room * 4 + i]);
    }

    private void SystemMessage(DateTimeOffset at, ReadOnlySpan<byte> d) {
        var count = d[8];
        uint p1 = count > 0 ? U32(d, 12) : 0, p2 = count > 1 && d.Length >= 20 ? U32(d, 16) : 0, p3 = count > 2 && d.Length >= 24 ? U32(d, 20) : 0;
        log.SystemMessage(at, U32(d, 0), U32(d, 4), p1, p2, p3);
    }

    private void Rsv(DateTimeOffset at, ReadOnlySpan<byte> d) {
        var length = (int)U32(d, 0);
        var (key, value) = (Text(d.Slice(4, 0x30)), Text(d.Slice(0x34, Math.Clamp(length, 0, d.Length - 0x34))));
        serverNames[key] = value;
        log.ServerName(at, names.Language, (uint)length, key, value);
    }

    // ---------------------------------------------------------------- actor controls

    private void Control(long ms, DateTimeOffset at, uint actor, in ControlData c) {
        if (TickDecoding.Decode(c.Category, c.P1, c.P2, c.P3, c.P4, c.P5) is { } tick)
            log.Tick(at, actor, Name(actor), tick.Kind == PeriodicKind.Hot, tick.StatusId, tick.Amount, VitalsOf(actor),
                tick.SourceId, Name(tick.SourceId), tick.DamageType, VitalsOf(tick.SourceId));
        switch (c.Category) {
            case Death: log.Death(at, actor, Name(actor), c.P1, Name(c.P1)); break;
            case CancelCast: log.CastCancelled(at, actor, Name(actor), c.P3, ActionName(c.P3, c.P2), c.P4 == 1); break;
            case UpdateEffect: if (statuses.Stacks(actor, c.P2, c.P3, out var changed)) Gained(at, actor, changed); break;
            case TargetIcon: log.HeadMarker(at, actor, Name(actor), c.P1, c.P2, controlPadding); break;
            case Tether: log.Tether(at, actor, Name(actor), c.P3, Name(c.P3), c.P2); break;
            case Targetable: log.NameToggle(at, actor, Name(actor), actor, Name(actor), c.P1 != 0); break;
            case DirectorUpdate:
                log.Director(at, c.P1, c.P2, c.P3, c.P4, c.P5, c.P6);
                if (c.P2 is CommandWipe or CommandReset) fighting = false;
                break;
            case TargetSign: log.Sign(at, c.Target is not (0 or Nobody), c.P1, c.P3, Name(c.P3), c.Target, Name(c.Target)); break;
            case LimitBreakGauge: log.LimitBreak(at, c.P2, c.P1); break;
            // OverlayPlugin's: what moves, lights up or changes its shape, and messages
            case 49 or 62 or 63 or 184 or 407 or 413 or 2100: log.ActorControl(at, actor, c.Category, c.P1, c.P2, c.P3, c.P4); break;
            case LogMessage or LogMessageParams: log.ActorControlSelf(at, actor, c.Category, c.P1, c.P2, c.P3, c.P4, c.P5, c.P6); break;
            case FateAdd: if (fates.TryAdd(c.P1, 0)) Fate(at, "Add", c); break;
            case FateRemove: if (fates.Remove(c.P1)) Fate(at, "Remove", c); break;
            case FateUpdate:
                if (fates.TryGetValue(c.P1, out var progress) && progress == c.P2) break;
                fates[c.P1] = c.P2;
                Fate(at, "Update", c);
                break;
        }
        controlPadding = 0;
    }

    private void Fate(DateTimeOffset at, string change, in ControlData c) => log.Fate(at, change, c.P1, c.P2, c.P3, c.P4, c.P5, c.P6);

    private void Say(DateTimeOffset at, uint actor, bool gained, in LogStatus status) {
        if (gained) Gained(at, actor, status);
        else Lost(at, actor, status);
    }

    /// <param name="again">Said once more of an actor who has changed. Then ACT gives a source it doesn't know 0 HP, not none.</param>
    private void Gained(DateTimeOffset at, uint actor, in LogStatus s, bool again = false) =>
        log.StatusGained(at, s.Id, StatusName(s.Id), s.Seconds == 0 ? 9999 : MathF.Abs(s.Seconds), s.Source, Name(s.Source), actor, Name(actor), s.Stacks, MaxHpOf(actor) ?? 0,
            MaxHpOf(s.Source) ?? (again ? 0 : null));

    private void Lost(DateTimeOffset at, uint actor, in LogStatus s) =>
        log.StatusLost(at, s.Id, StatusName(s.Id), s.Source, Name(s.Source), actor, Name(actor), s.Stacks, MaxHpOf(actor) ?? 0, MaxHpOf(s.Source));

    private void Chat(DateTimeOffset at, uint kind, ReadOnlySpan<byte> d) {
        var end = d.IndexOf((byte)0);
        if (end >= 0) log.Chat(at, kind, Encoding.UTF8.GetString(d[..end]), Encoding.UTF8.GetString(d[(end + 1)..]));
    }

    // ---------------------------------------------------------------- frames

    private void Frame(long ms, DateTimeOffset at, ReadOnlySpan<byte> d) {
        if (d.Length < sizeof(FrameData)) return;
        var state = MemoryMarshal.Read<FrameData>(d);
        var actors = MemoryMarshal.Cast<byte, ActorData>(d.Slice(sizeof(FrameData), state.Actors * sizeof(ActorData)));

        // While the screen is black there is nobody to look at.
        if (state.IsScan != 0 && state.Player != 0 && state.Zone != 0) Scan(at, state, actors);
        if (!started) return;
        Waymarks(at, state);
        if (ms >= nextCombatPoll) {
            nextCombatPoll = ms + CombatPollMs;
            Combat(ms, at, state.InCombat != 0);
        }
        memory.Look(actors, ms, at, gameFighting);
        last = state;
    }

    private void Scan(DateTimeOffset at, in FrameData state, ReadOnlySpan<ActorData> actors) {
        var newZone = state.Zone != zone;
        if (newZone) {
            zone = state.Zone;
            log.Zone(at, zone, names.Zone(zone));
            if (started) Finder(state, zone.ToString("X"));
            fates.Clear();
            fighting = false;
            (map, me) = (0, 0);
        }
        if (state.Map != map) {
            map = state.Map;
            var (region, place, sub) = names.Map(map);
            log.Map(at, map, region, place, sub);
        }

        if (state.Player != me) {
            me = state.Player;
            foreach (ref readonly var a in actors) {
                if (a.Id != me) continue;
                log.PrimaryPlayer(at, me, Text(a));
                break;
            }
        }
        if (actors.Length > 0 && actors[^1].Slot >= places.Length) Array.Resize(ref places, actors[^1].Slot + 1);
        ActorData nobody = default;
        var next = 0;
        for (var slot = 0; slot < places.Length; slot++) {
            ref readonly var a = ref nobody;
            if (next < actors.Length && actors[next].Slot == slot) a = ref actors[next++];
            Look(at, slot, a, newZone);
        }

        if (newZone || state.Job != scanned.Job || !Stats(state).SequenceEqual(Stats(scanned))) log.PlayerStats(at, state.Job, Stats(state), state.ContentId);
        Party(at, state);
        scanned = state;
        if (started) return;
        started = true;
        foreach (var (type, name, version) in LogIdentity.ExtraLines) log.LineRegistered(DateTimeOffset.Now, type, "OverlayPlugin", name, version);
        Finder(state, zone.ToString("X4"));
    }

    /// <summary>
    /// One slot of the game's list of actors. ACT compares slot by slot, so an actor's leaving (04) is only written when its
    /// slot is empty at this look. With somebody else in it already, there is only the newcomer's line (03).
    /// </summary>
    private void Look(DateTimeOffset at, int slot, in ActorData a, bool newZone) {
        var c = places[slot];
        var empty = a.Kind is not (Player or Monster);
        if (c is not null && (empty || c.Data.Id != a.Id)) {
            if (empty && !newZone) log.RemoveCombatant(at, Line(c));
            var gone = c.Data.Id;
            if (Find(gone) == c) { // and not in another slot by now
                combatants.Remove(gone);
                statuses.Forget(gone);
            }
            c = places[slot] = null;
        }
        if (empty) return;
        var (id, known) = (a.Id, c is not null);
        c ??= places[slot] = combatants[id] = new Combatant();
        ref readonly var old = ref c.Data;
        var changed = !known || old.Job != a.Job || old.Level != a.Level || old.NameId != a.NameId || !SameName(old, a);
        c.Data = a;
        if (!changed && !newZone) return;
        c.Name = Text(a);
        log.AddCombatant(at, Line(c));
        if (known) statuses.Again(id, names.IsCompanyBuff, (bool _, in LogStatus s) => Gained(at, id, s, again: true));
    }

    private void Finder(in FrameData s, string id) =>
        log.ContentFinder(DateTimeOffset.Now, id, names.Zone(zone), s.InContent != 0, s.Unrestricted, s.MinimalItemLevel, s.SilenceEcho, s.ExplorerMode, s.LevelSync);

    private readonly uint[] party = new uint[28];
    private int partySize, partyIds;

    private void Party(DateTimeOffset at, in FrameData state) {
        Span<uint> now = stackalloc uint[28];
        var n = 0;
        for (; n < 28 && state.Party[n] != 0; n++) now[n] = state.Party[n];
        if (state.PartySize == partySize && n == partyIds && now[..n].SequenceEqual(party.AsSpan(0, n))) return;
        (partySize, partyIds) = (state.PartySize, n);
        now.CopyTo(party);
        log.Party(at, partySize, now[..n]);
    }

    private void Waymarks(DateTimeOffset at, in FrameData state) {
        for (var i = 0; i < 8; i++) {
            var (was, active) = ((last.Waymarks >> i & 1) != 0, (state.Waymarks >> i & 1) != 0);
            var moved = last.WaymarkAt[i * 3] != state.WaymarkAt[i * 3] || last.WaymarkAt[i * 3 + 1] != state.WaymarkAt[i * 3 + 1] || last.WaymarkAt[i * 3 + 2] != state.WaymarkAt[i * 3 + 2];
            if (was == active && !(active && moved)) continue;
            log.Waymark(at, active, (uint)i, me, Name(me), state.WaymarkAt[i * 3] / 1000f, state.WaymarkAt[i * 3 + 2] / 1000f, state.WaymarkAt[i * 3 + 1] / 1000f);
        }
    }

    // ---------------------------------------------------------------- fights

    /// <summary>ACT's fight begins with a hit and ends five seconds after the game's, or with a wipe.</summary>
    private void Combat(long ms, DateTimeOffset at, bool inGame) {
        if (ms >= fightEndsAt) (fighting, fightEndsAt) = (false, long.MaxValue);
        if (fighting == saidFighting && inGame == gameFighting && !firstCombat) return;
        log.InCombat(at, fighting, inGame, firstCombat || fighting != saidFighting, firstCombat || inGame != gameFighting);
        if (inGame != gameFighting) fightEndsAt = inGame ? long.MaxValue : ms + CombatEndsMs;
        (saidFighting, gameFighting, firstCombat) = (fighting, inGame, false);
    }

    // ---------------------------------------------------------------- actors

    private Combatant? Find(uint id) => combatants.GetValueOrDefault(id);
    private string Name(uint id) => Find(id)?.Name ?? string.Empty;
    private uint OwnerOf(uint id) => Find(id)?.Data.Owner is { } owner and not Nobody ? owner : 0;
    private uint? MaxHpOf(uint id) => Find(id) is { } c ? (uint)c.Data.MaxHp : null;
    private Place? PlaceOf(uint id) => Find(id) is { } c ? Spot(c) : null;
    private Vitals? VitalsOf(uint id) => Find(id) is { } c ? Now(c) : null;

    private static Place Spot(Combatant c) => new(c.Data.X, c.Data.Z, c.Data.Y, c.Data.Heading);
    private static Vitals Now(Combatant c) => new((uint)c.Data.Hp, (uint)c.Data.MaxHp, (uint)c.Data.Mp, MaxMp, Spot(c));

    private Logs.Combatant Line(Combatant c) {
        ref readonly var a = ref c.Data;
        var monster = a.Kind == Monster;
        uint world = monster || a.HomeWorld == ushort.MaxValue ? 0u : a.HomeWorld;
        return new Logs.Combatant(a.Id, c.Name, a.Job, a.Level, a.Owner == Nobody ? 0 : a.Owner, world, world == 0 ? string.Empty : names.World(world),
            monster ? a.NameId : 0, monster ? a.BaseId : 0, Now(c));
    }

    private static string Text(in ActorData a) {
        fixed (byte* name = a.Name) return Text(new ReadOnlySpan<byte>(name, 64));
    }

    private static string Text(ReadOnlySpan<byte> utf8) => Encoding.UTF8.GetString(utf8.IndexOf((byte)0) is var end and >= 0 ? utf8[..end] : utf8);

    private static bool SameName(in ActorData a, in ActorData b) {
        fixed (byte* x = a.Name, y = b.Name) return new ReadOnlySpan<byte>(x, 64).SequenceEqual(new ReadOnlySpan<byte>(y, 64));
    }

    private static ReadOnlySpan<int> Stats(in FrameData f) => MemoryMarshal.CreateReadOnlySpan(in f.Stats[0], 15);

    // ---------------------------------------------------------------- names

    /// <summary>As ACT names them: what isn't an action by its kind, and what has no name by its number.</summary>
    private string ActionName(uint id, uint kind = 1) => kind switch {
        2 => $"item_{id:x}",
        13 => $"mount_{id:x}",
        _ => Known(names.Action(id)) is { Length: > 0 } name ? name : $"unknown_{id:x}",
    };

    private string StatusName(uint id) => Known(names.Status(id)) is { Length: > 0 } name ? name : $"Unknown_{id:X}";

    private string Known(string name) => name.StartsWith("_rsv_", StringComparison.Ordinal) && serverNames.TryGetValue(name, out var real) ? real : name;

    // ---------------------------------------------------------------- numbers

    private static uint U32(ReadOnlySpan<byte> d, int at) => MemoryMarshal.Read<uint>(d[at..]);
    private static ushort U16(ReadOnlySpan<byte> d, int at) => MemoryMarshal.Read<ushort>(d[at..]);
    private static float F32(ReadOnlySpan<byte> d, int at) => MemoryMarshal.Read<float>(d[at..]);

    // The game's own formulas for the short form of places and directions in packets.
    private static float Coordinate(ushort value) => (float)(value * 3.0518043 * 0.0099999998 - 1000.0);
    private static double Heading(ushort value) => value * 0.009587526 * 0.0099999998 - Math.PI;
}
