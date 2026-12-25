using System.Globalization;
using System.Text.Json;

namespace NativeMeter.Callouts;

/// <summary>Which ids the triggers react to, asked from the trigger file itself. Everything else is skipped at the hook.</summary>
public sealed class CalloutFilter {
    private readonly Dictionary<int, HashSet<uint>?> byType = [];

    public CalloutFilter(string json) {
        using var doc = JsonDocument.Parse(json);
        foreach (var p in doc.RootElement.EnumerateObject()) {
            byType[int.Parse(p.Name, CultureInfo.InvariantCulture)] = p.Value.ValueKind == JsonValueKind.Null
                ? null
                : p.Value.EnumerateArray().Select(v => uint.Parse(v.GetString()!, NumberStyles.HexNumber, CultureInfo.InvariantCulture)).ToHashSet();
        }
    }

    public bool Wants(int lineType, uint id) => byType.TryGetValue(lineType, out var ids) && (ids is null || ids.Contains(id));
}
