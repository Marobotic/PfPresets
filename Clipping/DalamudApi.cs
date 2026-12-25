using Dalamud.IoC;
using Dalamud.Plugin.Services;

namespace PfPresets.Clipping
{
    /// <summary>The services the ported modules use, under the name they already know.</summary>
    internal sealed class DalamudApi
    {
        [PluginService] public static IChatGui ChatGui { get; private set; } = null!;
        [PluginService] public static ICommandManager CommandManager { get; private set; } = null!;
        [PluginService] public static ICondition Condition { get; private set; } = null!;
        [PluginService] public static IFramework Framework { get; private set; } = null!;
        [PluginService] public static IGameInteropProvider GameInteropProvider { get; private set; } = null!;
        [PluginService] public static IObjectTable ObjectTable { get; private set; } = null!;
        [PluginService] public static IPluginLog PluginLog { get; private set; } = null!;

        public static void LogDebug(string message) => PluginLog.Debug($"[Clipping] {message}");
        public static void LogInfo(string message) => PluginLog.Information($"[Clipping] {message}");
        public static void LogError(string message) => PluginLog.Error($"[Clipping] {message}");
    }
}
