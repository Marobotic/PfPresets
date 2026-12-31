namespace NativeMeter.Logs;

/// <summary>How Archon is doing right now, in the order it gets there. Nothing can be uploaded before <see cref="Active"/>.</summary>
public enum ArchonState {
    /// <summary>Before the first look.</summary>
    Looking,
    /// <summary>A Mac: the plugin can't control it there.</summary>
    Unsupported,
    /// <summary>Linux: xvfb or xdotool is missing.</summary>
    NeedsTools,
    NotInstalled, Installing, LoggedOut,
    /// <summary>It is being opened for the login.</summary>
    Opening,
    /// <summary>Its window is there, and somebody is to log in.</summary>
    LoggingIn,
    /// <summary>Somebody is logged in, and it isn't running yet, or no more.</summary>
    Starting,
    /// <summary>Logged in and running: it takes uploads.</summary>
    Active,
}

public static class ArchonStates {
    /// <param name="installed">Null before the first look.</param>
    /// <param name="job">What is going on. One without a run is Archon being set up.</param>
    /// <param name="open">It runs, here or in a window of the player's own.</param>
    public static ArchonState Of(bool supported, bool worksAlone, bool? installed, bool signedIn, bool open, UploadJob? job) {
        if (!supported) return ArchonState.Unsupported;
        if (installed is null) return ArchonState.Looking;
        if (job is { Step: UploadStep.Installing }) return ArchonState.Installing;
        if (!worksAlone) return ArchonState.NeedsTools;
        if (installed == false) return ArchonState.NotInstalled;
        if (job is { Step: UploadStep.SignIn }) return ArchonState.LoggingIn;
        if (!signedIn) return job is { Step: UploadStep.Opening } ? ArchonState.Opening : ArchonState.LoggedOut;
        return open ? ArchonState.Active : ArchonState.Starting;
    }
}
