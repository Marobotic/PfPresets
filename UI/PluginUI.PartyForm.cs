#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Linq;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using NativeMeter.Analysis;
using NativeMeter.Data;

namespace PfPresets
{
    /// <summary>
    /// How everybody in the party does in the fight that is recruited for, or that they are in: the mark of the best of their
    /// latest pulls of it on FFLogs. A press opens that pull.
    /// </summary>
    public partial class PluginUI
    {
        private const float PartyMarkSize = 30f;
        private const int PartyPulls = 20;
        /// <summary>Anybody has a full uptime for half a minute.</summary>
        private const double PartyLongEnough = 120;

        private sealed record PartyBest(IReadOnlyList<SavedPull> Pulls, SavedPull? Best);
        private readonly Dictionary<string, (object? From, uint Zone, uint Job, PartyBest Best)> partyBests = new();

        /// <summary>The place of a duty that a mark says something about. 0 for all others: there is no column for them.</summary>
        private uint PartyMarkZone(uint dutyRowId)
        {
            if (Stats == null || Fights == null || Meter?.Running != true || !config.CommunityEnabled || dutyRowId == 0)
                return 0;
            uint zone = Fights.TerritoryOf(dutyRowId);
            return zone != 0 && Fights.DutyOf(zone).Kind is RaidKind.HighEnd or RaidKind.Normal ? zone : 0;
        }

        private PartyBest? BestOf(CharacterIdentity who, uint job, uint zone)
        {
            if (Stats!.Of(who) is not { } all)
                return null;
            if (partyBests.TryGetValue(who.Key, out var known) && ReferenceEquals(known.From, all) && known.Zone == zone && known.Job == job)
                return known.Best;
            var pulls = all.Where(p => p.Territory == zone && p.Report.Uptime != null).Reverse().ToList();
            // On what they are here with, when they have done it on that.
            if (pulls.Exists(p => p.Report.JobId == job))
                pulls.RemoveAll(p => p.Report.JobId != job);
            pulls = pulls.Take(PartyPulls).ToList();
            var best = new PartyBest(pulls, (pulls.Exists(p => p.Report.ActiveSeconds >= PartyLongEnough) ? pulls.Where(p => p.Report.ActiveSeconds >= PartyLongEnough) : pulls)
                .MaxBy(p => p.Report.Uptime));
            partyBests[who.Key] = (all, zone, job, best);
            return best;
        }

        /// <param name="at">Its left edge, and the middle of the row.</param>
        private void DrawPartyMark(CharacterIdentity who, uint job, uint zone, Vector2 at)
        {
            Stats!.EnsureParty(who, zone);
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = at - new Vector2(0f, PartyMarkSize * 0.5f), resume = ImGui.GetCursorScreenPos();
            PartyBest? its = BestOf(who, job, zone);
            if (its?.Best == null && Stats.Pending(who))
            {
                DrawTurning(dl, at + new Vector2(PartyMarkSize * 0.5f, 0f), 7f, Dim);
                return;
            }
            DrawMark(dl, Grades.Of(its?.Best?.Report.Uptime), min, PartyMarkSize, UiNameFont);
            ImGui.SetCursorScreenPos(min);
            bool pressed = ImGui.InvisibleButton($"##partymark{who.Key}", new Vector2(PartyMarkSize));
            if (ImGui.IsItemHovered())
            {
                if (its?.Best is { } best)
                {
                    ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                    string of = its.Pulls.Count == 1 ? "Their last pull of this" : $"The best of their last {its.Pulls.Count} pulls of this";
                    string jobName = best.Report.JobId != job ? $", {JobData.FindById(best.Report.JobId)?.Name}" : string.Empty;
                    PaddedTooltip($"{of}\n{UptimeText(best.Report.Uptime!.Value)} casting uptime in {FightLength((best.Report.EndUtc - best.Report.StartUtc).TotalSeconds)}{jobName}, {Ago(best.Report.EndUtc)}\nPress to see it");
                }
                else
                    PaddedTooltip(its == null ? "Nothing of theirs on FFLogs" : "No pulls of this on FFLogs");
            }
            if (pressed && its?.Best is { } open)
                OpenSaved(its.Pulls.Where(p => Math.Abs((p.Report.StartUtc - open.Report.StartUtc).TotalHours) < 6).Reverse().ToList(), open, MainTab.Presets, null);
            ImGui.SetCursorScreenPos(resume);
        }

        /// <summary>Pulls out of somebody's logs, as if they were a raid of the player's.</summary>
        /// <param name="who">Whose raid it is, to open it at everybody who was in it. Without, it is that player's page and nothing else.</param>
        private void OpenSaved(IReadOnlyList<SavedPull> pulls, SavedPull? at, MainTab back, CharacterIdentity? who)
        {
            var duty = Fights!.DutyOf(pulls[0].Territory);
            var alone = new NativeMeter.Logs.FightRun(duty.Name ?? "A duty", duty.ImageId, pulls.Select(p => new NativeMeter.Logs.RunPull(p.Report.StartUtc,
                (p.Report.EndUtc - p.Report.StartUtc).TotalSeconds, p.Cleared ? "Cleared" : "Wiped", string.Empty)).ToList());
            (fightOpen, clearOpening) = (null, null);
            RaidTeam? team = who is { } raider && ClearLogs != null ? new RaidTeam(raider, pulls) : null;
            fightOutside = new ShownClear(alone, pulls.Select(p => p.Report).ToArray(), pulls.Select(_ => (IReadOnlyList<PullReport>)Array.Empty<PullReport>()).ToArray(), new MeterSnapshot?[pulls.Count],
                pulls.Select(p => p.Link).ToList(), Alone: team == null, team);
            int place = at == null ? alone.Best : Math.Max(0, pulls.ToList().IndexOf(at));
            (fightPull, fightWho, fightBoss, fightAll, fightPhase, fightAtTop, rotationFitTo) = (place, string.Empty, string.Empty, false, -1, null, RotationOpens(0));
            analysisOf = default;
            (fightView, fightReturn, activeTab) = (team == null ? 1 : 0, back, MainTab.Fights);
        }
    }
}
#endif
