using System.Collections.Concurrent;
using Dalamud.Plugin.Services;
using NativeMeter.Analysis;
using LuminaAction = Lumina.Excel.Sheets.Action;
using LuminaItem = Lumina.Excel.Sheets.Item;
using LuminaParamGrow = Lumina.Excel.Sheets.ParamGrow;
using LuminaStatus = Lumina.Excel.Sheets.Status;

namespace NativeMeter.Live;

/// <summary>What the analysis asks of the game, from its Excel sheets, cached. From any thread.</summary>
internal sealed class SheetFacts(IDataManager data) : IGameFacts {
    private readonly ConcurrentDictionary<uint, ActionFact?> actions = new();
    private readonly ConcurrentDictionary<uint, StatusFact?> statuses = new();

    public ActionFact? Action(uint id) => actions.GetOrAdd(id, id >= Happening.Item ? Item : FromSheet);
    public StatusFact? Status(uint id) => statuses.GetOrAdd(id, i => data.GetExcelSheet<LuminaStatus>().TryGetRow(i, out var row)
        ? new StatusFact(i, row.Name.ExtractText(), row.Icon, row.LockActions || row.LockControl) : null);

    public (int Base, int Divisor)? Speed(int level) =>
        level > 0 && data.GetExcelSheet<LuminaParamGrow>().TryGetRow((uint)level, out var row) && row.LevelModifier > 0 ? (row.BaseSpeed, row.LevelModifier) : null;

    private ActionFact? FromSheet(uint id) {
        if (!data.GetExcelSheet<LuminaAction>().TryGetRow(id, out var row) || row.IsPvP) return null;
        return ActionFact.Of(id, row.Name.ExtractText(), row.Icon, row.ActionCategory.RowId, row.CooldownGroup, row.AdditionalCooldownGroup, row.Cast100ms, row.Recast100ms);
    }

    /// <summary>A log adds a million to an item of high quality.</summary>
    private ActionFact? Item(uint id) => data.GetExcelSheet<LuminaItem>().TryGetRow((id - Happening.Item) % 1_000_000, out var row)
        ? new ActionFact(id, row.Name.ExtractText(), row.Icon, false, 0, 0, SpeedStat.None, false) : null;
}
