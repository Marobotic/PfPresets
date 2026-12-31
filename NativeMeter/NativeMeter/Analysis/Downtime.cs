using System;
using System.Collections.Generic;
using System.Linq;

namespace NativeMeter.Analysis;

/// <summary>When there was nothing to do: no enemy could be hit, or the player was stunned. xivanalysis's Downtime, Invulnerability and UnableToAct.</summary>
internal static class Downtime {
    /// <summary>An enemy counts from the first thing done to it, or from when the game says it can be targeted, until it can't be any more or dies.</summary>
    public static List<Span> Of(PullRecord pull, IGameFacts facts) {
        var (nobody, stunned) = Parts(pull, facts);
        return Spans.Merge(nobody.Concat(stunned));
    }

    /// <summary>The same by its reason: nobody was there to be hit, and the player could do nothing. They may lie over each other.</summary>
    public static (List<Span> Nobody, List<Span> Stunned) Parts(PullRecord pull, IGameFacts facts) {
        var away = new Dictionary<uint, (List<Span> Spans, long? Since)>();
        var stunned = new List<Span>();
        long stunSince = 0;
        var stuns = new HashSet<(uint, uint)>();

        foreach (var e in pull.Events) {
            switch (e.What) {
                case What.Begin or What.Action or What.Hit when !away.TryGetValue(e.Who, out var seen) || seen.Since == long.MinValue: Back(e.Who, e.At - 1); break;
                case What.Targetable: Back(e.Who, e.At); break;
                case What.Untargetable or What.Death when pull.Foes.Contains(e.Who): {
                    // One that was never hit has been away all along.
                    var foe = away.TryGetValue(e.Who, out var known) ? known : ([], long.MinValue);
                    away[e.Who] = foe with { Since = foe.Since ?? e.At };
                    break;
                }
                case What.Gain when e.Who == pull.Player && facts.Status(e.Id) is { StopsActing: true }:
                    if (stuns.Count == 0) stunSince = e.At;
                    stuns.Add((e.Id, e.Source));
                    break;
                case What.Lose when stuns.Remove((e.Id, e.Source)) && stuns.Count == 0:
                    stunned.Add(new Span(stunSince, e.At));
                    break;
            }
        }
        if (stuns.Count > 0) stunned.Add(new Span(stunSince, pull.End));

        List<Span>? nobody = null;
        foreach (var (spans, since) in away.Values) {
            // Only ever seen going away: it says nothing about when there was something to hit.
            if (since == long.MinValue) continue;
            if (since is { } from) spans.Add(new Span(from, pull.End));
            nobody = nobody is null ? spans : Spans.Both(nobody, spans);
        }
        return (InPull(nobody ?? []), InPull(stunned));

        List<Span> InPull(IEnumerable<Span> spans) => Spans.Merge(spans.Select(s => new Span(Math.Max(s.From, pull.Start), Math.Min(s.To, pull.End))).Where(s => s.Length > 0));

        void Back(uint who, long at) {
            if (!pull.Foes.Contains(who)) return;
            var foe = away.TryGetValue(who, out var known) ? known : ([], long.MinValue);
            if (foe.Since is { } from) foe.Spans.Add(new Span(from, at));
            away[who] = (foe.Spans, null);
        }
    }

    /// <summary>Whether it is downtime at one moment. xivanalysis looks a millisecond further than it says.</summary>
    public static bool At(IReadOnlyList<Span> downtime, long at) => downtime.Any(s => s.From <= at + 1 && at <= s.To);
}
