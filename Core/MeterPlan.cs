#if PFP_RATINGS
namespace PfPresets
{
    /// <summary>Which damage meter the player uses. Asked in the onboarding, and on Settings, Meter.</summary>
    public enum MeterChoice
    {
        /// <summary>ACT or IINACT only. Nothing of NativeMeter is on screen.</summary>
        Act,

        /// <summary>NativeMeter beside ACT. ACT writes the log, and no second one is written.</summary>
        Both,

        /// <summary>NativeMeter only, which then writes the log as well.</summary>
        Native,
    }

    /// <summary>
    /// What a choice comes to. The grades are worked out inside the meter's code, so that also runs for who uses ACT only:
    /// without a window, numbers, a hotkey, commands or triggers of its own.
    /// </summary>
    /// <param name="Runs">The meter's code runs.</param>
    /// <param name="OnScreen">And the player sees something of it.</param>
    /// <param name="UseLog">Its numbers come from ACT's log while there is one.</param>
    /// <param name="WriteLog">It writes the log. In no other case is one written, not even for a run that goes live.</param>
    /// <param name="Grades">Every pull is graded. That is a part of Battle History and has no switch (Maro, 2026-12-31).</param>
    public readonly record struct MeterPlan(bool Runs, bool OnScreen, bool UseLog, bool WriteLog, bool Grades)
    {
        public static MeterPlan Of(MeterChoice choice, bool battleHistory, bool actsNumbers) => choice switch
        {
            MeterChoice.Act => new(battleHistory, false, true, false, battleHistory),
            MeterChoice.Both => new(true, true, actsNumbers, false, battleHistory),
            _ => new(true, true, false, true, battleHistory),
        };
    }
}
#endif
