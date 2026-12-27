using System.Globalization;
using System.Text.Json.Nodes;

namespace NativeMeter.Callouts;

/// <summary>
/// Answers cactbot's "getCombatants": who is in the zone, where, facing which way. OverlayPlugin reads that from the
/// game's memory; here it is kept up to date from the log lines, which say the same and work in a replay too.
/// </summary>
internal sealed class Combatants {
    /// <summary>The log lines this needs, whatever the triggers listen for.</summary>
    public static readonly int[] LineTypes = [3, 4, 20, 21, 22, 24, 37, 38, 39, 261, 263, 264, 270, 271, 272, 273];

    private const uint Nobody = 0xE0000000;
    private static readonly HashSet<string> HexKeys = ["BNpcID", "BNpcNameID", "NPCTargetID", "PCTargetID", "OwnerID", "TargetID", "CastTargetID"];
    private static readonly string[] Numbers = [
        "OwnerID", "Job", "Level", "WorldID", "CurrentHP", "MaxHP", "CurrentMP", "MaxMP", "PosX", "PosY", "PosZ", "Heading",
        "BNpcID", "BNpcNameID", "ModelStatus", "TransformationId", "WeaponId",
    ];

    private readonly SortedDictionary<uint, JsonObject> actors = [];

    public void Clear() => actors.Clear();

    public void Line(int type, string raw) {
        var f = raw.Split('|');
        switch (type) {
            case 3:
                actors.Remove(Hex(f, 2)); // an id that comes back is somebody new
                if (Actor(f, 2, 3) is not { } added) return;
                Put(added, "Job", Hex(f, 4));
                Put(added, "Level", Hex(f, 5));
                Put(added, "OwnerID", Hex(f, 6));
                Put(added, "WorldID", Hex(f, 7));
                PutNumbers(added, f, (9, "BNpcNameID"), (10, "BNpcID"));
                State(added, f, 11, 17);
                return;
            case 4:
                actors.Remove(Hex(f, 2));
                return;
            case 20:
                Place(Actor(f, 2, 3), f, 9);
                return;
            case 21 or 22:
                State(Actor(f, 2, 3), f, 34, 40);
                State(Actor(f, 6, 7), f, 24, 30);
                return;
            case 24:
                State(Actor(f, 2, 3), f, 7, 13);
                State(Actor(f, 17, 18), f, 20, 26);
                return;
            case 37 or 38:
                State(Actor(f, 2, 3), f, 5, 11);
                return;
            case 39:
                State(Actor(f, 2, 3), f, 4, 10);
                return;
            case 261:
                Memory(f);
                return;
            // The place in 263 and 264 is the target's, only the heading is the actor's own.
            case 263:
                PutNumbers(Actor(f, 2), f, (7, "Heading"));
                return;
            case 264:
                PutNumbers(Actor(f, 2), f, (9, "Heading"));
                return;
            case 270 or 271:
                PutNumbers(Actor(f, 2), f, (3, "Heading"), (6, "PosX"), (7, "PosY"), (8, "PosZ"));
                return;
            case 272:
                if (Actor(f, 2) is { } spawned) Put(spawned, "OwnerID", Hex(f, 3));
                return;
            case 273 when f.Length > 4 && Hex(f, 3) == 0x3F:
                if (Actor(f, 2) is { } changed) Put(changed, "WeaponId", Hex(f, 4));
                return;
        }
    }

    /// <param name="request">{"call":"getCombatants","ids":[...],"names":[...]}; neither = everybody.</param>
    public string Answer(string request) {
        var ask = JsonNode.Parse(request)!;
        var ids = ask["ids"]?.AsArray().Select(n => n is null ? 0 : (uint)n.GetValue<double>()).ToHashSet() ?? [];
        var names = ask["names"]?.AsArray().Select(n => n?.GetValue<string>() ?? string.Empty).ToHashSet(StringComparer.OrdinalIgnoreCase) ?? [];
        var found = actors.Where(a => (ids.Count == 0 && names.Count == 0) || ids.Contains(a.Key) || names.Contains(a.Value["Name"]!.GetValue<string>()));
        return $"{{\"combatants\":[{string.Join(',', found.Select(a => a.Value.ToJsonString()))}]}}";
    }

    private void Memory(string[] f) {
        if (f.Length < 4) return;
        if (f[2] == "Remove") {
            actors.Remove(Hex(f, 3));
            return;
        }
        if (Actor(f, 3) is not { } actor) return;
        for (var i = 4; i + 1 < f.Length; i += 2) {
            var (key, value) = (f[i], f[i + 1]);
            if (key is "Name" or "WorldName") actor[key] = value;
            else if (HexKeys.Contains(key)) Put(actor, key, Hex(f, i + 1));
            else PutNumbers(actor, f, (i + 1, key));
        }
    }

    private JsonObject? Actor(string[] f, int id, int name = -1) {
        var key = Hex(f, id);
        if (key is 0 or Nobody) return null;
        if (!actors.TryGetValue(key, out var actor)) {
            actors[key] = actor = new JsonObject { ["ID"] = key, ["Type"] = key >> 28 == 1 ? 1 : 2, ["Name"] = string.Empty };
            foreach (var number in Numbers) actor[number] = 0;
        }
        // Late lines about an actor that has left have no name.
        if (name >= 0 && name < f.Length && f[name].Length > 0) actor["Name"] = f[name];
        return actor;
    }

    private static void State(JsonObject? actor, string[] f, int hp, int place) {
        PutNumbers(actor, f, (hp, "CurrentHP"), (hp + 1, "MaxHP"), (hp + 2, "CurrentMP"), (hp + 3, "MaxMP"));
        Place(actor, f, place);
    }

    private static void Place(JsonObject? actor, string[] f, int at) =>
        PutNumbers(actor, f, (at, "PosX"), (at + 1, "PosY"), (at + 2, "PosZ"), (at + 3, "Heading"));

    private static void PutNumbers(JsonObject? actor, string[] f, params ReadOnlySpan<(int Field, string Key)> values) {
        if (actor is null) return;
        foreach (var (field, key) in values) {
            if (field < f.Length - 1 && double.TryParse(f[field], NumberStyles.Float, CultureInfo.InvariantCulture, out var v) && double.IsFinite(v)) Put(actor, key, v);
        }
    }

    private static void Put(JsonObject actor, string key, double value) => actor[key] = value;

    private static uint Hex(string[] f, int field) =>
        field < f.Length && uint.TryParse(f[field], NumberStyles.HexNumber, CultureInfo.InvariantCulture, out var v) ? v : 0;
}
