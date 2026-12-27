namespace NativeMeter.Callouts;

/// <summary>Gets every log line as it is written: the whole line with its hash, without the line break.</summary>
public interface ILogLineSink {
    void Line(ReadOnlySpan<byte> utf8Line, int type, DateTime serverTimeUtc);
}
