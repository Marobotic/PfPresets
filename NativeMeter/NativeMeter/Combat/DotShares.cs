using System;
using System.Collections.Generic;
using System.Linq;

namespace NativeMeter.Combat;

/// <summary>
/// The game sends one tick every three seconds for all DoTs on an enemy together, and names one of the players, if any. This
/// hands it out: to everybody whose DoT is on that enemy, by its potency and by what their own hits do for each potency.
/// Against FFLogs' numbers of ten pulls it is 3 % off; the player who is named was 81 % off.
/// </summary>
/// <remarks>
/// Potencies are the game's own (ActionTransient, patch 7.5; read them again after a patch that changes one).
/// shortcut: a DoT keeps the strength the player has on average, and not that of the buffs it was put up under.
/// </remarks>
internal sealed class DotShares {
    private readonly record struct Step(int Level, int Potency);

    /// <param name="Own">The DoT's own first hit, with the same buffs on it. The best there is to go by.</param>
    private sealed record Dot(Step[] Tick, uint Own = 0, Step[]? First = null);

    private static readonly Dictionary<uint, Dot> Dots = new() {
        [2616] = new(At(80, (94, 90))), [2615] = new(At(60)), [2614] = new(At(30, (54, 35), (64, 40))), [3897] = new(At(40)), // Eukrasian Dosis III, II, I, Dyskrasia
        [1871] = new(At(65, (94, 85)), 16532, At(65, (94, 85))), [144] = new(At(50), 132, At(50)), [143] = new(At(30), 121, At(50)), // Dia, Aero II, Aero
        [1895] = new(At(70, (94, 85))), [189] = new(At(40)), [179] = new(At(20)), [3883] = new(At(140)), // Biolysis, Bio II, Bio, Baneful Impaction
        [1881] = new(At(65, (94, 70))), [843] = new(At(60)), [838] = new(At(50)), // Combust III, II, I
        [1228] = new(At(45, (94, 50)), 7489, At(200)), // Higanbana
        [3871] = new(At(60), 36986, At(150)), [3872] = new(At(40), 36987, At(100)), [163] = new(At(50), 153, At(120)), [1210] = new(At(35), 7420, At(80)), [161] = new(At(45), 144, At(100)), [162] = new(At(30), 7447, At(60)), // High Thunder, II, Thunder III, IV, I, II
        [2719] = new(At(45)), [118] = new(At(40)), // Chaotic Spring, Chaos Thrust: their first hit depends on where one stands
        [1837] = new(At(120), 16153, At(340)), [1838] = new(At(60), 16159, At(150)), // Sonic Break, Bow Shock
        [248] = new(At(30), 23, At(140)), // Circle of Scorn
        [1200] = new(At(20), 7406, At(150)), [1201] = new(At(25), 7407, At(100)), [124] = new(At(15), 100, At(100)), [129] = new(At(20), 113, At(60)), // Caustic Bite, Stormbite, Venomous Bite, Windbite
        [1866] = new(At(50), 16499, At(50)), // Bioblaster
    };

    /// <summary>What a job uses all the time and always does the same: for DoTs without a hit of their own.</summary>
    private static readonly Dictionary<uint, Step[]> Usual = new() {
        [24312] = At(330, (94, 380)), [24306] = At(320), [24283] = At(180, (54, 250), (64, 300)), // Dosis III, II, I
        [25859] = At(310, (94, 350)), [16533] = At(290), [7431] = At(260), [3568] = At(220), // Glare III, Glare, Stone IV, III
        [25865] = At(295, (94, 320)), [16541] = At(255), [7435] = At(240), [3584] = At(220), // Broil IV, III, II, I
        [25871] = At(250, (94, 270)), [16555] = At(230), [7442] = At(190), // Fall Malefic, Malefic IV, III
        [16137] = At(150, (84, 200), (94, 300)), [16162] = At(340, (94, 420)), // Keen Edge, Burst Strike
        [36963] = At(240), [7477] = At(180, (66, 200)), // Gyofu, Hakaze
        [75] = At(170, (76, 230)), [16479] = At(280, (94, 320)), // True Thrust, Raiden Thrust
        [16507] = At(890), // Xenoglossy
    };

    private static readonly Dictionary<uint, (uint Status, Step[] First)> FirstHits = Dots.Where(d => d.Value.Own != 0).ToDictionary(d => d.Value.Own, d => (d.Key, d.Value.First!));

    /// <summary>What a player's hits do for each potency, by the DoT whose first hit they are; 0 for the usual ones.</summary>
    private readonly Dictionary<(uint Player, uint Status), (double Sum, int Hits)> strengths = [];
    private readonly Dictionary<(uint Target, uint Status, uint Source), (uint Owner, DateTime Until)> up = [];

    private static Step[] At(int potency, params (int Level, int Potency)[] later) => [new Step(0, potency), .. later.Select(l => new Step(l.Level, l.Potency))];
    private static int Of(Step[] steps, int level) => steps.Last(s => s.Level <= level).Potency;

    /// <summary>Another place: other enemies, and maybe another level.</summary>
    public void Clear() {
        strengths.Clear();
        up.Clear();
    }

    public void Gained(uint target, uint status, uint source, uint owner, DateTime at, float seconds) {
        // On an enemy that vanishes nothing may say that it ends.
        if (Dots.ContainsKey(status)) up[(target, status, source)] = (owner, seconds > 0 ? at.AddSeconds(seconds + 1.5) : DateTime.MaxValue);
    }

    public void Lost(uint target, uint status, uint source) => up.Remove((target, status, source));

    public void Hit(DamageDone hit, int level) {
        var first = FirstHits.TryGetValue(hit.ActionId, out var own);
        if (hit.Amount <= 0 || hit.ActionKind != ActionKind.Action || (!first && !Usual.ContainsKey(hit.ActionId))) return;
        // Everybody's DoTs are about as lucky as the next one's, so luck is taken out.
        var normal = hit.Amount / (hit.IsCritical ? 1.6 : 1) / (hit.IsDirectHit ? 1.25 : 1);
        if (first) Add(own.Status, Of(own.First, level));
        else Add(0, Of(Usual[hit.ActionId], level));

        void Add(uint status, int potency) {
            var known = strengths.GetValueOrDefault((hit.OwnerId, status));
            strengths[(hit.OwnerId, status)] = (known.Sum + normal / potency, known.Hits + 1);
        }
    }

    /// <summary>The same tick once for each DoT that is in it. Just itself when it says whose it is, or nothing is known to be on that enemy.</summary>
    public IReadOnlyList<PeriodicTick> Split(PeriodicTick tick, Func<uint, int> levelOf) {
        if (tick is not { Kind: PeriodicKind.Dot, StatusId: 0, Amount: > 0 }) return [tick];
        var on = up.Where(u => u.Key.Target == tick.TargetId && u.Value.Until > tick.TimeUtc).ToList();
        if (on.Count == 0) return [tick];

        var usual = on.Select(u => Strength(u.Value.Owner, u.Key.Status)).Where(s => s > 0).DefaultIfEmpty(1).Average();
        var weights = on.ConvertAll(u => Of(Dots[u.Key.Status].Tick, levelOf(u.Value.Owner)) * (Strength(u.Value.Owner, u.Key.Status) is > 0 and var s ? s : usual));
        var all = weights.Sum();
        var parts = new List<PeriodicTick>(on.Count);
        long left = tick.Amount;
        for (var i = 0; i < on.Count; i++) {
            // The last one takes what rounding leaves, so that nothing is lost or made up.
            var amount = i == on.Count - 1 ? left : Math.Min(left, (long)Math.Round(tick.Amount * weights[i] / all));
            left -= amount;
            if (amount > 0) parts.Add(tick with { SourceId = on[i].Key.Source, OwnerId = on[i].Value.Owner, StatusId = on[i].Key.Status, Amount = amount });
        }
        return parts;
    }

    /// <summary>0 when nothing is known yet.</summary>
    private double Strength(uint player, uint status) {
        if (strengths.TryGetValue((player, status), out var own)) return own.Sum / own.Hits;
        if (strengths.TryGetValue((player, 0), out var usual)) return usual.Sum / usual.Hits;
        var other = strengths.Where(s => s.Key.Player == player).Select(s => s.Value.Sum / s.Value.Hits).ToList();
        return other.Count > 0 ? other.Average() : 0;
    }
}
