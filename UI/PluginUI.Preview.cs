#if PFP_RATINGS
using System;
using NativeMeter.Logs;

namespace PfPresets
{
    /// <summary>
    /// The onboarding and Battle History as somebody sees them who has none of it yet, to look at them on a computer that has:
    /// "/pfpdebug onboarding" and "/pfpdebug archon" (Maro, 2026-12-31: "I wanna see this screen for people who don't have it").
    ///
    /// Nothing is installed, logged in to or switched, and the settings it does change on the way are put back at the end.
    /// </summary>
    public partial class PluginUI
    {
        /// <summary>An Archon that is only drawn. It gets a step further when its button is pressed, or its time is over.</summary>
        private sealed class ArchonPreview
        {
            private const double Installs = 7, Opens = 2, LogsIn = 6, Starts = 3;
            private const long Size = 203L << 20;

            private ArchonState state = ArchonState.NotInstalled;
            private DateTime since = DateTime.UtcNow;

            private void Go(ArchonState to) => (state, since) = (to, DateTime.UtcNow);
            private double Seconds => (DateTime.UtcNow - since).TotalSeconds;

            public ArchonState State
            {
                get
                {
                    if (state == ArchonState.Installing && Seconds > Installs) Go(ArchonState.LoggedOut);
                    else if (state == ArchonState.Opening && Seconds > Opens) Go(ArchonState.LoggingIn);
                    else if (state == ArchonState.LoggingIn && Seconds > LogsIn) Go(ArchonState.Starting);
                    else if (state == ArchonState.Starting && Seconds > Starts) Go(ArchonState.Active);
                    return state;
                }
            }

            public ArchonSetup Setup => State switch
            {
                ArchonState.NotInstalled => ArchonSetup.Install,
                ArchonState.Installing => ArchonSetup.Installing,
                ArchonState.LoggedOut => ArchonSetup.LogIn,
                ArchonState.Opening or ArchonState.LoggingIn => ArchonSetup.LoggingIn,
                _ => ArchonSetup.Ready,
            };

            public UploadJob? Job
            {
                get
                {
                    if (State != ArchonState.Installing)
                        return null;
                    double done = Math.Min(1, Seconds / (Installs - 1));
                    return new UploadJob(default, default, false, UploadStep.Installing, done, Bytes: (long)(Size * done), Total: Size, Speed: Size / (Installs - 1));
                }
            }

            public void Install() => Go(ArchonState.Installing);
            public void Stop() => Go(ArchonState.NotInstalled);
            public void LogIn() => Go(ArchonState.Opening);
            public void Focus() => since = DateTime.UtcNow;
        }

        private ArchonPreview? archonPreview;

        private ArchonState ArchonStateOf(FfLogs fflogs) => archonPreview?.State ?? fflogs.State;
        private ArchonSetup ArchonSetupOf(FfLogs fflogs) => archonPreview?.Setup ?? fflogs.Setup;
        private UploadJob? ArchonJobOf(FfLogs fflogs) => archonPreview != null ? archonPreview.Job : fflogs.Job;
        /// <summary>Whether there are upload buttons.</summary>
        private bool ArchonTakes(FfLogs fflogs) => ArchonStateOf(fflogs) == ArchonState.Active;

        private void PressInstall(FfLogs fflogs)
        {
            if (archonPreview is { } preview)
                preview.Install();
            else
                fflogs.Install();
        }

        private void PressLogIn(FfLogs fflogs)
        {
            if (archonPreview is { } preview)
                preview.LogIn();
            else
                fflogs.LogIn();
        }

        private void PressFocus(FfLogs fflogs)
        {
            if (archonPreview is { } preview)
                preview.Focus();
            else
                fflogs.FocusApp();
        }

        private void PressStop(FfLogs fflogs, UploadJob job)
        {
            if (archonPreview is { } preview)
                preview.Stop();
            else
                fflogs.Cancel(job);
        }

        /// <summary>What the run may write, as it was before. The meter and the lock are never touched: see <see cref="OnbMeterNow"/>.</summary>
        private sealed record PreviewKept(DeviceLayout Device, string Accent, bool Announce, bool ClickThrough, int AnnounceFont, bool BattleHistory, int Seen);
        private PreviewKept? onbPreview;
        private MeterChoice onbPreviewMeter;
        private bool onbPreviewClip;

        /// <summary>What was pretended to be found: see <see cref="LagTools"/>.</summary>
        private (bool NoClippy, bool Alexander) onbPreviewTools;

#if PFP_DEBUG
        /// <summary>The whole run, as for a new player. Nothing of theirs is here but what is named.</summary>
        internal string PreviewOnboarding(string found)
        {
            EndPreview();
            onbPreview = new PreviewKept(config.Device, config.AccentColorHex, config.ClearAnnouncementsEnabled, config.ClearAnnouncementClickThrough, config.ClearAnnouncementFont, config.BattleHistory, config.OnboardingSeenVersion);
            (onbPreviewMeter, onbPreviewClip) = (MeterChoice.Act, false);
            onbPreviewTools = (found.Contains("noclippy", StringComparison.OrdinalIgnoreCase), found.Contains("alex", StringComparison.OrdinalIgnoreCase));
            archonPreview = new ArchonPreview();
            StartOnboarding();
            return "This is what a new player sees. Nothing is installed or switched, and your settings come back at the end.";
        }

        /// <summary>Battle History as without Archon, and back.</summary>
        internal string PreviewArchon()
        {
            archonPreview = archonPreview == null ? new ArchonPreview() : null;
            (isMainWindowVisible, activeTab, fightOpen) = (true, MainTab.Fights, null);
            return archonPreview != null ? "Battle History now looks as it does without Archon. The same command again ends that." : "Battle History shows your own Archon again.";
        }

#endif

        private void EndPreview()
        {
            if (onbPreview is not { } kept)
                return;
            (onbPreview, archonPreview) = (null, null);
            (config.Device, config.AccentColorHex, config.ClearAnnouncementsEnabled, config.ClearAnnouncementClickThrough) = (kept.Device, kept.Accent, kept.Announce, kept.ClickThrough);
            (config.ClearAnnouncementFont, config.BattleHistory, config.OnboardingSeenVersion) = (kept.AnnounceFont, kept.BattleHistory, kept.Seen);
            config.Save();
        }
    }
}
#endif
