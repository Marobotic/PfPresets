using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using Dalamud.Game;
using Dalamud.Plugin.Services;
using Lumina.Excel.Sheets;

namespace NativeMeter.Logs;

/// <summary>The names out of the game's own files, in the game's language. For one thread, which remembers what it has asked.</summary>
internal sealed partial class LogNames(IDataManager data) : ILogNames {
    private readonly Dictionary<uint, string> actions = [], worlds = [];
    private readonly Dictionary<uint, (string Name, bool Company)> statuses = [];

    public string Language => data.Language switch { ClientLanguage.Japanese => "ja", ClientLanguage.German => "de", ClientLanguage.French => "fr", _ => "en" };

    public string Action(uint id) {
        if (actions.TryGetValue(id, out var name)) return name;
        return actions[id] = data.GetExcelSheet<Action>().GetRowOrDefault(id)?.Name.ExtractText() ?? string.Empty;
    }

    public string Status(uint id) => StatusOf(id).Name;
    public bool IsCompanyBuff(uint id) => StatusOf(id).Company;

    private (string Name, bool Company) StatusOf(uint id) {
        if (statuses.TryGetValue(id, out var known)) return known;
        var row = data.GetExcelSheet<Status>().GetRowOrDefault(id);
        return statuses[id] = (row?.Name.ExtractText() ?? string.Empty, row?.IsFcBuff == true);
    }

    public string World(uint id) {
        if (worlds.TryGetValue(id, out var name)) return name;
        return worlds[id] = data.GetExcelSheet<World>().GetRowOrDefault(id)?.Name.ExtractText() ?? string.Empty;
    }

    /// <summary>The duty's name if the place is one. ACT puts the number of a raid's floor in brackets: Alphascape (V2.0), AAC Cruiserweight (M1).</summary>
    public string Zone(uint territory) {
        if (data.GetExcelSheet<TerritoryType>().GetRowOrDefault(territory) is not { } row) return string.Empty;
        var duty = row.ContentFinderCondition.ValueNullable?.Name.ExtractText();
        return string.IsNullOrEmpty(duty) ? row.PlaceName.ValueNullable?.Name.ExtractText() ?? string.Empty : Floor().Replace(duty, "($1)");
    }

    public (string Region, string Place, string SubPlace) Map(uint id) {
        if (data.GetExcelSheet<Map>().GetRowOrDefault(id) is not { } row) return (string.Empty, string.Empty, string.Empty);
        return (row.PlaceNameRegion.ValueNullable?.Name.ExtractText() ?? string.Empty, row.PlaceName.ValueNullable?.Name.ExtractText() ?? string.Empty,
            row.PlaceNameSub.ValueNullable?.Name.ExtractText() ?? string.Empty);
    }

    [GeneratedRegex(@"\b(V\d\.0|M\d+)\b")]
    private static partial Regex Floor();
}
