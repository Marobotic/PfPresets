using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.Json.Serialization;
using NativeMeter.Combat;
using NativeMeter.Rdps;

namespace NativeMeter.Live;

/// <summary>
/// JSON dump of one encounter for checking against FFLogs/ACT: summary, combatants, every raw
/// captured event (tagged with its type), the exact engine inputs, and the engine results.
/// Times are UTC; engine times are milliseconds since the encounter start.
/// </summary>
public static class EncounterDump {
    public const int FormatVersion = 1;

    private static readonly JsonSerializerOptions Options = new() {
        WriteIndented = false,
        NumberHandling = JsonNumberHandling.AllowNamedFloatingPointLiterals, // NaN stat rates at unknown levels
        Converters = { new JsonStringEnumConverter() },
    };

    public static void Write(
        string path,
        EncounterSummary summary,
        IReadOnlyDictionary<uint, CombatantSeen> combatants,
        PlayerStatsChanged? localStats,
        RdpsRun run,
        IGameText? text = null) {
        var root = new JsonObject {
            ["format"] = FormatVersion,
            ["generator"] = "NativeMeter",
            ["writtenUtc"] = DateTime.UtcNow,
            ["encounter"] = new JsonObject {
                ["id"] = summary.Id,
                ["dutyName"] = summary.DutyName,
                ["territoryId"] = summary.TerritoryId,
                ["contentFinderConditionId"] = summary.ContentFinderConditionId,
                ["primaryTarget"] = summary.PrimaryTarget,
                ["startUtc"] = summary.StartUtc,
                ["endUtc"] = summary.EndUtc,
                ["durationSeconds"] = summary.Duration.TotalSeconds,
                ["isActive"] = summary.IsActive,
                ["endReason"] = summary.EndReason?.ToString(),
                ["unattributedDotDamage"] = summary.UnattributedDotDamage,
            },
            ["localStats"] = localStats is null ? null : JsonSerializer.SerializeToNode(localStats, Options),
            ["combatants"] = JsonSerializer.SerializeToNode(combatants.Values.OrderBy(c => c.EntityId).ToList(), Options),
            ["totals"] = JsonSerializer.SerializeToNode(summary.Combatants, Options),
            ["initialStatuses"] = JsonSerializer.SerializeToNode(summary.InitialStatuses, Options),
            ["events"] = Events(summary.Events),
            ["rdpsInput"] = new JsonObject {
                ["activeDurationSeconds"] = run.Input.ActiveDuration.TotalSeconds,
                ["localStats"] = run.Input.LocalStats is null ? null : JsonSerializer.SerializeToNode(run.Input.LocalStats, Options),
                ["unattributedDotDamage"] = run.Input.UnattributedDotDamage,
                ["unattributedDotTicks"] = run.Input.UnattributedDotTicks,
                ["combinedDotTicksWithSource"] = run.Input.CombinedDotTicksWithSource,
                ["hits"] = JsonSerializer.SerializeToNode(run.Input.Hits, Options),
                ["buffs"] = JsonSerializer.SerializeToNode(run.Input.Buffs, Options),
            },
            ["rdpsResults"] = Results(run, combatants, text),
            ["timing"] = new JsonObject {
                ["adapterMs"] = run.AdapterTime.TotalMilliseconds,
                ["engineMs"] = run.EngineTime.TotalMilliseconds,
            },
        };

        using var stream = File.Create(path);
        using var writer = new Utf8JsonWriter(stream);
        root.WriteTo(writer, Options);
    }

    private static JsonArray Events(IEnumerable<CombatEvent> events) {
        var array = new JsonArray();
        foreach (var e in events) {
            var node = JsonSerializer.SerializeToNode(e, e.GetType(), Options)!.AsObject();
            node.Insert(0, "type", e.GetType().Name);
            array.Add(node);
        }
        return array;
    }

    private static JsonArray Results(RdpsRun run, IReadOnlyDictionary<uint, CombatantSeen> who, IGameText? text) {
        var array = new JsonArray();
        foreach (var (id, p) in run.Players.OrderByDescending(kv => kv.Value.Rdps)) {
            who.TryGetValue(id, out var c);
            var node = JsonSerializer.SerializeToNode(p, Options)!.AsObject();
            node.Insert(0, "name", c?.Name ?? $"#{id:X8}");
            node.Insert(1, "job", c is null || text is null ? null : text.JobAbbreviation(c.ClassJobId));
            if (text is not null) {
                node["givenByBuffNamed"] = Named(p.GivenByBuff, text);
                node["receivedByBuffNamed"] = Named(p.ReceivedByBuff, text);
            }
            array.Add(node);
        }
        return array;
    }

    private static JsonObject Named(IReadOnlyDictionary<uint, double> byStatus, IGameText text) {
        var o = new JsonObject();
        foreach (var (status, amount) in byStatus.OrderByDescending(kv => kv.Value)) o[$"{status} {text.StatusName(status)}"] = amount;
        return o;
    }
}
