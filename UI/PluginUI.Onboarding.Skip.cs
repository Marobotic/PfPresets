using Dalamud.Bindings.ImGui;

namespace PfPresets
{
    /// <summary>
    /// What Skip leaves: the presets, and everything else turned off (Maro, 2027-01-01).
    ///
    /// Nothing is turned off before the summary is closed, so Back from there goes on with the setup as it was. Who has been through
    /// the setup before keeps what they had: the run that shows what is new only leaves the new things off, and a replay from
    /// Settings changes nothing.
    /// </summary>
    public partial class PluginUI
    {
        private enum SkipKind { PresetsOnly, NothingNew, Nothing }

        private SkipKind onboardingSkipKind;

        /// <summary>Where Skip was pressed. Null while it wasn't.</summary>
        private OnbStep? onboardingSkippedAt;

        private bool SkipLeavesPresets => onboardingSkipKind == SkipKind.PresetsOnly;
        private bool OnlyPresetsLeft => SkipLeavesPresets && onboardingSkippedAt != null;
        private bool NothingNewLeft => onboardingSkipKind == SkipKind.NothingNew && onboardingSkippedAt != null;

#if PFP_RATINGS
        private (MeterChoice Meter, bool Clipping, bool Holmgang) onboardingHad;
        private bool OnbIsPreview => onbPreview != null;
#else
        private const bool OnbIsPreview = false;
#endif

        private void BeginOnboardingSkip()
        {
            onboardingSkippedAt = null;
            onboardingSkipKind = onboardingNews ? SkipKind.NothingNew
                : OnbIsPreview || config.OnboardingSeenVersion == 0 ? SkipKind.PresetsOnly
                : SkipKind.Nothing;
            // A new player starts on the window that the first step calls the default.
            if (SkipLeavesPresets && (OnbIsPreview || config.Presets.Count == 0))
                config.Device = DeviceLayout.Landscape;
#if PFP_RATINGS
            onboardingHad = (config.MeterChoice, config.ExtremeClipping?.EnableAnimLockComp == true, config.HolmgangOnSelf);
#endif
        }

        private void SkipOnboarding()
        {
            onboardingSkippedAt = onboardingStep;
            GoToOnboardingStep(OnbStep.Done);
        }

        private void ApplyOnboardingSkip()
        {
            if (onboardingSkippedAt == null || OnbIsPreview || onboardingSkipKind == SkipKind.Nothing)
                return;
            onboardingSkippedAt = null;

            bool all = SkipLeavesPresets;
            if (all)
                config.ListingDetailsEnabled = false;
#if PFP_RATINGS
            if (Fights?.FfLogs is { Job: { Step: NativeMeter.Logs.UploadStep.Installing } job } fflogs)
                fflogs.Cancel(job);

            config.BattleHistory = false;
            config.HolmgangOnSelf = !all && onboardingHad.Holmgang;
            SetOnbClip(!all && onboardingHad.Clipping);
            // Ours may have turned it off in the clipping step.
            if (onbNoClippyRan && !OnbClipOn && !Clipping.LagTools.IsNoClippyOn(pluginInterface))
                Clipping.DalamudApi.CommandManager.ProcessCommand($"/xlenableplugin {Clipping.LagTools.NoClippy}");

            if (all)
            {
                config.FinderTab = config.ProfileInGameMenus = config.ClearAnnouncementsEnabled = false;
                config.FightsShowPull = config.FightsAskAnalysis = config.FightsAskUpload = false;
                config.FightsLive = NativeMeter.Logs.LiveLogs.Never;
                if (config.CommunityEnabled)
                    (config.AnalyticsMode, config.CommunityOffBySkip) = (AnalyticsMode.Basic, true);
            }
            // Last, because it makes the meter read all of the above again.
            SetMeterChoice(all ? MeterChoice.Act : onboardingHad.Meter);
#endif
        }
    }
}
