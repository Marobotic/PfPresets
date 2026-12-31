using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json.Serialization;

namespace NativeMeter.Logs;

/// <summary>Something that was handed to Archon: the time it covers, when that was, and the report it became once Archon has said so.</summary>
public sealed record SentRun(DateTime FromUtc, DateTime ToUtc, DateTime AtUtc, string Report = "") {
    [JsonIgnore] public string? Link => Report.Length > 0 ? $"https://www.fflogs.com/reports/{Report}" : null;

    /// <summary>
    /// The list with this one last. A live run is written down again and again while it goes on: it takes the place of what
    /// was there of it, and keeps the report if nobody can say it any more.
    /// </summary>
    public static List<SentRun> With(IReadOnlyList<SentRun> all, SentRun run) {
        var before = all.LastOrDefault(s => s.FromUtc == run.FromUtc);
        return [.. all.Where(s => s.FromUtc != run.FromUtc), run.Report.Length > 0 || before is null ? run : run with { Report = before.Report }];
    }
}
