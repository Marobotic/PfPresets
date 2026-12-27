using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Collections.Immutable;
using System.Numerics;
using System.Threading;
using Dalamud.Game.ClientState.Conditions;
using Dalamud.Game.ClientState.Objects.Enums;
using Dalamud.Game.ClientState.Objects.Types;
using Dalamud.Hooking;
using Dalamud.Plugin.Services;
using FFXIVClientStructs.FFXIV.Client.Game;
using FFXIVClientStructs.FFXIV.Client.Game.Character;
using FFXIVClientStructs.FFXIV.Client.Game.Object;
using FFXIVClientStructs.FFXIV.Client.Game.UI;
using FFXIVClientStructs.FFXIV.Client.Network;
using Dalamud.Game.DutyState;
using Dalamud.Utility;
using NativeMeter.Logs;
using CsObjectKind = FFXIVClientStructs.FFXIV.Client.Game.Object.ObjectKind;
using LuminaAction = Lumina.Excel.Sheets.Action;
using TerritoryType = Lumina.Excel.Sheets.TerritoryType;

namespace NativeMeter.Combat;

/// <summary>
/// Live combat capture. Hooks the game's action-effect and actor-control handlers, polls statuses,
/// combat state and the local player's stats, and turns all of it into immutable
/// <see cref="CombatEvent"/>s. Events are queued from the hooks (thread-safe) and dispatched on the
/// framework thread: first to the <see cref="Encounters"/> manager, then to <see cref="EventReceived"/>.
/// </summary>
/// <remarks>
/// Hook sources (FFXIVClientStructs, as shipped with Dalamud):
/// <list type="bullet">
/// <item><c>ActionEffectHandler.Addresses.Receive</c> ("E8 ?? ?? ?? ?? 48 8B 8D ?? ?? ?? ?? 48 33 CC E8 ?? ?? ?? ?? 48 81 C4 00 05 00 00"),
/// delegate <c>ActionEffectHandler.Delegates.Receive</c>.</item>
/// <item><c>PacketDispatcher.Addresses.HandleActorControlPacket</c> ("40 55 53 57 41 54 41 56 48 8D AC 24 ?? ?? ?? ?? B8 ?? ?? ?? ?? E8 ...
/// 8B 85"), delegate <c>PacketDispatcher.Delegates.HandleActorControlPacket</c>.</item>
/// </list>
/// Every detour calls the original exactly once and catches its own exceptions.
/// </remarks>
public sealed unsafe class CombatTracker : IDisposable {
    private const uint ActorControlDeath = 6;
    private const uint ActorControlDotHot = 23;
    private const int MaxTargets = 32;
    private const int MaxQueued = 250_000;

    private static readonly TimeSpan StatusPollInterval = TimeSpan.FromMilliseconds(100);
    private static readonly TimeSpan PartyRefreshInterval = TimeSpan.FromSeconds(1);
    private static readonly TimeSpan StatsPollInterval = TimeSpan.FromSeconds(1);
    private static readonly TimeSpan ErrorLogInterval = TimeSpan.FromSeconds(10);

    private readonly IGameInteropProvider interop;
    private readonly IFramework framework;
    private readonly IObjectTable objectTable;
    private readonly IClientState clientState;
    private readonly ICondition condition;
    private readonly IDutyState dutyState;
    private readonly IDataManager data;
    private readonly IPluginLog log;

    private readonly ConcurrentQueue<CombatEvent> queue = new();
    private readonly ActorRegistry actors;
    private readonly StatusWatcher statuses;
    private readonly ConcurrentDictionary<uint, uint> categoryCache = new();
    private readonly Dictionary<string, DateTime> lastErrorLog = [];
    private readonly List<CombatEvent> managerOutput = [];

    private Hook<ActionEffectHandler.Delegates.Receive>? receiveHook;
    private Hook<PacketDispatcher.Delegates.HandleActorControlPacket>? actorControlHook;

    private long sequence;
    private long dropped;
    private bool enabled;
    private bool disposed;
    private bool hooked;
    private bool? lastInCombat;
    private DateTime nextStatusPoll, nextPartyRefresh, nextStatsPoll;
    private volatile bool zoneIsPvP; // the current zone is a PvP match (teams are recorded)
    private PlayerStatsChanged? lastStats;

    public CombatTracker(
        IGameInteropProvider interop,
        IFramework framework,
        IObjectTable objectTable,
        IPartyList partyList,
        IClientState clientState,
        ICondition condition,
        IDutyState dutyState,
        IDataManager data,
        IPluginLog log) {
        this.interop = interop;
        this.framework = framework;
        this.objectTable = objectTable;
        this.clientState = clientState;
        this.condition = condition;
        this.dutyState = dutyState;
        this.data = data;
        this.log = log;

        actors = new ActorRegistry(objectTable, partyList, framework, Enqueue, NextSequence, () => zoneIsPvP);
        statuses = new StatusWatcher(objectTable, actors, Enqueue, NextSequence);
        Encounters = new EncounterManager(NextSequence);
        Encounters.Emitted += OnEncounterEvent;
    }

    private Action<uint, nint, nint>? actionEffectSeen;
    private Action<uint, uint, uint, uint, uint, uint>? actorControlSeen;

    /// <summary>Every action result as it arrives, before the game applies it: caster, Header*, GameObjectId* targets. On the game thread.</summary>
    internal event Action<uint, nint, nint>? ActionEffectSeen {
        add { actionEffectSeen += value; UpdateHooks(); }
        remove { actionEffectSeen -= value; UpdateHooks(); }
    }

    /// <summary>Every actor control as it arrives: actor, category, first four arguments. On the game thread.</summary>
    internal event Action<uint, uint, uint, uint, uint, uint>? ActorControlSeen {
        add { actorControlSeen += value; UpdateHooks(); }
        remove { actorControlSeen -= value; UpdateHooks(); }
    }

    private Action<uint, ControlData>? controlReceived;

    /// <summary>The same with everything the log says about one. Not what a duty recording plays back.</summary>
    internal event Action<uint, ControlData>? ControlReceived {
        add { controlReceived += value; UpdateHooks(); }
        remove { controlReceived -= value; UpdateHooks(); }
    }

    /// <summary>Encounter split and per-player totals. Read it on the framework thread.</summary>
    public EncounterManager Encounters { get; }

    /// <summary>Every event, in order, on the framework thread (after the encounter manager saw it).</summary>
    public event Action<CombatEvent>? EventReceived;

    public bool IsEnabled => enabled;

    /// <summary>Whether the meter reads the game itself. Not while a log stands in for it, see <see cref="StandDown"/>.</summary>
    public bool Capturing { get; private set; } = true;

    /// <summary>Whether the fight that is going on, or was last, started from a log.</summary>
    public bool FightFromLog { get; private set; }

    /// <summary>How far this computer's clock is ahead of the one the events go by. A log has the game server's time.</summary>
    internal TimeSpan ClockAhead { get; set; }

    /// <summary>The time by the clock the events go by.</summary>
    public DateTime Now => DateTime.UtcNow - ClockAhead;

    public bool ActionEffectHooked => hooked && receiveHook?.IsEnabled == true;
    public bool ActorControlHooked => hooked && actorControlHook?.IsEnabled == true;

    /// <summary>In a PvP match right now, whatever the events say.</summary>
    internal bool InPvP => zoneIsPvP;

    /// <summary>Events dropped because the queue was full (should stay 0).</summary>
    public long DroppedEvents => Interlocked.Read(ref dropped);

    /// <summary>Last stats read from PlayerState, or null before the first read.</summary>
    public PlayerStatsChanged? LocalPlayerStats => lastStats;

    /// <summary>Creates and enables the hooks and subscribes to game events. Call on the framework thread.</summary>
    public void Enable() {
        ObjectDisposedException.ThrowIf(disposed, this);
        if (enabled) return;

        enabled = true;
        UpdateHooks();

        framework.Update += OnFrameworkUpdate;
        clientState.TerritoryChanged += OnTerritoryChanged;
        dutyState.DutyStarted += OnDutyStarted;
        dutyState.DutyWiped += OnDutyWiped;
        dutyState.DutyRecommenced += OnDutyRecommenced;
        dutyState.DutyCompleted += OnDutyCompleted;

        var zone = ZoneFor(clientState.TerritoryType);
        zoneIsPvP = zone.IsPvP;
        Encounters.SetZone(zone);
    }

    /// <summary>
    /// Stops reading the game, for a log that says what happens from now on (<see cref="Feed"/>). Not during a fight,
    /// or it would be counted by both. Framework thread.
    /// </summary>
    internal void StandDown(ZoneInfo zone) {
        Drain();
        Capturing = false;
        UpdateHooks();
        Encounters.SetZone(zone);
        nextStatsPoll = default;
    }

    /// <summary>
    /// Reads the game again. A fight the log has begun goes on as the same one, by the same clock, with only what
    /// happened in between missing. Framework thread, and nothing may <see cref="Feed"/> any more.
    /// </summary>
    internal void TakeOver() {
        Drain();
        Capturing = true;
        UpdateHooks();
        actors.Clear();
        statuses.Reset();
        lastInCombat = null;
        nextPartyRefresh = nextStatusPoll = nextStatsPoll = default;

        var zone = ZoneFor(clientState.TerritoryType);
        zoneIsPvP = zone.IsPvP;
        if (zone.TerritoryId != Encounters.TerritoryId) Encounters.EndCurrent(EncounterEndReason.ZoneChange, Now);
        if (!Encounters.IsActive) Encounters.SetZone(zone);
    }

    /// <summary>An event out of a log. Any thread.</summary>
    internal void Feed(CombatEvent e) => Enqueue(e);

    /// <summary>Disables and disposes the hooks, unsubscribes, and closes the running encounter. Call on the framework thread.</summary>
    public void Dispose() {
        if (disposed) return;
        disposed = true;

        if (enabled) {
            framework.Update -= OnFrameworkUpdate;
            clientState.TerritoryChanged -= OnTerritoryChanged;
            dutyState.DutyStarted -= OnDutyStarted;
            dutyState.DutyWiped -= OnDutyWiped;
            dutyState.DutyRecommenced -= OnDutyRecommenced;
            dutyState.DutyCompleted -= OnDutyCompleted;
        }

        receiveHook?.Disable();
        actorControlHook?.Disable();
        // Fields are not nulled: a detour that is mid-call still reaches OriginalDisposeSafe.
        receiveHook?.Dispose();
        actorControlHook?.Dispose();

        try {
            Encounters.EndCurrent(EncounterEndReason.Disposed, Now);
        } catch (Exception ex) {
            log.Error(ex, "[NativeMeter.Combat] Error closing the encounter on dispose");
        }
        Encounters.Emitted -= OnEncounterEvent;
        enabled = false;
    }

    /// <summary>Ends the running encounter now (e.g. a "reset" button).</summary>
    public void EndEncounter() => Encounters.EndCurrent(EncounterEndReason.Reset, Now);

    // ---------------------------------------------------------------- hooks

    /// <summary>The hooks are in while somebody needs them: the meter, or the callouts and the log while another log stands in for it.</summary>
    private void UpdateHooks() {
        var wanted = enabled && !disposed && (Capturing || actionEffectSeen is not null || actorControlSeen is not null || controlReceived is not null);
        if (wanted == hooked) return;
        hooked = wanted;
        if (wanted) {
            receiveHook = TryHook<ActionEffectHandler.Delegates.Receive>(
                "ActionEffectHandler.Receive", ActionEffectHandler.Addresses.Receive.Value, ReceiveDetour);
            actorControlHook = TryHook<PacketDispatcher.Delegates.HandleActorControlPacket>(
                "PacketDispatcher.HandleActorControlPacket", PacketDispatcher.Addresses.HandleActorControlPacket.Value, ActorControlDetour);
        } else if (!disposed) {
            // Not nulled, as in Dispose.
            receiveHook?.Dispose();
            actorControlHook?.Dispose();
        }
    }

    private Hook<T>? TryHook<T>(string name, nint address, T detour) where T : Delegate {
        try {
            if (address == 0) {
                log.Error($"[NativeMeter.Combat] {name}: address not resolved (signature not found); this capture is off.");
                return null;
            }
            var hook = interop.HookFromAddress(address, detour);
            hook.Enable();
            log.Information($"[NativeMeter.Combat] Hooked {name} at 0x{address:X}");
            return hook;
        } catch (Exception ex) {
            log.Error(ex, $"[NativeMeter.Combat] Failed to hook {name}; this capture is off.");
            return null;
        }
    }

    private void ReceiveDetour(
        uint casterEntityId, Character* casterPtr, Vector3* targetPos,
        ActionEffectHandler.Header* header, ActionEffectHandler.TargetEffects* effects, GameObjectId* targetEntityIds) {
        // Read everything before the game applies the result (statuses such as Reassembled are still on).
        try {
            if (Capturing) CaptureActionEffect(casterEntityId, casterPtr, header, effects, targetEntityIds);
        } catch (Exception ex) {
            LogThrottled("ActionEffect", ex);
        }
        try {
            if (header != null && targetEntityIds != null) actionEffectSeen?.Invoke(casterEntityId, (nint)header, (nint)targetEntityIds);
        } catch (Exception ex) {
            LogThrottled("ActionEffect listener", ex);
        }
        // OriginalDisposeSafe: still valid if Dispose raced this call (Original would throw into the game).
        receiveHook!.OriginalDisposeSafe(casterEntityId, casterPtr, targetPos, header, effects, targetEntityIds);
    }

    private void ActorControlDetour(
        uint entityId, uint category, uint arg1, uint arg2, uint arg3, uint arg4,
        uint arg5, uint arg6, uint arg7, uint arg8, GameObjectId targetId, bool isRecorded) {
        try {
            if (Capturing) CaptureActorControl(entityId, category, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8);
        } catch (Exception ex) {
            LogThrottled("ActorControl", ex);
        }
        try {
            actorControlSeen?.Invoke(entityId, category, arg1, arg2, arg3, arg4);
        } catch (Exception ex) {
            LogThrottled("ActorControl listener", ex);
        }
        actorControlHook!.OriginalDisposeSafe(entityId, category, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, targetId, isRecorded);
    }

    // ---------------------------------------------------------------- capture

    private void CaptureActionEffect(
        uint casterId, Character* casterPtr,
        ActionEffectHandler.Header* header, ActionEffectHandler.TargetEffects* effects, GameObjectId* targetIds) {
        if (header == null || effects == null || targetIds == null || !EntityIds.IsValid(casterId)) return;

        var now = Now;
        var caster = actors.Ensure(casterId, casterPtr != null ? (GameObject*)casterPtr : null);
        var ownerId = caster?.OwnerEntityId ?? casterId;
        if (ownerId != casterId) actors.Ensure(ownerId);

        var actionId = header->ActionId;
        var kind = (ActionKind)header->ActionType;
        var globalSeq = header->GlobalSequence;
        var count = Math.Min((int)header->NumTargets, MaxTargets);

        var sourceStatuses = StatusWatcher.Snapshot(StatusManagerOf(casterPtr));

        var targets = ImmutableArray.CreateBuilder<uint>(count);
        for (var t = 0; t < count; t++) targets.Add(targetIds[t].ObjectId);

        Enqueue(new ActionResolved(NextSequence(), now, casterId, ownerId, actionId, kind, globalSeq, targets.MoveToImmutable(), sourceStatuses));

        var category = kind == ActionKind.Action ? CategoryOf(actionId) : 0;
        var isWeaponskill = category == AutoHitTable.WeaponskillCategory;

        for (var t = 0; t < count; t++) {
            var targetId = targetIds[t].ObjectId;
            if (!EntityIds.IsValid(targetId)) continue;
            actors.Ensure(targetId);

            var targetChara = actors.BattleCharaOf(targetId);
            ImmutableArray<StatusSnapshot>? targetStatuses = null;
            var reflectNext = false;

            foreach (ref readonly var fx in effects[t].Effects) {
                var e = new RawEffect(fx.Type, fx.Param0, fx.Param1, fx.Param2, fx.Param3, fx.Param4, fx.Value);
                switch ((EffectType)e.Type) {
                    case EffectType.Nothing:
                        continue;

                    case EffectType.ReflectMarker:
                        reflectNext = true;
                        continue;

                    case EffectType.Damage or EffectType.BlockedDamage or EffectType.ParriedDamage or EffectType.InstantDeath: {
                        var recipient = EffectDecoding.LandsOnSource(e) ? casterId : targetId;
                        var flags = EffectDecoding.DamageFlags(e);
                        if (e.Type == (byte)EffectType.InstantDeath) flags |= HitFlags.InstantDeath;
                        if (reflectNext) flags |= HitFlags.Reflected;
                        if (category == AutoHitTable.LimitBreakCategory) flags |= HitFlags.LimitBreak;
                        reflectNext = false;
                        if (kind == ActionKind.Action) flags |= AutoHitTable.Resolve(actionId, isWeaponskill, flags, sourceStatuses);

                        targetStatuses ??= recipient == targetId
                            ? StatusWatcher.Snapshot(targetChara != null ? &targetChara->StatusManager : null)
                            : sourceStatuses;
                        Enqueue(new DamageDone(NextSequence(), now, casterId, ownerId, recipient, actionId, kind, globalSeq,
                            EffectDecoding.Amount(e), flags, EffectDecoding.BonusPercent(e), targetStatuses.Value));
                        break;
                    }

                    case EffectType.Heal: {
                        var recipient = EffectDecoding.LandsOnSource(e) ? casterId : targetId;
                        var chara = recipient == targetId ? targetChara : actors.BattleCharaOf(recipient);
                        uint hp = 0, maxHp = 0;
                        if (chara != null) {
                            hp = chara->Character.Health;
                            maxHp = chara->Character.MaxHealth;
                        }
                        Enqueue(new HealDone(NextSequence(), now, casterId, ownerId, recipient, actionId, kind, globalSeq,
                            EffectDecoding.Amount(e), EffectDecoding.IsCriticalHeal(e), hp, maxHp));
                        break;
                    }

                    case EffectType.Miss or EffectType.FullResist or EffectType.Invulnerable or EffectType.NoEffectText:
                        Enqueue(new DamageAvoided(NextSequence(), now, casterId, ownerId, targetId, actionId, kind, globalSeq, (AvoidKind)e.Type));
                        break;

                    case EffectType.StatusOnTarget or EffectType.StatusOnSource: {
                        var onCaster = e.Type == (byte)EffectType.StatusOnSource || EffectDecoding.LandsOnSource(e);
                        Enqueue(new StatusApplied(NextSequence(), now, casterId, ownerId, onCaster ? casterId : targetId,
                            actionId, globalSeq, e.Value, onCaster, e.Param0, e.Param1, e.Param2, e.Param3, e.Param4));
                        break;
                    }
                }
            }
        }
    }

    private void CaptureActorControl(uint entityId, uint category, uint arg1, uint arg2, uint arg3, uint arg4,
        uint arg5, uint arg6, uint arg7, uint arg8) {
        switch (category) {
            case ActorControlDotHot when arg2 is 3 or 4 && arg3 > 0: {
                // entityId = target, arg1 = status id (0 when aggregated), arg2 = 3 DoT / 4 HoT,
                // arg3 = amount, arg4 = source (often 0xE0000000).
                var now = Now;
                actors.Ensure(entityId);
                var owner = EntityIds.IsValid(arg4) ? actors.OwnerOf(arg4) : EntityIds.Invalid;
                var chara = actors.BattleCharaOf(entityId);
                var snapshot = StatusWatcher.Snapshot(chara != null ? &chara->StatusManager : null);
                Enqueue(new PeriodicTick(NextSequence(), now, entityId, arg4, owner, arg1, (PeriodicKind)arg2, arg3,
                    arg5, arg6, arg7, arg8, snapshot));
                break;
            }
            case ActorControlDeath: {
                actors.Ensure(entityId);
                if (EntityIds.IsValid(arg1)) actors.Ensure(arg1);
                Enqueue(new Death(NextSequence(), Now, entityId, arg1));
                break;
            }
        }
    }

    private StatusManager* StatusManagerOf(Character* chara) {
        if (chara == null) return null;
        var kind = ((GameObject*)chara)->ObjectKind;
        return kind is CsObjectKind.Pc or CsObjectKind.BattleNpc ? &((BattleChara*)chara)->StatusManager : null;
    }

    internal uint CategoryOf(uint actionId) {
        if (categoryCache.TryGetValue(actionId, out var cached)) return cached;
        var category = 0u;
        try {
            var sheet = data.GetExcelSheet<LuminaAction>();
            if (sheet.TryGetRow(actionId, out var row)) category = row.ActionCategory.RowId;
        } catch (Exception ex) {
            LogThrottled("ActionSheet", ex);
        }
        categoryCache[actionId] = category;
        return category;
    }

    // ---------------------------------------------------------------- framework thread

    private void OnFrameworkUpdate(IFramework fw) {
        try {
            // The fight that went by a log's clock is over.
            if (Capturing && !Encounters.IsActive) ClockAhead = default;
            var now = Now;
            if (clientState.IsLoggedIn) {
                if (Capturing) {
                    if (now >= nextPartyRefresh) {
                        nextPartyRefresh = now + PartyRefreshInterval;
                        actors.RefreshParty();
                    }
                    PollCombatState(now);
                    if (now >= nextStatusPoll) {
                        nextStatusPoll = now + StatusPollInterval;
                        statuses.Poll(now);
                    }
                }
                if (now >= nextStatsPoll) {
                    nextStatsPoll = now + StatsPollInterval;
                    PollPlayerStats(now);
                }
            }
            Drain();
            Encounters.Tick(now);
            FlushManagerOutput();
        } catch (Exception ex) {
            LogThrottled("FrameworkUpdate", ex);
        }
    }

    private void Drain() {
        while (queue.TryDequeue(out var e)) {
            Encounters.Process(e);
            FlushManagerOutput();
            Dispatch(e);
        }
    }

    private void OnEncounterEvent(CombatEvent e) {
        if (e is EncounterStarted) FightFromLog = !Capturing;
        managerOutput.Add(e);
    }

    private void FlushManagerOutput() {
        if (managerOutput.Count == 0) return;
        var pending = managerOutput.ToArray();
        managerOutput.Clear();
        foreach (var e in pending) Dispatch(e);
    }

    private void Dispatch(CombatEvent e) {
        var handlers = EventReceived;
        if (handlers is null) return;
        foreach (var d in handlers.GetInvocationList()) {
            try {
                ((Action<CombatEvent>)d)(e);
            } catch (Exception ex) {
                LogThrottled("Subscriber", ex);
            }
        }
    }

    private void PollCombatState(DateTime now) {
        var inCombat = condition[ConditionFlag.InCombat];
        if (!inCombat) {
            foreach (var id in actors.PartyIds) {
                if (objectTable.SearchByEntityId(id) is ICharacter c && (c.StatusFlags & StatusFlags.InCombat) != 0) {
                    inCombat = true;
                    break;
                }
            }
        }
        if (inCombat == lastInCombat) return;
        lastInCombat = inCombat;
        Enqueue(new CombatStateChanged(NextSequence(), now, inCombat));
    }

    private void PollPlayerStats(DateTime now) {
        var local = objectTable.LocalPlayer;
        var ps = PlayerState.Instance();
        if (local is null || ps == null || !ps->IsLoaded) return;

        var a = ps->Attributes.ToArray();
        int At(int baseParam) => baseParam < a.Length ? a[baseParam] : 0;
        var synced = ps->IsLevelSynced && ps->SyncedLevel > 0;
        var level = (byte)Math.Clamp(synced ? (int)ps->SyncedLevel : (int)ps->CurrentLevel, 0, 255);
        // PlayerState.Attributes is indexed by BaseParam row id (1 Str ... 27 Critical Hit ... 46 Spell Speed).
        int crit = At(27), dh = At(22), det = At(44);

        var stats = new PlayerStatsChanged(
            NextSequence(), now, local.EntityId, ps->CurrentClassJobId, level, synced,
            At(1), At(2), At(3), At(4), At(5), At(6),
            At(20), At(33), At(34),
            crit, dh, det, At(45), At(46), At(19),
            StatMath.CritRate(crit, level), StatMath.CritMultiplier(crit, level),
            StatMath.DirectHitRate(dh, level), StatMath.DeterminationMultiplier(det, level));

        if (lastStats is not null && SameStats(lastStats, stats)) return;
        lastStats = stats;
        if (!Capturing) return; // the engine still wants them; the events are the log's
        actors.Ensure(local.EntityId);
        Enqueue(stats);
    }

    private static bool SameStats(PlayerStatsChanged a, PlayerStatsChanged b) =>
        a with { Sequence = 0, TimeUtc = default } == b with { Sequence = 0, TimeUtc = default };

    // ---------------------------------------------------------------- game events

    private void OnTerritoryChanged(uint territoryId) {
        try {
            var zone = ZoneFor(territoryId);
            zoneIsPvP = zone.IsPvP;
            if (!Capturing) return;
            statuses.Reset();
            actors.Clear();
            Enqueue(new TerritoryChanged(NextSequence(), Now, zone.TerritoryId, zone.ContentFinderConditionId, zone.DutyName) { IsPvP = zone.IsPvP });
        } catch (Exception ex) {
            LogThrottled("TerritoryChanged", ex);
        }
    }

    private void OnDutyStarted(IDutyStateEventArgs _) => OnDuty(DutySignal.Started);
    private void OnDutyWiped(IDutyStateEventArgs _) => OnDuty(DutySignal.Wiped);
    private void OnDutyRecommenced(IDutyStateEventArgs _) => OnDuty(DutySignal.Recommenced);
    private void OnDutyCompleted(IDutyStateEventArgs _) => OnDuty(DutySignal.Completed);

    private void OnDuty(DutySignal signal) {
        if (Capturing) Enqueue(new DutyStateChanged(NextSequence(), Now, signal));
    }

    private const uint WolvesDenTerritory = 250;

    /// <summary>Duty name from ContentFinderCondition when the territory is a duty, else the place name.</summary>
    internal ZoneInfo ZoneFor(uint territoryId) {
        try {
            if (data.GetExcelSheet<TerritoryType>().TryGetRow(territoryId, out var tt)) {
                var cfcId = tt.ContentFinderCondition.RowId;
                string name = string.Empty;
                if (cfcId != 0 && tt.ContentFinderCondition.ValueNullable is { } cfc) name = cfc.Name.ExtractText();
                if (name.Length == 0 && tt.PlaceName.ValueNullable is { } place) name = place.Name.ExtractText();
                if (name.Length > 0) name = char.ToUpperInvariant(name[0]) + name[1..];
                // PvP match zones; the Wolves' Den (250) is a lobby with no match to end.
                return new ZoneInfo(territoryId, cfcId, name, tt.IsPvpZone && territoryId != WolvesDenTerritory);
            }
        } catch (Exception ex) {
            LogThrottled("ZoneFor", ex);
        }
        return new ZoneInfo(territoryId, 0, string.Empty);
    }

    // ---------------------------------------------------------------- plumbing

    internal long NextSequence() => Interlocked.Increment(ref sequence);

    private void Enqueue(CombatEvent e) {
        if (queue.Count >= MaxQueued) {
            Interlocked.Increment(ref dropped);
            return;
        }
        queue.Enqueue(e);
    }

    private void LogThrottled(string site, Exception ex) {
        var now = DateTime.UtcNow;
        lock (lastErrorLog) {
            if (lastErrorLog.TryGetValue(site, out var last) && now - last < ErrorLogInterval) return;
            lastErrorLog[site] = now;
        }
        log.Error(ex, $"[NativeMeter.Combat] Error in {site} (further errors from here are throttled for {ErrorLogInterval.TotalSeconds:0}s)");
    }
}
