using System;
using System.Buffers.Binary;
using System.Linq;

namespace NativeMeter.Logs;

/// <summary>
/// Searches the game's program as it lies in memory. Every place is an offset, and only spans are read: what a game update
/// makes nonsense of throws, where a pointer would end the game.
/// </summary>
internal static class PacketTable {
    /// <summary>Where the signature fits, or -1 when that is nowhere, or in more than one place: then it doesn't say any more which one is meant.</summary>
    public static int Once(ReadOnlySpan<byte> code, string signature) {
        var bytes = signature.Split(' ').Select(b => b[0] == '?' ? -1 : Convert.ToInt32(b, 16)).ToArray();
        // Its longest part without a gap is what is searched for, which is quick.
        var part = signature.Split('?', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).MaxBy(p => p.Length)!;
        var needle = Convert.FromHexString(part.Replace(" ", ""));
        var ahead = signature[..signature.IndexOf(part, StringComparison.Ordinal)].Count(c => c == ' ');
        var found = -1;
        for (var from = 0; code[from..].IndexOf(needle) is var next and >= 0; from += next + 1) {
            var at = from + next - ahead;
            if (at < 0 || at + bytes.Length > code.Length || !Fits(code[at..], bytes)) continue;
            if (found >= 0) return -1;
            found = at;
        }
        return found;
    }

    /// <summary>Where the call leads that exactly one of the signatures finds, or -1.</summary>
    public static int Called(ReadOnlySpan<byte> code, string[] signatures) {
        var found = -1;
        foreach (var signature in signatures) {
            var at = Once(code, signature);
            if (at < 0) continue;
            if (found >= 0) return -1;
            found = at;
        }
        if (found < 0) return -1;
        var target = found + 5 + Int(code, found + 1);
        return target >= 0 && target < code.Length ? target : -1;
    }

    private static bool Fits(ReadOnlySpan<byte> code, int[] bytes) {
        for (var i = 0; i < bytes.Length; i++) if (bytes[i] >= 0 && code[i] != bytes[i]) return false;
        return true;
    }

    private static int Int(ReadOnlySpan<byte> bytes, int at) => BinaryPrimitives.ReadInt32LittleEndian(bytes[at..]);
}
