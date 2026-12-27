using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
using Dalamud.Game.Chat;
using Dalamud.Game.ClientState.Conditions;
using Dalamud.Game.Text;
using Dalamud.Hooking;
using Dalamud.Plugin.Services;
using FFXIVClientStructs.FFXIV.Client.Game;
using FFXIVClientStructs.FFXIV.Client.Game.Character;
using FFXIVClientStructs.FFXIV.Client.Game.Group;
using FFXIVClientStructs.FFXIV.Client.Game.Object;
using FFXIVClientStructs.FFXIV.Client.Game.UI;

namespace NativeMeter.Logs;

/// <summary>
/// Copies what the game receives into the <see cref="Feed"/> while a log is written. Framework thread only.
/// </summary>
/// <remarks>
/// Before it acts on a packet of a fight, the game offers it to its duty recorder: one function that gets every such
/// packet with its size, already unscrambled, whether anything is being recorded or not. That is the only hook the packets
/// need. <see cref="PacketPlaces"/> knows where it is, and tells the packets apart.
/// </remarks>
internal sealed unsafe class PacketFeed : IDisposable {
    private const uint Nobody = 0xE0000000;
    private const long PollMs = 20;

    [StructLayout(LayoutKind.Explicit)]
    private struct ReceivedPacket {
        [FieldOffset(0x10)] public nint Ipc;
        [FieldOffset(0x18)] public long SentAt;
    }

    private delegate byte FetchDelegate(void* self, ReceivedPacket* packet);
    private delegate byte RecordDelegate(void* self, uint actor, ushort opcode, byte* data, ulong size);
    private delegate void RsvDelegate(byte* packet);

    private readonly Feed feed;
    private readonly ICondition condition;
    private readonly IChatGui chat;
    private readonly IPluginLog log;
    private readonly IReadOnlyDictionary<ushort, PacketKind> packets;
    private readonly Hook<FetchDelegate>? fetchHook;
    private readonly Hook<RecordDelegate>? recordHook;
    private readonly Hook<RsvDelegate>? rsvHook;

    private long serverMs, serverTick; // the last packet's time, and this computer's ticks when it came
    private byte[] frame = new byte[sizeof(FrameData) + 128 * sizeof(ActorData)];
    private long lastPoll;
    private int sinceScan = byte.MaxValue;
    private readonly HashSet<string> failed = [];

    /// <summary>Nothing is copied for now.</summary>
    public bool Paused { get; set; }

    /// <summary>What keeps the log from being written, or null.</summary>
    public string? Problem { get; }

    public PacketFeed(Feed feed, PacketPlaces places, IGameInteropProvider interop, ICondition condition, IChatGui chat, IPluginLog log) {
        this.feed = feed;
        this.condition = condition;
        this.chat = chat;
        this.log = log;
        packets = places.Packets;
        if (places.Problem is not null) {
            Problem = places.Problem;
            return;
        }
        fetchHook = Hook<FetchDelegate>(interop, "server time", places.Fetch, FetchDetour);
        recordHook = Hook<RecordDelegate>(interop, "packets", places.Record, RecordDetour);
        if (places.Rsv != 0) rsvHook = Hook<RsvDelegate>(interop, "names", places.Rsv, RsvDetour);
        if (fetchHook is null || recordHook is null) Problem = PacketPlaces.Moved;
        chat.ChatMessage += OnChat;
    }

    public void Dispose() {
        chat.ChatMessage -= OnChat;
        recordHook?.Dispose();
        rsvHook?.Dispose();
        fetchHook?.Dispose();
    }

    /// <summary>The game server's time now: that of the last packet, plus how long ago it came. 0 before the first.</summary>
    private long ServerNow => serverMs == 0 ? 0 : serverMs + Environment.TickCount64 - serverTick;

    // ---------------------------------------------------------------- packets

    private byte FetchDetour(void* self, ReceivedPacket* packet) {
        var result = fetchHook!.OriginalDisposeSafe(self, packet);
        try {
            // Its handlers run right after this, on this thread.
            if (packet != null && packet->Ipc != 0 && packet->SentAt > 0) {
                serverMs = packet->SentAt;
                serverTick = Environment.TickCount64;
            }
        } catch (Exception ex) {
            LogError("server time", ex);
        }
        return result;
    }

    private byte RecordDetour(void* self, uint actor, ushort opcode, byte* data, ulong size) {
        try {
            if (data != null && size is > 0 and < 0x4000 && packets.TryGetValue(opcode, out var kind))
                Packet(kind, actor, new ReadOnlySpan<byte>(data, (int)size));
        } catch (Exception ex) {
            LogError("packet", ex);
        }
        return recordHook!.OriginalDisposeSafe(self, actor, opcode, data, size);
    }

    private void RsvDetour(byte* packet) {
        try {
            if (packet != null) Packet(PacketKind.Rsv, 0, new ReadOnlySpan<byte>(packet, 1080));
        } catch (Exception ex) {
            LogError("names", ex);
        }
        rsvHook!.OriginalDisposeSafe(packet);
    }

    private void Packet(PacketKind kind, uint actor, ReadOnlySpan<byte> data) {
        if (serverMs != 0 && !Paused) feed.Add(new FeedHeader { Kind = FeedKind.Packet, Packet = kind, Actor = actor, At = serverMs }, data);
    }

    /// <summary>An actor control, from the hook the meter has on them.</summary>
    public void Control(uint actor, ControlData control) {
        if (serverMs != 0 && !Paused) feed.Add(new FeedHeader { Kind = FeedKind.Control, Actor = actor, At = serverMs }, MemoryMarshal.AsBytes(new ReadOnlySpan<ControlData>(in control)));
    }

    // ---------------------------------------------------------------- memory

    /// <summary>Every frame. IINACT looks at the actors every 20 ms, and copies them for its parser every 4th frame in a duty and every 11th outside.</summary>
    public void Update() {
        if (serverMs == 0 || Paused) return;
        var scan = sinceScan >= (condition[ConditionFlag.BoundByDuty56] ? 3 : 10);
        sinceScan = scan ? 0 : sinceScan + 1;
        var now = Environment.TickCount64;
        if (!scan && now - lastPoll < PollMs) return;
        lastPoll = now;

        var player = GameObjectManager.Instance()->Objects.IndexSorted[0].Value;
        var state = new FrameData {
            Zone = GameMain.Instance()->CurrentTerritoryTypeId, Map = GameMain.Instance()->CurrentMapId,
            Player = player == null ? 0 : player->EntityId, IsScan = scan ? (byte)1 : (byte)0, InCombat = condition[ConditionFlag.InCombat] ? (byte)1 : (byte)0,
        };
        ReadGroup(ref state);
        ReadPlayer(ref state);

        var used = sizeof(FrameData);
        foreach (var entry in GameObjectManager.Instance()->Objects.IndexSorted) {
            var actor = entry.Value;
            if (actor == null || actor->EntityId is 0 or Nobody) continue;
            if (used + sizeof(ActorData) > frame.Length) Array.Resize(ref frame, frame.Length * 2);
            MemoryMarshal.Write(frame.AsSpan(used), ReadActor(actor));
            used += sizeof(ActorData);
            state.Actors++;
        }
        if (scan) foreach (var entry in GameObjectManager.Instance()->Objects.IndexSorted) {
            if (entry.Value == null || entry.Value->ObjectKind is not (ObjectKind.Pc or ObjectKind.BattleNpc)) continue;
            var on = ((BattleChara*)entry.Value)->StatusManager.Status;
            for (var i = 0; i < on.Length; i++) {
                ref readonly var s = ref on[i];
                if (s.StatusId == 0) continue;
                if (used + sizeof(StatusData) > frame.Length) Array.Resize(ref frame, frame.Length * 2);
                MemoryMarshal.Write(frame.AsSpan(used), new StatusData { Actor = entry.Value->EntityId, Slot = (byte)i, Id = s.StatusId, Stacks = s.Param, Seconds = s.RemainingTime, Source = s.SourceObject.ObjectId });
                used += sizeof(StatusData);
            }
        }
        MemoryMarshal.Write(frame, in state);
        feed.Add(new FeedHeader { Kind = FeedKind.Frame, Actor = state.Player, At = ServerNow }, frame.AsSpan(0, used));
    }

    private static ActorData ReadActor(GameObject* o) {
        var a = new ActorData {
            Id = o->EntityId, Owner = o->OwnerId, BaseId = o->BaseId, Kind = (byte)o->ObjectKind, Status = *((byte*)o + 0x98), RenderFlags = (int)o->RenderFlags,
            X = o->Position.X, Y = o->Position.Y, Z = o->Position.Z, Heading = o->Rotation, Radius = o->HitboxRadius,
        };
        o->Name.CopyTo(new Span<byte>(a.Name, 64));
        if (!o->IsCharacter()) return a;
        var c = (Character*)o;
        (a.Hp, a.MaxHp, a.Mp, a.MaxMp) = ((int)c->Health, (int)c->MaxHealth, (int)c->Mana, (int)c->MaxMana);
        (a.Gp, a.MaxGp, a.Cp, a.MaxCp) = (c->GatheringPoints, c->MaxGatheringPoints, c->CraftingPoints, c->MaxCraftingPoints);
        (a.Job, a.Level, a.Transformation, a.WeaponId) = (c->ClassJob, c->Level, c->TransformationId, c->Timeline.ModelState);
        (a.HomeWorld, a.CurrentWorld, a.NameId) = (c->HomeWorld, c->CurrentWorld, c->NameId);
        a.NpcTarget = c->TargetId.ObjectId;
        a.PcTarget = *(uint*)((byte*)c + 0xDD0);
        if (o->ObjectKind is not (ObjectKind.Pc or ObjectKind.BattleNpc)) return a;
        ref var cast = ref ((BattleChara*)o)->CastInfo;
        (a.IsCasting, a.CastKind, a.CastId, a.CastTarget) = ((byte)(cast.Flags & 1), cast.ActionType, cast.ActionId, cast.TargetId.ObjectId);
        (a.CastX, a.CastY, a.CastZ, a.CastTime, a.CastTotal) = (cast.TargetLocation.X, cast.TargetLocation.Y, cast.TargetLocation.Z, cast.CurrentCastTime, cast.BaseCastTime);
        return a;
    }

    private static void ReadGroup(ref FrameData state) {
        var group = GroupManager.Instance()->GetGroup();
        state.PartySize = group->MemberCount;
        var n = 0;
        foreach (ref readonly var m in group->PartyMembers[..Math.Min((int)group->MemberCount, 8)]) if (m.EntityId is not (0 or Nobody)) state.Party[n++] = m.EntityId;
        if (group->IsAlliance) foreach (ref readonly var m in group->AllianceMembers) if (m.EntityId is not (0 or Nobody)) state.Party[n++] = m.EntityId;
    }

    private static void ReadPlayer(ref FrameData state) {
        var me = PlayerState.Instance();
        if (!me->IsLoaded) return;
        (state.ContentId, state.Job) = (me->ContentId, me->CurrentClassJobId);
        // Str, Dex, Vit, Int, Mnd, Pie, attack power, direct hit, crit, attack magic, healing magic, determination, skill speed, spell speed, tenacity
        ReadOnlySpan<byte> order = [1, 2, 3, 4, 5, 6, 20, 22, 27, 33, 34, 44, 45, 46, 19];
        for (var i = 0; i < order.Length; i++) state.Stats[i] = me->Attributes[order[i]];
        var marks = MarkingController.Instance()->FieldMarkers;
        for (var i = 0; i < marks.Length; i++) {
            if (marks[i].Active) state.Waymarks |= (byte)(1 << i);
            (state.WaymarkAt[i * 3], state.WaymarkAt[i * 3 + 1], state.WaymarkAt[i * 3 + 2]) = (marks[i].X, marks[i].Y, marks[i].Z);
        }
        var finder = ContentsFinder.Instance();
        state.InContent = GameMain.Instance()->CurrentContentFinderConditionId != 0 ? (byte)1 : (byte)0;
        (state.Unrestricted, state.MinimalItemLevel, state.SilenceEcho) = (Bit(finder->IsUnrestrictedParty), Bit(finder->IsMinimalIL), Bit(finder->IsSilenceEcho));
        (state.ExplorerMode, state.LevelSync) = (Bit(finder->IsExplorerMode), Bit(finder->IsLevelSync));
        static byte Bit(bool b) => b ? (byte)1 : (byte)0;
    }

    private void OnChat(IHandleableChatMessage message) {
        try {
            if (serverMs == 0 || Paused) return;
            var kind = (uint)message.LogKind;
            if (message.LogKind == XivChatType.SystemMessage) kind |= (uint)message.TargetKind << 7 | (uint)message.SourceKind << 11;
            var sender = Encoding.UTF8.GetBytes(message.Sender.TextValue + "\0");
            feed.Add(new FeedHeader { Kind = FeedKind.Chat, Actor = kind, At = ServerNow }, sender, Encoding.UTF8.GetBytes(message.Message.TextValue));
        } catch (Exception ex) {
            LogError("chat", ex);
        }
    }

    // ---------------------------------------------------------------- helpers

    private Hook<T>? Hook<T>(IGameInteropProvider interop, string name, nint address, T detour) where T : Delegate {
        try {
            var hook = interop.HookFromAddress(address, detour);
            hook.Enable();
            return hook;
        } catch (Exception ex) {
            log.Error(ex, $"[NativeMeter.Log] No {name} hook");
            return null;
        }
    }

    private void LogError(string what, Exception ex) {
        if (failed.Add(what)) log.Error(ex, $"[NativeMeter.Log] {what} failed (said once)");
    }
}
