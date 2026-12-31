using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text.RegularExpressions;

namespace NativeMeter.Logs;

/// <summary>What Archon has written into its own log file lately.</summary>
/// <param name="BeganUtc">When it last began an upload or a live log. It only ever does that for somebody who is signed in.</param>
/// <param name="Site">Where that went, such as https://www.fflogs.com: Archon is for other games as well. Empty when it didn't say.</param>
/// <param name="ReportUtc">When it last said which report on FFLogs it made.</param>
/// <param name="Report">That report's code. Empty for none.</param>
/// <param name="FailedUtc">When it last gave up, and why.</param>
/// <param name="SignedOutUtc">When it last looked who is signed in, if that was nobody. Null when it was somebody.</param>
/// <param name="SignedInUtc">When somebody was last signed in to FFLogs, and not to its site for another game. Null for nobody.</param>
/// <param name="Pulls">How many pulls of what it began last it has dealt with, and how far into the log the end of the last one is.</param>
/// <param name="Working">It began something since it was opened, and hasn't said that it is over. For a live log it never says so.</param>
public sealed record ArchonNews(DateTime? BeganUtc, string Site, DateTime? ReportUtc, string Report, DateTime? FailedUtc = null, string Failure = "", DateTime? SignedOutUtc = null, DateTime? SignedInUtc = null, int Pulls = 0, TimeSpan Reached = default, bool Working = false) {
    public static ArchonNews None { get; } = new(null, string.Empty, null, string.Empty);

    public bool IsAnotherGame => Site.Length > 0 && !Site.Contains("fflogs.com", StringComparison.OrdinalIgnoreCase);

    /// <summary>The page of that report, or null.</summary>
    public string? Link => Report.Length > 0 ? $"https://www.fflogs.com/reports/{Report}" : null;
}

/// <summary>
/// Reads Archon's log file, which nobody has promised to keep as it is. The lines are the ones two other tools go by
/// (github.com/Danpiel/cr-sidekick and github.com/tyujrtuy/archon-batch-upload, for Archon 9.7.90). When they are not
/// there, nothing is said. One thread at a time.
/// </summary>
/// <param name="settings">Where programs keep their settings: AppData on Windows, .config on Linux.</param>
/// <param name="program">The app that is used. Lite and the full one each have a login of their own, and a log that says so.</param>
public sealed partial class ArchonLog(string settings, Func<string?>? program = null) {
    private const int Newest = 3; // a day's file, or the next part of it

    [GeneratedRegex(@"^archon[\w-]*-\d{4}-\d\d-\d\d\.\d+\.log$", RegexOptions.IgnoreCase)]
    private static partial Regex Name { get; }

    [GeneratedRegex(@"^\[(\d{4}-\d\d-\d\d[T ][^\]]+)\] \[\w+\]")]
    private static partial Regex Entry { get; }

    [GeneratedRegex(@"baseUrl[""']?\s*:\s*[""']?(https?://[^""'\s,}]+)")]
    private static partial Regex Site { get; }

    [GeneratedRegex(@"Report code: ([A-Za-z0-9]+)")]
    private static partial Regex Report { get; }

    [GeneratedRegex(@"Operation failed:\s*(.+)")]
    private static partial Regex Failed { get; }

    [GeneratedRegex(@"\[DesktopClientUser\] autologin .*""autoLogInEnabled"":false")]
    private static partial Regex Nobody { get; }

    // It says "nobody" for its first second even when it is about to sign somebody in, so only a name counts here. And only with
    // a login that works: with an old one it knows the name, says "tokenMatchesSiteAndUser":false, and shows the login page.
    [GeneratedRegex(@"\[UserEventStream\] connect\(\) called (?!.*""tokenMatchesSiteAndUser"":false).*""userId"":[^n].*""baseUrl"":""([^""]*)""")]
    private static partial Regex User { get; }

    [GeneratedRegex(@"gameContentEndEncounter \{""timeOffset"":(\d{1,12})")]
    private static partial Regex PullEnd { get; }

    private ArchonNews news = ArchonNews.None;
    private string seen = string.Empty;

    /// <summary>What it says now. Only read again when there is more in it.</summary>
    public ArchonNews Read() {
        if (!Directory.Exists(settings)) return ArchonNews.None;
        var files = Directory.EnumerateDirectories(settings, IsLite() ? Archon.Lite : "Archon*")
            .Select(app => Path.Combine(app, "logs")).Where(Directory.Exists)
            .SelectMany(logs => new DirectoryInfo(logs).EnumerateFiles("archon*.log"))
            .Where(file => Name.IsMatch(file.Name))
            .OrderByDescending(file => file.LastWriteTimeUtc).Take(Newest).Reverse().ToList();
        // Its folder can be behind about a file that is open, see WatchedLog.
        var now = string.Join('|', files.Select(file => $"{file.FullName} {new FileInfo(file.FullName).Length}"));
        if (now == seen) return news;
        news = Read(files.SelectMany(LinesOf));
        seen = now;
        return news;
    }

    /// <summary>Asked now and then: finding it goes through the list of everything that is installed.</summary>
    private bool IsLite() {
        if (DateTime.UtcNow >= nextAsk) (lite, nextAsk) = (program?.Invoke() is { } used && Archon.IsLite(used), DateTime.UtcNow.AddSeconds(10));
        return lite;
    }
    private bool lite;
    private DateTime nextAsk;

    internal static ArchonNews Read(IEnumerable<string> lines) {
        var news = ArchonNews.None;
        DateTime at = default;
        var live = false;
        var beginning = false; // what an operation was begun with may go on over the next lines
        foreach (var line in lines) {
            if (Entry.Match(line) is { Success: true } entry) {
                if (!DateTime.TryParse(entry.Groups[1].Value, CultureInfo.InvariantCulture, DateTimeStyles.AdjustToUniversal | DateTimeStyles.AssumeLocal, out at)) continue;
                beginning = line.Contains("Starting upload-a-log operation") || line.Contains("Starting live log operation");
                if (beginning) (news, live) = (news with { BeganUtc = at, Site = string.Empty, Pulls = 0, Reached = default, Working = true }, line.Contains("live log"));
                if (line.Contains(" is starting...")) news = news with { Working = false };
                if (Nobody.IsMatch(line)) news = news with { SignedOutUtc = at, SignedInUtc = null };
                if (User.Match(line) is { Success: true } user) {
                    news = user.Groups[1].Value.Contains("fflogs.com", StringComparison.OrdinalIgnoreCase)
                        ? news with { SignedOutUtc = null, SignedInUtc = at } : news with { SignedInUtc = null };
                }
                if (PullEnd.Match(line) is { Success: true } end) news = news with { Pulls = news.Pulls + 1, Reached = TimeSpan.FromMilliseconds(long.Parse(end.Groups[1].Value, CultureInfo.InvariantCulture)) };
                if (Failed.Match(line) is { Success: true } failed) news = news with { Working = false, FailedUtc = at, Failure = failed.Groups[1].Value.Trim() };
                if (!news.IsAnotherGame && Report.Match(line) is { Success: true } report) news = news with { Working = news.Working && live, ReportUtc = at, Report = report.Groups[1].Value };
            }
            if (beginning && news.Site.Length == 0 && Site.Match(line) is { Success: true } site) news = news with { Site = site.Groups[1].Value };
        }
        return news;
    }

    private static IEnumerable<string> LinesOf(FileInfo file) {
        using var reader = new StreamReader(new FileStream(file.FullName, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete));
        while (reader.ReadLine() is { } line) yield return line;
    }
}
