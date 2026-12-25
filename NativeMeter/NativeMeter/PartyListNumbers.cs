using System;
using System.Collections.Generic;
using System.Linq;
using System.Numerics;
using System.Threading.Tasks;
using Dalamud.Game.Text.SeStringHandling;
using Dalamud.Plugin.Services;
using FFXIVClientStructs.FFXIV.Client.UI;
using FFXIVClientStructs.FFXIV.Client.UI.Agent;
using FFXIVClientStructs.FFXIV.Component.GUI;
using KamiToolKit.Core.Enums;
using KamiToolKit.Services.Controllers;
using KamiToolKit.UI;
using KamiToolKit.UI.Nodes;
using NativeMeter.Data;
using NativeMeter.Live;
using NativeMeter.Ui;

namespace NativeMeter;

/// <summary>
/// Adds one rDPS number per _PartyList member, in the HP value's font (MiedingerMed, white,
/// blue edge colour 36). Each number is a sibling placed right after that member's component node
/// (same parent, so it scales with the party list) and follows the member's position and visibility
/// on every refresh. It is deliberately NOT put inside the member component: adding to and removing
/// from a component's own node list crashed the game on the next plugin load
/// (AtkUnitBase.CountCollisionNodes walking a freed entry). We only attach our own nodes; game nodes are only read.
/// Live: each slot is matched to a meter row by the name the party list shows (robust to the level
/// prefix, icons, worlds and abbreviated names) and by AgentHUD's entity id/name for that slot.
/// Numbers show while the source says so (live fight, then the last fight until the next pull or a
/// zone change).
/// </summary>
/// <remarks>
/// Placement: member-local x -68..8 at most, left of the job icon (which starts at x=12) and the enmity
/// bar under it (x=21). Nothing in the native layout sits there.
/// </remarks>
public sealed class PartyListNumbers : IAsyncDisposable {
    private const int MaxMembers = 8;
    private const uint InvalidEntityId = 0xE0000000;
    private static readonly Vector2 NumberPosition = new(-68.0f, 28.0f);
    private static readonly Vector2 NumberSize = new(76.0f, 22.0f);
    private static readonly TimeSpan UpdateInterval = TimeSpan.FromMilliseconds(250);
    private static readonly TimeSpan ErrorLogInterval = TimeSpan.FromSeconds(30);

    private readonly AddonController<AddonPartyList> controller;
    private readonly List<TextNode> numbers = [];
    private readonly List<nint> owners = []; // the member component node each number follows
    private readonly Func<(MeterSnapshot Snapshot, bool Show)> source;
    private readonly IPluginLog log;
    private readonly List<string> candidateNames = [];
    private DateTime nextUpdate, nextErrorLog;
    private string? reportedMismatchFor;

    /// <param name="source">Snapshot to show and whether to show it (false = blank numbers). Read on the framework thread.</param>
    public unsafe PartyListNumbers(Func<(MeterSnapshot Snapshot, bool Show)> source, IPluginLog log) {
        this.source = source;
        this.log = log;
        controller = new AddonController<AddonPartyList> {
            AddonName = "_PartyList",
            OnSetup = Attach,
            OnRefresh = Refresh,
            OnUpdate = Update,
            OnFinalize = Detach,
        };
    }

    public Task EnableAsync() => controller.EnableAsync();

    public async ValueTask DisposeAsync() {
        // DisableAsync unregisters the lifecycle listeners and runs Detach on the framework thread.
        await controller.DisposeAsync();
    }

    private unsafe void Attach(AddonPartyList* addon) {
        if (addon is null) return;
        if (numbers.Count > 0) Detach(addon);

        for (var i = 0; i < MaxMembers; i++) {
            var component = addon->PartyMembers[i].PartyMemberComponent;
            if (component is null || component->OwnerNode is null) continue;

            var owner = (AtkResNode*)component->OwnerNode;
            var node = new TextNode {
                Position = new Vector2(owner->X, owner->Y) + NumberPosition,
                Size = NumberSize,
                FontType = FontType.MiedingerMed,
                FontSize = Native.SmallestText,
                AlignmentType = AlignmentType.Right,
                TextColor = ColorHelper.GetColor(Native.ColorWhite),
                TextOutlineColor = ColorHelper.GetColor(Native.ColorPartyEdge),
                TextFlags = TextFlags.Edge,
                String = string.Empty,
            };
            // Sibling after the member's component node: lives in the addon's node list, not the component's.
            node.AttachNode(owner, NodePosition.AfterTarget);
            node.IsVisible = owner->IsVisible();
            numbers.Add(node);
            owners.Add((nint)owner);
        }

        Refresh(addon);
    }

    private unsafe void Update(AddonPartyList* addon) {
        var now = DateTime.UtcNow;
        if (now < nextUpdate) return;
        nextUpdate = now + UpdateInterval;
        Refresh(addon);
    }

    private unsafe void Refresh(AddonPartyList* addon) {
        if (addon is null || numbers.Count == 0) return;
        try {
            FollowMembers();
            var (snapshot, show) = source();
            if (!show || snapshot.Players.Count == 0) {
                foreach (var n in numbers) SetText(n, string.Empty);
                return;
            }
            RefreshLive(addon, snapshot);
        } catch (Exception ex) {
            // Never throw into the party list's update; the next tick tries again.
            var now = DateTime.UtcNow;
            if (now >= nextErrorLog) {
                nextErrorLog = now + ErrorLogInterval;
                log.Error(ex, "[NativeMeter] Party-list numbers refresh failed");
            }
        }
    }

    private unsafe void RefreshLive(AddonPartyList* addon, MeterSnapshot snapshot) {
        candidateNames.Clear();
        foreach (var p in snapshot.Players) candidateNames.Add(p.Name);

        var hud = AgentHUD.Instance();
        var members = Math.Min(addon->MemberCount, MaxMembers);
        var count = Math.Min(numbers.Count, MaxMembers);
        var matched = 0;

        for (var i = 0; i < count; i++) {
            if (i >= members) {
                SetText(numbers[i], string.Empty);
                continue;
            }

            // What the slot shows, matched by name; AgentHUD's entity id/name for the same slot as a cross-check.
            var shownName = NameAt(addon, i);
            var byText = shownName.Length == 0 ? null : At(snapshot, PartyNameMatch.Find(shownName, candidateNames));
            var byHud = hud is null ? null : FromHud(hud, i, snapshot);

            // Trust the HUD when it agrees with the text or the text matched nothing (e.g. names hidden);
            // when they disagree the text wins, since it is what this slot displays.
            var player = byText ?? byHud;
            if (player is not null) matched++;
            SetText(numbers[i], player is null ? string.Empty : MeterSnapshot.Short(player.RDps));
        }

        ReportMismatch(addon, hud, snapshot, members, matched);
    }

    private static unsafe MeterPlayer? FromHud(AgentHUD* hud, int slot, MeterSnapshot snapshot) {
        if (slot >= hud->PartyMemberCount) return null;
        ref var member = ref hud->PartyMembers[slot];

        var entityId = member.EntityId;
        if ((entityId == 0 || entityId == InvalidEntityId) && member.Object is not null) entityId = member.Object->EntityId;
        if (entityId != 0 && entityId != InvalidEntityId) {
            foreach (var p in snapshot.Players) if (p.EntityId == entityId) return p;
        }

        var name = member.Name.ToString();
        if (string.IsNullOrEmpty(name)) return null;
        foreach (var p in snapshot.Players) if (string.Equals(p.Name, name, StringComparison.OrdinalIgnoreCase)) return p;
        return null;
    }

    private static MeterPlayer? At(MeterSnapshot snapshot, int index) =>
        index >= 0 && index < snapshot.Players.Count ? snapshot.Players[index] : null;

    /// <summary>Logs once per encounter when the meter has rows but no party slot matched one (helps the next live test).</summary>
    private unsafe void ReportMismatch(AddonPartyList* addon, AgentHUD* hud, MeterSnapshot snapshot, int members, int matched) {
        if (matched > 0 || members == 0) return;
        var key = $"{snapshot.Title}|{snapshot.Subtitle}|{string.Join(",", snapshot.Players.Select(p => p.EntityId))}";
        if (key == reportedMismatchFor) return;
        reportedMismatchFor = key;

        var slots = new List<string>();
        for (var i = 0; i < members; i++) {
            var hudPart = hud is not null && i < hud->PartyMemberCount
                ? $"hud {hud->PartyMembers[i].EntityId:X8} \"{hud->PartyMembers[i].Name}\""
                : "hud -";
            slots.Add($"[{i}] \"{NameAt(addon, i)}\" {hudPart}");
        }
        log.Information($"[NativeMeter] Party-list numbers: no slot matched. Slots: {string.Join("; ", slots)}. "
            + $"Meter: {string.Join("; ", snapshot.Players.Select(p => $"{p.EntityId:X8} \"{p.Name}\""))}");
    }

    /// <summary>The slot's name text as plain text (SeString payloads such as icons and colours removed).</summary>
    private static unsafe string NameAt(AddonPartyList* addon, int index) {
        var nameNode = addon->PartyMembers[index].Name;
        if (nameNode is null) return string.Empty;
        try {
            return SeString.Parse(nameNode->NodeText.AsSpan()).TextValue;
        } catch (Exception) {
            return nameNode->NodeText.ToString();
        }
    }

    private static void SetText(TextNode node, string text) {
        if (node.String.ToString() != text) node.String = text;
    }


    /// <summary>Keeps each number at its member's place, shown only while the member is.</summary>
    private unsafe void FollowMembers() {
        for (var i = 0; i < numbers.Count && i < owners.Count; i++) {
            var owner = (AtkResNode*)owners[i];
            if (owner is null) continue;
            var position = new Vector2(owner->X, owner->Y) + NumberPosition;
            if (numbers[i].Position != position) numbers[i].Position = position;
            var visible = owner->IsVisible();
            if (numbers[i].IsVisible != visible) numbers[i].IsVisible = visible;
        }
    }

    private unsafe void Detach(AddonPartyList* addon) {
        foreach (var node in numbers) {
            node.Dispose();
        }
        numbers.Clear();
        owners.Clear();
    }
}
