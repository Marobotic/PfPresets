using Xunit;
using NativeMeter.Analysis;

namespace NativeMeter.Rdps.Tests;

public class GradeTests {
    [Theory]
    [InlineData(100, "S+"), InlineData(99.96, "S+"), InlineData(99.9, "S"), InlineData(99, "S"), InlineData(98.9, "A+"), InlineData(95, "A+"), InlineData(94.9, "A")]
    [InlineData(90, "A"), InlineData(89.9, "B"), InlineData(80, "B"), InlineData(79.9, "C"), InlineData(70, "C"), InlineData(60, "D"), InlineData(59.9, "F"), InlineData(0, "F")]
    public void TheLettersAreMarosOwn(double uptime, string grade) => Assert.Equal(grade, Grades.Of(uptime));

    [Fact]
    public void ALongPullCountsForMore() {
        Assert.Equal(90, Grades.Run([Pull(100, 60), Pull(80, 60), Pull(null, 600)]));
        Assert.Equal(98, Grades.Run([Pull(100, 540), Pull(80, 60)])!.Value, 6);
        Assert.Null(Grades.Run([Pull(null, 60)]));
        Assert.Equal("", Grades.Of(null));
    }

    [Fact]
    public void ARunSaysEachMistakeOnceWithHowOftenItWas() {
        Finding Of(string key, Weight weight, string title) => new(key, weight, title, "", 0, []);
        var run = RunFindings.Of([
            Pull(90, 60, Of("gap", Weight.Small, "a"), Of("dot", Weight.Good, "kept up")),
            null,
            Pull(90, 60, Of("gap", Weight.Big, "b"), Of("dot", Weight.Medium, "fell off")),
            Pull(90, 60, Of("gap", Weight.Big, "c"), Of("death", Weight.Big, "d")),
        ]);
        Assert.Equal([("c", 3, 3), ("d", 3, 1), ("fell off", 2, 1), ("kept up", 0, 1)], run.Select(r => (r.Worst.Title, r.Pull, r.Pulls)));
    }

    private static PullReport Pull(double? uptime, double seconds, params Finding[] findings) => new(default, default, 1, 22, uptime, seconds, findings);
}
