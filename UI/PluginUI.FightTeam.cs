#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Linq;
using System.Numerics;
using System.Threading.Tasks;
using Dalamud.Bindings.ImGui;
using NativeMeter.Logs;

namespace PfPresets
{
    /// <summary>
    /// Everybody in a raid that was opened from somebody's profile. What is saved of them is only their own, so the others are read
    /// from the same FFLogs report: the pull that is looked at and no other, because each costs a part of what may be read in an hour.
    /// </summary>
    public partial class PluginUI
    {
        private sealed class RaidTeam
        {
            public RaidTeam(CharacterIdentity who, IReadOnlyList<SavedPull> pulls) => (Who, Pulls, Shown) = (who, pulls, new Task<ReadTeam>?[pulls.Count]);

            public CharacterIdentity Who { get; }
            public IReadOnlyList<SavedPull> Pulls { get; }
            /// <summary>What has been put on the page, for each pull.</summary>
            public Task<ReadTeam>?[] Shown { get; }
        }

        /// <summary>The pull that is looked at, being read or read.</summary>
        private Task<ReadTeam>? teamNow;

        private bool TeamReading => teamNow is { IsCompleted: false };
        private string TeamError => teamNow is { IsCompletedSuccessfully: true, Result: { Log: null } failed } ? failed.Error : string.Empty;
        /// <summary>Whether all pulls at once can be shown of whoever is looked at. Of the others only those pulls are here that were opened.</summary>
        private bool AllPullsRead => fightWho.Length == 0 || fightOutside?.Team is not { } team || Array.TrueForAll(team.Shown, t => t is { Result.Log: not null });

        /// <summary>Before the page is drawn: reads the pull that is looked at, and puts it there once it is read.</summary>
        private void FollowTeam(FightRun run)
        {
            teamNow = null;
            if (fightOutside is not { Team: { } team } outside || !ReferenceEquals(outside.Run, run) || ClearLogs == null)
                return;
            int i = Math.Clamp(fightPull, 0, team.Pulls.Count - 1);
            teamNow = ClearLogs.TeamOf(team.Pulls[i], team.Who);
            if (!teamNow.IsCompletedSuccessfully || team.Shown[i] == teamNow)
                return;
            team.Shown[i] = teamNow;
            if (teamNow.Result is not { Log: { } log } read)
                return;
            outside.Reports[i] = outside.Reports[i] with { Party = read.Party };
            outside.Others[i] = read.Others;
            outside.Fights[i] = FightOf(log, run.Name);
            analysisOf = default;
        }

        private void DrawTeamBones(float width)
        {
            const float rowH = 52f;
            var dl = ImGui.GetWindowDrawList();
            Vector2 min = ImGui.GetCursorScreenPos();
            int rows = fightOutside?.Team?.Pulls[Math.Clamp(fightPull, 0, fightOutside.Team.Pulls.Count - 1)].Players ?? 8;
            rows = Math.Clamp(rows, 1, 8);
            for (int i = 0; i < rows; i++)
                Motion.Bone(dl, min + new Vector2(0f, i * rowH), new Vector2(width, rowH - 8f), 12f);
            ImGui.Dummy(new Vector2(width, rows * rowH));
            DrawAnalysisNote("Reading the raid team from FFLogs", width);
        }

        private void DrawTeamError(float width)
        {
            if (TeamError is not { Length: > 0 } why || fightOutside?.Team is not { } team)
                return;
            DrawAnalysisNote(why, width);
            Vector2 at = ImGui.GetCursorScreenPos();
            ImGui.SetCursorScreenPos(at + new Vector2((width - 150f) * 0.5f, 0f));
            if (BigButton("##teamagain", "Try again", null, new Vector2(150f, 42f), true))
                ClearLogs!.TeamOf(team.Pulls[Math.Clamp(fightPull, 0, team.Pulls.Count - 1)], team.Who, again: true);
            ImGui.SetCursorScreenPos(at);
            ImGui.Dummy(new Vector2(width, 42f));
        }
    }
}
#endif
