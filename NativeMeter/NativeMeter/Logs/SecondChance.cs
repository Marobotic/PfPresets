namespace NativeMeter.Logs;

/// <summary>What an error does to something that runs all the time: the first is let pass, and it starts again a few seconds later. A second within a minute ends it.</summary>
internal sealed class SecondChance {
    private const long WaitMs = 5_000, WithinMs = 60_000;

    private long? failed;

    /// <summary>It has failed just now.</summary>
    /// <returns>Whether it may try again.</returns>
    public bool Failed(long now) {
        var again = failed is not { } before || now - before > WithinMs;
        failed = now;
        return again;
    }

    /// <summary>It is too early to try again.</summary>
    public bool Waiting(long now) => now - failed < WaitMs;
}
