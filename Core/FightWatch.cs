#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Linq;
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
    /// <summary>What a duty says about somebody. A dungeon and an Ultimate don't go into one number.</summary>
    internal enum RaidKind
    {
        /// <summary>Extreme, Savage, Ultimate and what is as hard: what people are ranked in on FFLogs.</summary>
        HighEnd,
        /// <summary>The current normal raids, alliance raids and trials.</summary>
        Normal,
        /// <summary>Dungeons of the highest level.</summary>
        Dungeon,
        Other,
    }

    internal sealed class FightWatch
    {
        /// <summary>A duty as its territory says it. Its name is null when the territory is no duty.</summary>
        /// <param name="Asks">Raids and trials. A window in every daily dungeon would be one too many.</param>
        /// <param name="HighEnd">One that FFLogs ranks and people parse in: savage, extreme, unreal, ultimate, chaotic, criterion.</param>
        /// <param name="Kind">Which of a player's ranks it counts for.</param>
        /// <param name="Full">Old and hard only with a full party: without one it was done unsynced, and FFLogs doesn't rank it.</param>
        /// <param name="Level">What it is done at.</param>
        public readonly record struct Duty(string? Name, uint ImageId, bool Asks, bool HighEnd, RaidKind Kind = RaidKind.Other, bool Full = false, int Level = 100);

        private readonly IClientState clientState;
        private readonly ICondition condition;
        private readonly IDataManager data;
        private readonly Configuration config;
        private readonly System.Collections.Concurrent.ConcurrentDictionary<uint, Duty> duties = new();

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

        /// <summary>The player's name, once the game knows it.</summary>
        public Func<string?> Me { get; set; } = () => null;

        /// <summary>Where the player is, and whether they were seen coming there from another place.</summary>
        private uint place;
        private bool walkedIn;

        /// <summary>Every frame, on the game's thread.</summary>
        public void Update()
        {
            FollowDuty();
            bool on = config.BattleHistory;
            if ((on || config.MeterEnabled) && config.MeterKeepLogDays > 0 && Here == 0)
                FfLogs.KeepOnly(TimeSpan.FromDays(config.MeterKeepLogDays), config.MeterDeleteOtherLogs);
            uint territory = clientState.IsLoggedIn ? clientState.TerritoryType : 0;
            if ((territory != place || FfLogs.Character.Length == 0) && territory != 0 && Me() is { Length: > 0 } me)
                FfLogs.Character = me;
            if (territory != place)
                (walkedIn, place) = (place != 0 && territory != 0, territory);
            // Only while it goes on: one that is over must not keep the next run from being asked about.
            bool live = FfLogs.Job is { Live: true, Busy: true };
            if ((!on || (config.FightsLive == LiveLogs.Never && !config.FightsAskUpload && !config.FightsAskAnalysis)) && !live && Prompt.Question == RunQuestion.None)
                return;

            Duty duty = DutyOf(territory);
            if (!duty.Asks && !duty.HighEnd)
                territory = 0;

            // Also a while after leaving: the log is only finished once it has stopped growing.
            if (territory != 0 || live || DateTime.UtcNow - Prompt.Until < TimeSpan.FromMinutes(1))
                FfLogs.Look();

            bool always = on && config.FightsLive == LiveLogs.HighEnd && duty.HighEnd, ready = FfLogs.Setup == ArchonSetup.Ready;
            // Also one whose live log has been stopped, or was cut off: it has its report, so nobody is asked to upload it.
            bool up = live || (territory != 0 && territory == Prompt.Territory && FfLogs.SentOf(Prompt.Since, DateTime.UtcNow)?.Link != null);
            Prompt.Update(DateTime.UtcNow, new RunMoment(territory, condition[ConditionFlag.InCombat],
                !clientState.IsLoggedIn || condition[ConditionFlag.BetweenAreas] || condition[ConditionFlag.BetweenAreas51]
                    || condition[ConditionFlag.OccupiedInCutSceneEvent] || condition[ConditionFlag.WatchingCutscene],
                FfLogs.IsLogging, up,
                // By itself only when nothing is left to set up: else the question leads there.
                AskLive: (on && config.FightsLive == LiveLogs.Ask && FfLogs.CanUpload) || (always && !ready), on && config.FightsAskUpload && FfLogs.CanUpload, walkedIn,
                CanLog: FfLogs.CanGoLive, GoesLive: always && ready,
                on && config.FightsAskAnalysis, territory == 0 && DateTime.UtcNow - Prompt.Until < TimeSpan.FromMinutes(1) && Analysed(Prompt.Since, Prompt.Until)));
            if (Prompt.TakeStart())
                GoLive();
        }

        /// <summary>Whether there is an analysis of a run between these two times.</summary>
        public Func<DateTime, DateTime, bool> Analysed { get; set; } = (_, _) => false;

        /// <summary>
        /// The game marks only what is new as high-end, and FFLogs takes the older ones as well. Those say what they are in
        /// their English name, and it has none from before Heavensward.
        /// </summary>
        private bool IsHighEnd(ContentFinderCondition cfc)
        {
            if (cfc.HighEndDuty)
                return true;
            // ContentType as below, and 29 Save the Queen, 30 Variant and Criterion.
            if (cfc.ContentType.RowId is not (4 or 5 or 28 or 29 or 30 or 37) || cfc.RequiredExVersion.RowId == 0)
                return false;
            string name = EnglishName(cfc);
            return HighEndMarks.Any(mark => name.Contains(mark, StringComparison.OrdinalIgnoreCase))
                || (cfc.ContentType.RowId == 30 && name.StartsWith("Another ", StringComparison.OrdinalIgnoreCase));
        }

        private string EnglishName(ContentFinderCondition cfc) =>
            data.GetExcelSheet<ContentFinderCondition>(Dalamud.Game.ClientLanguage.English).GetRowOrDefault(cfc.RowId)?.Name.ExtractText() ?? string.Empty;

        /// <summary>The icon of an action, and its recast in seconds.</summary>
        public (uint Icon, float Recast) ActionOf(uint action) =>
            data.GetExcelSheet<Lumina.Excel.Sheets.Action>().GetRowOrDefault(action) is { } row ? (row.Icon, row.Recast100ms / 10f) : default;

        /// <summary>The level of the newest dungeons and raids.</summary>
        public int MaxLevel => maxLevel != 0 ? maxLevel : maxLevel = data.GetExcelSheet<ContentFinderCondition>().Where(c => c.ContentType.RowId is 2 or 4 or 5).Max(c => c.ClassJobLevelRequired);
        private int maxLevel;

        public RaidKind KindOf(ContentFinderCondition cfc)
        {
            uint type = cfc.ContentType.RowId;
            // FFLogs has nothing from before Heavensward. ContentTypes as below, and 2 are dungeons.
            if (type is 4 or 5 or 28 or 29 or 30 or 37 && cfc.RequiredExVersion.RowId != 0 && EnglishName(cfc) is var name
                && HighEndMarks.Any(mark => name.Contains(mark, StringComparison.OrdinalIgnoreCase)))
                return RaidKind.HighEnd;
            bool current = cfc.ClassJobLevelRequired == MaxLevel;
            return !current ? RaidKind.Other : type is 4 or 5 ? RaidKind.Normal : type is 2 or 30 ? RaidKind.Dungeon : RaidKind.Other;
        }

        public RaidKind KindOfDuty(uint row) => data.GetExcelSheet<ContentFinderCondition>().TryGetRow(row, out var cfc) ? KindOf(cfc) : RaidKind.Other;

        private static readonly string[] HighEndMarks = { "(Savage)", "(Extreme)", "(Unreal)", "(Ultimate)", "(Chaotic)", "the Minstrel's Ballad" };

        /// <summary>Where a duty is. 0 when nobody knows.</summary>
        public uint TerritoryOf(uint dutyRow) => data.GetExcelSheet<ContentFinderCondition>().TryGetRow(dutyRow, out var cfc) ? cfc.TerritoryType.RowId : 0;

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
                duty = new Duty(DutyDataHelper.Capital(name), cfc.Image,
                    cfc.ContentType.RowId is 4 or 5 or 28 or 37, IsHighEnd(cfc), KindOf(cfc),
                    cfc.ContentType.RowId is 4 or 5 && cfc.ClassJobLevelRequired < MaxLevel, cfc.ClassJobLevelSync > 0 ? cfc.ClassJobLevelSync : MaxLevel);
            }
            return duties[territory] = duty;
        }
    }
}
#endif
