using System.Globalization;

namespace NativeMeter.Callouts;

/// <summary>
/// What OverlayPlugin tells cactbot beside the log, worked out from the log: the zone, the player with their HP, the party
/// and whether the game says there is a fight. So all of it comes in the order it happened, and a replay takes the same path.
/// </summary>
internal sealed class LogEvents(CalloutEngine engine) {
    /// <summary>The log lines this needs, whatever the triggers listen for.</summary>
    public static readonly int[] LineTypes = [1, 2, 3, 11, 12, 37, 38, 39, 260];

    private readonly Dictionary<uint, PartyMember> players = [];
    private uint[] party = [];
    private PartyMember[] saidParty = [];
    private (string Name, uint Job, uint Hp) me = (string.Empty, 0, 1), saidMe;
    private uint myId;
    private bool fighting;

    /// <summary>Before the triggers see the line.</summary>
    public void Line(int type, string raw, long now) {
        if (!LineTypes.Contains(type)) return;
        var f = raw.Split('|');
        switch (type) {
            case 1:
                engine.Zone(Hex(f, 2), now);
                foreach (var id in players.Keys.Except(party).ToArray()) players.Remove(id); // a town has thousands
                return;
            case 2:
                (myId, me.Name) = (Hex(f, 2), f[3]);
                return;
            case 3 when Hex(f, 2) >> 28 == 1:
                players[Hex(f, 2)] = new PartyMember(f[2], f[3], Hex(f, 7), Hex(f, 4), true);
                Party(now);
                if (Hex(f, 2) != myId) return;
                me.Job = Hex(f, 4);
                Player(f, 11, now);
                return;
            case 11:
                party = [.. f.Skip(3).Take((int)Number(f, 2)).Where(id => id.Length == 8).Select(id => uint.Parse(id, NumberStyles.HexNumber, CultureInfo.InvariantCulture))];
                Party(now);
                return;
            case 12:
                me.Job = Number(f, 2);
                Player(f, 0, now);
                return;
            case 37 or 38 or 39 when Hex(f, 2) == myId:
                Player(f, type == 39 ? 4 : 5, now);
                return;
            case 260 when f.Length > 3 && f[3] == "1" != fighting:
                engine.Combat(fighting = !fighting, now);
                return;
        }
    }

    /// <summary>Whoever of the party has been seen: somebody at the other end of the zone doesn't keep the rest back.</summary>
    private void Party(long now) {
        PartyMember[] members = [.. party.Where(players.ContainsKey).Select(id => players[id])];
        if (members.Length == 0 || members.SequenceEqual(saidParty)) return;
        engine.Party(saidParty = members, now);
    }

    /// <param name="hp">The field with their HP, or 0.</param>
    private void Player(string[] f, int hp, long now) {
        if (hp > 0 && f.Length > hp && f[hp].Length > 0) me.Hp = Number(f, hp);
        if (me.Job == 0 || me == saidMe) return;
        saidMe = me;
        engine.Player(me.Name, me.Job, now, me.Hp);
    }

    private static uint Hex(string[] f, int i) => i < f.Length && uint.TryParse(f[i], NumberStyles.HexNumber, CultureInfo.InvariantCulture, out var v) ? v : 0;
    private static uint Number(string[] f, int i) => i < f.Length && uint.TryParse(f[i], NumberStyles.None, CultureInfo.InvariantCulture, out var v) ? v : 0;
}
