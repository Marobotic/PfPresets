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
/// <param name="Progress">Of what the step does, 0 to 1. While installing, 1 means that the download is there.</param>
/// <param name="Error">What went wrong, for the player.</param>
/// <param name="Bytes">What is done so far, of <paramref name="Total"/>, at <paramref name="Speed"/> a second: of the download, or of the run's log.</param>
/// <param name="Pull">How many of its <paramref name="Pulls"/> are up.</param>
/// <param name="OnlySome">Not every pull is to go up. The player ticks them in the app.</param>
/// <param name="Path">What the app is to be given: the run's file, or the folder of the one that is live.</param>
public sealed record UploadJob(DateTime FromUtc, DateTime ToUtc, bool Live, bool OnlySome, UploadStep Step, double Progress = 0, string Error = "",
    long Bytes = 0, long Total = 0, double Speed = 0, string Path = "", int Pull = 0, int Pulls = 0) {
    public bool Busy => Step is not (UploadStep.NeedsApp or UploadStep.Done or UploadStep.Failed);

    /// <summary>Its one line on a card.</summary>
    public string Says => Step switch {
        UploadStep.NeedsApp => "",
        UploadStep.Installing => Progress < 1 ? $"Downloading {(int)(Progress * 100)}%" : "Installing",
        UploadStep.Preparing => Progress > 0 ? $"Getting it ready, {(int)(Progress * 100)}%" : "Getting it ready",
        UploadStep.Opening => "Opening FFLogs",
        UploadStep.SignIn => "Pick FFXIV and sign in",
        UploadStep.Pick => Live ? "Live Log: Choose, paste, Go" : OnlySome ? "Choose, paste, pick fights, Go" : "Choose, paste, Go",
        UploadStep.Uploading => Live ? "Live" : $"Uploading {(int)(Progress * 100)}%",
        UploadStep.Done => "On FFLogs",
        _ => Error,
    };

    /// <summary>How long the download still takes. Null while nobody can say.</summary>
    public TimeSpan? Left => Speed > 1024 && Total > Bytes ? TimeSpan.FromSeconds((Total - Bytes) / Speed) : null;

    /// <summary>
    /// How far an upload is. The app tells the end of each pull it has dealt with, as the time since the first one began, so
    /// it is as far through the log as that is through the run. What is left after the last one is sending and closing.
    /// </summary>
    public UploadJob Reach(ArchonNews news, DateTime now, Pace pace) {
        if (Live || Step != UploadStep.Uploading) return this;
        var part = Math.Clamp(news.Reached / (ToUtc - FromUtc), 0, 0.98);
        var bytes = (long)(Total * part);
        return this with { Progress = part, Bytes = bytes, Speed = pace.Add(now, bytes), Pull = Pulls > 0 ? Math.Min(news.Pulls, Pulls) : news.Pulls };
    }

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
/// <param name="over">How many seconds.</param>
public sealed class Pace(double over = 4) {
    private readonly Queue<(DateTime At, long Bytes)> seen = new();

    /// <returns>Bytes a second; 0 for the first moment.</returns>
    public double Add(DateTime at, long bytes) {
        seen.Enqueue((at, bytes));
        while (seen.Count > 2 && (at - seen.Peek().At).TotalSeconds > over) seen.Dequeue();
        var (since, had) = seen.Peek();
        var seconds = (at - since).TotalSeconds;
        return seconds > 0.4 ? (bytes - had) / seconds : 0;
    }
}
