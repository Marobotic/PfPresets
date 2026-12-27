using System;
using System.Buffers.Binary;
using System.Collections.Generic;
using System.Linq;
using System.Runtime.InteropServices;

namespace NativeMeter.Logs;

/// <summary>
/// Searches the game's program as it lies in memory. Every place is an offset, and only spans are read: what a game update
/// makes nonsense of throws, where a pointer would end the game.
/// </summary>
internal static class PacketTable {
    // Where a packet's number becomes the code for it: add, mov, cmp, ja, lea, movsxd, mov ecx,[rdx+rax*4+table].
    private const string DispatchSignature = "41 83 C5 ?? 49 8B FC 41 81 FD ?? ?? ?? ?? 0F 87 ?? ?? ?? ?? 48 8D 15 ?? ?? ?? ?? 49 63 C5 8B 8C 82 ?? ?? ?? ??";
    private const int MostPackets = 4096; // some 900 today
    private const int Further = 0x80; // how far into a function that may only pass the packet on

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

    /// <summary>
    /// The game jumps from a packet's number to the code for it, and that code calls the function the packet is for, directly
    /// or through one that only passes it on. The numbers change with every patch, the functions hardly ever.
    /// </summary>
    /// <param name="image">The whole game.</param>
    /// <param name="codeAt">Where in it its code is.</param>
    /// <param name="known">The functions, by their place in the image.</param>
    public static Dictionary<ushort, PacketKind> Read(ReadOnlySpan<byte> image, int codeAt, int codeSize, IReadOnlyDictionary<int, PacketKind> known) {
        var dispatch = Once(image.Slice(codeAt, codeSize), DispatchSignature);
        if (dispatch < 0) throw new InvalidOperationException("The code that tells packets apart is not there, or there twice");
        dispatch += codeAt;
        var first = -(sbyte)image[dispatch + 3];
        var count = Int(image, dispatch + 10) + 1;
        var table = Int(image, dispatch + 33);
        if (count is < 1 or > MostPackets) throw new InvalidOperationException($"{count} kinds of packets can't be");
        if (table < 0 || table > image.Length - count * 4) throw new InvalidOperationException("The table of packets is not in the game");

        var packets = new Dictionary<ushort, PacketKind>();
        var codeEnd = codeAt + codeSize;
        var starts = MemoryMarshal.Cast<byte, int>(image.Slice(table, count * 4)).ToArray();
        var sorted = new SortedSet<int>(starts);
        for (var i = 0; i < count; i++) {
            var start = starts[i];
            if (start < codeAt || start >= codeEnd) continue;
            var end = Math.Min(sorted.GetViewBetween(start + 1, int.MaxValue) is { Count: > 0 } next ? next.Min : int.MaxValue, start + 0x200);
            if (Handled(image, start, end, codeAt, codeEnd, known, direct: false) is var kind and not PacketKind.None) packets[(ushort)(first + i)] = kind;
        }
        return packets;
    }

    private static PacketKind Handled(ReadOnlySpan<byte> image, int from, int to, int codeAt, int codeEnd, IReadOnlyDictionary<int, PacketKind> known, bool direct) {
        to = Math.Min(to, codeEnd - 4); // a call is five bytes
        for (var p = from; p < to; p++) {
            if (image[p] == 0xCC && image[p + 1] == 0xCC) break; // between two functions
            if (image[p] is not (0xE8 or 0xE9)) continue;
            var target = p + 5 + Int(image, p + 1);
            if (known.TryGetValue(target, out var kind)) return kind;
            // What looks like a call may lead anywhere.
            if (image[p] == 0xE8 && !direct && target >= codeAt && target < codeEnd
                && Handled(image, target, target + Further, codeAt, codeEnd, known, direct: true) is var further and not PacketKind.None) return further;
        }
        return PacketKind.None;
    }

    private static bool Fits(ReadOnlySpan<byte> code, int[] bytes) {
        for (var i = 0; i < bytes.Length; i++) if (bytes[i] >= 0 && code[i] != bytes[i]) return false;
        return true;
    }

    private static int Int(ReadOnlySpan<byte> bytes, int at) => BinaryPrimitives.ReadInt32LittleEndian(bytes[at..]);
}
