using PfPresets;
using Xunit;

namespace NativeMeter.Rdps.Tests {
    /// <summary>What everything in PF Analysis moves with.</summary>
    public sealed class SpringTests {
        private static (Spring End, float Highest) Run(float perSecond, float stiffness, float damping, float seconds) {
            var spring = new Spring();
            var highest = 0f;
            for (var i = 0; i < seconds * perSecond; i++) {
                spring.Step(1f, MathF.Min(0.1f, 1f / perSecond), stiffness, damping, 0.002f);
                highest = MathF.Max(highest, spring.At);
            }
            return (spring, highest);
        }

        // Every pair in use, at a client in the background, a slow one and a fast one.
        [Theory]
        [InlineData(900f, 44f)]
        [InlineData(220f, 25f)]
        [InlineData(460f, 27f)]
        [InlineData(420f, 20f)]
        [InlineData(150f, 11f)]
        [InlineData(70f, 14f)]
        public void ArrivesAndStopsAtAnyFrameRate(float stiffness, float damping) {
            foreach (var rate in new[] { 10f, 30f, 60f, 240f }) {
                var (end, highest) = Run(rate, stiffness, damping, 3f);
                Assert.Equal(1f, end.At); // exactly, or what stands still would be drawn soft
                Assert.Equal(0f, end.Speed);
                Assert.InRange(highest, 1f, 1.4f);
            }
        }

        [Fact]
        public void IsAtTheSamePlaceAtTheSameTimeWhateverTheFrameRate() =>
            Assert.Equal(Run(30f, 380f, 30f, 0.1f).End.At, Run(120f, 380f, 30f, 0.1f).End.At, 0.03f);
    }
}
