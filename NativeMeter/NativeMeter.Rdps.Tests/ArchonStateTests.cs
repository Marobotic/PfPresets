using System;
using NativeMeter.Logs;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>The upload buttons are only there once Archon is installed, logged in to and running.</summary>
public class ArchonStateTests {
    private static UploadJob Setup(UploadStep step) => new(default, default, false, step);
    private static readonly UploadJob Run = new(DateTime.UtcNow.AddHours(-1), DateTime.UtcNow, false, UploadStep.Uploading);

    private static ArchonState Of(bool supported = true, bool alone = true, bool? installed = true, bool signedIn = true, bool open = true, UploadJob? job = null)
        => ArchonStates.Of(supported, alone, installed, signedIn, open, job);

    [Fact]
    public void OnlyWithAllThreeItIsActive() {
        Assert.Equal(ArchonState.Active, Of());
        Assert.Equal(ArchonState.NotInstalled, Of(installed: false));
        Assert.Equal(ArchonState.LoggedOut, Of(signedIn: false));
        Assert.Equal(ArchonState.Starting, Of(open: false));
    }

    [Fact]
    public void BeforeTheFirstLookNothingIsSaid() => Assert.Equal(ArchonState.Looking, Of(installed: null, signedIn: false, open: false));

    [Fact]
    public void OnAMacThereIsNone() => Assert.Equal(ArchonState.Unsupported, Of(supported: false, installed: null));

    [Fact]
    public void OnLinuxItsToolsComeFirst() => Assert.Equal(ArchonState.NeedsTools, Of(alone: false, installed: false));

    [Fact]
    public void ItGoesFromTheButtonToTheLogin() {
        Assert.Equal(ArchonState.Installing, Of(installed: false, signedIn: false, open: false, job: Setup(UploadStep.Installing)));
        Assert.Equal(ArchonState.Opening, Of(signedIn: false, open: false, job: Setup(UploadStep.Opening)));
        Assert.Equal(ArchonState.LoggingIn, Of(signedIn: false, job: Setup(UploadStep.SignIn)));
    }

    [Fact]
    public void ARunThatGoesUpLeavesItActive() {
        Assert.Equal(ArchonState.Active, Of(job: Run));
        Assert.Equal(ArchonState.Active, Of(job: Run with { Step = UploadStep.Failed, Error = "x" }));
    }
}
