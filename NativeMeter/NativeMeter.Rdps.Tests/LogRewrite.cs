using System.Globalization;

using NativeMeter.Callouts;
using NativeMeter.Logs;

namespace NativeMeter.Rdps.Tests;

/// <summary>
/// Reads one log line into the typed values the game would hand us and writes it again through the public calls of
/// <see cref="NetworkLog"/>. Numbers really are parsed to uint, float and so on, so a wrong format can't slip through.
/// </summary>
internal static class LogRewrite {
    private static readonly HashSet<string> IdFields = ["PCTargetID", "NPCTargetID", "BNpcNameID", "BNpcID", "TargetID", "OwnerID", "CastTargetID"];
    private static readonly HashSet<string> TextFields = ["Name", "WorldName"];

    /// <param name="f">The line split at the bars, without the hash.</param>
    /// <returns>False when the type isn't one the writer knows.</returns>
    public static bool Line(NetworkLog log, string[] f) {
        var at = DateTimeOffset.ParseExact(f[1], "O", CultureInfo.InvariantCulture);
        switch (f[0]) {
            case "00": log.Chat(at, H(f[2]), f[3], f[4]); break;
            case "01": log.Zone(at, H(f[2]), f[3]); break;
            case "02": log.PrimaryPlayer(at, H(f[2]), f[3]); break;
            case "03": log.AddCombatant(at, Actor(f)); break;
            case "04": log.RemoveCombatant(at, Actor(f)); break;
            case "11": log.Party(at, (int)U(f[2]), f[3..].Select(H).ToArray()); break;
            case "12": log.PlayerStats(at, U(f[2]), f[3..18].Select(s => (int)U(s)).ToArray(), ulong.Parse(f[18], NumberStyles.HexNumber)); break;
            case "20": log.StartsCasting(at, H(f[2]), f[3], H(f[4]), f[5], H(f[6]), f[7], R(f[8]), Spot(f, 9)); break;
            case "21" or "22": Ability(log, at, f); break;
            case "23": log.CastCancelled(at, H(f[2]), f[3], H(f[4]), f[5], f[6] == "Interrupted"); break;
            case "24": log.Tick(at, H(f[2]), f[3], f[4] == "HoT", H(f[5]), H(f[6]), Vitals(f, 7), H(f[17]), f[18], H(f[19]), Vitals(f, 20)); break;
            case "25": log.Death(at, H(f[2]), f[3], H(f[4]), f[5]); break;
            case "26": log.StatusGained(at, H(f[2]), f[3], R(f[4]), H(f[5]), f[6], H(f[7]), f[8], H(f[9]), U(f[10]), Maybe(f[11])); break;
            case "27": log.HeadMarker(at, H(f[2]), f[3], H(f[6]), H(f[7]), H(f[4])); break;
            case "28": log.Waymark(at, f[2] == "Add", U(f[3]), H(f[4]), f[5], R(f[6]), R(f[7]), R(f[8])); break;
            case "29": log.Sign(at, f[2] == "Add", U(f[3]), H(f[4]), f[5], H(f[6]), f[7]); break;
            case "30": log.StatusLost(at, H(f[2]), f[3], H(f[5]), f[6], H(f[7]), f[8], H(f[9]), U(f[10]), Maybe(f[11])); break;
            case "31": log.Gauge(at, H(f[2]), f[3..].Select(H).ToArray()); break;
            case "33": log.Director(at, H(f[2]), H(f[3]), H(f[4]), H(f[5]), H(f[6]), H(f[7])); break;
            case "34": log.NameToggle(at, H(f[2]), f[3], H(f[4]), f[5], f[6] == "01"); break;
            case "35": log.Tether(at, H(f[2]), f[3], H(f[4]), f[5], H(f[8])); break;
            case "36": log.LimitBreak(at, H(f[2]), U(f[3])); break;
            case "37": log.EffectResult(at, H(f[2]), f[3], H(f[4]), U(f[5]), State(f, 6), Spot(f, 11), Words(f, 15)); break;
            case "38": log.StatusList(at, H(f[2]), f[3], H(f[4]), U(f[5]), State(f, 6)!.Value, Spot(f, 11), Words(f, 15)); break;
            case "39": log.VitalsUpdate(at, H(f[2]), f[3], U(f[4]), Maybe(f[5]), U(f[6]), Maybe(f[7]), Spot(f, 10)); break;
            case "40": log.Map(at, U(f[2]), f[3], f[4], f[5]); break;
            case "41": log.SystemMessage(at, H(f[2]), H(f[3]), H(f[4]), H(f[5]), H(f[6])); break;
            case "249" or "250" or "251" or "253": log.Header(at, (int)U(f[0]), f[2]); break;
            case "256": log.LineRegistered(at, U(f[2]), f[3], f[4], U(f[5])); break;
            case "257": log.MapEffect(at, f[2].Length == 0 ? 0 : H(f[2]), H(f[3]) >> 16, H(f[3]) & 0xFFFF, H(f[4])); break;
            case "258": log.Fate(at, f[2], H(f[4]), H(f[5]), H(f[6]), H(f[7]), H(f[8]), H(f[9])); break;
            case "260": log.InCombat(at, f[2] == "1", f[3] == "1", f[4] == "1", f[5] == "1"); break;
            case "261": Memory(log, at, f); break;
            case "263": log.CastExtra(at, H(f[2]), H(f[3]), R(f[4]), R(f[5]), R(f[6]), R(f[7])); break;
            case "264": log.AbilityExtra(at, H(f[2]), H(f[3]), H(f[4]), f[5] == "1" ? (R(f[6]), R(f[7]), R(f[8])) : null, R(f[9]), H(f[10])); break;
            case "265": log.ContentFinder(at, f[2], f[3], f[4] == "True", (int)U(f[5]), (int)U(f[6]), (int)U(f[7]), (int)U(f[8]), (int)U(f[9])); break;
            case "266": log.NpcYell(at, H(f[2]), H(f[3]), H(f[4])); break;
            case "267": log.BattleTalk(at, H(f[2]), H(f[3]), H(f[4]), H(f[5]), U(f[6]), H(f[7]), H(f[8]), H(f[9]), H(f[10])); break;
            case "268": log.Countdown(at, H(f[2]), H(f[3]), U(f[4]), H(f[5]), f[6]); break;
            case "269": log.CountdownCancel(at, H(f[2]), H(f[3]), f[4]); break;
            case "270": log.Move(at, H(f[2]), R(f[3]), H(f[4]), H(f[5]), R(f[6]), R(f[7]), R(f[8])); break;
            case "271": log.SetPosition(at, H(f[2]), R(f[3]), (byte)H(f[4]), (byte)H(f[5]), R(f[6]), R(f[7]), R(f[8])); break;
            case "272": log.SpawnExtra(at, H(f[2]), H(f[3]), H(f[4]), H(f[5])); break;
            case "273": log.ActorControl(at, H(f[2]), H(f[3]), H(f[4]), H(f[5]), H(f[6]), H(f[7])); break;
            case "274": log.ActorControlSelf(at, H(f[2]), H(f[3]), H(f[4]), H(f[5]), H(f[6]), H(f[7]), H(f[8]), H(f[9])); break;
            default: return false;
        }
        return true;
    }

    private static void Ability(NetworkLog log, DateTimeOffset at, string[] f) {
        Span<ulong> effects = stackalloc ulong[8];
        for (var i = 0; i < 8; i++) effects[i] = H(f[8 + i * 2]) | (ulong)H(f[9 + i * 2]) << 32;
        var use = new AbilityUse(H(f[2]), f[3], H(f[50]), f[5], H(f[44]), (int)U(f[46]), H(f[47]), f[48],
            H(f[49]), H(f[51]), R(f[52]), (ushort)H(f[53]), Vitals(f, 34));
        log.Ability(at, use, f[0] == "22", H(f[6]), f[7], (int)U(f[45]), effects, Vitals(f, 24));
    }

    private static void Memory(NetworkLog log, DateTimeOffset at, string[] f) {
        log.BeginMemory(at, f[2], H(f[3]));
        for (var i = 4; i + 1 < f.Length; i += 2) {
            var (field, value) = (f[i], f[i + 1]);
            if (IdFields.Contains(field)) log.MemoryId(field, H(value));
            else if (TextFields.Contains(field)) log.Memory(field, value);
            else if (value.Contains('.') || value == "NaN") log.Memory(field, R(value));
            else log.Memory(field, long.Parse(value, CultureInfo.InvariantCulture));
        }
        log.EndMemory();
    }

    private static Combatant Actor(string[] f) =>
        new(H(f[2]), f[3], H(f[4]), H(f[5]), H(f[6]), H(f[7]), f[8], U(f[9]), U(f[10]), Vitals(f, 11)!.Value);

    private static Vitals? Vitals(string[] f, int i) => f[i].Length == 0 ? null : new(U(f[i]), U(f[i + 1]), U(f[i + 2]), U(f[i + 3]), Spot(f, i + 6)!.Value);
    private static Place? Spot(string[] f, int i) => f[i].Length == 0 ? null : new(R(f[i]), R(f[i + 1]), R(f[i + 2]), R(f[i + 3]));
    private static ResultState? State(string[] f, int i) => f[i].Length == 0 ? null : new(U(f[i]), U(f[i + 1]), U(f[i + 2]), U(f[i + 3]));

    // Words the public log's anonymiser blanked read as 0; the test doesn't compare those fields.
    private static uint[] Words(string[] f, int i) => f.Length <= i ? [] : f[i..].Select(s => s.Length == 0 ? 0 : H(s)).ToArray();

    private static uint H(string s) => uint.Parse(s, NumberStyles.HexNumber, CultureInfo.InvariantCulture);
    private static uint U(string s) => uint.Parse(s, NumberStyles.None, CultureInfo.InvariantCulture);
    private static uint? Maybe(string s) => s.Length == 0 ? null : U(s);
    private static float R(string s) => float.Parse(s, NumberStyles.Float, CultureInfo.InvariantCulture);
}

/// <summary>Keeps the lines, with the line breaks a file has.</summary>
internal sealed class LineList : ILogLineSink {
    public readonly MemoryStream Written = new();
    public string Text => System.Text.Encoding.UTF8.GetString(Written.ToArray());

    public void Line(ReadOnlySpan<byte> utf8Line, int type, DateTime serverTimeUtc) {
        Written.Write(utf8Line);
        Written.Write("\r\n"u8);
    }
}
