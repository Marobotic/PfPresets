using System;

namespace NativeMeter.Logs;

/// <summary>HP, MP and place of an actor. The log leaves all of it empty when the actor isn't there.</summary>
public readonly record struct Vitals(uint Hp, uint MaxHp, uint Mp, uint MaxMp, Place Place);

/// <summary>Position the way the log has it: X and Y on the ground, Z up.</summary>
public readonly record struct Place(float X, float Y, float Z, float Heading);

/// <summary>An actor coming into view or leaving (lines 03 and 04).</summary>
public readonly record struct Combatant(
    uint Id, string Name, uint Job, uint Level, uint Owner, uint WorldId, string World, uint NameId, uint BaseId, Vitals Vitals);

/// <summary>One action result, shared by all its targets. Action and Kind are the header's ActionId and ActionType (1 action, 2 item).</summary>
public readonly record struct AbilityUse(
    uint Source, string SourceName, uint Action, string ActionName, uint Sequence, int Targets, uint Owner, string OwnerName,
    uint Kind, uint AnimationAction, float AnimationLock, ushort Rotation, Vitals? SourceVitals);

/// <summary>What an effect result says about its actor beyond HP. Hits that carry no status don't send it.</summary>
public readonly record struct ResultState(uint MaxHp, uint Mp, uint MaxMp, uint Shield);

public sealed partial class NetworkLog {
    private const uint ItemKind = 2, MountKind = 13;

    // ---- lines the ACT plugin writes ----

    public void Chat(DateTimeOffset at, uint kind, string sender, string text) => Start(0, at).X(kind, 4).T(sender).T(text).End();

    public void Zone(DateTimeOffset at, uint territory, string name) => Start(1, at).X(territory).T(name).End();

    public void PrimaryPlayer(DateTimeOffset at, uint id, string name) => Start(2, at).X(id, 8).T(name).End();

    public void AddCombatant(DateTimeOffset at, in Combatant c) => Actor(3, at, c);
    public void RemoveCombatant(DateTimeOffset at, in Combatant c) => Actor(4, at, c);

    private void Actor(int type, DateTimeOffset at, in Combatant c) =>
        Start(type, at).X(c.Id, 8).T(c.Name).X(c.Job, 2).X(c.Level).X(c.Owner, 4).X(c.WorldId, 2).T(c.World).D(c.NameId).D(c.BaseId).V(c.Vitals).End();

    /// <param name="size">Members in the party, which is more than there are ids while somebody is still loading.</param>
    public void Party(DateTimeOffset at, int size, ReadOnlySpan<uint> members) {
        Start(11, at).D(size);
        foreach (var id in members) X(id, 8);
        End();
    }

    /// <param name="stats">Str, Dex, Vit, Int, Mnd, Pie, attack power, direct hit, crit, attack magic, healing magic, det, skill speed, spell speed, tenacity.</param>
    public void PlayerStats(DateTimeOffset at, uint job, ReadOnlySpan<int> stats, ulong contentId) {
        Start(12, at).D(job);
        foreach (var s in stats) D(s);
        X(contentId).End();
    }

    public void StartsCasting(DateTimeOffset at, uint source, string sourceName, uint action, string actionName, uint target, string targetName, float seconds, in Place? from) =>
        Start(20, at).X(source, 8).T(sourceName).X(action, 2).T(actionName).X(target, 8).T(targetName).R(seconds, 3).P(from).End();

    /// <param name="effects">The target's eight effects exactly as they lie in <c>ActionEffectHandler.TargetEffects</c>, 8 bytes each.</param>
    /// <param name="area">
    /// Line 22 instead of 21. ACT goes by the size of the packet: normally more than one target, but about 0.2% of
    /// lines are a one-target hit in a big packet.
    /// </param>
    public void Ability(DateTimeOffset at, in AbilityUse use, bool area, uint target, string targetName, int index, ReadOnlySpan<ulong> effects, in Vitals? targetVitals) {
        var shownAction = use.Kind is ItemKind or MountKind ? use.Kind << 24 | use.Action : use.Action; // the plain id follows near the end
        Start(area ? 22 : 21, at).X(use.Source, 8).T(use.SourceName).X(shownAction, 2).T(use.ActionName).X(target, 8).T(targetName);
        foreach (var e in effects) X((uint)e).X((uint)(e >> 32));
        V(targetVitals).V(use.SourceVitals).X(use.Sequence, 8).D(index).D(use.Targets).X(use.Owner, 2).T(use.OwnerName)
            .X(use.Kind, 2).X(use.Action, 2).X(use.AnimationAction, 2).R(use.AnimationLock, 3).X(use.Rotation, 4).End();
    }

    public void CastCancelled(DateTimeOffset at, uint source, string sourceName, uint action, string actionName, bool interrupted) =>
        Start(23, at).X(source, 8).T(sourceName).X(action, 2).T(actionName).T(interrupted ? "Interrupted" : "Cancelled").End();

    /// <summary>One damage or healing tick. Status is 0 when the server sent one sum for every effect on the target.</summary>
    public void Tick(DateTimeOffset at, uint target, string targetName, bool heal, uint status, uint amount, in Vitals? targetVitals,
        uint source, string sourceName, uint damageType, in Vitals? sourceVitals) =>
        Start(24, at).X(target, 8).T(targetName).T(heal ? "HoT" : "DoT").X(status).X(amount).V(targetVitals)
            .X(source, 8).T(sourceName).X(damageType).V(sourceVitals).End();

    public void Death(DateTimeOffset at, uint target, string targetName, uint source, string sourceName) =>
        Start(25, at).X(target, 8).T(targetName).X(source, 8).T(sourceName).End();

    public void StatusGained(DateTimeOffset at, uint status, string statusName, float seconds, uint source, string sourceName,
        uint target, string targetName, uint stacks, uint targetMaxHp, uint? sourceMaxHp) =>
        Status(26, at, status, statusName, seconds, source, sourceName, target, targetName, stacks, targetMaxHp, sourceMaxHp);

    public void StatusLost(DateTimeOffset at, uint status, string statusName, uint source, string sourceName,
        uint target, string targetName, uint stacks, uint targetMaxHp, uint? sourceMaxHp) =>
        Status(30, at, status, statusName, 0, source, sourceName, target, targetName, stacks, targetMaxHp, sourceMaxHp);

    private void Status(int type, DateTimeOffset at, uint status, string statusName, float seconds, uint source, string sourceName,
        uint target, string targetName, uint stacks, uint targetMaxHp, uint? sourceMaxHp) =>
        Start(type, at).X(status, 2).T(statusName).R(seconds).X(source, 8).T(sourceName).X(target, 8).T(targetName).X(stacks, 2)
            .D(targetMaxHp).Optional(sourceMaxHp).End();

    /// <param name="padding">Leftover packet bytes the ACT plugin also prints. Nothing reads them; use 0.</param>
    public void HeadMarker(DateTimeOffset at, uint target, string targetName, uint marker, uint data, uint padding = 0) =>
        Start(27, at).X(target, 8).T(targetName).X(padding, 4).X(0, 4).X(marker, 4).X(data, 4).X(0, 4).X(0, 4).End();

    public void Waymark(DateTimeOffset at, bool placed, uint mark, uint by, string byName, float x, float y, float z) =>
        Start(28, at).T(placed ? "Add" : "Delete").D(mark).X(by, 8).T(byName).R(x).R(y).R(z).End();

    public void Sign(DateTimeOffset at, bool placed, uint sign, uint by, string byName, uint target, string targetName) =>
        Start(29, at).T(placed ? "Add" : "Delete").D(sign).X(by, 8).T(byName).X(target, 8).T(targetName).End();

    /// <param name="words">The packet: the job in the first byte, then the gauge as it lies in the game's memory.</param>
    public void Gauge(DateTimeOffset at, uint id, ReadOnlySpan<uint> words) {
        Start(31, at).X(id, 8);
        foreach (var w in words) X(w, 2);
        End();
    }

    public void Director(DateTimeOffset at, uint instance, uint command, uint p1, uint p2, uint p3, uint p4) =>
        Start(33, at).X(instance, 2).X(command, 2).X(p1, 2).X(p2, 2).X(p3, 2).X(p4, 2).End();

    public void NameToggle(DateTimeOffset at, uint id, string name, uint target, string targetName, bool shown) =>
        Start(34, at).X(id, 8).T(name).X(target, 8).T(targetName).X(shown ? 1u : 0, 2).End();

    public void Tether(DateTimeOffset at, uint source, string sourceName, uint target, string targetName, uint tether) =>
        Start(35, at).X(source, 8).T(sourceName).X(target, 8).T(targetName).X(0, 4).X(0, 4).X(tether, 4).X(target, 4).X(0xF, 4).X(0, 4).End();

    public void LimitBreak(DateTimeOffset at, uint units, uint bars) => Start(36, at).X(units, 4).D(bars).End();

    /// <summary>A result took hold: the hit, heal or status with this sequence is now real, and this is the actor's HP after it.</summary>
    /// <param name="data">Packet words after the position: target index and job, 0, 0, effect count, then four per status. Empty when <paramref name="state"/> is null.</param>
    public void EffectResult(DateTimeOffset at, uint id, string name, uint sequence, uint hp, in ResultState? state, in Place? place, ReadOnlySpan<uint> data) {
        Start(37, at).X(id, 8).T(name).X(sequence, 8).D(hp);
        if (state is { } s) D(s.MaxHp).D(s.Mp).D(s.MaxMp).D(s.Shield);
        else Blank(4);
        Blank().P(place).Raw(data).End();
    }

    /// <param name="jobLevels">Packet word with job and levels.</param>
    /// <param name="data">Packet words: three leading ones, then id and stacks, duration bits and source for each status.</param>
    public void StatusList(DateTimeOffset at, uint id, string name, uint jobLevels, uint hp, in ResultState state, in Place? place, ReadOnlySpan<uint> data) =>
        Start(38, at).X(id, 8).T(name).X(jobLevels, 8).D(hp).D(state.MaxHp).D(state.Mp).D(state.MaxMp).D(state.Shield).Blank().P(place).Raw(data).End();

    /// <param name="maxHp">Null, and no place either, when ACT hasn't seen the actor.</param>
    public void VitalsUpdate(DateTimeOffset at, uint id, string name, uint hp, uint? maxHp, uint mp, uint? maxMp, in Place? place) =>
        Start(39, at).X(id, 8).T(name).D(hp).Optional(maxHp).D(mp).Optional(maxMp).Blank(2).P(place).End();

    public void Map(DateTimeOffset at, uint map, string region, string place, string subPlace) => Start(40, at).D(map).T(region).T(place).T(subPlace).End();

    public void SystemMessage(DateTimeOffset at, uint instance, uint message, uint p1, uint p2, uint p3) =>
        Start(41, at).X(instance, 2).X(message, 2).X(p1, 2).X(p2, 2).X(p3, 2).End();

    /// <summary>File header: 249 settings, 250 process, 253 version. What they say is <see cref="LogIdentity"/>'s.</summary>
    public void Header(DateTimeOffset at, int type, string text) => Start(type, at).T(text).End();

    // ---- lines OverlayPlugin adds, for cactbot ----

    public void LineRegistered(DateTimeOffset at, uint type, string source, string name, uint version) => Start(256, at).D(type).T(source).T(name).D(version).End();

    /// <param name="instance">0 in the packets with several effects, which don't name it.</param>
    public void MapEffect(DateTimeOffset at, uint instance, uint high, uint low, uint location) {
        Start(257, at);
        if (instance == 0) Blank();
        else X(instance, 8);
        X(high << 16 | low, 8).X(location, 2).Blank(2).End();
    }

    public void Fate(DateTimeOffset at, string change, uint fate, uint progress, uint p3, uint p4, uint p5, uint p6) =>
        Start(258, at).T(change).X(0, 4).X(fate, 8).X(progress, 8).X(p3, 8).X(p4, 8).X(p5, 8).X(p6, 8).X(0, 8).End();

    public void InCombat(DateTimeOffset at, bool act, bool game, bool actChanged, bool gameChanged) =>
        Start(260, at).D(act ? 1 : 0).D(game ? 1 : 0).D(actChanged ? 1 : 0).D(gameChanged ? 1 : 0).End();

    /// <summary>Starts a line about an actor's memory: "Add", "Change" or "Remove", then name and value pairs, then <see cref="EndMemory"/>.</summary>
    public void BeginMemory(DateTimeOffset at, string change, uint id) => Start(261, at).T(change).X(id, 8);
    public void Memory(string field, long value) => T(field).D(value);
    public void MemoryId(string field, uint value) => T(field).X(value);
    public void Memory(string field, float value) => T(field).F(value, 4);
    public void Memory(string field, string value) => T(field).T(value);
    public void EndMemory() => End();

    public void CastExtra(DateTimeOffset at, uint source, uint action, float x, float y, float z, double heading) =>
        Start(263, at).X(source, 8).X(action, 4).F(x, 3).F(y, 3).F(z, 3).F(heading, 3).End();

    /// <param name="ground">Where the action was aimed; null when the packet has no place (one-target packets).</param>
    public void AbilityExtra(DateTimeOffset at, uint source, uint action, uint sequence, (float X, float Y, float Z)? ground, double heading, uint animationTarget) {
        Start(264, at).X(source, 8).X(action, 4).X(sequence, 8).D(ground is null ? 0 : 1);
        if (ground is { } g) F(g.X, 3).F(g.Y, 3).F(g.Z, 3);
        else Blank(3);
        F(heading, 3).X(animationTarget, 8).End();
    }

    public void SetPosition(DateTimeOffset at, uint id, double heading, byte warp, byte arg, float x, float y, float z) =>
        Start(271, at).X(id, 8).F(heading, 4).X(warp, 2).X(arg, 2).F(x, 4).F(y, 4).F(z, 4).End();

    public void SpawnExtra(DateTimeOffset at, uint id, uint parent, uint tether, uint animationState) =>
        Start(272, at).X(id, 8).X(parent, 8).X(tether, 4).X(animationState, 2).End();

    public void ActorControl(DateTimeOffset at, uint id, uint category, uint p1, uint p2, uint p3, uint p4) =>
        Start(273, at).X(id, 8).X(category, 4).X(p1).X(p2).X(p3).X(p4).End();

    public void ActorControlSelf(DateTimeOffset at, uint id, uint category, uint p1, uint p2, uint p3, uint p4, uint p5, uint p6) =>
        Start(274, at).X(id, 8).X(category, 4).X(p1).X(p2).X(p3).X(p4).X(p5).X(p6).End();

    public void ServerName(DateTimeOffset at, string language, uint length, string key, string value) =>
        Start(262, at).T(language).X(length, 8).T(key).T(value).End();

    public void ContentFinder(DateTimeOffset at, string zone, string name, bool inContent, int unrestricted, int minimalItemLevel, int silenceEcho, int explorerMode, int levelSync) =>
        Start(265, at).T(zone).T(name).T(inContent ? "True" : "False").D(unrestricted).D(minimalItemLevel).D(silenceEcho).D(explorerMode).D(levelSync).End();

    public void NpcYell(DateTimeOffset at, uint id, uint name, uint yell) => Start(266, at).X(id, 8).X(name, 4).X(yell, 4).End();

    public void BattleTalk(DateTimeOffset at, uint id, uint instance, uint name, uint text, uint milliseconds, uint p1, uint p2, uint p3, uint p4) =>
        Start(267, at).X(id, 8).X(instance, 8).X(name, 4).X(text, 4).D(milliseconds).X(p1).X(p2).X(p3).X(p4).End();

    public void Countdown(DateTimeOffset at, uint by, uint world, uint seconds, uint result, string name) =>
        Start(268, at).X(by, 8).X(world, 4).D(seconds).X(result, 2).T(name).End();

    public void CountdownCancel(DateTimeOffset at, uint by, uint world, string name) => Start(269, at).X(by, 8).X(world, 4).T(name).End();

    public void Move(DateTimeOffset at, uint id, double heading, uint flags, uint speed, float x, float y, float z) =>
        Start(270, at).X(id, 8).F(heading, 4).X(flags, 4).X(speed, 4).F(x, 4).F(y, 4).F(z, 4).End();

    // ---- shared pieces ----

    private NetworkLog V(in Vitals? vitals) =>
        vitals is { } v ? D(v.Hp).D(v.MaxHp).D(v.Mp).D(v.MaxMp).Blank(2).P(v.Place) : Blank(10);

    private NetworkLog P(in Place? place) =>
        place is { } p ? R(p.X).R(p.Y).R(p.Z).R(p.Heading) : Blank(4);

    private NetworkLog Optional(uint? value) => value is { } v ? D(v) : Blank();
}
