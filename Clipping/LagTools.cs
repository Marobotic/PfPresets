using System;
using System.Diagnostics;
using System.IO;
using System.Linq;
using Dalamud.Plugin;

namespace PfPresets.Clipping
{
    /// <summary>
    /// Whether the player has something else that shortens the animation lock. Asked by the onboarding, which only then has a
    /// question about it.
    /// </summary>
    internal static class LagTools
    {
        public const string NoClippy = "NoClippy";

        /// <summary>Installed, on or off.</summary>
        public static bool HasNoClippy(IDalamudPluginInterface plugins) => plugins.InstalledPlugins.Any(p => p.InternalName == NoClippy);

        public static bool IsNoClippyOn(IDalamudPluginInterface plugins) => plugins.InstalledPlugins.Any(p => p.InternalName == NoClippy && p.IsLoaded);

        /// <summary>
        /// XivAlexander is no plugin (github.com/Soreepeong/XivAlexander). It is a DLL of its own name inside the game, brought there by its
        /// loader or by a copy of that which lies beside the game under one of three names Windows looks for. Takes a moment: not on
        /// the framework thread.
        /// </summary>
        public static bool HasXivAlexander()
        {
            try
            {
                using var game = Process.GetCurrentProcess();
                foreach (ProcessModule module in game.Modules)
                    using (module)
                        if (IsIts(module.ModuleName))
                            return true;

                if (Path.GetDirectoryName(game.MainModule?.FileName) is { } folder)
                    foreach (string name in new[] { "d3d11.dll", "dxgi.dll", "dinput8.dll" })
                        if (Path.Combine(folder, name) is var file && File.Exists(file) && FileVersionInfo.GetVersionInfo(file) is var about
                            && (IsIts(about.ProductName) || IsIts(about.OriginalFilename) || IsIts(about.InternalName) || IsIts(about.FileDescription)))
                            return true;
            }
            catch (Exception e)
            {
                // Then there is no question about it. That is what most people get.
                DalamudApi.LogDebug($"Could not look for XivAlexander: {e.Message}");
            }
            return false;
        }

        private static bool IsIts(string? name) => name?.Contains("XivAlexander", StringComparison.OrdinalIgnoreCase) == true;
    }
}
