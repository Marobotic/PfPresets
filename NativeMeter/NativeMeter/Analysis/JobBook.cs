using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;

namespace NativeMeter.Analysis;

/// <summary>One of a job's effects that has to stay up: a DoT on the enemy, or a buff on the player.</summary>
public sealed record Upkeep(uint Status, uint Action, string Name, double Target, int MinLevel) {
    public uint[] StatusAlso { get; init; } = [];
}

/// <param name="Slack">Seconds it may wait without blame.</param>
/// <param name="MinLevel">From here on its recast and charges are true: a trait may have come later than the action.</param>
public sealed record Cooldown(uint Action, string Name, double Recast, int Charges, bool Burst, double Slack, int MinLevel) {
    public uint[] Shares { get; init; } = [];
}

public sealed record Proc(uint Status, string Name, int MinLevel) {
    public uint[] Use { get; init; } = [];
}

public sealed record RaidBuff(uint Action, uint Status, string Name, double Recast, int MinLevel);

/// <param name="MinLevel">From here on it fills and holds as said.</param>
public sealed record Gauge(string Name, int Max, int MinLevel) {
    public Dictionary<uint, int> Gain { get; init; } = [];
    public Dictionary<uint, int> Spend { get; init; } = [];
}

public sealed record Tip(string Key, string Text);

/// <summary>What to judge only when it was used in the pull: a blue mage chooses their spells.</summary>
public sealed record Chosen {
    public Upkeep[] Dots { get; init; } = [];
    public Cooldown[] Cooldowns { get; init; } = [];
}

/// <summary>What a job has to do, from jobs.json.</summary>
public sealed record JobGuide(string Job, uint JobId) {
    public string Role { get; init; } = string.Empty;
    public Upkeep[] Dots { get; init; } = [];
    public Upkeep[] Buffs { get; init; } = [];
    public Cooldown[] Cooldowns { get; init; } = [];
    public Proc[] Procs { get; init; } = [];
    public RaidBuff? RaidBuff { get; init; }
    public uint[][] Combos { get; init; } = [];
    public Gauge[] Gauge { get; init; } = [];
    public Tip[] Tips { get; init; } = [];
    public Chosen? IfUsed { get; init; }

    public string? Tip(string key) => Tips.FirstOrDefault(t => t.Key == key)?.Text;
}

/// <summary>The jobs, read once from the file that is built in. A job that isn't in it still gets its uptime and what is true for every job.</summary>
public static class JobBook {
    private static readonly Lazy<Dictionary<uint, JobGuide>> Jobs = new(() => {
        using var file = typeof(JobBook).Assembly.GetManifestResourceStream("Analysis.jobs.json");
        return file is null ? [] : Read(JsonSerializer.Deserialize<JsonElement>(file));
    });

    public static JobGuide? Of(uint jobId) => Jobs.Value.GetValueOrDefault(jobId);
    public static IReadOnlyCollection<JobGuide> All => Jobs.Value.Values;

    /// <summary>One job that doesn't read as it should costs that job's findings and not the others'.</summary>
    internal static Dictionary<uint, JobGuide> Read(JsonElement list) {
        var jobs = new Dictionary<uint, JobGuide>();
        foreach (var one in list.EnumerateArray()) {
            try {
                if (one.Deserialize<JobGuide>(JsonSerializerOptions.Web) is { JobId: not 0 } job) jobs[job.JobId] = job;
            } catch (JsonException) {
                // the tests see to it that there is none
            }
        }
        return jobs;
    }
}
