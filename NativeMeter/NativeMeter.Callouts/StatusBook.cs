namespace NativeMeter.Callouts;

/// <summary>
/// Decides when a status counts as gained or lost, the way the network log does. The server tells us twice: the
/// status list that comes with the hit, then the confirmation up to a second later. Only the first is a gain;
/// a longer duration or another stack count is a new one.
/// </summary>
public sealed class StatusBook {
    private const float RefreshSeconds = 1.5f;
    private const long RecentLossMs = 1500;

    private readonly record struct Key(uint Target, uint Status, uint Source);
    private sealed class Entry { public uint Count; public float Duration; public long At; public int Gone; }

    private readonly Dictionary<Key, Entry> active = [];
    private readonly Dictionary<(uint Target, uint Status), long> lostAt = [];
    private readonly HashSet<Key> present = [];

    /// <summary>A status was announced (list or confirmation). True when it is news.</summary>
    /// <param name="duration">Seconds left; negative = not confirmed yet, 0 = permanent.</param>
    public bool Gain(uint target, uint status, uint source, uint count, float duration, long now) {
        var key = new Key(target, status, Source(source));
        duration = MathF.Abs(duration);
        if (active.TryGetValue(key, out var e)) {
            e.Gone = 0;
            var left = e.Duration == 0 ? 0 : e.Duration - (now - e.At) / 1000f;
            if (e.Count == count && duration <= left + RefreshSeconds) return false;
        }
        active[key] = new Entry { Count = count, Duration = duration, At = now };
        return true;
    }

    /// <summary>The game said a status ended. True when that hasn't been reported yet; gives its source.</summary>
    public bool Lose(uint target, uint status, ref uint source, long now) {
        // The message often leaves the source out; then it is the copy with the least time left.
        var wanted = Source(source);
        Key? found = null;
        foreach (var (k, e) in active) {
            if (k.Target != target || k.Status != status) continue;
            if (k.Source == wanted) { found = k; break; }
            if (found is not { } f || Left(e, now) < Left(active[f], now)) found = k;
        }
        if (found is { } key) {
            active.Remove(key);
            source = key.Source;
        } else if (lostAt.TryGetValue((target, status), out var at) && now - at < RecentLossMs) {
            return false;
        }
        lostAt[(target, status)] = now;
        return true;
    }

    /// <summary>Start of a look at everyone's status lists.</summary>
    public void BeginLook() => present.Clear();

    public void Seen(uint target, uint status, uint source) => present.Add(new Key(target, status, Source(source)));

    /// <summary>End of the look: reports what vanished from an actor that is still here (<paramref name="lost"/>), and forgets the rest.</summary>
    public void EndLook(long now, Func<uint, bool> isHere, Action<uint, uint, uint> lost) {
        foreach (var (key, e) in active.ToArray()) {
            if (present.Contains(key)) {
                e.Gone = 0;
            } else if (!isHere(key.Target)) {
                active.Remove(key);
            } else if (++e.Gone >= 2) {
                active.Remove(key);
                lostAt[(key.Target, key.Status)] = now;
                lost(key.Target, key.Status, key.Source);
            }
        }
    }

    private static float Left(Entry e, long now) => e.Duration == 0 ? float.MaxValue : e.Duration - (now - e.At) / 1000f;
    private static uint Source(uint id) => id == 0 ? EventLines.NoTarget : id;
}
