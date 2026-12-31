using System;

namespace PfPresets
{
    /// <summary>A number that is pulled to another like a weight on a spring: quickly at first, a little past it, and back.</summary>
    internal struct Spring
    {
        public float At, Speed;

        /// <param name="stiffness">How hard it is pulled.</param>
        /// <param name="damping">How soon it stops swinging: at twice the root of the stiffness it doesn't swing at all.</param>
        /// <param name="rest">So near is there. A spring only gets nearer and nearer, and what still moves is drawn soft.</param>
        public void Step(float target, float seconds, float stiffness, float damping, float rest)
        {
            if (At == target && Speed == 0f)
                return;

            // In small steps whatever the frame rate, or a slow frame throws it out further than it was.
            int steps = Math.Max(1, (int)MathF.Ceiling(seconds * 240f));
            float step = seconds / steps;
            for (int i = 0; i < steps; i++)
            {
                Speed += ((target - At) * stiffness - Speed * damping) * step;
                At += Speed * step;
            }
            if (MathF.Abs(target - At) < rest && MathF.Abs(Speed) < rest * 30f)
                (At, Speed) = (target, 0f);
        }
    }
}
