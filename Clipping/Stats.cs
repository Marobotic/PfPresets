#nullable disable
using System;
using Dalamud.Game.ClientState.Conditions;
using Dalamud.Bindings.ImGui;

namespace PfPresets.Clipping
{
    public partial class ClippingSettings
    {
        public bool EnableEncounterStats = false;
        public bool EnableEncounterStatsLogging = false;
    }

    internal class Stats : Module
    {
        // Part of what the one switch turns off.
        public override bool IsEnabled => ExtremeClipping.Config.EnableAnimLockComp && ExtremeClipping.Config.EnableEncounterStats;

        private DateTime begunEncounter = DateTime.MinValue;
        private ushort lastDetectedClip = 0;
        private float currentWastedGCD = 0;
        private float encounterTotalClip = 0;
        private float encounterTotalWaste = 0;

        private void BeginEncounter()
        {
            begunEncounter = DateTime.Now;
            encounterTotalClip = 0;
            encounterTotalWaste = 0;
            currentWastedGCD = 0;
        }

        private void EndEncounter()
        {
            var span = DateTime.Now - begunEncounter;
            var formattedTime = $"{Math.Floor(span.TotalMinutes):00}:{span.Seconds:00}";
            ExtremeClipping.PrintLog($"[{formattedTime}] Encounter stats: {encounterTotalClip:0.00} seconds of clipping, {encounterTotalWaste:0.00} seconds of wasted GCD.");
            begunEncounter = DateTime.MinValue;
        }

        private unsafe void DetectClipping()
        {
            var animationLock = Game.actionManager->AnimationLock;
            if (lastDetectedClip == Game.actionManager->LastUsedActionSequence || Game.actionManager->Cooldowns[Game.GCDRecastGroup].IsActive || animationLock <= 0) return;

            if (animationLock != 0.1f) // TODO need better way of detecting cast tax, IsCasting is not reliable here, additionally, this will detect LB
            {
                encounterTotalClip += animationLock;
                if (ExtremeClipping.Config.EnableEncounterStatsLogging)
                    ExtremeClipping.PrintLog($"GCD Clip: {ExtremeClipping.F2MS(animationLock)} ms");
            }

            lastDetectedClip = Game.actionManager->LastUsedActionSequence;
        }

        private unsafe void DetectWastedGCD()
        {
            if (!Game.actionManager->Cooldowns[Game.GCDRecastGroup].IsActive && !Game.actionManager->ActionQueued)
            {
                if (Game.actionManager->AnimationLock > 0) return;
                currentWastedGCD += ImGui.GetIO().DeltaTime;
            }
            else if (currentWastedGCD > 0)
            {
                encounterTotalWaste += currentWastedGCD;
                if (ExtremeClipping.Config.EnableEncounterStatsLogging)
                    ExtremeClipping.PrintLog($"Wasted GCD: {ExtremeClipping.F2MS(currentWastedGCD)} ms");
                currentWastedGCD = 0;
            }
        }

        private void Update()
        {
            if (DalamudApi.Condition[ConditionFlag.InCombat])
            {
                if (begunEncounter == DateTime.MinValue)
                    BeginEncounter();

                DetectClipping();
                DetectWastedGCD();
            }
            else if (begunEncounter != DateTime.MinValue)
            {
                EndEncounter();
            }
        }

        public override void Enable() => Game.OnUpdate += Update;
        public override void Disable() => Game.OnUpdate -= Update;
    }
}
