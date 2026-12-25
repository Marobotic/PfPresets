namespace NativeMeter.Rdps;

internal struct RateEstimator
{
    private long hits;
    private long successes;
    private long bonusPerMilleSum;
    private double? rateOverride;

    public readonly double Rate => rateOverride ?? (hits == 0
        ? 0
        : Math.Max(0, successes - bonusPerMilleSum / 1000.0) / hits);

    public static bool IsGuaranteed(int rateBonus) => rateBonus >= 1000;

    public void Observe(bool outcome, bool isAuto, int rateBonus)
    {
        if (isAuto || IsGuaranteed(rateBonus))
            return;

        hits++;
        if (outcome)
            successes++;
        bonusPerMilleSum += rateBonus;
        rateOverride = null;
    }

    public void OverrideFromDot(byte lowByte, int snapshottedBonus)
    {
        var unbuffedRate = lowByte - snapshottedBonus;
        // Unwrap the buffed rate and select the first base rate at or above the game's 5% minimum.
        while (unbuffedRate < 50)
            unbuffedRate += 256;
        rateOverride = unbuffedRate / 1000.0;
    }
}
