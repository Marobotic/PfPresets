#if PFP_RATINGS
using System;
using System.Collections.Generic;
using Newtonsoft.Json;

namespace PfPresets
{
    /// <summary>One listing as the Party Finder window received it.</summary>
    internal sealed class PfBoardUpload
    {
        /// <summary>The game's listing id.</summary>
        public ulong Id { get; set; }

        public string LeaderName { get; set; } = string.Empty;

        /// <summary>The leader's home world.</summary>
        public string LeaderWorld { get; set; } = string.Empty;

        /// <summary>The world the listing was put up on, which is what decides its data centre.</summary>
        public string CreatedWorld { get; set; } = string.Empty;

        /// <summary>The data centre of <see cref="CreatedWorld"/>.</summary>
        public string DataCentre { get; set; } = string.Empty;

        public int DutyId { get; set; }
        public int DutyType { get; set; }
        public int Category { get; set; }
        public string Description { get; set; } = string.Empty;
        public int MinIlvl { get; set; }
        public bool Beginners { get; set; }
        public int Objective { get; set; }
        public int Conditions { get; set; }
        public int LootRules { get; set; }
        public int SearchArea { get; set; }
        public int DutySettings { get; set; }
        public int Parties { get; set; }
        public List<PfBoardSlot> Slots { get; set; } = new();
        public int SlotsFilled { get; set; }
        public int SlotsTotal { get; set; }
        public int SecondsRemaining { get; set; }

        /// <summary>When it runs out, by this machine's clock.</summary>
        public DateTime EndsAt { get; set; }
    }

    internal sealed class PfBoardSlot
    {
        /// <summary>Dalamud's JobFlags mask for the jobs this seat takes, as a decimal string.</summary>
        public string Accepting { get; set; } = "0";

        /// <summary>ClassJob row id of whoever holds the seat, or 0 while it is open.</summary>
        public int Job { get; set; }
    }
}
#endif
