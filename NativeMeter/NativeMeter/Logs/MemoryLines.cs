using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;

namespace NativeMeter.Logs;

/// <summary>
/// The 261 lines: what changes about an actor in the game's memory. Same fields, thresholds and waits as OverlayPlugin's
/// LineCombatant (MIT, github.com/OverlayPlugin/OverlayPlugin), without its reflection, which would cost far more here.
/// </summary>
internal sealed unsafe class MemoryLines(NetworkLog log) {
    private const uint Nobody = 0xE0000000;

    // In the order the lines have them.
    private enum Field {
        BNpcID, BNpcNameID, CastBuffID, CastDurationCurrent, CastDurationMax, CastGroundTargetX, CastGroundTargetY, CastGroundTargetZ, CastTargetID,
        CurrentMP, CurrentWorldID, Heading, IsCasting1, IsCasting2, Job, Level, MaxHP, MaxMP, ModelStatus, Name, NPCTargetID, OwnerID, PCTargetID,
        PosX, PosY, PosZ, Radius, Status, TransformationId, Type, WeaponId, WorldID,
    }

    private static readonly string[] FieldNames = Enum.GetNames<Field>();
    private const uint AllFields = uint.MaxValue; // there are 32

    // A change of these is written after the default wait, or, for the second lot, after the short one.
    private const uint Slow = 1u << (int)Field.OwnerID | 1u << (int)Field.Type | 1u << (int)Field.Status | 1u << (int)Field.Name | 1u << (int)Field.Radius
        | 1u << (int)Field.BNpcID | 1u << (int)Field.CurrentMP | 1u << (int)Field.IsCasting1;
    private const uint Quick = 1u << (int)Field.BNpcNameID | 1u << (int)Field.TransformationId | 1u << (int)Field.WeaponId | 1u << (int)Field.ModelStatus;
    private const uint Places = 1u << (int)Field.PosX | 1u << (int)Field.PosY | 1u << (int)Field.PosZ | 1u << (int)Field.Heading;

    private readonly record struct Waits(long Slow, long Quick, long Place, double Distance, float Turn);
    private static readonly Waits InFight = new(1000, 0, 250, 5 * 5, (float)(45 * (Math.PI / 180)));
    private static readonly Waits Outside = new(5000, 1000, 1250, 15 * 15, 20f);

    private sealed class Seen {
        public ActorData Data;
        public long At;
        public long Round;
    }

    private readonly Dictionary<uint, Seen> seen = [];
    private readonly Dictionary<uint, int> index = [];
    private readonly List<uint> gone = [];
    private ActorData[] actors = [];
    private int count;
    private long round;

    /// <summary>A look at everybody.</summary>
    public void Look(ReadOnlySpan<ActorData> now, long ms, DateTimeOffset at, bool fighting) {
        if (actors.Length < now.Length) actors = new ActorData[now.Length * 2];
        now.CopyTo(actors);
        count = now.Length;
        index.Clear();
        round++;
        for (var i = 0; i < count; i++) if (index.TryAdd(actors[i].Id, i)) Check(actors[i], ms, at, fighting);
        foreach (var (id, s) in seen) if (s.Round != round) gone.Add(id);
        foreach (var id in gone) {
            seen.Remove(id);
            log.BeginMemory(at, "Remove", id);
            log.EndMemory();
        }
        gone.Clear();
    }

    /// <summary>A packet about one actor: it gets a look of its own if its last line is old.</summary>
    public void Look(uint id, long ms, DateTimeOffset at, bool fighting) {
        if (seen.TryGetValue(id, out var s) && ms - s.At <= (fighting ? InFight : Outside).Slow) return;
        if (index.TryGetValue(id, out var i) && i < count) Check(actors[i], ms, at, fighting);
    }

    private void Check(in ActorData now, long ms, DateTimeOffset at, bool fighting) {
        if (!seen.TryGetValue(now.Id, out var s)) {
            seen[now.Id] = new Seen { Data = now, At = ms, Round = round };
            Write("Add", now, AllFields, at, skipDefaults: true);
            return;
        }
        s.Round = round;
        var old = s.Data;
        var waits = fighting ? InFight : Outside;
        var waited = ms - s.At;
        uint changed = 0;
        if (waited > waits.Place) {
            if (now.X != old.X || now.Y != old.Y || now.Z != old.Z) {
                double x = now.X - old.X, y = now.Y - old.Y, z = now.Z - old.Z;
                if (x * x + y * y + z * z > waits.Distance) changed = Places;
            } else if (now.Heading != old.Heading) {
                double turn = now.Heading - old.Heading; // OverlayPlugin's sum, turns to the right and all
                turn += Math.Abs(turn > Math.PI ? -Math.PI * 2 : turn < -Math.PI ? Math.PI * 2 : 0);
                if (turn >= waits.Turn) changed = Places;
            }
        }
        if (changed == 0 && waited >= waits.Quick) {
            var watched = waited >= waits.Slow ? Slow | Quick : Quick;
            if (TargetOf(now) != TargetOf(old)) changed = AllFields; // not a field of the line, but it brings one about
            else if ((Differences(old, now) & watched) is not 0 and var some) changed = some;
        }
        if (changed == 0) return;
        changed = (changed == AllFields ? 0 : changed & Places) | Differences(old, now);
        (s.Data, s.At) = (now, ms);
        Write("Change", now, changed, at, skipDefaults: false);
    }

    private static uint TargetOf(in ActorData a) => a.Kind == 1 ? a.PcTarget : a.NpcTarget;
    private static uint OwnerOf(in ActorData a) => a.Owner == Nobody ? 0 : a.Owner;
    private static bool HasHp(in ActorData a) => a.Kind is 1 or 2;

    private static uint Differences(in ActorData a, in ActorData b) {
        uint bits = 0;
        void Set(Field field, bool differs) { if (differs) bits |= 1u << (int)field; }
        Set(Field.BNpcID, a.BaseId != b.BaseId);
        Set(Field.BNpcNameID, a.NameId != b.NameId);
        Set(Field.CastBuffID, a.CastId != b.CastId);
        Set(Field.CastDurationCurrent, a.CastTime != b.CastTime);
        Set(Field.CastDurationMax, a.CastTotal != b.CastTotal);
        Set(Field.CastGroundTargetX, a.CastX != b.CastX);
        Set(Field.CastGroundTargetY, a.CastZ != b.CastZ);
        Set(Field.CastGroundTargetZ, a.CastY != b.CastY);
        Set(Field.CastTargetID, a.CastTarget != b.CastTarget);
        Set(Field.CurrentMP, a.Mp != b.Mp);
        Set(Field.CurrentWorldID, a.CurrentWorld != b.CurrentWorld);
        Set(Field.Heading, a.Heading != b.Heading);
        Set(Field.IsCasting1, a.IsCasting != b.IsCasting);
        Set(Field.IsCasting2, a.CastKind != b.CastKind);
        Set(Field.Job, a.Job != b.Job);
        Set(Field.Level, a.Level != b.Level);
        Set(Field.MaxHP, (HasHp(a) ? a.MaxHp : 0) != (HasHp(b) ? b.MaxHp : 0));
        Set(Field.MaxMP, a.MaxMp != b.MaxMp);
        Set(Field.ModelStatus, a.RenderFlags != b.RenderFlags);
        Set(Field.Name, !NameOf(a).SequenceEqual(NameOf(b)));
        Set(Field.NPCTargetID, a.NpcTarget != b.NpcTarget);
        Set(Field.OwnerID, OwnerOf(a) != OwnerOf(b));
        Set(Field.PCTargetID, a.PcTarget != b.PcTarget);
        Set(Field.PosX, a.X != b.X);
        Set(Field.PosY, a.Z != b.Z);
        Set(Field.PosZ, a.Y != b.Y);
        Set(Field.Radius, a.Radius != b.Radius);
        Set(Field.Status, a.Status != b.Status);
        Set(Field.TransformationId, a.Transformation != b.Transformation);
        Set(Field.Type, a.Kind != b.Kind);
        Set(Field.WeaponId, a.WeaponId != b.WeaponId);
        Set(Field.WorldID, a.HomeWorld != b.HomeWorld);
        return bits;
    }

    private static ReadOnlySpan<byte> NameOf(in ActorData a) {
        var name = MemoryMarshal.CreateReadOnlySpan(in a.Name[0], 64);
        return name.IndexOf((byte)0) is var end and >= 0 ? name[..end] : name;
    }

    private void Write(string change, in ActorData a, uint fields, DateTimeOffset at, bool skipDefaults) {
        log.BeginMemory(at, change, a.Id);
        Id(Field.BNpcID, a.BaseId);
        Id(Field.BNpcNameID, a.NameId);
        Number(Field.CastBuffID, a.CastId);
        Real(Field.CastDurationCurrent, a.CastTime);
        Real(Field.CastDurationMax, a.CastTotal);
        Real(Field.CastGroundTargetX, a.CastX);
        Real(Field.CastGroundTargetY, a.CastZ);
        Real(Field.CastGroundTargetZ, a.CastY);
        Id(Field.CastTargetID, a.CastTarget);
        Number(Field.CurrentMP, a.Mp);
        Number(Field.CurrentWorldID, a.CurrentWorld);
        Real(Field.Heading, a.Heading);
        Number(Field.IsCasting1, a.IsCasting);
        Number(Field.IsCasting2, a.CastKind);
        Number(Field.Job, a.Job);
        Number(Field.Level, a.Level);
        Number(Field.MaxHP, HasHp(a) ? a.MaxHp : 0);
        Number(Field.MaxMP, a.MaxMp);
        Number(Field.ModelStatus, a.RenderFlags);
        if (Wanted(Field.Name) && !(skipDefaults && NameOf(a).IsEmpty)) log.Memory(nameof(Field.Name), Encoding.UTF8.GetString(NameOf(a)));
        Id(Field.NPCTargetID, a.NpcTarget);
        Id(Field.OwnerID, OwnerOf(a));
        Id(Field.PCTargetID, a.PcTarget);
        Real(Field.PosX, a.X);
        Real(Field.PosY, a.Z);
        Real(Field.PosZ, a.Y);
        Real(Field.Radius, a.Radius);
        Number(Field.Status, a.Status);
        Number(Field.TransformationId, a.Transformation);
        Number(Field.Type, a.Kind);
        Number(Field.WeaponId, a.WeaponId);
        Number(Field.WorldID, a.HomeWorld);
        log.EndMemory();

        bool Wanted(Field field) => (fields >> (int)field & 1) != 0;
        void Id(Field field, uint value) { if (Wanted(field) && !(skipDefaults && value == 0)) log.MemoryId(FieldNames[(int)field], value); }
        void Number(Field field, long value) { if (Wanted(field) && !(skipDefaults && value == 0)) log.Memory(FieldNames[(int)field], value); }
        void Real(Field field, float value) { if (Wanted(field) && !(skipDefaults && value == 0)) log.Memory(FieldNames[(int)field], value); }
    }
}
