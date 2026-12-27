using System;
using System.Collections.Generic;
using System.Linq;
using System.Numerics;
using Dalamud.Game.ClientState.Conditions;
using Dalamud.Game.ClientState.Objects.Enums;
using Dalamud.Hooking;
using Dalamud.Plugin.Services;
using FFXIVClientStructs.FFXIV.Client.Game.Character;
using FFXIVClientStructs.FFXIV.Client.Game.Network;
using FFXIVClientStructs.FFXIV.Client.Game.Object;
using FFXIVClientStructs.FFXIV.Client.Network;
using NativeMeter.Combat;
using CsBattleChara = FFXIVClientStructs.FFXIV.Client.Game.Character.BattleChara;
using ObjectKind = Dalamud.Game.ClientState.Objects.Enums.ObjectKind;

namespace NativeMeter.Callouts;

/// <summary>
/// Turns what the game receives into the event lines the callouts react to. Exists only while the callouts
/// run (inside Dancing Mad), so none of its hooks are present anywhere else. Framework thread only.
/// Packet-driven wherever the timing matters; a per-frame look at the object table covers what has no packet hook.
/// </summary>
internal sealed unsafe class CalloutCapture : IDisposable {
    // ActorControl categories
    private const uint LoseEffect = 0x15, TargetIcon = 0x22, TetherSet = 0x23, DirectorUpdate = 0x6D;
    private const uint CommandWipe = 0x4000000F, CommandReset = 0x40000010;

    // "48 8B C4 44 88 40 18 ..." as used by BossMod (BSD-3-Clause).
    private const string EffectResultSignature = "48 8B C4 44 88 40 18 89 48 08";
    // The client's packet trace switch; its cases give each opcode a number that stays put between patches (idea: BossMod).
    private const string OpcodeSwitchSignature =
        "49 8B 40 10 4C 8B 50 38 41 0F B7 42 02 83 C0 ?? 3D ?? ?? ?? ?? 0F 87 ?? ?? ?? ?? 4C 8D 1D ?? ?? ?? ?? 48 98 45 8B 8C 83 ?? ?? ?? ??";
    private const int SetPositionIndex = 280;

    private delegate void EffectResultDelegate(uint targetId, byte* packet, byte replaying);

    private readonly CalloutWorker worker;
    private readonly CombatTracker tracker;
    private readonly IObjectTable objects;
    private readonly IPartyList party;
    private readonly ICondition condition;
    private readonly IPluginLog log;

    private readonly Hook<PacketDispatcher.Delegates.HandleActorCastPacket>? castHook;
    private readonly Hook<PacketDispatcher.Delegates.HandleSpawnNpcPacket>? spawnHook;
    private readonly Hook<PacketDispatcher.Delegates.OnReceivePacket>? packetHook;
    private readonly Hook<EffectResultDelegate>? effectHook;
    private readonly ushort setPositionOpcode;

    private readonly HashSet<uint> seenObjects = [];
    private readonly HashSet<uint> spawnedNow = []; // reported at spawn; may not be in the object list until the next frame
    private readonly HashSet<uint> present = [];
    private readonly StatusBook book = new();
    private readonly HashSet<uint> seenActors = [];
    private readonly HashSet<uint> presentActors = [];
    private readonly Dictionary<uint, Vector4> positions = [];
    private int positionHits, positionMisses;
    private bool positionPacketBad;
    private bool? inCombat;
    private (string Name, uint Job) player;
    private string partyKey = string.Empty;
    private DateTime nextErrorLog;

    public long LinesSent { get; private set; }
    public Action<string>? LineSeen { get; set; } // checks only

    public CalloutCapture(CalloutWorker worker, CombatTracker tracker, IGameInteropProvider interop, ISigScanner scanner,
        IObjectTable objects, IPartyList party, ICondition condition, IPluginLog log) {
        this.worker = worker;
        this.tracker = tracker;
        this.objects = objects;
        this.party = party;
        this.condition = condition;
        this.log = log;

        tracker.ActionEffectSeen += OnActionEffect;
        tracker.ActorControlSeen += OnActorControl;
        castHook = Hook<PacketDispatcher.Delegates.HandleActorCastPacket>(interop, "cast", () => PacketDispatcher.Addresses.HandleActorCastPacket.Value, CastDetour);
        spawnHook = Hook<PacketDispatcher.Delegates.HandleSpawnNpcPacket>(interop, "spawn", () => PacketDispatcher.Addresses.HandleSpawnNpcPacket.Value, SpawnDetour);
        effectHook = Hook<EffectResultDelegate>(interop, "effect result", () => scanner.ScanText(EffectResultSignature), EffectResultDetour);
        setPositionOpcode = FindOpcode(scanner, SetPositionIndex);
        if (setPositionOpcode != 0) {
            packetHook = Hook<PacketDispatcher.Delegates.OnReceivePacket>(interop, "position", () => (nint)PacketDispatcher.StaticVirtualTablePointer->OnReceivePacket, PacketDetour);
        }
    }

    /// <summary>What isn't working, or null when every source is live.</summary>
    public string? Problem() {
        var off = new List<string>();
        if (castHook is not { IsEnabled: true }) off.Add("casts");
        if (spawnHook is not { IsEnabled: true }) off.Add("spawns");
        if (effectHook is not { IsEnabled: true }) off.Add("debuffs");
        if (!tracker.ActionEffectHooked) off.Add("hits");
        if (!tracker.ActorControlHooked) off.Add("markers and tethers");
        return off.Count == 0 ? null : string.Join(", ", off);
    }

    public string Status() =>
        $"cast {On(castHook)}, spawn {On(spawnHook)}, debuffs {On(effectHook)}, positions {(PositionsFromPackets ? $"packet {setPositionOpcode}" : "object table")} "
        + $"({positionHits} ok/{positionMisses} off), {LinesSent} events";

    public void Dispose() {
        tracker.ActionEffectSeen -= OnActionEffect;
        tracker.ActorControlSeen -= OnActorControl;
        castHook?.Dispose();
        spawnHook?.Dispose();
        packetHook?.Dispose();
        effectHook?.Dispose();
    }

    private bool PositionsFromPackets => packetHook is { IsEnabled: true } && !positionPacketBad;
    private static string On<T>(Hook<T>? hook) where T : Delegate => hook is { IsEnabled: true } ? "ok" : "OFF";

    private void Send(string line) {
        LinesSent++;
        LineSeen?.Invoke(line);
        worker.PostLine(line);
    }

    // ---------------------------------------------------------------- packets

    private void CastDetour(uint entityId, ActorCastPacket* packet) {
        Guard("cast", () => {
            if (worker.Filter is { } f && f.Wants(20, packet->ActionId)) {
                var (at, rotation) = PlaceOf(entityId);
                Send(EventLines.Cast(entityId, NameOf(entityId), packet->ActionId, packet->TargetEntityId, NameOf(packet->TargetEntityId), packet->CastTime,
                    at.X, at.Z, at.Y, rotation));
            }
        });
        castHook!.OriginalDisposeSafe(entityId, packet);
    }

    private void OnActionEffect(uint casterId, nint headerPtr, nint targetIdsPtr) {
        if (worker.Filter is not { } f) return;
        var header = (ActionEffectHandler.Header*)headerPtr;
        var targets = (GameObjectId*)targetIdsPtr;
        var action = header->ActionId;
        if (f.Wants(21, action)) {
            var caster = NameOf(casterId);
            var (at, rotation) = PlaceOf(casterId);
            var count = Math.Min((int)header->NumTargets, 32);
            if (count == 0) Send(EventLines.Ability(false, casterId, caster, action, EventLines.NoTarget, string.Empty, at.X, at.Z, at.Y, rotation));
            for (var i = 0; i < count; i++) {
                var target = targets[i].ObjectId;
                Send(EventLines.Ability(count > 1, casterId, caster, action, target, NameOf(target), at.X, at.Z, at.Y, rotation));
            }
        }
        if (f.Wants(264, action))
            Send(EventLines.AbilityExtra(casterId, action, header->GlobalSequence, EventLines.Heading(header->RotationInt), header->AnimationTargetId.ObjectId));
    }

    private void OnActorControl(uint id, uint category, uint p1, uint p2, uint p3, uint p4) {
        if (worker.Filter is not { } f) return;
        switch (category) {
            case TargetIcon when f.Wants(27, p1):
                Send(EventLines.HeadMarker(id, NameOf(id), p1, p2));
                return;
            case TetherSet when f.Wants(35, p2):
                Send(EventLines.Tether(id, NameOf(id), p3, NameOf(p3), p2));
                return;
            case LoseEffect when f.Wants(26, p1) || f.Wants(30, p1): {
                var source = p3;
                if (book.Lose(id, p1, ref source, CalloutWorker.Now) && f.Wants(30, p1))
                    Send(EventLines.StatusLost(p1, source, NameOf(source), id, NameOf(id), p2));
                return;
            }
            case DirectorUpdate when p2 is CommandWipe or CommandReset:
                Send(EventLines.Director(p1, p2));
                return;
            default:
                if (f.Wants(273, category)) Send(EventLines.ActorControl(id, category, p1, p2, p3, p4));
                return;
        }
    }

    private void EffectResultDetour(uint target, byte* packet, byte replaying) {
        // The statuses land on the packet's own actor. Each entry also names an actor, but that is the other side of the hit.
        Guard("effect result", () => {
            if (worker.Filter is not { } f) return;
            var entries = Math.Min((int)packet[0], 16);
            for (var i = 0; i < entries; i++) {
                var entry = packet + 4 + i * 0x58;
                var effects = Math.Min((int)entry[0x15], 4);
                for (var e = 0; e < effects; e++) {
                    var fx = entry + 0x18 + e * 0x10;
                    var status = (uint)*(ushort*)(fx + 2);
                    if (status == 0 || !(f.Wants(26, status) || f.Wants(30, status))) continue;
                    var source = *(uint*)(fx + 12);
                    var duration = MathF.Abs(*(float*)(fx + 8));
                    uint count = *(ushort*)(fx + 4);
                    if (book.Gain(target, status, source, count, duration, CalloutWorker.Now) && f.Wants(26, status))
                        Send(EventLines.StatusGained(status, duration, source, NameOf(source), target, NameOf(target), count));
                }
            }
        });
        effectHook!.OriginalDisposeSafe(target, packet, replaying);
    }

    private void SpawnDetour(uint entityId, SpawnNpcPacket* packet) {
        uint tetherTarget = packet->Common.TetherTargetId, tether = packet->Common.TetherId, animation = packet->Common.AnimationState;
        var position = packet->Common.Position;
        var rotation = EventLines.Heading(packet->Common.Rotation);
        spawnHook!.OriginalDisposeSafe(entityId, packet);
        Guard("spawn", () => {
            if (worker.Filter is null) return;
            // Position first and right away: the black hole callouts look it up 0.1 s after the tether.
            var obj = GameObjectManager.Instance()->Objects.GetObjectByEntityId(entityId);
            if (obj != null && obj->NameString is { Length: > 0 } name) {
                seenObjects.Add(entityId);
                spawnedNow.Add(entityId);
                Send(Added(obj, name, position, rotation));
            }
            if (tether != 0) Send(EventLines.SpawnExtra(entityId, tetherTarget, tether, animation));
        });
    }

    private void PacketDetour(PacketDispatcher* self, uint targetId, nint packet) {
        var isPosition = false;
        ActorSetPosPacket data = default;
        try {
            // Packet = 16-byte header (opcode at +2), then the payload.
            if (packet != 0 && *(ushort*)(packet + 2) == setPositionOpcode) {
                data = *(ActorSetPosPacket*)(packet + 0x10);
                isPosition = true;
            }
        } catch (Exception ex) {
            LogError("position", ex);
        }
        packetHook!.OriginalDisposeSafe(self, targetId, packet);
        if (isPosition && !positionPacketBad) Guard("position", () => OnSetPosition(targetId, data));
    }

    private void OnSetPosition(uint id, ActorSetPosPacket data) {
        // If a patch ever renumbers this packet, the numbers won't match the actor and we switch to the object table.
        var obj = GameObjectManager.Instance()->Objects.GetObjectByEntityId(id);
        if (obj != null) {
            if (Vector3.Distance(obj->Position, data.Position) < 1.0f) positionHits++;
            else if (++positionMisses >= 5 && positionHits == 0) {
                positionPacketBad = true;
                log.Warning("[NativeMeter.Callouts] Position packet doesn't look right any more; reading positions from the object table instead.");
                return;
            }
        }
        if (id >> 28 != 4) return; // enemies only, like the trigger
        if (worker.Filter is not null) Send(EventLines.SetPosition(id, EventLines.Heading(data.Rotation), data.Position.X, data.Position.Z, data.Position.Y));
    }

    // ---------------------------------------------------------------- every frame

    public void Update() {
        UpdatePlayer();
        var fighting = condition[ConditionFlag.InCombat];
        if (fighting != inCombat) {
            inCombat = fighting;
            worker.Post((e, at) => e.Combat(fighting, at));
        }
        if (worker.Filter is { } f) UpdateObjects(f);
    }

    private void UpdatePlayer() {
        if (objects.LocalPlayer is not { } me) return;
        // Party first: the triggers may look members up as soon as they load.
        var members = party.Select(m => new PartyMember($"{m.EntityId:X8}", m.Name.TextValue, m.World.RowId, m.ClassJob.RowId, true)).ToArray();
        var key = string.Join(";", members.Select(m => $"{m.Id}{m.Name}{m.Job}"));
        if (key != partyKey) {
            partyKey = key;
            worker.Post((e, at) => e.Party(members, at));
        }
        var now = (me.Name.TextValue, me.ClassJob.RowId);
        if (now != player && now.RowId != 0) {
            player = now;
            worker.Post((e, at) => e.Player(now.TextValue, now.RowId, at));
        }
    }

    private void UpdateObjects(CalloutFilter f) {
        present.Clear();
        book.BeginLook();
        var now = CalloutWorker.Now;
        presentActors.Clear();
        foreach (var o in objects) {
            var obj = (GameObject*)o.Address;
            if (obj == null) continue;
            var id = obj->EntityId;
            if (id is 0 or EventLines.NoTarget) continue;

            if (o.ObjectKind is ObjectKind.BattleNpc or ObjectKind.EventObj && id >> 28 == 4) {
                present.Add(id);
                var p = obj->Position;
                if (!seenObjects.Contains(id)) {
                    if (o.ObjectKind == ObjectKind.EventObj) {
                        seenObjects.Add(id);
                        if (f.Wants(261, obj->BaseId)) Send(EventLines.ObjectAdded(id, obj->BaseId, p.X, p.Z));
                    } else if (obj->NameString is { Length: > 0 } name) {
                        seenObjects.Add(id);
                        Send(Added(obj, name, p, obj->Rotation));
                    }
                }
                if (!PositionsFromPackets && o.ObjectKind == ObjectKind.BattleNpc) {
                    var where = new Vector4(p, obj->Rotation);
                    if (!positions.TryGetValue(id, out var before) || before != where) {
                        positions[id] = where;
                        Send(EventLines.SetPosition(id, obj->Rotation, p.X, p.Z, p.Y));
                    }
                }
            }

            if (o.ObjectKind is not (ObjectKind.Pc or ObjectKind.BattleNpc)) continue;
            presentActors.Add(id);
            var isNew = seenActors.Add(id); // what an actor already has when it appears is not a gain
            foreach (ref readonly var s in ((CsBattleChara*)obj)->StatusManager.Status) {
                if (s.StatusId == 0 || !(f.Wants(26, s.StatusId) || f.Wants(30, s.StatusId))) continue;
                var source = s.SourceObject.ObjectId;
                book.Seen(id, s.StatusId, source);
                if (book.Gain(id, s.StatusId, source, s.Param, s.RemainingTime, now) && !isNew && f.Wants(26, s.StatusId))
                    Send(EventLines.StatusGained(s.StatusId, MathF.Abs(s.RemainingTime), source, NameOf(source), id, obj->NameString, s.Param));
            }
        }

        present.UnionWith(spawnedNow);
        spawnedNow.Clear();
        seenObjects.IntersectWith(present);
        seenActors.IntersectWith(presentActors);
        foreach (var gone in positions.Keys.Where(id => !present.Contains(id)).ToArray()) positions.Remove(gone);

        // Statuses that went away in a full refresh, without a "lose effect". If the whole actor left, there is nothing to report.
        book.EndLook(now, id => GameObjectManager.Instance()->Objects.GetObjectByEntityId(id) != null, (target, status, source) => {
            if (f.Wants(30, status)) Send(EventLines.StatusLost(status, source, NameOf(source), target, NameOf(target), 0));
        });
    }

    // ---------------------------------------------------------------- helpers

    private static string Added(GameObject* obj, string name, Vector3 at, float rotation) {
        var (job, level, nameId) = obj->IsCharacter() ? (((Character*)obj)->ClassJob, ((Character*)obj)->Level, ((Character*)obj)->NameId) : default;
        return EventLines.Added(obj->EntityId, name, job, level, nameId, obj->BaseId, at.X, at.Z, at.Y, rotation);
    }

    private static (Vector3 At, float Rotation) PlaceOf(uint id) {
        var obj = GameObjectManager.Instance()->Objects.GetObjectByEntityId(id);
        return obj == null ? default : (obj->Position, obj->Rotation);
    }

    private static string NameOf(uint id) {
        if (id is 0 or EventLines.NoTarget) return string.Empty;
        var obj = GameObjectManager.Instance()->Objects.GetObjectByEntityId(id);
        return obj == null ? string.Empty : obj->NameString;
    }

    private Hook<T>? Hook<T>(IGameInteropProvider interop, string name, Func<nint> address, T detour) where T : Delegate {
        try {
            var at = address();
            if (at == 0) throw new InvalidOperationException("address not found");
            var hook = interop.HookFromAddress(at, detour);
            hook.Enable();
            return hook;
        } catch (Exception ex) {
            log.Error(ex, $"[NativeMeter.Callouts] No {name} hook; some callouts will be missing.");
            return null;
        }
    }

    private ushort FindOpcode(ISigScanner scanner, int index) {
        try {
            var func = (byte*)scanner.ScanText(OpcodeSwitchSignature);
            var first = -*(sbyte*)(func + 15);
            var count = *(int*)(func + 17) + 1;
            var image = func + 34 + *(int*)(func + 30);
            var table = (int*)(image + *(int*)(func + 40));
            ReadOnlySpan<byte> body = [0x48, 0x8B, 0x01, 0x4D, 0x8D, 0x4A, 0x10, 0x48, 0xFF]; // mov rax,[rcx]; lea r9,[r10+10h]; jmp [rax+..]
            for (var i = 0; i < count; i++) {
                var at = image + table[i];
                if (!new ReadOnlySpan<byte>(at, body.Length).SequenceEqual(body)) continue;
                var offset = at[9] switch { 0x60 => at[10], 0xA0 => *(int*)(at + 10), _ => -1 };
                if ((offset >> 3) - 2 == index) return (ushort)(first + i);
            }
        } catch (Exception ex) {
            log.Warning(ex, "[NativeMeter.Callouts] Position packet not found; reading positions from the object table instead.");
        }
        return 0;
    }

    private void Guard(string what, Action action) {
        try {
            action();
        } catch (Exception ex) {
            LogError(what, ex);
        }
    }

    private void LogError(string what, Exception ex) {
        var now = DateTime.UtcNow;
        if (now < nextErrorLog) return;
        nextErrorLog = now.AddSeconds(10);
        log.Error(ex, $"[NativeMeter.Callouts] {what} failed");
    }
}
