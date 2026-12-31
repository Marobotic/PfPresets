using System;
using System.Collections.Generic;
using System.Linq;

namespace NativeMeter.Analysis;

/// <summary>What of a pull the analysis looks at.</summary>
internal enum What : byte {
    /// <summary>The player begins to cast.</summary>
    Begin,
    /// <summary>The player's action. <see cref="Happening.Value"/> is how many it hit.</summary>
    Action,
    /// <summary>The player's cast was broken off.</summary>
    Cancel,
    /// <summary>A status on the player, or one of the player's on an enemy. <see cref="Happening.Value"/> is its stacks.</summary>
    Gain, Lose,
    /// <summary>Of the player or an enemy.</summary>
    Death,
    /// <summary>Somebody else did something to this enemy, so it can be hit.</summary>
    Hit,
    Targetable, Untargetable,
}

/// <param name="Id">The action or the status. An item is <see cref="Happening.Item"/> and its own number.</param>
/// <param name="Who">Whom it happened to: the target of an action, the bearer of a status.</param>
/// <param name="Bonus">Of an action: the percent its combo or position added.</param>
internal readonly record struct Happening(long At, What What, uint Id, uint Who, uint Source = 0, int Value = 0, float Seconds = 0, int Bonus = 0, bool Landed = false) {
    public const uint Item = 0x2000000;
}

/// <summary>A pull as it was, in the log's own time (ms). What came up to ten seconds before it is there too: the opener's first cast, and what was already up.</summary>
/// <param name="Foes">Who of those it happened to is an enemy, and no pet.</param>
internal sealed record PullRecord(long Start, long End, uint Player, uint JobId, int Level, int SkillSpeed, int SpellSpeed, int PartySize, bool Won, IReadOnlySet<uint> Foes, IReadOnlyList<Happening> Events) {
    /// <summary>What the player used in the minutes before those ten seconds, oldest first: it may not be back yet.</summary>
    public IReadOnlyList<(uint Id, long At)> Earlier { get; init; } = [];

    /// <summary>How long before the pull what happens still belongs to it.</summary>
    public const long Before = 10_000;

    public double Seconds(long at) => (at - Start) / 1000.0;

    /// <summary>What is left of 1000 with skill and with spell speed, when that is known from more than is in here.</summary>
    public double[]? Speeds { get; init; }

    /// <summary>A stretch of this pull, one boss's, as a pull of its own: with what was up, what was used and who was dead when it began.</summary>
    /// <param name="speeds">Worked out over the whole pull: a part has fewer casts to tell it from.</param>
    public PullRecord Part(long from, long to, double[] speeds) {
        var since = from - Before;
        var up = new Dictionary<(uint, uint, uint), Happening>();
        var dead = false;
        foreach (var e in Events) {
            if (e.At >= since) break;
            var its = (e.Id, e.Who, e.Source);
            if (e.What == What.Gain) up[its] = e;
            else if (e.What == What.Lose) up.Remove(its);
        }
        foreach (var e in Events) {
            if (e.At >= from) break;
            if (e.What == What.Death && e.Who == Player) dead = true;
            else if (e.What is What.Action or What.Begin) dead = false;
        }
        var before = up.Values.Select(u => (Gain: u, Until: PullAnalyzer.Until(u))).Where(u => u.Until is null || u.Until > since)
            .Select(u => u.Gain with { At = since, Seconds = u.Until is { } until ? (until - since) / 1000f : u.Gain.Seconds });
        var events = before.Concat(Events.Where(e => e.At >= since && e.At <= to));
        if (dead) events = events.Append(new Happening(from, What.Death, 0, Player)).OrderBy(e => e.At);
        return this with {
            Start = from, End = to, Speeds = speeds, Events = [.. events], Won = Won || to < End,
            Earlier = [.. Earlier, .. Events.Where(e => e.What == What.Action && e.At < since).Select(e => (e.Id, e.At))],
        };
    }
}

/// <summary>A stretch of time, in ms.</summary>
internal readonly record struct Span(long From, long To) {
    public long Length => To - From;
}

internal static class Spans {
    /// <summary>The same time in as few stretches as it takes, in order.</summary>
    public static List<Span> Merge(IEnumerable<Span> spans) {
        var sorted = new List<Span>(spans);
        sorted.Sort((a, b) => a.From.CompareTo(b.From));
        var merged = new List<Span>();
        foreach (var s in sorted) {
            if (merged.Count > 0 && s.From <= merged[^1].To) merged[^1] = merged[^1] with { To = Math.Max(merged[^1].To, s.To) };
            else merged.Add(s);
        }
        return merged;
    }

    /// <summary>How much of from..to lies in these. They must not overlap.</summary>
    public static long Within(IReadOnlyList<Span> spans, long from, long to) {
        long sum = 0;
        foreach (var s in spans) sum += Math.Max(0, Math.Min(s.To, to) - Math.Max(s.From, from));
        return sum;
    }

    /// <summary>What lies in every one of two sets.</summary>
    public static List<Span> Both(IReadOnlyList<Span> a, IReadOnlyList<Span> b) {
        var both = new List<Span>();
        for (int i = 0, j = 0; i < a.Count && j < b.Count;) {
            var (from, to) = (Math.Max(a[i].From, b[j].From), Math.Min(a[i].To, b[j].To));
            if (from <= to) both.Add(new Span(from, to));
            if (a[i].To < b[j].To) i++; else j++;
        }
        return both;
    }
}
