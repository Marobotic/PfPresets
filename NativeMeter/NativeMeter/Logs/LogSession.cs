namespace NativeMeter.Logs;

/// <summary>
/// Where the start of the newest session in a log is: the lines in which ACT or IINACT says what it is and how it is set
/// up. FFLogs wants them in front of everything else. Tell it every line's type, in order.
/// </summary>
internal struct LogSession() {
    private long from = -1, to = -1;

    /// <summary>In bytes. The end is -1 until something else has been written.</summary>
    public readonly (long From, long To) Header => (from, to);

    public void See(uint type, long at) {
        if (type == 253) (from, to) = (at, -1);
        else if (from >= 0 && to < 0 && type is < 249 or > 256) to = at; // its settings, debug lines and own line types
    }
}
