using System;
using System.Collections.Generic;
using System.Linq;

namespace PfPresets.Clipping
{
    /// <summary>
    /// Who changes the animation lock: this plugin, while it is switched on and the others are gone.
    /// Never two at once - each would correct the other's corrections.
    ///
    /// Like <see cref="LockRules"/>, it has no game and no Dalamud in it, so the test project can run it.
    /// </summary>
    public sealed class LockPriority
    {
        /// <summary>The other plugins that change it, by InternalName.</summary>
        public static readonly string[] Others = { "NoClippy", "ExtremeClipping" };

        /// <summary>How long one of them gets to go away. It takes about a second; Dalamud may first have
        /// to finish loading everything else.</summary>
        public const long PatienceMs = 15000;

        /// <summary>Who was told to go and has not been heard to leave, and when they were told.</summary>
        private readonly Dictionary<string, long> leaving = new();

        /// <summary>Whether the lock is this plugin's to change.</summary>
        public bool InCharge { get; private set; }

        /// <summary>The one that was told to go and stayed, or null.</summary>
        public string? StillHere { get; private set; }

        /// <summary>One of them has finished unloading.</summary>
        public void Left(string plugin) => leaving.Remove(plugin);

        /// <summary>Takes stock, and returns who has to be turned off now. Each is told once.</summary>
        public List<string> Settle(bool on, ICollection<string> loaded, long now)
        {
            if (!on)
                leaving.Clear();

            var here = Others.Where(name => on && loaded.Contains(name)).ToList();
            var tell = here.Where(name => leaving.TryAdd(name, now)).ToList();

            // One that is unloading no longer counts as loaded, and its hooks are in the game until it
            // is done. So the wait is for word that it has left - within reason, in case none comes.
            var expected = leaving.Where(l => now - l.Value < PatienceMs).Select(l => l.Key).ToHashSet();
            StillHere = here.Find(name => !expected.Contains(name));
            InCharge = on && here.Count == 0 && expected.Count == 0;
            return tell;
        }
    }

    /// <summary>What to change the animation lock to.</summary>
    public static class LockRules
    {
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
