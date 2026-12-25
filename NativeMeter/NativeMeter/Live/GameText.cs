using System.Collections.Concurrent;
using System.Collections.Frozen;
using System.Collections.Generic;
using Dalamud.Plugin.Services;
using Dalamud.Utility;
using NativeMeter.Data;
using LuminaAction = Lumina.Excel.Sheets.Action;
using LuminaClassJob = Lumina.Excel.Sheets.ClassJob;
using LuminaStatus = Lumina.Excel.Sheets.Status;
using LuminaContentFinderCondition = Lumina.Excel.Sheets.ContentFinderCondition;

namespace NativeMeter.Live;

/// <summary>
/// Action/status/job names and icons from the game's Excel sheets, cached. The job table is read
/// once in the constructor (call it on the framework thread) and is safe to use from any thread.
/// </summary>
public sealed class GameText : IGameText {
    private readonly IDataManager data;
    private readonly ConcurrentDictionary<uint, (string Name, uint Icon)> actions = new();
    private readonly ConcurrentDictionary<uint, (string Name, uint Icon)> statuses = new();
    private readonly FrozenDictionary<uint, (string Abbr, string Name, byte Role)> jobs;

    public GameText(IDataManager data) {
        this.data = data;
        var table = new Dictionary<uint, (string, string, byte)>();
        foreach (var row in data.GetExcelSheet<LuminaClassJob>()) {
            var name = row.Name.ExtractText();
            if (name.Length > 0) name = char.ToUpperInvariant(name[0]) + name[1..];
            table[row.RowId] = (row.Abbreviation.ExtractText(), name, row.Role);
        }
        jobs = table.ToFrozenDictionary();
    }

    public string ActionName(uint actionId) => Action(actionId).Name;
    public uint ActionIcon(uint actionId) => Action(actionId).Icon;
    public string StatusName(uint statusId) => Status(statusId).Name;
    public uint StatusIcon(uint statusId) => Status(statusId).Icon;

    public string JobAbbreviation(uint classJobId) => jobs.TryGetValue(classJobId, out var j) ? j.Abbr : string.Empty;
    public string JobName(uint classJobId) => jobs.TryGetValue(classJobId, out var j) && j.Name.Length > 0 ? j.Name : "Unknown";

    // ClassJob.Role: 1 tank, 2 melee DPS, 3 ranged DPS (physical and magical), 4 healer.
    public Role JobRole(uint classJobId) => jobs.TryGetValue(classJobId, out var j) ? j.Role switch {
        1 => Role.Tank,
        4 => Role.Healer,
        _ => Role.Dps,
    } : Role.Dps;

    public bool? IsMeleeOrTank(uint classJobId) => jobs.TryGetValue(classJobId, out var j) && j.Role is >= 1 and <= 4
        ? j.Role is 1 or 2
        : null;

    public DutyInfo Duty(uint contentFinderConditionId) {
        if (contentFinderConditionId == 0) return default;
        try {
            if (!data.GetExcelSheet<LuminaContentFinderCondition>().TryGetRow(contentFinderConditionId, out var cfc)) return default;
            var type = cfc.ContentType.ValueNullable;
            return new DutyInfo(contentFinderConditionId, cfc.ContentType.RowId, cfc.ContentMemberType.RowId, cfc.Image, type?.Icon ?? 0);
        } catch (System.Exception) {
            return default;
        }
    }

    private (string Name, uint Icon) Action(uint id) => actions.GetOrAdd(id, static (key, sheet) =>
        sheet.TryGetRow(key, out var row) && !row.Name.IsEmpty
            ? (row.Name.ExtractText(), (uint)row.Icon)
            : (key == 0 ? "Unknown" : $"Action {key}", 0u),
        data.GetExcelSheet<LuminaAction>());

    private (string Name, uint Icon) Status(uint id) => statuses.GetOrAdd(id, static (key, sheet) =>
        sheet.TryGetRow(key, out var row) && !row.Name.IsEmpty
            ? (row.Name.ExtractText(), row.Icon)
            : ($"Status {key}", 0u),
        data.GetExcelSheet<LuminaStatus>());
}
