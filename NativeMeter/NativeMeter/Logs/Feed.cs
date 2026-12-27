using System;
using System.Runtime.InteropServices;
using System.Threading;

namespace NativeMeter.Logs;

/// <summary>What the game handed over.</summary>
public enum FeedKind : byte { Packet = 1, Control, Frame, Chat }

/// <summary>The packets the log is made of.</summary>
public enum PacketKind : byte {
    None, Cast, Action, EffectResult, EffectResultBasic, StatusList, Vitals, SpawnNpc, Move, SetPosition,
    Gauge, Control, MapEffect, MapEffects, SystemMessage, BattleTalk, NpcYell, Countdown, CountdownCancel, Rsv,
}

[StructLayout(LayoutKind.Sequential, Pack = 1)]
public struct FeedHeader {
    public int Size; // of what follows
    public FeedKind Kind;
    public PacketKind Packet;
    public uint Actor;
    public long At; // the game server's time, Unix milliseconds
}

/// <summary>An actor control: its category, its arguments and its target.</summary>
[StructLayout(LayoutKind.Sequential, Pack = 1)]
public struct ControlData {
    public uint Category, P1, P2, P3, P4, P5, P6;
    public uint Target;
}

/// <summary>What the game says about itself at one frame. The actors follow it, and at a scan their statuses.</summary>
[StructLayout(LayoutKind.Sequential, Pack = 1)]
public unsafe struct FrameData {
    public uint Zone, Map, Player;
    public ulong ContentId;
    public byte Job, InCombat, IsScan, PartySize; // IsScan: one of the frames at which IINACT copies the actors
    public byte InContent, Unrestricted, MinimalItemLevel, SilenceEcho, ExplorerMode, LevelSync;
    public fixed uint Party[28]; // the party, then the rest of the alliance
    public fixed int Stats[15];
    public byte Waymarks; // one bit each
    public fixed int WaymarkAt[8 * 3]; // thousandths; the second is up
    public int Actors;
}

/// <summary>An actor as it lies in the game's memory, as far as the log says anything about it.</summary>
[StructLayout(LayoutKind.Sequential, Pack = 1)]
public unsafe struct ActorData {
    public uint Id, Owner, BaseId, NameId, PcTarget, NpcTarget, CastId, CastTarget;
    public byte Kind, Status, Job, Level, WeaponId, IsCasting, CastKind;
    public short Transformation;
    public ushort HomeWorld, CurrentWorld, Gp, MaxGp, Cp, MaxCp;
    public int RenderFlags, Hp, MaxHp, Mp, MaxMp;
    public float X, Y, Z, Heading, Radius; // Y is up, as in the game
    public float CastX, CastY, CastZ, CastTime, CastTotal;
    public fixed byte Name[64];
}

/// <summary>A status on an actor.</summary>
[StructLayout(LayoutKind.Sequential, Pack = 1)]
public struct StatusData {
    public uint Actor;
    public byte Slot;
    public ushort Id, Stacks;
    public float Seconds;
    public uint Source;
}

/// <summary>
/// The queue between the game's thread and the one that writes: records of a <see cref="FeedHeader"/> and its bytes, one
/// after the other. Putting one in is a copy, so the game never waits for a line to be made or a file to be written.
/// </summary>
public sealed class Feed {
    private const int Most = 64 << 20; // about ten minutes of a raid: whoever should empty it is gone

    private readonly Lock gate = new();
    private readonly AutoResetEvent filled = new(false);
    private byte[] filling = new byte[1 << 20], emptying = new byte[1 << 20];
    private int used;

    /// <summary>Something did not fit, so the log has a hole from here on.</summary>
    public bool Overflowed { get; private set; }

    public void Add(in FeedHeader header, ReadOnlySpan<byte> data, ReadOnlySpan<byte> more = default) {
        var size = Marshal.SizeOf<FeedHeader>();
        lock (gate) {
            var need = used + size + data.Length + more.Length;
            if (need > filling.Length) {
                if (need > Most) {
                    Overflowed = true;
                    return;
                }
                Array.Resize(ref filling, Math.Max(need, filling.Length * 2));
            }
            var stamped = header with { Size = data.Length + more.Length };
            MemoryMarshal.Write(filling.AsSpan(used), in stamped);
            data.CopyTo(filling.AsSpan(used + size));
            more.CopyTo(filling.AsSpan(used + size + data.Length));
            used = need;
        }
    }

    /// <summary>Ends the wait of <see cref="Take"/>. Once a frame is enough, and far cheaper than for every packet.</summary>
    public void Wake() => filled.Set();

    /// <summary>Everything put in since the last call. Good until the next one. One reader only.</summary>
    public ReadOnlySpan<byte> Take(TimeSpan wait) {
        filled.WaitOne(wait);
        lock (gate) {
            (filling, emptying) = (emptying, filling);
            var length = used;
            used = 0;
            return emptying.AsSpan(0, length);
        }
    }

    /// <summary>Reads the first record of <paramref name="rest"/> and moves on behind it.</summary>
    public static bool Next(ref ReadOnlySpan<byte> rest, out FeedHeader header, out ReadOnlySpan<byte> data) {
        header = default;
        data = default;
        var size = Marshal.SizeOf<FeedHeader>();
        if (rest.Length < size) return false;
        header = MemoryMarshal.Read<FeedHeader>(rest);
        if (rest.Length < size + header.Size) return false;
        data = rest.Slice(size, header.Size);
        rest = rest[(size + header.Size)..];
        return true;
    }
}
