#if PFP_RATINGS
using System;
using Dalamud.Game.Gui.ContextMenu;
using Dalamud.Plugin.Services;

namespace PfPresets
{
    /// <summary>A profile from the game's own menus: chat, party list, friend list, Party Finder, or somebody standing there.</summary>
    internal sealed class ProfileMenu : IDisposable
    {
        private readonly IContextMenu menus;
        private readonly Func<bool> wanted;
        private readonly Action<string, string> show;

        public ProfileMenu(IContextMenu menus, Func<bool> wanted, Action<string, string> show)
        {
            (this.menus, this.wanted, this.show) = (menus, wanted, show);
            menus.OnMenuOpened += Opened;
        }

        private void Opened(IMenuOpenedArgs args)
        {
            // Only a player has a home world.
            if (!wanted() || args.Target is not MenuTargetDefault { TargetName: { Length: > 0 } name } target || target.TargetHomeWorld.RowId is 0 or ushort.MaxValue
                || target.TargetHomeWorld.ValueNullable?.Name.ExtractText() is not { Length: > 0 } world)
                return;
            args.AddMenuItem(new MenuItem { Name = "PF Analysis profile", PrefixChar = 'P', OnClicked = _ => show(name, world) });
        }

        public void Dispose() => menus.OnMenuOpened -= Opened;
    }
}
#endif
