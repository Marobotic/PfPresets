namespace NativeMeter.Rdps;

internal struct HitAllocation
{
    private readonly double damageLog;
    private readonly double critLog;
    private readonly double dhLog;
    private readonly double autoCritLog;
    private readonly double autoDhLog;
    private double damageLogWeight;
    private double critCredit;
    private double dhCredit;

    private HitAllocation(double damageLog, double critMultiplier, double autoCritLog, double autoDhLog)
    {
        this.damageLog = damageLog;
        critLog = Math.Log(critMultiplier);
        dhLog = Math.Log(HitRates.DhMultiplier);
        this.autoCritLog = autoCritLog;
        this.autoDhLog = autoDhLog;
    }

    public static HitAllocation Calculate(HitEvent hit, HitBuffs buffs, HitRates rates)
    {
        var critMultiplier = rates.CritMultiplier;
        var selfCrit = buffs.SelfCritBonus / 1000.0;
        var selfDh = buffs.SelfDhBonus / 1000.0;
        var externalCrit = buffs.ExternalCritBonus / 1000.0;
        var externalDh = buffs.ExternalDhBonus / 1000.0;
        var autoCrit = hit.IsAutoCrit || RateEstimator.IsGuaranteed(buffs.ObservedCritBonus);
        var autoDh = hit.IsAutoDh || RateEstimator.IsGuaranteed(buffs.ObservedDhBonus);
        var baseCrit = rates.Crit + selfCrit;
        var baseDh = rates.Dh + selfDh;
        var pCrit = Likelihood(autoCrit, baseCrit, externalCrit);
        var pDh = Likelihood(autoDh, baseDh, externalDh);

        var allocation = new HitAllocation(buffs.DamageLog, critMultiplier,
            autoCrit ? AutoBonusLog(critMultiplier, selfCrit, externalCrit) : 0,
            autoDh ? AutoBonusLog(HitRates.DhMultiplier, selfDh, externalDh) : 0);

        if (hit.IsDot)
        {
            // A guaranteed multiplier is present in every outcome and cancels in damage normalization.
            var c = autoCrit ? 0 : Math.Clamp(baseCrit + externalCrit, 0, 1);
            var d = autoDh ? 0 : Math.Clamp(baseDh + externalDh, 0, 1);
            allocation.AddDot(hit.Amount, c, d, pCrit, pDh, critMultiplier);
        }
        else
        {
            allocation.AddOutcome(hit.Amount, hit.IsCrit ? pCrit : 0, hit.IsDh ? pDh : 0);
        }

        return allocation;
    }

    public readonly double ForBuff(ExternalBuff buff, HitBuffs buffs) =>
        damageLogWeight * buff.DamageLog
        + (buff.CritBonus == 0 ? 0 : critCredit * buff.CritBonus / buffs.ExternalCritBonus)
        + (buff.DhBonus == 0 ? 0 : dhCredit * buff.DhBonus / buffs.ExternalDhBonus);

    private static double Likelihood(bool guaranteed, double baseRate, double externalRate) =>
        guaranteed || externalRate == 0 ? 0 : externalRate / (baseRate + externalRate);

    private static double AutoBonusLog(double multiplier, double selfRate, double externalRate)
    {
        var excess = multiplier - 1;
        // log((1 + k * (a + b)) / (1 + k * a))
        return double.LogP1(excess * externalRate / (1 + excess * selfRate));
    }

    private void AddDot(double amount, double c, double d, double pCrit, double pDh, double critMultiplier)
    {
        var normal = (1 - c) * (1 - d);
        var crit = c * (1 - d) * critMultiplier;
        var dh = (1 - c) * d * HitRates.DhMultiplier;
        var critDh = c * d * critMultiplier * HitRates.DhMultiplier;
        var baseTick = amount / (normal + crit + dh + critDh);

        AddOutcome(baseTick * normal, 0, 0);
        AddOutcome(baseTick * crit, pCrit, 0);
        AddOutcome(baseTick * dh, 0, pDh);
        AddOutcome(baseTick * critDh, pCrit, pDh);
    }

    private void AddOutcome(double amount, double pCrit, double pDh)
    {
        AddPortion(amount * (1 - pCrit) * (1 - pDh), 0, 0);
        AddPortion(amount * pCrit * (1 - pDh), critLog, 0);
        AddPortion(amount * (1 - pCrit) * pDh, 0, dhLog);
        AddPortion(amount * pCrit * pDh, critLog, dhLog);
    }

    private void AddPortion(double amount, double externalCritLog, double externalDhLog)
    {
        var totalLog = damageLog + autoCritLog + autoDhLog + externalCritLog + externalDhLog;
        if (amount == 0 || totalLog <= 0)
            return;

        // The product's total gain, apportioned per unit of log multiplier.
        var weight = amount * (-double.ExpM1(-totalLog) / totalLog);
        damageLogWeight += weight;
        critCredit += weight * (autoCritLog + externalCritLog);
        dhCredit += weight * (autoDhLog + externalDhLog);
    }
}
