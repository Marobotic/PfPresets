using System;
using System.Collections.Generic;

namespace NativeMeter.Logs;

/// <summary>How far an upload is.</summary>
public enum UploadStep {
    /// <summary>The Archon App is not there. It goes on when it has been installed.</summary>
    NeedsApp,
    Installing, Preparing, Opening,
    /// <summary>The app is open and nobody is signed in there.</summary>
    SignIn,
    /// <summary>Somebody is. Now the player gives it the file, because it can't be told: its path is in the clipboard.</summary>
    Pick,
    Uploading, Done, Failed,
}

/// <summary>One upload, live or not, from the press of the button to the report. Replaced as a whole.</summary>
/// <param name="Progress">Of the download, 0 to 1. 1 while it is being installed.</param>
/// <param name="Error">What went wrong, for the player.</param>
/// <param name="Bytes">What is downloaded so far, of <paramref name="Total"/>, at <paramref name="Speed"/> a second.</param>
/// <param name="OnlySome">Not every pull is to go up. The player ticks them in the app.</param>
/// <param name="Path">What the app is to be given: the run's file, or the folder of the one that is live.</param>
public sealed record UploadJob(DateTime FromUtc, DateTime ToUtc, bool Live, bool OnlySome, UploadStep Step, double Progress = 0, string Error = "",
    long Bytes = 0, long Total = 0, double Speed = 0, string Path = "") {
    public bool Busy => Step is not (UploadStep.NeedsApp or UploadStep.Done or UploadStep.Failed);

    /// <summary>Its one line on a card.</summary>
    public string Says => Step switch {
        UploadStep.NeedsApp => "",
        UploadStep.Installing => Progress < 1 ? $"Downloading {(int)(Progress * 100)}%" : "Installing",
        UploadStep.Preparing => "Getting it ready",
        UploadStep.Opening => "Opening FFLogs",
        UploadStep.SignIn => "Pick FFXIV and sign in",
        UploadStep.Pick => Live ? "Live Log: Choose, paste, Go" : OnlySome ? "Choose, paste, pick fights, Go" : "Choose, paste, Go",
        UploadStep.Uploading => Live ? "Live" : "Uploading",
        UploadStep.Done => "On FFLogs",
        _ => Error,
    };

    /// <summary>How long the download still takes. Null while nobody can say.</summary>
    public TimeSpan? Left => Speed > 1024 && Total > Bytes ? TimeSpan.FromSeconds((Total - Bytes) / Speed) : null;

    /// <summary>
    /// What the app's own log means for an upload it was given at <paramref name="since"/>. The app can take its time to
    /// open, so it only counts as waiting for somebody after a while.
    /// </summary>
    public UploadJob Next(ArchonNews news, DateTime since, bool running, DateTime now) {
        if (news.FailedUtc >= since) return this with { Step = UploadStep.Failed, Error = Plain(news.Failure) };
        if (news.Report.Length > 0 && news.ReportUtc >= since && !Live) return this with { Step = UploadStep.Done };
        if (!running) return this with { Step = UploadStep.Failed, Error = "Archon was closed before it finished." };
        if (news.BeganUtc >= since) return news.IsAnotherGame ? this with { Step = UploadStep.Failed, Error = WrongGame } : this with { Step = UploadStep.Uploading };
        if (news.SignedOutUtc >= since) return this with { Step = UploadStep.SignIn };
        return news.SignedInUtc is not null && now - since > OpensIn ? this with { Step = UploadStep.Pick } : this;
    }

    /// <summary>Until its window is there.</summary>
    private static readonly TimeSpan OpensIn = TimeSpan.FromSeconds(4);

    private const string WrongGame = "Pick Final Fantasy XIV in Archon, then try again.";

    private static string Plain(string failure) => failure.Contains("file_too_large", StringComparison.OrdinalIgnoreCase)
        ? "This log is too big for FFLogs." : $"FFLogs says: {(failure.Length > 80 ? failure[..80] : failure)}";
}

/// <summary>How fast a download is: over the last few seconds, so that the number neither jumps nor lags behind.</summary>
public sealed class Pace {
    private static readonly TimeSpan Over = TimeSpan.FromSeconds(4);
    private readonly Queue<(DateTime At, long Bytes)> seen = new();

    /// <returns>Bytes a second; 0 for the first moment.</returns>
    public double Add(DateTime at, long bytes) {
        seen.Enqueue((at, bytes));
        while (seen.Count > 2 && at - seen.Peek().At > Over) seen.Dequeue();
        var (since, had) = seen.Peek();
        var seconds = (at - since).TotalSeconds;
        return seconds > 0.4 ? (bytes - had) / seconds : 0;
    }
}
