#nullable disable
using System;
using System.Numerics;
using Dalamud.Hooking;
using FFXIVClientStructs.FFXIV.Application.Network;
using FFXIVClientStructs.FFXIV.Client.Game;
using FFXIVClientStructs.FFXIV.Client.Game.Character;
using FFXIVClientStructs.FFXIV.Client.Game.Network;
using FFXIVClientStructs.FFXIV.Client.Game.Object;
using FFXIVClientStructs.FFXIV.Client.Network;

namespace PfPresets.Clipping
{
    internal static unsafe class Game
    {
        // Every offset and address in here is FFXIVClientStructs' own, so they move with Dalamud when
        // a patch moves them. The original carried a private copy of this struct and two signatures;
        // a copy that has gone stale writes the lock over something else.
        public static ActionManager* actionManager => ActionManager.Instance();

        /// <summary>The cooldown group every global cooldown shares.</summary>
        public const int GCDRecastGroup = 57;

        public const float DefaultClientAnimationLock = 0.5f;

        public delegate void UseActionLocationEventDelegate(nint actionManager, uint actionType, uint actionID, ulong targetedActorID, nint vectorLocation, uint param, byte ret);
        public static event UseActionLocationEventDelegate OnUseActionLocation;
        private static Hook<ActionManager.Delegates.UseActionLocation> UseActionLocationHook;
        private static bool UseActionLocationDetour(ActionManager* actionManager, ActionType actionType, uint actionID, ulong targetedActorID, Vector3* vectorLocation, uint param, byte c)
        {
            var ret = UseActionLocationHook.Original(actionManager, actionType, actionID, targetedActorID, vectorLocation, param, c);
            OnUseActionLocation?.Invoke((nint)actionManager, (uint)actionType, actionID, targetedActorID, (nint)vectorLocation, param, (byte)(ret ? 1 : 0));
            return ret;
        }

        private static bool invokeCastInterrupt = false;
        public delegate void CastBeginDelegate(ulong objectID, nint packetData);
        public static event CastBeginDelegate OnCastBegin;
        private static Hook<PacketDispatcher.Delegates.HandleActorCastPacket> CastBeginHook;
        private static void CastBeginDetour(uint objectID, ActorCastPacket* packetData)
        {
            CastBeginHook.Original(objectID, packetData);
            if (objectID != DalamudApi.ObjectTable.LocalPlayer?.EntityId) return;
            OnCastBegin?.Invoke(objectID, (nint)packetData);
            invokeCastInterrupt = true;
        }

        // Seems to always be called twice?
        public delegate void CastInterruptDelegate(nint actionManager);
        public static event CastInterruptDelegate OnCastInterrupt;
        private static Hook<ActionManager.Delegates.OnCastCancelled> CastInterruptHook;
        private static void CastInterruptDetour(ActionManager* actionManager)
        {
            CastInterruptHook.Original(actionManager);
            if (!invokeCastInterrupt) return;
            OnCastInterrupt?.Invoke((nint)actionManager);
            invokeCastInterrupt = false;
        }

        public delegate void ReceiveActionEffectEventDelegate(uint casterEntityId, Character* casterPtr, Vector3* targetPos, ActionEffectHandler.Header* header, ActionEffectHandler.TargetEffects* effects, GameObjectId* targetEntityIds, float oldLock, float newLock);
        public static event ReceiveActionEffectEventDelegate OnReceiveActionEffect;
        private static Hook<ActionEffectHandler.Delegates.Receive> ReceiveActionEffectHook;

        private static void ReceiveActionEffectDetour(uint casterEntityId, Character* casterPtr, Vector3* targetPos, ActionEffectHandler.Header* header, ActionEffectHandler.TargetEffects* effects, GameObjectId* targetEntityIds)
        {
            var oldLock = actionManager->AnimationLock;
            ReceiveActionEffectHook.Original(casterEntityId, casterPtr, targetPos, header, effects, targetEntityIds);
            OnReceiveActionEffect?.Invoke(casterEntityId, casterPtr, targetPos, header, effects, targetEntityIds, oldLock, actionManager->AnimationLock);
        }

        private static Hook<ZoneClient.Delegates.SendPacket> SendPacketHook;

        public delegate void NetworkMessageEventDelegate();
        public static event NetworkMessageEventDelegate OnNetworkMessageDelegate;

        private static bool SendPacketDetour(ZoneClient* zoneClient, nint packet, uint a3, uint a4, bool a5)
        {
            OnNetworkMessageDelegate?.Invoke();
            return SendPacketHook.Original(zoneClient, packet, a3, a4, a5);
        }

        /// <summary>Puts the hooks in. Creating one already patches the function, so there is none to
        /// create until something needs them - see AnimationLock.Enable.</summary>
        public static void Initialize()
        {
            try
            {
                UseActionLocationHook = DalamudApi.GameInteropProvider.HookFromAddress<ActionManager.Delegates.UseActionLocation>((nint)ActionManager.MemberFunctionPointers.UseActionLocation, UseActionLocationDetour);
                CastBeginHook = DalamudApi.GameInteropProvider.HookFromAddress<PacketDispatcher.Delegates.HandleActorCastPacket>((nint)PacketDispatcher.MemberFunctionPointers.HandleActorCastPacket, CastBeginDetour);
                CastInterruptHook = DalamudApi.GameInteropProvider.HookFromAddress<ActionManager.Delegates.OnCastCancelled>((nint)ActionManager.MemberFunctionPointers.OnCastCancelled, CastInterruptDetour);
                ReceiveActionEffectHook = DalamudApi.GameInteropProvider.HookFromAddress<ActionEffectHandler.Delegates.Receive>((nint)ActionEffectHandler.MemberFunctionPointers.Receive, ReceiveActionEffectDetour);
                SendPacketHook = DalamudApi.GameInteropProvider.HookFromAddress<ZoneClient.Delegates.SendPacket>((nint)ZoneClient.MemberFunctionPointers.SendPacket, SendPacketDetour);

                UseActionLocationHook.Enable();
                CastBeginHook.Enable();
                CastInterruptHook.Enable();
                ReceiveActionEffectHook.Enable();
                SendPacketHook.Enable();
            }
            catch
            {
                // All or none: with only some of them in, the lock would be set and never corrected.
                Dispose();
                throw;
            }
        }

        public static event Action OnUpdate;
        public static void Update() => OnUpdate?.Invoke();

        /// <summary>Takes the hooks out. What the modules subscribed to stays theirs to undo, so
        /// Stats, which needs no hook, carries on.</summary>
        public static void Dispose()
        {
            UseActionLocationHook?.Dispose();
            CastBeginHook?.Dispose();
            CastInterruptHook?.Dispose();
            ReceiveActionEffectHook?.Dispose();
            SendPacketHook?.Dispose();
        }
    }
}
