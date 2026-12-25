using System;
using System.Collections.Generic;
using System.Linq;

namespace PfPresets.Clipping
{
    /// <summary>Another plugin that changes the animation lock, as it is right now.</summary>
    public readonly record struct LockRival(string Name, bool Loaded, bool On);

    /// <summary>
    /// The two decisions with no game in them: who may change the animation lock, and what to change
    /// it to. On their own so the test project can run them.
    /// </summary>
    public static class LockRules
    {
        /// <summary>The plugins that have to stop before this one may change the lock. None while
        /// this one is off: they are left alone then.</summary>
        public static List<LockRival> InTheWay(bool on, IEnumerable<LockRival> others)
            => on ? others.Where(o => o.Loaded && o.On).ToList() : new();

        /// <summary>
        /// The lock to leave in place once the server has answered: what was left of ours, plus
        /// however far off our guess at its length was, plus a little more when this answer took
        /// longer than they usually do.
        /// </summary>
        /// <param name="oldLock">What was left of our own lock when the answer arrived.</param>
        /// <param name="correction">The real length minus the one we had recorded.</param>
        /// <param name="rtt">How long this answer took.</param>
        /// <param name="average">How long they take on average.</param>
        /// <param name="simulatedRTT">The ping to pretend to have.</param>
        /// <returns>The lock, and how much slower than average the answer was (0 is not at all).</returns>
        public static (float Lock, float Variation) Adjust(
            float oldLock, float correction, float rtt, float average, float simulatedRTT)
        {
            var variation = Math.Max(rtt / average, 1) - 1;
            return (Math.Max(oldLock + correction + simulatedRTT * variation, 0), variation);
        }
    }
}
