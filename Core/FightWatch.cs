#if PFP_RATINGS
using System;
using System.Collections.Generic;
using Dalamud.Game.ClientState.Conditions;
using Dalamud.Plugin.Services;
using Lumina.Excel.Sheets;
using NativeMeter.Logs;

namespace PfPresets
{
    /// <summary>
    /// Follows the player in and out of duties, for the small window that offers to send a run to FFLogs. When it asks is
    /// up to <see cref="RunPrompt"/>; this tells it what the game is doing.
    /// </summary>
    internal sealed class FightWatch
    {
        /// <summary>A duty as its territory says it. Its name is null when the territory is no duty.</summary>
        /// <param name="Asks">Raids and trials. A window in every daily dungeon would be one too many.</param>
        public readonly record struct Duty(string? Name, uint ImageId, bool Asks);

        private readonly IClientState clientState;
        private readonly ICondition condition;
        private readonly IDataManager data;
        private readonly Configuration config;
        private readonly Dictionary<uint, Duty> duties = new();

        public FightWatch(IClientState clientState, ICondition condition, IDataManager data, Configuration config, MeterHost meter)
        {
            this.clientState = clientState;
            this.condition = condition;
            this.data = data;
            this.config = config;
            FfLogs = meter.FfLogs;
        }

        public RunPrompt Prompt { get; } = new();
        public FfLogs FfLogs { get; }

        /// <summary>The duty the player is in, whichever it is, since when, and how many pulls it has had. 0 outside of one.</summary>
        public uint Here { get; private set; }
        public DateTime HereSince { get; private set; }
        public int HerePulls { get; private set; }
        public bool InCombat { get; private set; }

        private void FollowDuty()
        {
            uint here = clientState.IsLoggedIn && DutyOf(clientState.TerritoryType).Name is { Length: > 0 } && !clientState.IsPvP ? clientState.TerritoryType : 0;
            if (here != Here)
                (Here, HereSince, HerePulls, InCombat) = (here, DateTime.UtcNow, 0, false);
            bool fighting = here != 0 && condition[ConditionFlag.InCombat];
            if (fighting && !InCombat)
                HerePulls++;
            InCombat = fighting;
        }

        /// <summary>A pull is on, in a duty or anywhere else.</summary>
        public bool Fighting => condition[ConditionFlag.InCombat];

        /// <summary>Sends the run that is going on up from here on, with what has happened in it already.</summary>
        public void GoLive() => FfLogs.GoLive(Here, HereSince);

        /// <summary>Where the player is, and whether they were seen coming there from another place.</summary>
        private uint place;
        private bool walkedIn;

        /// <summary>Every frame, on the game's thread.</summary>
        public void Update()
        {
            FollowDuty();
            uint territory = clientState.IsLoggedIn ? clientState.TerritoryType : 0;
            if (territory != place)
                (walkedIn, place) = (place != 0 && territory != 0, territory);
            // Only while it goes on: one that is over must not keep the next run from being asked about.
            bool live = FfLogs.Job is { Live: true, Busy: true };
            if (!config.FightsAskLive && !config.FightsAskUpload && !live && Prompt.Question == RunQuestion.None)
                return;

            if (!DutyOf(territory).Asks)
                territory = 0;

            // Also a while after leaving: the log is only finished once it has stopped growing.
            if (territory != 0 || live || DateTime.UtcNow - Prompt.Until < TimeSpan.FromMinutes(1))
                FfLogs.Look();

            Prompt.Update(DateTime.UtcNow, new RunMoment(territory, condition[ConditionFlag.InCombat],
                !clientState.IsLoggedIn || condition[ConditionFlag.BetweenAreas] || condition[ConditionFlag.BetweenAreas51]
                    || condition[ConditionFlag.OccupiedInCutSceneEvent] || condition[ConditionFlag.WatchingCutscene],
                FfLogs.IsLogging, live, config.FightsAskLive, config.FightsAskUpload, walkedIn));
        }

        public Duty DutyOf(uint territory)
        {
            if (duties.TryGetValue(territory, out Duty known))
                return known;

            Duty duty = default;
            if (data.GetExcelSheet<TerritoryType>().TryGetRow(territory, out var place)
                && place.ContentFinderCondition.ValueNullable is { RowId: not 0 } cfc)
            {
                string name = cfc.Name.ExtractText();
                // ContentType: 4 Trials, 5 Raids, 28 Ultimate Raids, 37 Chaotic Alliance Raid.
                duty = new Duty(name.Length > 0 ? char.ToUpperInvariant(name[0]) + name[1..] : string.Empty, cfc.Image,
                    cfc.ContentType.RowId is 4 or 5 or 28 or 37);
            }
            return duties[territory] = duty;
        }
    }
}
#endif
