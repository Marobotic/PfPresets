namespace NativeMeter.Rdps;

internal sealed class BuffTimeline
{
    private readonly Dictionary<(uint TargetId, BuffTarget Target), StatusWindow[][]> windowsByTarget;

    public BuffTimeline(IEnumerable<BuffWindow> windows, IReadOnlyDictionary<uint, RaidBuff> raidBuffs)
    {
        var groupedWindows = new Dictionary<(uint TargetId, BuffTarget Target), List<StatusWindow>>();
        foreach (var window in windows)
        {
            if (window.Start >= window.End || !raidBuffs.TryGetValue(window.StatusId, out var buff))
                continue;
            if (buff.RequiredActionId is { } actionId && window.ApplicationActionId != actionId)
                continue;

            var key = (window.TargetId, buff.Target);
            if (!groupedWindows.TryGetValue(key, out var group))
                groupedWindows.Add(key, group = []);
            group.Add(new(window, buff));
        }

        windowsByTarget = groupedWindows.ToDictionary(
            pair => pair.Key,
            pair => pair.Value.GroupBy(entry => entry.Window.StatusId)
                .Select(group => group.OrderByDescending(entry => entry.Window.Start).ToArray())
                .ToArray());
    }

    public HitBuffs ForHit(HitEvent hit)
    {
        var snapshot = hit.IsDot ? hit.Snapshot : null;
        var attackerTime = snapshot?.AppliedAt ?? hit.Time;
        var targetTime = snapshot is { SnapshotTarget: false } ? hit.Time : attackerTime;

        var buffs = new HitBuffs();
        AddActive((hit.SourceId, BuffTarget.Attacker), attackerTime, hit.SourceId, ref buffs);
        AddActive((hit.TargetId, BuffTarget.Enemy), targetTime, hit.SourceId, ref buffs);
        return buffs;
    }

    private void AddActive(
        (uint TargetId, BuffTarget Target) key, long time, uint attacker, ref HitBuffs buffs)
    {
        if (!windowsByTarget.TryGetValue(key, out var statuses))
            return;

        foreach (var windows in statuses)
        {
            // Refreshes and overlapping copies of a status use the most recent active application.
            foreach (var entry in windows)
            {
                if (entry.Window.Start > time || time >= entry.Window.End)
                    continue;

                buffs.Add(entry.Window, entry.Buff, attacker);
                break;
            }
        }
    }

    private readonly record struct StatusWindow(BuffWindow Window, RaidBuff Buff);
}

internal struct HitBuffs
{
    public int ObservedCritBonus { get; private set; }
    public int ObservedDhBonus { get; private set; }
    public int SelfCritBonus { get; private set; }
    public int SelfDhBonus { get; private set; }
    public int ExternalCritBonus { get; private set; }
    public int ExternalDhBonus { get; private set; }
    public double DamageLog { get; private set; }
    public List<ExternalBuff>? External { get; private set; }

    public void Add(BuffWindow window, RaidBuff buff, uint attacker)
    {
        ObservedCritBonus += buff.CritRatePerMille;
        ObservedDhBonus += buff.DhRatePerMille;
        var critBonus = RateEstimator.IsGuaranteed(buff.CritRatePerMille) ? 0 : buff.CritRatePerMille;
        var dhBonus = RateEstimator.IsGuaranteed(buff.DhRatePerMille) ? 0 : buff.DhRatePerMille;
        if (window.SourceId == attacker)
        {
            SelfCritBonus += critBonus;
            SelfDhBonus += dhBonus;
            return;
        }

        var damageLog = double.LogP1(RaidBuffs.DamageBonusFor(window, buff));
        if (damageLog <= 0 && critBonus == 0 && dhBonus == 0)
            return;

        DamageLog += damageLog;
        ExternalCritBonus += critBonus;
        ExternalDhBonus += dhBonus;
        (External ??= []).Add(new(window.StatusId, window.SourceId, buff.Scope, damageLog, critBonus, dhBonus));
    }
}

internal readonly record struct ExternalBuff(
    uint StatusId, uint SourceId, BuffScope Scope, double DamageLog, int CritBonus, int DhBonus);
