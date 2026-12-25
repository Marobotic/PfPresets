using System;

namespace PfPresets.Clipping
{
    internal static class Modules
    {
        private sealed class ModuleInfo(Module module)
        {
            public readonly Module module = module;
            public bool isEnabled = false;
        }

        public static readonly AnimationLock AnimationLock = new();

        // Listed by hand. The original asked its own assembly for every Module in it, and in here
        // that assembly is the whole of PF Analysis.
        private static readonly ModuleInfo[] modules =
        {
            new(AnimationLock),
            new(new Stats()),
            new(new StatusPrediction()),
        };

        /// <summary>Brings every module in line with its setting. Safe to call every frame.</summary>
        public static void CheckModules()
        {
            foreach (var info in modules)
            {
                var module = info.module;
                if (module.IsEnabled == info.isEnabled) continue;

                // Before the call, so one that throws is not tried again on every frame - only when
                // it is next switched, or on the next load.
                info.isEnabled = module.IsEnabled;

                try
                {
                    if (info.isEnabled)
                        module.Enable();
                    else
                        module.Disable();

                    DalamudApi.LogInfo($"{(info.isEnabled ? "Enabled" : "Disabled")} module: {module.GetType().Name}");
                }
                catch (Exception e)
                {
                    DalamudApi.LogError($"Failed switching module: {module.GetType().Name}\n{e}");
                    ExtremeClipping.Notify("Extreme Clipping could not start. The reason is in /xllog.");
                }
            }
        }

        public static void Dispose()
        {
            foreach (var info in modules)
            {
                if (info.isEnabled)
                    info.module.Disable();
            }
        }
    }
}
