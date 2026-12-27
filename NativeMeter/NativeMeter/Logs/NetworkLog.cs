using System;
using System.Globalization;
using System.Security.Cryptography;
using System.Text;

namespace NativeMeter.Logs;

/// <summary>Gets every log line as it is written: the whole line with its hash, without the line break.</summary>
public interface ILogLineSink { void Line(ReadOnlySpan<byte> utf8Line, int type, DateTime serverTimeUtc); }

/// <summary>
/// Makes the lines of an ACT-format network log and hands them to <paramref name="sink"/>.
/// Every line is <c>type|time|field|...|hash</c>, in UTF-8. No game or Dalamud types, and nothing is allocated per line.
/// Use from one thread.
/// </summary>
/// <remarks>
/// The hash is the first 8 bytes, in lower-case hex, of SHA-256 over the line with the line's number where the hash goes.
/// Numbering starts again at 1 on every zone line (01) and version line (253). The rule is public (nari-act, MIT,
/// github.com/xivlogs/nari-act); the tests check it against real logs.
/// </remarks>
public sealed partial class NetworkLog(ILogLineSink sink) {
    private const int ZoneType = 1, VersionType = 253, HashBytes = 8;

    private byte[] line = new byte[1024];
    private int length;
    private int lineType;
    private DateTime lineTime;

    /// <summary>Number of the last line written, counted from the last zone or version line.</summary>
    internal long Number { get; set; }

    /// <summary>The name ACT and IINACT give the file: logger version, then the local date the file was started.</summary>
    public static string FileName(Version logger, DateTime started) =>
        string.Create(CultureInfo.InvariantCulture, $"Network_{logger.Major}{logger.Minor}{logger.Build}{logger.Revision:00}_{started:yyyyMMdd}.log");

    private NetworkLog Start(int type, DateTimeOffset at) {
        length = 0;
        (lineType, lineTime) = (type, at.UtcDateTime);
        Number = type is ZoneType or VersionType ? 1 : Number + 1;
        type.TryFormat(Room(10), out var n, "00", CultureInfo.InvariantCulture);
        length += n;
        Bar();
        at.TryFormat(Room(40), out n, "O", CultureInfo.InvariantCulture);
        length += n;
        return Bar();
    }

    private void End() {
        // The number is hashed in the place where the hash goes, then the hash overwrites it.
        Number.TryFormat(Room(20), out var digits, default, CultureInfo.InvariantCulture);
        Span<byte> digest = stackalloc byte[SHA256.HashSizeInBytes];
        SHA256.HashData(line.AsSpan(0, length + digits), digest);
        Convert.TryToHexStringLower(digest[..HashBytes], Room(HashBytes * 2), out var n);
        length += n;
        sink.Line(line.AsSpan(0, length), lineType, lineTime);
    }

    /// <summary>Decimal number.</summary>
    private NetworkLog D(long value) {
        value.TryFormat(Room(21), out var n, default, CultureInfo.InvariantCulture);
        length += n;
        return Bar();
    }

    /// <summary>Upper-case hex, at least <paramref name="digits"/> long.</summary>
    private NetworkLog X(ulong value, int digits = 1) {
        value.TryFormat(Room(17), out var n, digits switch { 8 => "X8", 4 => "X4", 2 => "X2", _ => "X" }, CultureInfo.InvariantCulture);
        length += n;
        return Bar();
    }

    /// <summary>Packet data the log passes through: whole bytes of hex without leading zero bytes, and a single 0 for zero.</summary>
    private NetworkLog Raw(uint value) {
        if (value == 0) return X(0);
        value.TryFormat(Room(9), out var n, value switch { > 0xFFFFFF => "X8", > 0xFFFF => "X6", > 0xFF => "X4", _ => "X2" }, CultureInfo.InvariantCulture);
        length += n;
        return Bar();
    }

    private NetworkLog Raw(ReadOnlySpan<uint> values) {
        foreach (var v in values) Raw(v);
        return this;
    }

    /// <summary>
    /// Fixed decimals the way ACT rounds: this pattern takes a number's first seven digits and rounds those, so 14.955 is
    /// 14.96 where F2 says 14.95. A tiny negative value prints as -0.00.
    /// </summary>
    private NetworkLog R(float value, int decimals = 2) {
        value.TryFormat(Room(60), out var n, decimals == 3 ? "0.000" : "0.00", CultureInfo.InvariantCulture);
        length += n;
        return Bar();
    }

    /// <summary>Fixed decimals the way OverlayPlugin rounds.</summary>
    private NetworkLog F(float value, int decimals) {
        value.TryFormat(Room(60), out var n, decimals == 4 ? "F4" : "F3", CultureInfo.InvariantCulture);
        length += n;
        return Bar();
    }

    private NetworkLog F(double value, int decimals) {
        value.TryFormat(Room(60), out var n, decimals == 4 ? "F4" : "F3", CultureInfo.InvariantCulture);
        length += n;
        return Bar();
    }

    /// <summary>Text. A stray bar or line break would move every later field, so they are replaced.</summary>
    private NetworkLog T(string text) {
        if (text.AsSpan().IndexOfAny('|', '\r', '\n') >= 0) text = text.Replace('|', '❘').Replace('\r', ' ').Replace('\n', ' ');
        length += Encoding.UTF8.GetBytes(text, Room(Encoding.UTF8.GetMaxByteCount(text.Length)));
        return Bar();
    }

    private NetworkLog Blank(int count = 1) {
        while (count-- > 0) Bar();
        return this;
    }

    private NetworkLog Bar() {
        Room(1)[0] = (byte)'|';
        length++;
        return this;
    }

    private Span<byte> Room(int size) {
        if (line.Length - length < size) Array.Resize(ref line, Math.Max(line.Length * 2, length + size));
        return line.AsSpan(length);
    }
}
