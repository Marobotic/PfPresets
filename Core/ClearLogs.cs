#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Dalamud.Plugin.Services;
using Lumina.Excel.Sheets;
using NativeMeter.Analysis;
using Newtonsoft.Json;

namespace PfPresets
{
    /// <summary>A whole clear out of its FFLogs report, as our server hands it out.</summary>
    internal sealed class ClearLogResponse
    {
        public string Code { get; set; } = string.Empty;
        public int Fight { get; set; }
        /// <summary>When the pull began, unix ms.</summary>
        public long Start { get; set; }
        public double Seconds { get; set; }
        [JsonProperty("fight_name")] public string FightName { get; set; } = string.Empty;
        public List<ClearLogPhase> Phases { get; set; } = new();
        public List<ClearLogPlayer> Players { get; set; } = new();
    }

    internal sealed class ClearLogPhase
    {
        public string Name { get; set; } = string.Empty;
        public double From { get; set; }
        public double To { get; set; }
    }

    internal sealed class ClearLogPlayer
    {
        /// <summary>"Somebody" for whoever has opted out.</summary>
        public string Name { get; set; } = string.Empty;
        public string World { get; set; } = string.Empty;
        public uint Job { get; set; }
        public int Rdps { get; set; }
        public int Deaths { get; set; }
        public double[][] Events { get; set; } = Array.Empty<double[]>();
    }

    /// <summary>A clear with everybody in it judged, the one it was opened from first.</summary>
    internal sealed record ReadClear(ClearLogResponse Log, uint ImageId, PullReport Report, IReadOnlyList<PullReport> Others);

    /// <summary>
    /// Clears of others to open: read from FFLogs by our server, and judged here by the same code as the player's own pulls.
    /// Kept as long as the plugin runs.
    /// </summary>
    internal sealed class ClearLogs
    {
        private readonly PfApiClient api;
        private readonly MeterHost meter;
        private readonly IDataManager data;
        private readonly Dictionary<string, Task<ReadClear?>> read = new();

        public ClearLogs(PfApiClient api, MeterHost meter, IDataManager data) => (this.api, this.meter, this.data) = (api, meter, data);

        /// <summary>From the drawing thread. Its result is null when it couldn't be read; the next time asks again.</summary>
        public Task<ReadClear?> Of(AchievementPost post)
        {
            if (read.TryGetValue(post.Id, out var known) && !(known.IsCompleted && !(known.IsCompletedSuccessfully && known.Result != null)))
                return known;
            (string id, string name) = (post.Id, post.Name);
            return read[id] = Task.Run(() => Read(id, name));
        }

        /// <summary>FFLogs has "P1: Twintania", and the number is said anyway.</summary>
        internal static string PhaseName(string name) => System.Text.RegularExpressions.Regex.Replace(name, @"^P(hase )?\d+(\.\d+)?\s*[:-]\s*", string.Empty);

        private async Task<ReadClear?> Read(string id, string name)
        {
            var answer = await api.GetClearLogAsync(id).ConfigureAwait(false);
            if (!answer.IsOk || answer.Value is not { Players.Count: > 0, Seconds: > 0 } log)
                return null;
            // Two who have opted out are still two.
            var names = new HashSet<string>();
            foreach (ClearLogPlayer p in log.Players)
                for (int i = 2; !names.Add(p.Name); i++)
                    p.Name = $"{p.Name.TrimEnd("0123456789 ".ToCharArray())} {i}";

            var duty = data.GetExcelSheet<ContentFinderCondition>(Dalamud.Game.ClientLanguage.English)
                .FirstOrDefault(c => string.Equals(c.Name.ExtractText(), log.FightName, StringComparison.OrdinalIgnoreCase));
            int level = duty.ClassJobLevelSync > 0 ? duty.ClassJobLevelSync : 100;
            DateTime start = DateTimeOffset.FromUnixTimeMilliseconds(log.Start).UtcDateTime;
            var phases = log.Phases.Where(p => p.To > p.From).Select(p => new BossPhase(PhaseName(p.Name), p.From, p.To, 0, 1)).ToList();
            if (phases.Count == 0)
                phases.Add(new BossPhase(string.Empty, 0, log.Seconds, 0, 1));

            var judged = log.Players.Select(p => (Player: p, Report: meter.ReportOf(new OtherPull(p.Job, log.Seconds, p.Events) { Level = level, Phases = phases }, duty.TerritoryType.RowId, start)))
                .Where(p => p.Report != null).OrderByDescending(p => p.Player.Name == name).ToList();
            if (judged.Count == 0)
                return null;
            PullReport first = judged[0].Report! with { Party = judged.Select(p => new PartyMark(p.Player.Name, p.Player.Job, p.Report!.Uptime, p.Player.World)).ToList() };
            return new ReadClear(log, duty.Image, first, judged.Skip(1).Select(p => p.Report! with { Who = p.Player.Name }).ToList());
        }
    }
}
#endif
