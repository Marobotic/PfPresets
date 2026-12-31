using Dalamud.Plugin;
using Dalamud.Plugin.Services;
using PfPresets;
using Xunit;

namespace NativeMeter.Rdps.Tests {
    /// <summary>When PF Analysis starts its meter, and when it leaves it alone.</summary>
    public sealed class MeterHostTests {
        private readonly IDalamudPluginInterface dalamud = new();
        private readonly PfPresets.Configuration config = new();
        private readonly IFramework framework = new();
        private readonly IChatGui chat = new();
        private bool loggedIn;
        private readonly MeterHost host;

        public MeterHostTests() => host = new(dalamud, config, framework, dalamud.Commands, chat, new(), () => loggedIn);

        private static void Broken(MeterModule meter) => throw new InvalidOperationException("broken by a game patch");

        /// <summary>The host works on its own threads, and nothing tells when it has decided to do nothing.</summary>
        private async Task StartsStayAt(int expected) {
            for (int i = 0; i < 100 && dalamud.Starts < expected; i++) await Task.Delay(50);
            await Task.Delay(100);
            Assert.Equal(expected, dalamud.Starts);
        }

        /// <summary>It counts a start before the start is through, and stops on another thread too.</summary>
        private static async Task Until(Func<bool> there) {
            for (int i = 0; i < 100 && !there(); i++) await Task.Delay(50);
            Assert.True(there());
        }

        [Fact]
        public async Task AfterAFailedStartOnlyTheSwitchOrTheOldPluginLeavingTriesAgain() {
            dalamud.Starting = Broken;
            host.Start();
            for (int i = 0; i < 5; i++) dalamud.Report(PluginListInvalidationKind.Loaded, "SomeOtherPlugin");
            await StartsStayAt(1);
            Assert.StartsWith("The meter could not start.", host.Problem);

            host.Apply(); // the switch
            await StartsStayAt(2);
            dalamud.Report(PluginListInvalidationKind.Unloaded, "SomeOtherPlugin");
            await StartsStayAt(2);

            dalamud.Starting = _ => { };
            dalamud.Report(PluginListInvalidationKind.Unloaded, "NativeMeter");
            await StartsStayAt(3);
            Assert.True(host.Running);
            Assert.Empty(host.Problem);
        }

        [Fact]
        public async Task AnOldPluginThatLeftBeforeTheStartFailedIsNoReasonToTryAgain() {
            dalamud.Starting = Broken;
            dalamud.OldPluginLoaded = true;
            host.Start();
            await StartsStayAt(1);
            Assert.False(dalamud.OldPluginLoaded);
        }

        [Fact]
        public async Task TheLineAboutTheOldPluginWaitsForTheLogin() {
            dalamud.OldPluginLoaded = true;
            host.Start();
            await StartsStayAt(1);
            framework.Frame();
            Assert.Empty(chat.Lines);

            loggedIn = true;
            framework.Frame();
            framework.Frame();
            Assert.Single(chat.Lines);
        }

        [Fact]
        public async Task AMeterThatCannotReadDamageRunsAndSaysSo() {
            dalamud.Starting = meter => meter.ReadsDamage = false;
            host.Start();
            await StartsStayAt(1);
            Assert.True(host.Running);
            Assert.StartsWith("The meter can't read any damage", host.Problem);
        }

        [Fact]
        public async Task TheSettingsAboutLogsReachAMeterThatRuns() {
            NativeMeter.Configuration? seen = null;
            dalamud.Starting = meter => seen = meter.Config;
            host.Start();
            await StartsStayAt(1);
            Assert.Equal((false, ""), (seen!.UseLog, seen.LogFolder));

            (config.MeterUseLog, config.MeterLogFolder) = (true, "D:\\logs");
            host.Apply();
            await StartsStayAt(1);
            Assert.Equal((true, "D:\\logs", false), (seen.UseLog, seen.LogFolder, seen.WriteLog));

            config.MeterChoice = MeterChoice.Native;
            host.Apply();
            await StartsStayAt(1);
            Assert.Equal((false, true), (seen.UseLog, seen.WriteLog));
        }

        /// <summary>For ACT only there is nothing on screen, so the old plugin may stay; the grades are made all the same.</summary>
        [Fact]
        public async Task WithActOnlyTheGradesRunOutOfSight() {
            NativeMeter.Configuration? seen = null;
            dalamud.Starting = meter => seen = meter.Config;
            dalamud.OldPluginLoaded = true;
            config.MeterChoice = MeterChoice.Act;
            host.Start();
            await StartsStayAt(1);
            Assert.Equal((false, true, false, true), (seen!.OnScreen, seen.UseLog, seen.WriteLog, seen.Analyse));
            await Until(() => host.Running && !host.OnScreen && dalamud.OldPluginLoaded);

            // Its window and the rest are made when it starts.
            config.MeterChoice = MeterChoice.Both;
            host.Apply();
            await StartsStayAt(2);
            await Until(() => host.OnScreen && !dalamud.OldPluginLoaded && !seen!.WriteLog);

            (config.MeterChoice, config.BattleHistory) = (MeterChoice.Act, false);
            host.Apply();
            await StartsStayAt(2);
            await Until(() => !host.Running);
        }

        [Fact]
        public void OnlyNativeMeterOnlyWritesALog() {
            foreach (var history in (bool[])[true, false])
                foreach (var numbers in (bool[])[true, false]) {
                    Assert.False(MeterPlan.Of(MeterChoice.Act, history, numbers).WriteLog);
                    Assert.False(MeterPlan.Of(MeterChoice.Both, history, numbers).WriteLog);
                    Assert.True(MeterPlan.Of(MeterChoice.Native, history, numbers).WriteLog);
                    foreach (var choice in Enum.GetValues<MeterChoice>()) Assert.Equal(history, MeterPlan.Of(choice, history, numbers).Grades);
                }
        }

        [Fact]
        public async Task AMeterThatFailsToStopDoesNotFailTheUnload() {
            dalamud.Starting = meter => meter.StopFails = true;
            host.Start();
            await StartsStayAt(1);
            await host.DisposeAsync();
            Assert.False(host.Running);
        }
    }
}

// Stand-ins for Dalamud, for PF Analysis' settings and for the meter, with only what the host uses.
namespace Dalamud.Plugin {
    public enum PluginListInvalidationKind { Loaded, Unloaded }

    public sealed record IActivePluginsChangedEventArgs(PluginListInvalidationKind Kind, string[] AffectedInternalNames);

    public sealed class IDalamudPluginInterface {
        public Action<NativeMeter.MeterModule> Starting = _ => { };
        public bool OldPluginLoaded;
        public int Starts;
        public ICommandManager Commands { get; } = new();
        public FileInfo ConfigFile { get; } = new("PfPresets.json");
        public event Action<IActivePluginsChangedEventArgs>? ActivePluginsChanged;

        public IDalamudPluginInterface() => Commands.Typed = command => {
            Assert.Equal("/xldisableplugin NativeMeter", command);
            OldPluginLoaded = false;
            Report(PluginListInvalidationKind.Unloaded, "NativeMeter");
        };

        public IEnumerable<(string InternalName, bool IsLoaded)> InstalledPlugins => [("NativeMeter", OldPluginLoaded)];
        public string GetPluginConfigDirectory() => throw new NotSupportedException("no import in these tests");
        public void Report(PluginListInvalidationKind kind, string plugin) => ActivePluginsChanged?.Invoke(new(kind, [plugin]));

        public Task InjectAsync(NativeMeter.MeterModule meter) {
            Interlocked.Increment(ref Starts);
            Starting(meter);
            return Task.CompletedTask;
        }
    }
}

namespace Dalamud.Plugin.Services {
    public sealed class IFramework {
        public event Action<IFramework>? Update;
        public void Frame() => Update?.Invoke(this);

        public Task RunOnFrameworkThread(Action action) {
            action();
            return Task.CompletedTask;
        }
    }

    public sealed class ICommandManager {
        public Action<string> Typed = _ => { };
        public void ProcessCommand(string command) => Typed(command);
    }

    public sealed class IChatGui {
        public List<string> Lines { get; } = [];
        public void Print(string line) => Lines.Add(line);
    }

    public sealed class IPluginLog {
        public void Information(string message) { }
        public void Warning(Exception exception, string message) { }
        public void Error(Exception exception, string message) { }
    }
}

namespace PfPresets {
    public sealed class Configuration {
        public bool MeterImported = true;
        public string MeterHotkey = "", MeterLogFolder = "";
        public bool MeterUseLog, BattleHistory = true;
        public MeterChoice MeterChoice = MeterChoice.Both;
        public void Save() { }
    }
}

namespace NativeMeter.Logs {
    public sealed class ActLogs;

    public sealed class FfLogs(Func<string> logFolder, string pluginConfigs, string ownFolder, IPluginLog log) : IAsyncDisposable {
        public Func<bool> CanWriteLog { get; init; } = () => false;
        public object[] Given => [logFolder, pluginConfigs, ownFolder, log];
        public ValueTask DisposeAsync() => ValueTask.CompletedTask;
    }
}

namespace NativeMeter {
    public sealed class MeterModule(Configuration config) : IAsyncDisposable {
        public const string WindowName = "PfPresetsBattleRecord";
        public bool ReadsDamage = true, StopFails;
        public Callouts.ITriggerSettings? Triggers => null;
        public bool IsWindowOpen => false;
        public string Hotkey => config.ToggleHotkey;
        public Configuration Config => config;
        public Logs.ActLogs? Logs => null;
        public string? OwnLogProblem => null;
        public Data.HistoryStore? History => null;
        public Analysis.ReportStore? Reports => null;
        public Analysis.OldPulls? OldPulls => null;
        public Analysis.PullReport? ReportOf(Analysis.OtherPull pull, uint territory, DateTime at) => null;
        public void ShowBattle(string id) { }
        public (Data.MeterSnapshot Snapshot, bool Show) Now => (Data.MeterSnapshot.Empty, false);
        public Task LoadAsync() => Task.CompletedTask;
        public void AddCommands() { }
        public void ToggleWindow() { }
        public bool CaptureHotkey() => true;
        public ValueTask DisposeAsync() => StopFails ? throw new InvalidOperationException("cannot stop") : ValueTask.CompletedTask;
    }
}
