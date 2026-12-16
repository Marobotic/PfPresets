using System;
using System.Collections.Generic;
using System.Linq;
using Dalamud.Bindings.ImGui;

namespace PfPresets
{
    public partial class PluginUI
    {
        /// <summary>A segmented picker sized to its labels and capped to the available width.</summary>
        private float IosSegmentedFitWidth(string[] options, float max)
        {
            float widest = 0f;
            using (UiSegmentFont.Push())
            {
                foreach (string option in options)
                    widest = MathF.Max(widest, ImGui.CalcTextSize(option).X);
            }
            return MathF.Min(max, options.Length * (widest + 28f) + 6f);
        }

        private static RoleSlot SeatAsSlot(IEnumerable<uint> acceptedJobs)
        {
            ulong flags = 0;
            int count = 0;
            foreach (uint id in acceptedJobs)
            {
                var job = JobData.FindById(id);
                if (job == null)
                    continue;
                flags |= 1UL << job.BitIndex;
                count++;
            }

            bool any = count == 0 || JobData.AllJobs.All(j => (flags & (1UL << j.BitIndex)) != 0);
            return new RoleSlot { Role = RoleType.Free, AcceptedJobFlags = any ? 0 : flags };
        }

        private static string PfJobList(List<uint> accepted)
        {
            var names = accepted.Select(job => JobData.FindById(job)?.Abbreviation)
                .Where(name => name != null).Distinct().ToList();
            return names.Count == 0 || JobData.AllJobs.All(job => accepted.Contains((uint)job.Id))
                ? "Any job"
                : string.Join(", ", names);
        }
    }
}
