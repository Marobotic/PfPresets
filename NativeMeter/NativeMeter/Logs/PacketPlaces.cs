using System;
using System.Collections.Generic;
using System.Linq;
using Dalamud.Plugin.Services;
using FFXIVClientStructs.FFXIV.Client.Game.Character;
using FFXIVClientStructs.FFXIV.Client.Network;

namespace NativeMeter.Logs;

/// <summary>
/// Where in this version of the game the packets come by, and which number each kind has. Finding that out takes seconds
/// on a slow computer, so <see cref="Find"/> it on another thread than the game's.
/// </summary>
/// <param name="Fetch">Gives the game its next packet, with the time the server sent it.</param>
/// <param name="Record">Offers a packet to the duty recorder.</param>
/// <param name="Rsv">Takes the names the game files keep secret. 0 if it wasn't found: then they stay secret.</param>
/// <param name="Problem">What keeps the log from being written, or null.</param>
internal sealed unsafe record PacketPlaces(nint Fetch, nint Record, nint Rsv, IReadOnlyDictionary<ushort, PacketKind> Packets, string? Problem) {
    public const string Moved = "a game update moved what the log is made of";

    private const string RecordSignature = "40 53 41 54 41 55 41 57 48 83 EC 28 44 0F B6 91 42 07 00 00";
    // Both as used by BossMod (BSD-3-Clause). It changes from build to build which one fits.
    private static readonly string[] FetchSignatures = ["E8 ?? ?? ?? ?? 84 C0 0F 85 ?? ?? ?? ?? 48 8D 4C 24 ?? FF 15", "E8 ?? ?? ?? ?? 84 C0 0F 85 ?? ?? ?? ?? 44 0F B6 64 24"];
    private const string RsvSignature = "44 8B 09 4C 8D 41 34 48 8D 51 04"; // BossMod's too
    // Where a packet's number becomes the code for it: add, mov, cmp, ja, lea, movsxd, mov ecx,[rdx+rax*4+table].
    private const string DispatchSignature = "41 83 C5 ?? 49 8B FC 41 81 FD ?? ?? ?? ?? 0F 87 ?? ?? ?? ?? 48 8D 15 ?? ?? ?? ?? 49 63 C5 8B 8C 82 ?? ?? ?? ??";

    // The function a packet ends up in. ClientStructs knows the first four; those of effect results, yells and map effects are BossMod's.
    private static readonly (PacketKind Kind, Func<ISigScanner, nint> Find)[] Handlers = [
        (PacketKind.Cast, _ => PacketDispatcher.Addresses.HandleActorCastPacket.Value),
        (PacketKind.Action, _ => ActionEffectHandler.Addresses.Receive.Value),
        (PacketKind.Control, _ => PacketDispatcher.Addresses.HandleActorControlPacket.Value),
        (PacketKind.SpawnNpc, _ => PacketDispatcher.Addresses.HandleSpawnNpcPacket.Value),
        (PacketKind.EffectResult, s => Text(s, "48 8B C4 44 88 40 18 89 48 08")),
        (PacketKind.EffectResultBasic, s => Text(s, "40 53 41 54 41 55 48 83 EC 40 83 3D ?? ?? ?? ?? ??")),
        (PacketKind.NpcYell, s => Text(s, "48 83 EC 68 48 8B 05 ?? ?? ?? ?? 48 33 C4 48 89 44 24 ?? 0F 10 41 10")),
        (PacketKind.Gauge, s => Text(s, "4C 8B 01 4D 85 C0 74 ?? 0F B6 02")),
        (PacketKind.MapEffects, s => Text(s, "40 55 41 57 48 83 EC ?? 48 83 B9 ?? ?? 00 00 00 48 8B EA 4C 8B F9 0F 84 ?? ?? ?? ?? 48 89 74 24 48 33 F6 40 38 32 0F 86 ?? ?? ?? ?? 48 89 5C 24 40 48 89 7C 24 50 4C 89 74 24 20 0F 1F 44 00 00 44 0F B7 44 75 0A")),
        (PacketKind.MapEffects, s => Text(s, "40 55 41 57 48 83 EC ?? 48 83 B9 ?? ?? 00 00 00 48 8B EA 4C 8B F9 0F 84 ?? ?? ?? ?? 48 89 74 24 48 33 F6 40 38 32 0F 86 ?? ?? ?? ?? 48 89 5C 24 40 48 89 7C 24 50 4C 89 74 24 20 0F 1F 44 00 00 44 0F B7 44 75 12")),
        (PacketKind.MapEffects, s => Text(s, "40 55 41 57 48 83 EC ?? 48 83 B9 ?? ?? 00 00 00 48 8B EA 4C 8B F9 0F 84 ?? ?? ?? ?? 48 89 74 24 48 33 F6 40 38 32 0F 86 ?? ?? ?? ?? 48 89 5C 24 40 48 89 7C 24 50 4C 89 74 24 20 0F 1F 44 00 00 44 0F B7 44 75 1A")),
        (PacketKind.MapEffect, s => Text(s, "48 89 5C 24 08 57 48 83 EC 20 48 8B F9 48 8B DA 48 8B 89 58 01 00 00")),
        (PacketKind.StatusList, s => Text(s, "48 8B C4 44 88 48 20 53 55")),
        (PacketKind.Vitals, s => Text(s, "48 89 5C 24 10 48 89 6C 24 18 56 48 83 EC 20 83 3D ?? ?? ?? ?? 03 41 0F B6 E8 48 8B DA 8B F1 0F 84 ?? ?? ?? ?? 48 89 7C 24 30")),
        (PacketKind.Move, s => Text(s, "48 89 5C 24 08 57 48 83 EC 20 4C 63 05 ?? ?? ?? ??")),
        (PacketKind.SetPosition, s => Text(s, "48 8B C4 48 89 58 10 48 89 70 20 57 41 56")),
        (PacketKind.SystemMessage, s => Text(s, "48 89 5C 24 08 48 89 6C 24 10 48 89 74 24 18 57 48 83 EC 30 41 0F B6 D9 49 8B F8 8B F2")),
        (PacketKind.BattleTalk, s => Text(s, "48 89 5C 24 08 48 89 6C 24 10 48 89 74 24 18 57 48 83 EC 60 41 8B D9")),
        (PacketKind.CountdownCancel, s => Text(s, "40 53 48 83 EC 20 48 8B 0D ?? ?? ?? ?? 48 8B DA E8 ?? ?? ?? ?? 48 85 C0 74 ?? 4C 8B 00 48 8B C8 48 89 7C 24 38")),
        (PacketKind.Countdown, s => Text(s, "40 53 48 83 EC 20 48 8B 0D ?? ?? ?? ?? 48 8B DA E8 ?? ?? ?? ?? 48 85 C0 74 ?? 4C 8B 00 48 8B C8 41 FF 90 18 01 00 00 48 8B C8 33 D2 E8 ?? ?? ?? ?? 48 85 C0 74 ?? F6 05 ?? ?? ?? ?? 04")),
    ];

    /// <summary>Without one of these a log would say something else than what happened.</summary>
    private static readonly PacketKind[] Needed = [PacketKind.Cast, PacketKind.Action, PacketKind.EffectResult, PacketKind.EffectResultBasic, PacketKind.StatusList, PacketKind.Vitals];

    public static PacketPlaces Find(ISigScanner scanner, IPluginLog log) {
        var packets = new Dictionary<ushort, PacketKind>();
        try {
            packets = FindPackets(scanner);
        } catch (Exception ex) {
            log.Error(ex, "[NativeMeter.Log] The game's packets could not be told apart");
        }
        var missing = Handlers.Select(h => h.Kind).Distinct().Where(k => !packets.ContainsValue(k)).ToList();
        if (missing.Count > 0) log.Warning($"[NativeMeter.Log] Not found in this version of the game: {string.Join(", ", missing)}");
        nint fetch = FetchSignatures.Select(s => Text(scanner, s)).FirstOrDefault(at => at != 0), record = Text(scanner, RecordSignature);
        return new PacketPlaces(fetch, record, Text(scanner, RsvSignature), packets,
            // Never this computer's clock instead: a log with a wrong time is worse than none.
            fetch == 0 ? "the game server's time can't be read since the last game update" : record == 0 || Needed.Any(missing.Contains) ? Moved : null);
    }

    private static nint Text(ISigScanner scanner, string signature) => scanner.TryScanText(signature, out var at) ? at : 0;

    /// <summary>
    /// The game jumps from a packet's number to the code for it, and that code calls the function the packet is for, directly
    /// or through one that only passes it on. The numbers change with every patch, the functions hardly ever.
    /// </summary>
    private static Dictionary<ushort, PacketKind> FindPackets(ISigScanner scanner) {
        var packets = new Dictionary<ushort, PacketKind>();
        var known = new Dictionary<nint, PacketKind>();
        foreach (var (kind, find) in Handlers) if (find(scanner) is var at and not 0) known[at] = kind;

        var image = scanner.Module.BaseAddress;
        // The game's code, without the last few bytes: what looks like a call may lead anywhere, and reading there would end the game.
        // Not TextSectionBase: that is in the scanner's own copy.
        nint from = image + (nint)scanner.TextSectionOffset, to = from + scanner.TextSectionSize - Further;
        var code = (byte*)scanner.ScanText(DispatchSignature);
        var first = -(sbyte)code[3];
        var count = *(int*)(code + 10) + 1;
        var table = (int*)(image + *(int*)(code + 33));
        var starts = new SortedSet<int>(new ReadOnlySpan<int>(table, count).ToArray());
        for (var i = 0; i < count; i++) {
            var start = table[i];
            var end = Math.Min(starts.GetViewBetween(start + 1, int.MaxValue) is { Count: > 0 } next ? next.Min : int.MaxValue, start + 0x200);
            if (Handled(image + start, end - start, known, from, to, direct: false) is var kind and not PacketKind.None) packets[(ushort)(first + i)] = kind;
        }
        return packets;
    }

    private const int Further = 0x80; // how far into a function that may only pass the packet on

    private static PacketKind Handled(nint code, int length, Dictionary<nint, PacketKind> known, nint from, nint to, bool direct) {
        for (var p = (byte*)code; p < (byte*)code + length; p++) {
            if (p[0] == 0xCC && p[1] == 0xCC) break; // between two functions
            if (p[0] is not (0xE8 or 0xE9)) continue;
            var target = (nint)p + 5 + *(int*)(p + 1);
            if (known.TryGetValue(target, out var kind)) return kind;
            if (p[0] == 0xE8 && !direct && target >= from && target <= to
                && Handled(target, Further, known, from, to, direct: true) is var further and not PacketKind.None) return further;
        }
        return PacketKind.None;
    }
}
