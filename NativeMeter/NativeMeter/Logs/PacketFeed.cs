using System;
using System.Collections.Generic;
using System.Linq;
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
using FFXIVClientStructs.FFXIV.Client.Network;

namespace NativeMeter.Logs;

/// <summary>
/// Copies what the game receives into the <see cref="Feed"/> while a log is written. Framework thread only.
/// </summary>
/// <remarks>
/// Before it acts on a packet of a fight, the game offers it to its duty recorder: one function that gets every such
/// packet with its size, already unscrambled, whether anything is being recorded or not. That is the only hook the packets
/// need. Their numbers change with every patch, so <see cref="FindPackets"/> goes by the function each is handled in.
/// </remarks>
internal sealed unsafe class PacketFeed : IDisposable {
    private const string RecordSignature = "40 53 41 54 41 55 41 57 48 83 EC 28 44 0F B6 91 42 07 00 00";
    // Both as used by BossMod (BSD-3-Clause). It changes from build to build which one fits.
    private static readonly string[] FetchSignatures = ["E8 ?? ?? ?? ?? 84 C0 0F 85 ?? ?? ?? ?? 48 8D 4C 24 ?? FF 15", "E8 ?? ?? ?? ?? 84 C0 0F 85 ?? ?? ?? ?? 44 0F B6 64 24"];
    private const string RsvSignature = "44 8B 09 4C 8D 41 34 48 8D 51 04"; // BossMod's too
    // Where a packet's number becomes the code for it: add, mov, cmp, ja, lea, movsxd, mov ecx,[rdx+rax*4+table].
    private const string DispatchSignature = "41 83 C5 ?? 49 8B FC 41 81 FD ?? ?? ?? ?? 0F 87 ?? ?? ?? ?? 48 8D 15 ?? ?? ?? ?? 49 63 C5 8B 8C 82 ?? ?? ?? ??";

    // The function a packet ends up in. ClientStructs knows the first four; those of effect results, yells and map effects are BossMod's.
    private static readonly (PacketKind Kind, Func<ISigScanner, nint[]> Find)[] Handlers = [
        (PacketKind.Cast, _ => [PacketDispatcher.Addresses.HandleActorCastPacket.Value]),
        (PacketKind.Action, _ => [ActionEffectHandler.Addresses.Receive.Value]),
        (PacketKind.Control, _ => [PacketDispatcher.Addresses.HandleActorControlPacket.Value]),
        (PacketKind.SpawnNpc, _ => [PacketDispatcher.Addresses.HandleSpawnNpcPacket.Value]),
        (PacketKind.EffectResult, s => s.ScanAllText("48 8B C4 44 88 40 18 89 48 08")),
        (PacketKind.EffectResultBasic, s => s.ScanAllText("40 53 41 54 41 55 48 83 EC 40 83 3D ?? ?? ?? ?? ??")),
        (PacketKind.NpcYell, s => s.ScanAllText("48 83 EC 68 48 8B 05 ?? ?? ?? ?? 48 33 C4 48 89 44 24 ?? 0F 10 41 10")),
        (PacketKind.Gauge, s => s.ScanAllText("4C 8B 01 4D 85 C0 74 ?? 0F B6 02")),
        (PacketKind.MapEffects, s => s.ScanAllText("40 55 41 57 48 83 EC ?? 48 83 B9")),
        (PacketKind.MapEffect, s => s.ScanAllText("48 89 5C 24 08 57 48 83 EC 20 48 8B F9 48 8B DA 48 8B 89 58 01 00 00")),
        (PacketKind.StatusList, s => s.ScanAllText("48 8B C4 44 88 48 20 53 55")),
        (PacketKind.Vitals, s => s.ScanAllText("48 89 5C 24 10 48 89 6C 24 18 56 48 83 EC 20 83 3D ?? ?? ?? ?? 03 41 0F B6 E8 48 8B DA 8B F1 0F 84 ?? ?? ?? ?? 48 89 7C 24 30")),
        (PacketKind.Move, s => s.ScanAllText("48 89 5C 24 08 57 48 83 EC 20 4C 63 05 ?? ?? ?? ??")),
        (PacketKind.SetPosition, s => s.ScanAllText("48 8B C4 48 89 58 10 48 89 70 20 57 41 56")),
        (PacketKind.SystemMessage, s => s.ScanAllText("48 89 5C 24 08 48 89 6C 24 10 48 89 74 24 18 57 48 83 EC 30 41 0F B6 D9 49 8B F8 8B F2")),
        (PacketKind.BattleTalk, s => s.ScanAllText("48 89 5C 24 08 48 89 6C 24 10 48 89 74 24 18 57 48 83 EC 60 41 8B D9")),
        (PacketKind.CountdownCancel, s => s.ScanAllText("40 53 48 83 EC 20 48 8B 0D ?? ?? ?? ?? 48 8B DA E8 ?? ?? ?? ?? 48 85 C0 74 ?? 4C 8B 00 48 8B C8 48 89 7C 24 38")),
        (PacketKind.Countdown, s => s.ScanAllText("40 53 48 83 EC 20 48 8B 0D ?? ?? ?? ?? 48 8B DA E8 ?? ?? ?? ?? 48 85 C0 74 ?? 4C 8B 00 48 8B C8 41 FF 90 18 01 00 00 48 8B C8 33 D2 E8 ?? ?? ?? ?? 48 85 C0 74 ?? F6 05 ?? ?? ?? ?? 04")),
    ];

    /// <summary>Without one of these a log would say something else than what happened.</summary>
    private static readonly PacketKind[] Needed = [PacketKind.Cast, PacketKind.Action, PacketKind.EffectResult, PacketKind.EffectResultBasic, PacketKind.StatusList, PacketKind.Vitals];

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
    private readonly Dictionary<ushort, PacketKind> packets = [];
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

    /// <summary>Kinds of lines that are missing from the log because the game changed.</summary>
    public IReadOnlyList<PacketKind> Missing { get; } = [];

    public PacketFeed(Feed feed, IGameInteropProvider interop, ISigScanner scanner, ICondition condition, IChatGui chat, IPluginLog log) {
        this.feed = feed;
        this.condition = condition;
        this.chat = chat;
        this.log = log;

        FindPackets(scanner);
        Missing = [.. Handlers.Select(h => h.Kind).Where(k => !packets.ContainsValue(k))];
        if (Missing.Count > 0) log.Warning($"[NativeMeter.Log] Not found in this version of the game: {string.Join(", ", Missing)}");
        if (Needed.Any(Missing.Contains)) {
            Problem = "a game update moved what the log is made of";
            return;
        }

        fetchHook = Hook<FetchDelegate>(interop, "server time", () => FetchSignatures.Select(s => scanner.TryScanText(s, out var at) ? at : 0).FirstOrDefault(at => at != 0), FetchDetour);
        recordHook = Hook<RecordDelegate>(interop, "packets", () => scanner.ScanText(RecordSignature), RecordDetour);
        rsvHook = Hook<RsvDelegate>(interop, "names", () => scanner.ScanText(RsvSignature), RsvDetour);
        // Never this computer's clock instead: a log with a wrong time is worse than none.
        if (fetchHook is null) Problem = "the game server's time can't be read since the last game update";
        else if (recordHook is null) Problem = "a game update moved what the log is made of";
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

    /// <summary>
    /// Which numbers the packets have in this version of the game. The game jumps from a packet's number to the code for
    /// it, and that code calls the function the packet is for, directly or through one that only passes it on.
    /// </summary>
    private void FindPackets(ISigScanner scanner) {
        try {
            var known = new Dictionary<nint, PacketKind>();
            foreach (var (kind, find) in Handlers)
                foreach (var at in find(scanner)) if (at != 0) known[at] = kind;

            var image = scanner.Module.BaseAddress;
            var code = (byte*)scanner.ScanText(DispatchSignature);
            var first = -(sbyte)code[3];
            var count = *(int*)(code + 10) + 1;
            var table = (int*)(image + *(int*)(code + 33));
            var starts = new SortedSet<int>(new ReadOnlySpan<int>(table, count).ToArray());
            for (var i = 0; i < count; i++) {
                var start = table[i];
                var end = Math.Min(starts.GetViewBetween(start + 1, int.MaxValue) is { Count: > 0 } next ? next.Min : int.MaxValue, start + 0x200);
                if (Handled(image + start, end - start, known, direct: false) is var kind and not PacketKind.None) packets[(ushort)(first + i)] = kind;
            }
        } catch (Exception ex) {
            log.Error(ex, "[NativeMeter.Log] The game's packets could not be told apart");
        }

        static PacketKind Handled(nint code, int length, Dictionary<nint, PacketKind> known, bool direct) {
            for (var p = (byte*)code; p < (byte*)code + length; p++) {
                if (p[0] == 0xCC && p[1] == 0xCC) break; // between two functions
                if (p[0] is not (0xE8 or 0xE9)) continue;
                var target = (nint)p + 5 + *(int*)(p + 1);
                if (known.TryGetValue(target, out var kind)) return kind;
                if (p[0] == 0xE8 && !direct && target > code - 0x4000000 && target < code + 0x4000000
                    && Handled(target, 0x80, known, direct: true) is var further and not PacketKind.None) return further;
            }
            return PacketKind.None;
        }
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

    private Hook<T>? Hook<T>(IGameInteropProvider interop, string name, Func<nint> address, T detour) where T : Delegate {
        try {
            var at = address();
            if (at == 0) throw new InvalidOperationException("address not found");
            var hook = interop.HookFromAddress(at, detour);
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
