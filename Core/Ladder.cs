#if PFP_RATINGS
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Dalamud.Plugin.Services;
using Lumina.Excel.Sheets;
using NativeMeter.Analysis;

namespace PfPresets
{
    internal sealed class LadderRequest
    {
        public string DutyName { get; set; } = string.Empty;
        public uint JobId { get; set; }

        /// <summary>Null asks which there are.</summary>
        public int? Percentile { get; set; }
    }

    /// <summary>One of yesterday's kills.</summary>
    internal sealed class LadderRow
    {
        public int Percentile { get; set; }

        /// <summary>1 is the best.</summary>
        public int Place { get; set; }
        public int Rdps { get; set; }
        public int Seconds { get; set; }
    }

    internal sealed class LadderResponse
    {
        /// <summary>FFLogs' name for the fight. Null when it has none.</summary>
        public string? Encounter { get; set; }

        /// <summary>"day", "week" or "month": longer than a day only where a day has too few kills.</summary>
        public string Period { get; set; } = string.Empty;
        public int Kills { get; set; }
        public List<LadderRow> Rows { get; set; } = new();

        public double Seconds { get; set; }

        /// <summary>See <see cref="OtherPull"/>. Only when a percentile was asked for.</summary>
        public double[][]? Events { get; set; }
    }

    /// <summary>
    /// Yesterday's kills on FFLogs by percentile, and what was pressed in them, to lay beside the player's own pulls. Asked
    /// for when somebody opens the menu and not before, and kept until the next day.
    /// </summary>
    internal sealed class Ladder
    {
        private readonly PfApiClient api;
        private readonly MeterHost meter;
        private readonly IDataManager data;
        private readonly ConcurrentDictionary<(DateTime Day, uint Territory, uint Job), Task<LadderResponse?>> lists = new();
        private readonly ConcurrentDictionary<(DateTime Day, uint Territory, uint Job, int Percentile), Task<PullReport?>> pulls = new();

        public Ladder(PfApiClient api, MeterHost meter, IDataManager data) => (this.api, this.meter, this.data) = (api, meter, data);

        /// <summary>Which there are. Its result is null when the server or FFLogs couldn't be asked: <see cref="Forget"/> it to try again.</summary>
        public Task<LadderResponse?> ListOf(uint territory, uint job) => lists.GetOrAdd((DateTime.UtcNow.Date, territory, job), key => Ask(key.Territory, key.Job, null));

        /// <summary>The same without asking.</summary>
        public LadderResponse? Known(uint territory, uint job) =>
            lists.TryGetValue((DateTime.UtcNow.Date, territory, job), out var list) && list.IsCompletedSuccessfully ? list.Result : null;

        /// <summary>One of them with its rotation, as if it were one of the player's.</summary>
        public Task<PullReport?> PullOf(uint territory, uint job, int percentile) =>
            pulls.GetOrAdd((DateTime.UtcNow.Date, territory, job, percentile), key => Task.Run(async () =>
                await Ask(key.Territory, key.Job, key.Percentile).ConfigureAwait(false) is { Events: { } events, Seconds: > 0 } kill
                    // A beginning of its own for each: that is how the pages tell pulls apart.
                    ? meter.ReportOf(new OtherPull(key.Job, kill.Seconds, events), key.Territory, DateTime.UnixEpoch.AddDays(key.Percentile))
                    : null));

        public void Forget(uint territory, uint job)
        {
            foreach (var key in lists.Keys.Where(k => k.Territory == territory && k.Job == job).ToList())
                if (lists.TryGetValue(key, out var list) && list is { IsCompleted: true } && !(list.IsCompletedSuccessfully && list.Result != null))
                    lists.TryRemove(key, out _);
            foreach (var key in pulls.Keys.Where(k => k.Territory == territory && k.Job == job).ToList())
                if (pulls.TryGetValue(key, out var pull) && pull is { IsCompleted: true } && !(pull.IsCompletedSuccessfully && pull.Result != null))
                    pulls.TryRemove(key, out _);
        }

        private async Task<LadderResponse?> Ask(uint territory, uint job, int? percentile)
        {
            // FFLogs goes by the English name, whatever the game's language is.
            uint duty = data.GetExcelSheet<TerritoryType>().TryGetRow(territory, out var place) ? place.ContentFinderCondition.RowId : 0;
            string name = duty == 0 ? string.Empty : data.GetExcelSheet<ContentFinderCondition>(Dalamud.Game.ClientLanguage.English).GetRowOrDefault(duty)?.Name.ExtractText() ?? string.Empty;
            if (name.Length == 0)
                return new LadderResponse();
            var answer = await api.GetLadderAsync(new LadderRequest { DutyName = name, JobId = job, Percentile = percentile }).ConfigureAwait(false);
            return answer.IsOk ? answer.Value : null;
        }
    }
}
#endif
