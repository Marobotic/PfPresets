using System;
using System.Linq;
using Dalamud.Hooking;
using Dalamud.Plugin;
using Dalamud.Plugin.Services;
using FFXIVClientStructs.FFXIV.Client.Game;
using FFXIVClientStructs.FFXIV.Client.Game.Control;

namespace PfPresets
{
    /// <summary>
    /// Sends Warrior's Holmgang to the player, whatever is targeted.
    ///
    /// On an enemy it needs that enemy in range and ends when the enemy dies. On yourself it has neither
    /// limit, and the game allows it - this is what a &lt;me&gt; macro does, without the macro.
    ///
    /// Off, nothing of it is in the game: the hook is only there while the setting is on.
    /// </summary>
    internal sealed unsafe class HolmgangOnSelf : IDisposable
    {
        private const uint Holmgang = 43;

        /// <summary>The separate plugin that does the same. The setting replaces it.</summary>
        private const string Standalone = "BigDickWarrior";

        private readonly IDalamudPluginInterface pluginInterface;
        private readonly ICommandManager commandManager;
        private readonly IChatGui chatGui;
        private readonly IGameInteropProvider interop;
        private readonly IPluginLog log;
        private readonly Func<bool> enabled;

        private Hook<ActionManager.Delegates.UseAction>? useAction;
        private bool failed;
        private bool askedStandaloneOff;
        private long nextLook;

        public HolmgangOnSelf(IDalamudPluginInterface pluginInterface, ICommandManager commandManager, IChatGui chatGui,
            IGameInteropProvider interop, IPluginLog log, Func<bool> enabled)
        {
            this.pluginInterface = pluginInterface;
            this.commandManager = commandManager;
            this.chatGui = chatGui;
            this.interop = interop;
            this.log = log;
            this.enabled = enabled;
        }

        /// <summary>Once a frame, on the framework thread: follows the setting.</summary>
        public void Tick()
        {
            if (!enabled())
            {
                useAction?.Dispose();
                useAction = null;
                failed = false;
                askedStandaloneOff = false;
                nextLook = 0;
                return;
            }

            if (useAction == null && !failed)
            {
                try
                {
                    useAction = interop.HookFromAddress<ActionManager.Delegates.UseAction>(
                        (nint)ActionManager.MemberFunctionPointers.UseAction, OnUseAction);
                    useAction.Enable();
                }
                catch (Exception ex)
                {
                    // Once, not every frame: a game update that moved the function would fail each time.
                    failed = true;
                    log.Error(ex, "Holmgang on yourself could not start.");
                }
            }

            if (useAction != null)
                TurnStandaloneOff();
        }

        /// <summary>With the command a player would type, as for the other plugins PF Analysis replaces. Asked once
        /// each time it is found running, so a refusal is not repeated every second.</summary>
        private void TurnStandaloneOff()
        {
            long now = Environment.TickCount64;
            if (now < nextLook)
                return;
            nextLook = now + 1000;

            bool loaded = pluginInterface.InstalledPlugins.Any(p => p.IsLoaded && p.InternalName == Standalone);
            if (loaded && !askedStandaloneOff)
            {
                commandManager.ProcessCommand($"/xldisableplugin {Standalone}");
                chatGui.Print($"Holmgang on yourself is on in PF Analysis, so the separate {Standalone} plugin gets turned off.",
                    "PF Analysis");
            }
            askedStandaloneOff = loaded;
        }

        /// <summary>Hotbar, keybind, macro and queued presses all come through here, before the game checks range.</summary>
        private bool OnUseAction(ActionManager* self, ActionType type, uint id, ulong target, uint extra,
            ActionManager.UseActionMode mode, uint comboRoute, bool* areaTargeted)
        {
            if (type == ActionType.Action && id == Holmgang)
            {
                var me = Control.GetLocalPlayer();
                if (me != null)
                    target = me->GetGameObjectId();
            }

            return useAction!.Original(self, type, id, target, extra, mode, comboRoute, areaTargeted);
        }

        public void Dispose() => useAction?.Dispose();
    }
}
