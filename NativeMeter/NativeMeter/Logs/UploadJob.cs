using System;

namespace NativeMeter.Logs;

/// <summary>How far an upload is.</summary>
public enum UploadStep {
    /// <summary>The Archon App is not there. It goes on when it has been installed.</summary>
    NeedsApp,
    Installing, Preparing, Opening,
    /// <summary>The app is open and has not begun: it waits for the player to sign in, and goes on by itself then.</summary>
    SignIn,
    Uploading, Done, Failed,
}

/// <summary>One upload, live or not, from the press of the button to the report. Replaced as a whole.</summary>
/// <param name="Progress">Of the installation, 0 to 1.</param>
/// <param name="Error">What went wrong, for the player.</param>
/// <param name="ByHand">Only some pulls are to go up, which the player ticks in the app.</param>
public sealed record UploadJob(DateTime FromUtc, DateTime ToUtc, bool Live, bool ByHand, UploadStep Step, double Progress = 0, string Error = "") {
    public bool Busy => Step is not (UploadStep.NeedsApp or UploadStep.Done or UploadStep.Failed);

    /// <summary>Its one line on a card.</summary>
    public string Says => Step switch {
        UploadStep.NeedsApp => "",
        UploadStep.Installing => Progress < 1 ? $"Downloading {(int)(Progress * 100)}%" : "Installing",
        UploadStep.Preparing => "Getting it ready",
        UploadStep.Opening => "Opening FFLogs",
        UploadStep.SignIn => ByHand ? "Pick your pulls in Archon" : "Pick Final Fantasy XIV and sign in",
        UploadStep.Uploading => Live ? "Live" : "Uploading",
        UploadStep.Done => "On FFLogs",
        _ => Error,
    };

    /// <summary>
    /// What the app's own log means for an upload it was given at <paramref name="since"/>. The app can take its time to
    /// open, so it only counts as waiting for somebody after a while.
    /// </summary>
    public UploadJob Next(ArchonNews news, DateTime since, bool running, DateTime now) {
        if (news.FailedUtc >= since) return this with { Step = UploadStep.Failed, Error = Plain(news.Failure) };
        if (news.Report.Length > 0 && news.ReportUtc >= since && !Live) return this with { Step = UploadStep.Done };
        if (!running) return this with { Step = UploadStep.Failed, Error = "Archon was closed before it finished." };
        if (news.BeganUtc >= since) return news.IsAnotherGame ? this with { Step = UploadStep.Failed, Error = WrongGame } : this with { Step = UploadStep.Uploading };
        return ByHand || news.SignedOutUtc >= since || now - since > OpensIn ? this with { Step = UploadStep.SignIn } : this;
    }

    /// <summary>It says so when nobody is signed in. Should it have stopped saying that, it is taken for granted after this.</summary>
    private static readonly TimeSpan OpensIn = TimeSpan.FromSeconds(60);

    private const string WrongGame = "Pick Final Fantasy XIV in Archon, then try again.";

    private static string Plain(string failure) => failure.Contains("file_too_large", StringComparison.OrdinalIgnoreCase)
        ? "This log is too big for FFLogs." : $"FFLogs says: {(failure.Length > 80 ? failure[..80] : failure)}";
}
