using System;
using System.Collections.Generic;
using System.Linq;

namespace NativeMeter.Logs;

/// <summary>A status on an actor. Seconds are negative while the server has yet to confirm it, and 0 when it doesn't run out.</summary>
public readonly record struct LogStatus(uint Id, uint Stacks, float Seconds, uint Source);

/// <summary>
/// Decides when a status is written as gained (26) or lost (30), as ACT's parser does. The server tells everything twice,
/// so only news counts: a status that wasn't there, other stacks, or clearly more time than was left.
/// </summary>
public sealed class StatusTable {
    private const float MoreTime = 2; // seconds

    private sealed class Entry {
        public LogStatus Status;
        public long At;
        public int Slot;
    }

    private readonly Dictionary<uint, List<Entry>> actors = [];
    private readonly List<(int Slot, bool Gained, LogStatus Status)> news = [];

    /// <param name="gained">Written as 26 if true, as 30 if false.</param>
    public delegate void News(bool gained, in LogStatus status);

    /// <summary>The whole list of an actor's statuses, by slot. Empty slots have the id 0.</summary>
    /// <param name="hidden">Statuses that are never written: the free company's buffs.</param>
    public void List(uint actor, ReadOnlySpan<LogStatus> slots, long at, Func<uint, bool> hidden, News write) {
        var known = Of(actor);
        news.Clear();
        for (var i = known.Count - 1; i >= 0; i--) {
            if (IndexOf(slots, known[i].Status) >= 0) continue;
            if (!hidden(known[i].Status.Id)) news.Add((known[i].Slot * 2, false, known[i].Status));
            known.RemoveAt(i);
        }
        for (var slot = 0; slot < slots.Length; slot++) {
            if (slots[slot].Id == 0) continue;
            if (Take(known, slots[slot], slot, at) && !hidden(slots[slot].Id)) news.Add((slot * 2 + 1, true, slots[slot]));
        }
        news.Sort(static (a, b) => a.Slot.CompareTo(b.Slot));
        foreach (var n in news) write(n.Gained, n.Status);
    }

    /// <summary>One status that a hit has put on an actor. Whatever was in its slot until now is gone.</summary>
    public void Result(uint actor, in LogStatus status, int slot, long at, News write) {
        var known = Of(actor);
        for (var i = 0; i < known.Count; i++) {
            var old = known[i].Status;
            if (known[i].Slot != slot || old.Id == status.Id && old.Source == status.Source) continue;
            known.RemoveAt(i);
            write(false, old);
            break;
        }
        if (Take(known, status, slot, at)) write(true, status);
    }

    /// <summary>What is known of an actor, once more: it is written again when the actor has changed, or the zone has.</summary>
    public void Again(uint actor, Func<uint, bool> hidden, News write) {
        if (!actors.TryGetValue(actor, out var known)) return;
        foreach (var e in known.OrderBy(e => e.Slot)) if (!hidden(e.Status.Id)) write(true, e.Status);
    }

    /// <summary>The server says only that the stacks have changed. False if it isn't news.</summary>
    public bool Stacks(uint actor, uint id, uint stacks, out LogStatus status) {
        foreach (var e in Of(actor)) {
            if (e.Status.Id != id || e.Status.Stacks == stacks) continue;
            status = e.Status = e.Status with { Stacks = stacks };
            return true;
        }
        status = default;
        return false;
    }

    public void Forget(uint actor) => actors.Remove(actor);

    private List<Entry> Of(uint actor) => actors.TryGetValue(actor, out var list) ? list : actors[actor] = [];

    private static bool Take(List<Entry> known, in LogStatus status, int slot, long at) {
        foreach (var e in known) {
            if (e.Status.Id != status.Id || e.Status.Source != status.Source) continue;
            e.Slot = slot;
            var left = MathF.Abs(e.Status.Seconds) - (at - e.At) / 1000f;
            if (e.Status.Stacks == status.Stacks && (status.Seconds == 0 || e.Status.Seconds == 0 || MathF.Abs(status.Seconds) - left <= MoreTime)) return false;
            (e.Status, e.At) = (status, at);
            return true;
        }
        known.Add(new Entry { Status = status, At = at, Slot = slot });
        return true;
    }

    private static int IndexOf(ReadOnlySpan<LogStatus> slots, in LogStatus status) {
        for (var i = 0; i < slots.Length; i++) if (slots[i].Id == status.Id && slots[i].Source == status.Source) return i;
        return -1;
    }
}
