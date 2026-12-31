#if PFP_RATINGS
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using NativeMeter.Analysis;

namespace PfPresets
{
    internal sealed class StatsRequest
    {
        public string Name { get; set; } = string.Empty;
        public string World { get; set; } = string.Empty;
        /// <summary>Reads what has come since from FFLogs, when what is saved is old enough.</summary>
        public bool Refresh { get; set; }
        /// <summary>The time of what is here already: then its fights aren't sent again.</summary>
        public string? Have { get; set; }
        /// <summary>The place of a fight that should be in it, also when it was a while ago. 0 for none.</summary>
        public uint Zone { get; set; }
        /// <summary>The newest reports will do.</summary>
        public bool Quick { get; set; }
    }

    /// <summary>Somebody's latest fights on FFLogs, as our server saved them.</summary>
    internal sealed class StatsResponse
    {
        /// <summary>As the server wrote it. Null when nobody has asked for them yet.</summary>
        public string? FetchedAt { get; set; }
        public int AgeSec { get; set; }
        /// <summary>unfetched | ok | hidden | notfound.</summary>
        public string Status { get; set; } = string.Empty;
        public bool Queued { get; set; }
        /// <summary>The server reads no more this hour.</summary>
        public bool Busy { get; set; }
        public int RefreshAfterSec { get; set; }
        public bool Same { get; set; }
        public List<StatFight> Fights { get; set; } = new();
    }

    /// <summary>One pull. The names are as short as they are sent: there are a few dozen of these with a thousand events each.</summary>
    internal sealed class StatFight
    {
        /// <summary>The report and the fight's number in it.</summary>
        public string C { get; set; } = string.Empty;
        public int F { get; set; }
        /// <summary>The territory.</summary>
        public uint Z { get; set; }
        /// <summary>Whether it was cleared.</summary>
        public bool K { get; set; }
        /// <summary>How many were there.</summary>
        public int N { get; set; }
        /// <summary>When it began, unix ms, and how many seconds it went on.</summary>
        public long At { get; set; }
        public double S { get; set; }
        /// <summary>The job.</summary>
        public uint J { get; set; }
        /// <summary>See <see cref="OtherPull"/>.</summary>
        public double[][] X { get; set; } = Array.Empty<double[]>();
    }

    /// <summary>A pull out of somebody's logs, judged like one of the player's own.</summary>
    internal sealed record SavedPull(PullReport Report, uint Territory, bool Cleared, int Players, int Level, string Code, int Fight)
    {
        public string Link => $"https://www.fflogs.com/reports/{Code}#fight={Fight}";
    }

    /// <summary>
    /// What the server has saved of how somebody does. It is the same for everybody who looks, and it is read from FFLogs again
    /// only when somebody presses the update button.
    /// </summary>
    internal sealed class PlayerStats
    {
        private static readonly TimeSpan PollAfter = TimeSpan.FromSeconds(1.5), GiveUp = TimeSpan.FromMinutes(4), PressRest = TimeSpan.FromSeconds(20);

        private sealed class Entry
        {
            public StatsResponse? Latest;
            public DateTime AppliedAt, ReadAt, WaitingSince, PressedAt;
            public volatile bool InFlight;
            public Task<IReadOnlyList<SavedPull>>? Judged;
            public bool Failed;
        }

        private readonly PfApiClient api;
        private readonly MeterHost meter;
        private readonly Func<uint, int> levelOf;
        private readonly ConcurrentDictionary<string, Entry> entries = new();

        /// <param name="levelOf">The level a duty is done at, by its territory.</param>
        public PlayerStats(PfApiClient api, MeterHost meter, Func<uint, int> levelOf) => (this.api, this.meter, this.levelOf) = (api, meter, levelOf);

        /// <summary>Every frame that somebody's profile is open: reads what is saved once, and again while the server is at it.</summary>
        public void Ensure(CharacterIdentity who)
        {
            if (!who.IsValid || !meter.Running)
                return;
            Entry e = entries.GetOrAdd(who.Key, _ => new Entry());
            if (e.InFlight || DateTime.UtcNow - e.ReadAt < PollAfter || (e.Latest != null && !e.Latest.Queued) || (e.Failed && DateTime.UtcNow - e.ReadAt < TimeSpan.FromMinutes(1)))
                return;
            if (e.Latest is { Queued: true } && DateTime.UtcNow - e.WaitingSince > GiveUp)
            {
                e.Latest.Queued = false;
                return;
            }
            Read(who, e, refresh: false);
        }

        /// <summary>For a row of the party: has them read when nobody has today, and their latest pulls of the fight with it.</summary>
        public void EnsureParty(CharacterIdentity who, uint zone)
        {
            Ensure(who);
            if (entries.TryGetValue(who.Key, out var e) && e is { InFlight: false, Latest: { Queued: false } latest } && e.PressedAt == default
                && (latest.FetchedAt == null || Age(who) > TimeSpan.FromHours(6)))
                Request(who, zone, quick: true);
        }

        /// <summary>The update button.</summary>
        public void Request(CharacterIdentity who, uint zone = 0, bool quick = false)
        {
            if (!who.IsValid || !meter.Running || Pending(who) || Wait(who) > TimeSpan.Zero)
                return;
            Entry e = entries.GetOrAdd(who.Key, _ => new Entry());
            e.PressedAt = e.WaitingSince = DateTime.UtcNow;
            Read(who, e, refresh: true, zone, quick);
        }

        /// <summary>Nothing of them is saved yet, and nobody here has asked either: the first who opens a profile does.</summary>
        public bool NeverRead(CharacterIdentity who) => entries.TryGetValue(who.Key, out var e) && !e.InFlight && e.PressedAt == default && e.Latest is { FetchedAt: null, Queued: false };

        public bool Pending(CharacterIdentity who) => entries.TryGetValue(who.Key, out var e) && (e.Latest?.Queued == true || (e.InFlight && DateTime.UtcNow - e.PressedAt < PressRest));

        /// <summary>How long what is saved is still too new to be read again.</summary>
        public TimeSpan Wait(CharacterIdentity who)
        {
            if (!entries.TryGetValue(who.Key, out var e))
                return TimeSpan.Zero;
            TimeSpan left = e.PressedAt + PressRest - DateTime.UtcNow;
            if (e.Latest is { FetchedAt: not null } known && TimeSpan.FromSeconds(known.RefreshAfterSec - known.AgeSec) - (DateTime.UtcNow - e.AppliedAt) is var cooling && cooling > left)
                left = cooling;
            return left > TimeSpan.Zero ? left : TimeSpan.Zero;
        }

        /// <summary>How old what is saved is. Null when nothing is.</summary>
        public TimeSpan? Age(CharacterIdentity who) => entries.TryGetValue(who.Key, out var e) && e.Latest is { FetchedAt: not null } known
            ? TimeSpan.FromSeconds(known.AgeSec) + (DateTime.UtcNow - e.AppliedAt) : null;

        /// <summary>The server has read as much as it may this hour, and said so to the last press.</summary>
        public bool Busy(CharacterIdentity who) => entries.TryGetValue(who.Key, out var e) && e.Latest?.Busy == true && DateTime.UtcNow - e.PressedAt < TimeSpan.FromSeconds(12);

        /// <summary>Null until something is saved and judged.</summary>
        public IReadOnlyList<SavedPull>? Of(CharacterIdentity who) =>
            entries.TryGetValue(who.Key, out var e) && e.Judged is { IsCompletedSuccessfully: true } done && done.Result.Count > 0 ? done.Result : null;

        private void Read(CharacterIdentity who, Entry e, bool refresh, uint zone = 0, bool quick = false)
        {
            e.InFlight = true;
            e.ReadAt = DateTime.UtcNow;
            var request = new StatsRequest { Name = who.Name, World = who.World, Refresh = refresh, Have = e.Latest?.FetchedAt, Zone = zone, Quick = quick };
            _ = Task.Run(async () =>
            {
                try
                {
                    var answer = await api.GetStatsAsync(request).ConfigureAwait(false);
                    e.Failed = !answer.IsOk;
                    if (!answer.IsOk || answer.Value is not { } value)
                        return;
                    if (!value.Same)
                        e.Judged = Task.FromResult(Judge(value.Fights, who));
                    value.Fights = new List<StatFight>(); // a megabyte that nobody needs any more
                    (e.Latest, e.AppliedAt) = (value, DateTime.UtcNow);
                }
                catch (Exception)
                {
                    e.Failed = true; // the next look asks again
                }
                finally
                {
                    e.InFlight = false;
                }
            });
        }

        private IReadOnlyList<SavedPull> Judge(List<StatFight> fights, CharacterIdentity who)
        {
            var judged = new List<SavedPull>();
            foreach (StatFight f in fights)
            {
                var pull = new OtherPull(f.J, f.S, f.X) { Level = levelOf(f.Z), Won = f.K, Phases = new[] { new BossPhase(string.Empty, 0, f.S, 0, 1) } };
                if (meter.ReportOf(pull, f.Z, DateTimeOffset.FromUnixTimeMilliseconds(f.At).UtcDateTime) is { } report)
                    judged.Add(new SavedPull(report with { Party = new[] { new PartyMark(who.Name, f.J, report.Uptime, who.World) } }, f.Z, f.K, f.N, pull.Level, f.C, f.F));
            }
            return judged.OrderBy(p => p.Report.StartUtc).ToList();
        }
    }
}
#endif
