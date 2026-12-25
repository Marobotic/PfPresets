using System.Collections.Frozen;

namespace NativeMeter.Rdps;

/// <summary>Calculates a combat snapshot from captured damage, resolved actor IDs and status windows.</summary>
public sealed class RdpsEngine
{
    private readonly IReadOnlyDictionary<uint, RaidBuff> raidBuffs;

    public RdpsEngine(IReadOnlyDictionary<uint, RaidBuff>? raidBuffs = null)
    {
        this.raidBuffs = raidBuffs?.ToFrozenDictionary() ?? RaidBuffs.Dawntrail;
    }

    /// <summary>
    /// Rates reflect all supplied events, in timestamp order. Allocation reapplies those estimates to
    /// the whole snapshot. Supply encounter time with downtime already subtracted.
    /// </summary>
    public IReadOnlyDictionary<uint, PlayerRdps> Calculate(
        IEnumerable<HitEvent> hits,
        IEnumerable<BuffWindow> buffs,
        TimeSpan activeDuration,
        StatsHint? localStats = null)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(activeDuration, TimeSpan.Zero);

        var timeline = new BuffTimeline(buffs, raidBuffs);
        var players = new Dictionary<uint, PlayerTotals>();
        var buffedHits = new List<(HitEvent Hit, HitBuffs Buffs)>();

        foreach (var hit in hits.OrderBy(hit => hit.Time))
        {
            if (!double.IsFinite(hit.Amount) || hit.Amount < 0)
                throw new ArgumentOutOfRangeException(nameof(hits), "Hit damage must be finite and nonnegative.");
            if (hit.Amount == 0)
                continue;

            var attacker = GetPlayer(players, hit.SourceId);
            var hitBuffs = timeline.ForHit(hit);
            attacker.Observe(hit, hitBuffs);
            if (hitBuffs.External is not null)
                buffedHits.Add((hit, hitBuffs));
        }

        if (localStats is { Level: 100, IsLevelSynced: false } stats &&
            players.TryGetValue(stats.SourceId, out var localPlayer))
        {
            ArgumentOutOfRangeException.ThrowIfLessThan(stats.CriticalHit, 420);
            ArgumentOutOfRangeException.ThrowIfLessThan(stats.DirectHit, 420);
            localPlayer.StatRates = HitRates.FromLevel100Stats(stats.CriticalHit, stats.DirectHit);
        }

        foreach (var (hit, hitBuffs) in buffedHits)
        {
            var attacker = players[hit.SourceId];
            var allocation = HitAllocation.Calculate(hit, hitBuffs, attacker.Rates);
            foreach (var buff in hitBuffs.External!)
            {
                var credit = allocation.ForBuff(buff, hitBuffs);
                if (credit <= 0)
                    continue;

                attacker.Receive(buff, credit);
                GetPlayer(players, buff.SourceId).Give(buff.StatusId, hit.SourceId, credit);
            }
        }

        return players.ToFrozenDictionary(pair => pair.Key, pair => pair.Value.ToResult(pair.Key, activeDuration));
    }

    private static PlayerTotals GetPlayer(Dictionary<uint, PlayerTotals> players, uint playerId)
    {
        if (!players.TryGetValue(playerId, out var player))
            players.Add(playerId, player = new());
        return player;
    }

    private sealed class PlayerTotals
    {
        private readonly Dictionary<uint, double> given = [];
        private readonly Dictionary<uint, double> received = [];
        private readonly Dictionary<uint, Dictionary<uint, double>> givenTo = [];
        private double damage;
        private double receivedSingleTarget;
        private RateEstimator crit;
        private RateEstimator dh;

        public HitRates? StatRates { get; set; }
        public HitRates Rates => StatRates ?? new HitRates(crit.Rate, dh.Rate);

        public void Observe(HitEvent hit, HitBuffs buffs)
        {
            damage += hit.Amount;
            if (!hit.IsDot)
            {
                crit.Observe(hit.IsCrit, hit.IsAutoCrit, buffs.ObservedCritBonus);
                dh.Observe(hit.IsDh, hit.IsAutoDh, buffs.ObservedDhBonus);
            }
            else if (hit.Snapshot is { CritRateLowByte: { } lowByte })
            {
                crit.OverrideFromDot(lowByte, buffs.ObservedCritBonus);
            }
        }

        public void Receive(ExternalBuff buff, double credit)
        {
            Add(received, buff.StatusId, credit);
            if (buff.Scope == BuffScope.SingleTarget)
                receivedSingleTarget += credit;
        }

        public void Give(uint statusId, uint recipient, double credit)
        {
            Add(given, statusId, credit);
            if (!givenTo.TryGetValue(statusId, out var recipients))
                givenTo.Add(statusId, recipients = []);
            Add(recipients, recipient, credit);
        }

        public PlayerRdps ToResult(uint playerId, TimeSpan activeDuration)
        {
            var neutralDamage = damage - received.Values.Sum();
            var seconds = activeDuration.TotalSeconds;
            return new PlayerRdps(playerId, damage,
                PerSecond(damage, seconds),
                PerSecond(neutralDamage + given.Values.Sum(), seconds),
                PerSecond(neutralDamage, seconds),
                PerSecond(damage - receivedSingleTarget, seconds),
                Rates,
                given.ToFrozenDictionary(),
                received.ToFrozenDictionary(),
                givenTo.ToFrozenDictionary(pair => pair.Key, pair => (IReadOnlyDictionary<uint, double>)pair.Value.ToFrozenDictionary()));
        }

        private static double PerSecond(double amount, double seconds) => seconds > 0 ? amount / seconds : 0;

        private static void Add(Dictionary<uint, double> totals, uint id, double amount) =>
            totals[id] = totals.GetValueOrDefault(id) + amount;
    }
}
