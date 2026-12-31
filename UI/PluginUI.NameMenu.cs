#if PFP_RATINGS
using System;
using System.Linq;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using NativeMeter.Analysis;

namespace PfPresets
{
    /// <summary>
    /// The menu of a player, wherever their name stands: right-click, and their profile is one press away. It is drawn in one
    /// place for all of them, also for names that aren't in a window of ours.
    /// </summary>
    public partial class PluginUI
    {
        private (string Name, string World)? nameMenu;
        private bool nameMenuOpens;

        /// <summary>Right after the item the name is on.</summary>
        /// <param name="world">Empty when it isn't known here: then it is looked for.</param>
        private void NameMenu(string name, string world = "")
        {
            if (ImGui.IsItemHovered() && ImGui.IsMouseReleased(ImGuiMouseButton.Right))
                AskNameMenu(name, world);
        }

        /// <summary>For a name that is only drawn, and no item of its own.</summary>
        private void NameMenu(string name, string world, Vector2 min, Vector2 max)
        {
            if (ImGui.IsWindowHovered() && ImGui.IsMouseHoveringRect(min, max) && ImGui.IsMouseReleased(ImGuiMouseButton.Right))
                AskNameMenu(name, world);
        }

        /// <summary>Opens the menu at the pointer.</summary>
        internal void AskNameMenu(string name, string world = "")
        {
            // Whoever has opted out is "Somebody" in a clear out of FFLogs, and the game's own helpers have no profile either.
            if (!config.CommunityEnabled || !name.Contains(' ') || name.StartsWith("Somebody", StringComparison.Ordinal))
                return;
            (nameMenu, nameMenuOpens) = ((name, world.Length > 0 ? world : WorldOf(name)), true);
        }

        /// <summary>The world of somebody the player has met. Empty when they haven't.</summary>
        private string WorldOf(string name)
        {
            if (LocalIdentity?.Invoke() is { } me && me.Name == name)
                return me.World;
            return Players?.All().Where(p => p.Name.Equals(name, StringComparison.OrdinalIgnoreCase)).OrderByDescending(p => p.LastSeenUtc).FirstOrDefault()?.World ?? string.Empty;
        }

        private static string WorldOf(PullReport? report, string name) => report?.Party.FirstOrDefault(m => m.Name == name)?.World ?? string.Empty;

        private void DrawNameMenu()
        {
            if (nameMenu is not { } about)
                return;
            ImGui.SetNextWindowPos(ImGui.GetMousePos(), ImGuiCond.Appearing);
            ImGui.SetNextWindowSize(Vector2.One);
            bool open = ImGui.Begin("##pfanamemenu", ImGuiWindowFlags.NoDecoration | ImGuiWindowFlags.NoBackground | ImGuiWindowFlags.NoInputs
                | ImGuiWindowFlags.NoSavedSettings | ImGuiWindowFlags.NoFocusOnAppearing | ImGuiWindowFlags.NoNav | ImGuiWindowFlags.NoMove);
            if (nameMenuOpens)
                ImGui.OpenPopup("##name");
            PushIosMenuStyle();
            if (open && ImGui.BeginPopup("##name"))
            {
                if (about.World.Length > 0)
                    DrawPlayerMenuItems(new CharacterIdentity(about.Name, about.World));
                else if (ImGui.Selectable("  Find profile"))
                    FindProfile(about.Name);
                ImGui.EndPopup();
            }
            else if (!nameMenuOpens)
                nameMenu = null;
            nameMenuOpens = false;
            PopIosMenuStyle();
            ImGui.End();
        }

        /// <summary>From outside of the plugin's window: the game's own menus.</summary>
        internal void ShowProfile(string name, string world)
        {
            isMainWindowVisible = true;
            OpenProfile(new CharacterIdentity(name, world));
        }

        /// <summary>The search with their name in it: the world is all that is missing.</summary>
        private void FindProfile(string name)
        {
            isMainWindowVisible = true;
            if (activeTab != MainTab.Ratings)
                profileReturnTab = activeTab;
            (activeTab, ratingSearchTarget, ratingSearchInput) = (MainTab.Ratings, null, $"{name}@");
        }
    }
}
#endif
