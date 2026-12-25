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
                if (info.module.IsEnabled == info.isEnabled) continue;

                // Before the call: one that fails halfway through still has something to take back.
                info.isEnabled = info.module.IsEnabled;

                if (info.isEnabled)
                    info.module.Enable();
                else
                    info.module.Disable();

                DalamudApi.LogInfo($"{(info.isEnabled ? "Enabled" : "Disabled")} module: {info.module.GetType().Name}");
            }
        }

        public static void Dispose()
        {
            foreach (var info in modules)
            {
                if (!info.isEnabled) continue;

                info.isEnabled = false;
                info.module.Disable();
            }
        }
    }
}
