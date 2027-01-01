using System;
using System.Collections.Generic;
using System.Linq;
using Dalamud.Configuration;
using Dalamud.Plugin;
using Dalamud.Plugin.Services;

namespace PfPresets
{
    [Serializable]
    public class Configuration : IPluginConfiguration
    {
        /// <summary>Schema version of the saved config. See <see cref="Migrate"/>.</summary>
        public int Version { get; set; } = 0;

        /// <summary>The schema this build writes. Bump alongside a new case in <see cref="Migrate"/>.
        /// Deliberately the same number in the ratings and non-ratings builds: the v2 and v3 fields
        /// are inert data, so a config written by one build must load cleanly in the other.</summary>
        public const int CurrentVersion = 12;

        // ── Preset Storage ────────────────────────────────────────
        public List<PfPresetData> Presets { get; set; } = new();

        // ── UI Preferences ────────────────────────────────────────

        /// <summary>
        /// Which of the two fixed windows to draw. See <see cref="DeviceLayout"/> for why there are
        /// only two and why neither can be resized.
        ///
        /// Portrait by default, including for people upgrading from the resizable window. The wide
        /// layout is better on a big monitor and worse on every other one, and a plugin that opens
        /// at 1180px on a 1080p screen with the game behind it has covered the game.
        /// </summary>
        public DeviceLayout Device { get; set; } = DeviceLayout.Portrait;

        /// <summary>
        /// Dead: the window has a fixed size and nothing writes these any more.
        ///
        /// Kept as properties so an existing config file still round-trips - Dalamud deserialises
        /// into this class, and a member that vanishes takes its saved value with it the first time
        /// the config is written back. They cost two ints and they mean a downgrade to an older
        /// build finds its window where it left it.
        /// </summary>
        public int PanelWidth { get; set; } = 980;
        public int PanelHeight { get; set; } = 640;

        /// <summary>
        /// The one colour the player picks, used for every interactive accent in the chrome:
        /// primary buttons, the active nav marker, section labels, checked toggles, the live
        /// countdown and focused input borders.
        ///
        /// Stored as hex text rather than a Vector4 so the config file stays readable and a bad
        /// value is recoverable by hand. Role and vote colours are deliberately not affected: those
        /// are data, and a tank staying blue matters more than a consistent palette. Red is not on
        /// offer - it belongs to Ko-fi and to destructive actions.
        /// </summary>
        public string AccentColorHex { get; set; } = "#bf5af2";

        /// <summary>
        /// Whether the plugin puts an "Apply a recruitment preset" button beside the game's
        /// "Recruit Members".
        ///
        /// On by default. It is the one place someone is guaranteed to be standing when they want
        /// any of this, and a plugin reachable only by a typed command is one people forget they
        /// installed. Anyone who wants their Party Finder untouched can turn it off here and use
        /// /pfa as before.
        /// </summary>
        public bool ShowPartyFinderButton { get; set; } = true;

        /// <summary>
        /// Whether the plugin puts a "Save as Preset" button under a Party Finder listing you are
        /// viewing.
        ///
        /// Separate from <see cref="ShowPartyFinderButton"/> because the two appear in different
        /// places and answer different questions - one is how you post a listing, the other is how
        /// you keep somebody else's. Turning one off is no reason to lose the other.
        /// </summary>
        public bool ShowSaveListingButton { get; set; } = true;

        /// <summary>
        /// Whether a preset for content this character has not unlocked hides what it is for.
        ///
        /// Off by default, and deliberately so. A locked preset is still yours - you wrote it, and
        /// on the alt that has the fight unlocked it is the one you want - so the normal state is
        /// to show it in full with the duty marked as locked. On it goes the other way: the name is
        /// replaced with "(Locked duty)" and locked content stops appearing in the duty picker at
        /// all, for anyone who would rather not be reminded of what they have not got to yet.
        ///
        /// Neither setting changes what can be posted. A locked preset cannot be applied either
        /// way, because the game will not take it.
        /// </summary>
        public bool HideLockedDuties { get; set; } = false;

        /// <summary>
        /// Whether the Party Finder shows the real name of a duty this character has not unlocked,
        /// in place of the game's "Locked Duty".
        ///
        /// OFF BY DEFAULT, AND IT ASKS BEFORE IT GOES ON. This is the one setting in the plugin
        /// whose whole effect is to show somebody something the game decided not to show them, and
        /// the reason the game withholds it is spoilers - a raid tier's fight names give away that
        /// the tier exists, what is in it, and occasionally who is in it. Defaulting this on would
        /// spoil people who never asked, so it defaults off and the toggle puts the warning in
        /// front of the person turning it on rather than in a tooltip they can skip.
        ///
        /// It reveals nothing the client was not already holding. The listing packet carries the
        /// ContentFinderCondition row id whatever the character has unlocked, which is exactly how
        /// "Save as Preset" has always been able to name a locked listing - see
        /// PfAutomation.SaveFromListing. This setting only stops the window from hiding it.
        /// </summary>
        public bool ShowLockedDutyNames { get; set; } = false;

        /// <summary>Holmgang always goes to the player instead of the target. Off unless asked for: it changes
        /// what a button does. See Game/HolmgangOnSelf.cs.</summary>
        public bool HolmgangOnSelf { get; set; } = false;

        /// <summary>
        /// Whether a listing you are viewing shows its leader's community score beside their name.
        ///
        /// Its own setting rather than part of the party scores, because it is the one score shown
        /// about somebody you have not met: the party rows describe people you are already with,
        /// and this one is read while deciding whether to join at all.
        /// </summary>
        // RETIRED with ratings (2026-09-25): read by nothing, kept so saved configs still load.
        public bool ShowListingLeaderRating { get; set; } = true;

        /// <summary>
        /// Whether the Recruit footer is showing its settings rather than just the live status bar.
        ///
        /// Remembered, because it is a preference about how much room the footer is allowed to
        /// take: someone who has set the refresh interval once wants the bar, and someone tuning it
        /// wants the controls to stay put between sessions.
        /// </summary>
        public bool FooterExpanded { get; set; } = false;

        // ── Auto Refresher ────────────────────────────────────────
        public bool AutoRefresherEnabled { get; set; } = false;

        /// <summary>The old fixed interval, in minutes. No longer drives anything: kept only so an
        /// install that set it gets the equivalent <see cref="AutoRefreshAtMinutesLeft"/> - see
        /// <see cref="PfAutomation.RefreshAtMinutesLeft"/>.</summary>
        public int AutoRefresherIntervalMinutes { get; set; } = 30;

        /// <summary>
        /// Re-post the listing once this many minutes or fewer are left on it. Null until the
        /// person sets it, and read as 60 minus the old interval until then - "every 20 minutes"
        /// and "at 40 minutes left" are the same schedule on a fresh listing.
        /// </summary>
        public int? AutoRefreshAtMinutesLeft { get; set; }

        /// <summary>How many hours the Auto Refresher keeps re-posting before it stops on its own.
        /// 0 means no limit. The listing is never cancelled - it just stops being renewed and
        /// expires the way an unattended one normally would.</summary>
        public int AutoRefresherMaxHours { get; set; } = 0;

        /// <summary>
        /// The highest onboarding revision this install has finished, or 0 for one that never has.
        ///
        /// A NEW KEY, not the old WelcomeSeenVersion. The card run it replaces is gone, and this is
        /// a different piece of software in the same slot - it asks questions and writes settings
        /// rather than turning pages. Reusing the old key would have hidden it from every existing
        /// install, which is exactly the set of people who have never been asked any of it.
        ///
        /// A number rather than a bool so a later release with something genuinely new to say can
        /// show it once to existing users too, without showing it twice to anyone.
        /// </summary>
        public int OnboardingSeenVersion { get; set; } = 0;

        // ── Anonymous usage stats ─────────────────────────────────

        /// <summary>How much anonymous usage data is sent. See <see cref="AnalyticsInstallId"/> and
        /// <see cref="AnalyticsMode"/> for exactly what each level covers.</summary>
        public AnalyticsMode AnalyticsMode { get; set; } = AnalyticsMode.Full;

        /// <summary>
        /// Superseded by <see cref="AnalyticsMode"/>. Kept only so a config written before the mode
        /// existed can be read: nullable so "absent" is distinguishable from "explicitly off", which
        /// is the whole question the migration has to answer. Nothing reads it after that.
        /// </summary>
        public bool? AnalyticsEnabled { get; set; }

        /// <summary>Whether anything at all is sent.</summary>
        public bool AnalyticsActive => AnalyticsMode != AnalyticsMode.Off;

        /// <summary>Whether feature-usage counts are sent on top of the install id and version.</summary>
        public bool AnalyticsDetailed => AnalyticsMode == AnalyticsMode.Full;

        /// <summary>
        /// A random id generated once on this machine, used only to avoid counting the same install
        /// twice. It is not derived from anything - not your character, account, world or hardware -
        /// so it identifies nothing beyond "one copy of the plugin". Clearing it makes this install
        /// count as new.
        /// </summary>
        public string AnalyticsInstallId { get; set; } = string.Empty;

        /// <summary>Presets created on this install, ever. Not reduced by deleting presets, so the
        /// total reflects use rather than what happens to be saved right now.</summary>
        public int LifetimePresetsCreated { get; set; } = 0;

        /// <summary>Presets applied on this install, ever.</summary>
        public int LifetimePresetsApplied { get; set; } = 0;

        /// <summary>Presets brought in from a share code on this install, ever.</summary>
        public int LifetimePresetsImported { get; set; } = 0;

        /// <summary>Presets turned into a share code on this install, ever. Counted when the code is
        /// produced, not when it is copied - generating it is the export, and plenty of people read
        /// the code straight off the window.</summary>
        public int LifetimePresetsExported { get; set; } = 0;

        /// <summary>
        /// Player progress lookups made on this install, ever.
        ///
        /// One number, not two. This was briefly split into "all fights" and "one fight" on the
        /// expectation that a lookup covering every fight at once was coming; what actually shipped
        /// was a rule about which expansion's listing to read, so every lookup is and always was
        /// scoped to a single fight. The second counter could only ever have reported zero.
        /// </summary>
        public int LifetimeProgressFetches { get; set; } = 0;

        /// <summary>Superseded by <see cref="LifetimeProgressFetches"/>. Read once by the migration
        /// and never again; nullable so an absent field is distinguishable from a real zero.</summary>
        public int? LifetimeProgressSpecificFight { get; set; }

        // The counters above are only kept while the analytics mode is Full.
        //
        // Basic is documented as sending nothing but the install and the version, and a counter
        // quietly accruing in the background against the day someone switches to Full is not that -
        // it makes the earlier setting retroactive. So the count is not merely withheld, it is never
        // taken. The cost is that switching Basic -> Full starts from where the numbers were left,
        // which is the right way round: an undercount is a smaller lie than a count nobody agreed to.

        /// <summary>Records a preset being created, if the analytics mode collects usage.</summary>
        public void CountPresetCreated()
        {
            if (AnalyticsDetailed) LifetimePresetsCreated++;
        }

        /// <summary>Records a preset being applied, if the analytics mode collects usage.</summary>
        public void CountPresetApplied()
        {
            if (AnalyticsDetailed) LifetimePresetsApplied++;
        }

        /// <summary>Records a preset being imported from a share code.</summary>
        public void CountPresetImported()
        {
            if (AnalyticsDetailed) LifetimePresetsImported++;
        }

        /// <summary>Records a preset being turned into a share code.</summary>
        public void CountPresetExported()
        {
            if (AnalyticsDetailed) LifetimePresetsExported++;
        }

        /// <summary>Records a player progress lookup.</summary>
        public void CountProgressFetch()
        {
            if (AnalyticsDetailed) LifetimeProgressFetches++;
        }

        /// <summary>
        /// How many times a preset has been applied for each duty, newest activity first when read.
        ///
        /// The one piece of analytics that is about content rather than about counts, and the only
        /// reason it is defensible: a duty name says what people raid, not who with or when. No
        /// timestamps beyond "last used" leave the machine, and the party is never involved.
        ///
        /// Collected silently and never shown in the plugin. It answers a question the author has
        /// about where to spend effort, not one a player has about their own evening - a tab
        /// showing it back would be decoration standing in for a feature.
        /// </summary>
        public List<DutyUsage> DutyUsage { get; set; } = new();

        /// <summary>
        /// The duties worth sending, busiest first and capped.
        ///
        /// Capped because the analytics endpoint has a body limit and a long-lived install
        /// accumulates a long tail of ones. The shape of the answer is in the head of the list, so
        /// truncating beats a request that gets rejected whole.
        /// </summary>
        public List<DutyUsage> TopDuties(int max)
            => DutyUsage
                .Where(d => d.Applied > 0 && !string.IsNullOrWhiteSpace(d.DutyName))
                .OrderByDescending(d => d.Applied)
                .Take(max)
                .ToList();

        /// <summary>Records a preset being applied for a duty.</summary>
        public void CountDutyApplied(uint dutyRowId, string dutyName, string categoryName)
        {
            if (!AnalyticsDetailed || string.IsNullOrWhiteSpace(dutyName))
                return;

            // "None" is the placeholder a preset carries when no duty is set. Counting it would put
            // a row at the top of the list that means "not answered".
            if (dutyName.Equals("None", StringComparison.OrdinalIgnoreCase))
                return;

            string key = dutyRowId != 0 ? $"#{dutyRowId}" : dutyName.Trim().ToLowerInvariant();
            var row = DutyUsage.Find(d => d.Key == key);

            if (row == null)
            {
                row = new DutyUsage
                {
                    DutyRowId = dutyRowId,
                    DutyName = dutyName,
                    CategoryName = categoryName ?? string.Empty,
                };
                DutyUsage.Add(row);
            }

            // Refreshed on every apply so a duty renamed or recategorised by a patch corrects
            // itself rather than keeping whatever it was first seen as.
            row.DutyName = dutyName;
            if (!string.IsNullOrWhiteSpace(categoryName))
                row.CategoryName = categoryName;

            row.Applied++;
            row.LastAppliedUtc = DateTime.UtcNow;
        }

        /// <summary>When enabled, a party member leaving while you recruit as leader broadens any
        /// slot locked to a single job to that job's role, so the freed seat is easier to fill.</summary>
        public bool AutoAdjustLockedJobsEnabled { get; set; } = false;

        /// <summary>
        /// How much of another player's name to draw, everywhere the plugin shows one - the
        /// recruitment card, the party panel, ratings, recent players and profiles.
        ///
        /// Display only: the full name is still what gets looked up, stored and sent. Lives outside
        /// the ratings block because the recruitment card shows names in either build.
        /// </summary>
        public PlayerNameStyle PlayerNameStyle { get; set; } = PlayerNameStyle.FullName;

#if PFP_RATINGS
        // ── Community ratings ─────────────────────────────────────

        /// <summary>
        /// RETIRED. The old "Take part in the community" switch, kept only so a config written by
        /// 4.1.0 or earlier still loads and the v9 -> v10 migration can read what it said. Nothing
        /// reads it after that step, and nothing writes it: <see cref="CommunityEnabled"/> is the
        /// stats setting alone.
        /// </summary>
        public bool RatingsEnabled { get; set; } = true;

        /// <summary>
        /// Whether this install takes part in the community side of the plugin at all: the clears
        /// feed, hearts, lookups, and anything sent to the server about a duty.
        ///
        /// ONE CONTROL. There used to be two - this stats setting and a separate "Take part in the
        /// community" switch - that meant the same thing to anybody who read them: I do not want
        /// to be part of this. Two switches for one answer also meant two places to look, and a
        /// way to be half out. The switch is gone; the stats setting decides.
        ///
        /// Anything below Full opts you out, and opting out is total: what is left is the presets,
        /// which is the part of this plugin that involves nobody else. Full is taking part. See
        /// <see cref="AnalyticsMode"/> and PluginUI.RatingSettings.
        /// </summary>
        public bool CommunityEnabled => AnalyticsMode == AnalyticsMode.Full;

        /// <summary>
        /// Whether the plugin has been told to stop mentioning community votes.
        ///
        /// Survives restarts, unlike the once-per-session hold, and covers every future poll rather
        /// than the current one. Somebody who says "do not ask again" has not said "not today".
        /// </summary>
        public bool VotePromptSilenced { get; set; }

        /// <summary>Whether to offer the rating prompt after a duty finishes.</summary>
        // RETIRED with ratings (2026-09-25): read by nothing, kept so saved configs still load.
        public bool PostDutyPromptEnabled { get; set; } = true;

        /// <summary>
        /// Whether this character's Ultimate and savage tier clears go to the achievements feed.
        ///
        /// On by default, which is the one default in this file that shares something about the
        /// player rather than about other people - and it shares a clear, which is a thing people
        /// announce in shout the moment it happens. Turning it off stops this client posting AND
        /// hides what is already up there; see PushBroadcastSetting.
        /// </summary>
        public bool BroadcastAchievements { get; set; } = true;

        /// <summary>
        /// How far the achievements feed has been read, as a mark the SERVER issued (unix ms).
        ///
        /// Zero means the tab has never been opened, which is a state in its own right: the badge
        /// shows a dot rather than a number, because counting every clear ever posted and putting
        /// four hundred on a tab is not an invitation, it is a wall. It stops being zero the first
        /// time the feed is actually shown to somebody.
        ///
        /// The server's clock rather than this machine's, on purpose - see AchievementFeedResponse.
        /// </summary>
        public long AchievementsSeenMark { get; set; }

        // ── The clear announcement ────────────────────────────────
        //
        // A line across the middle of the screen when somebody clears, the way an MMO announces a
        // world first. Everything about it is a local display preference: nothing here changes what
        // is sent, stored or shown to anybody else, and the whole feature is a second reading of the
        // feed this client is already entitled to. See PluginUI.ClearAnnounce.cs.

        /// <summary>
        /// Whether a clear on the feed is announced across the screen.
        ///
        /// ON BY DEFAULT, and that is the one thing here worth arguing about. The case for it is the
        /// case for the feed itself - a clear is something people announce in shout the second it
        /// happens, and a feed nobody has the tab open for is a party nobody was invited to. The
        /// case against is that it draws on top of somebody's game without being asked.
        ///
        /// It is on because the restraints below make it cheap to ignore and impossible to miss the
        /// off switch: one line, a few seconds, one at a time, never your own clears, and never a
        /// backlog. Somebody who does not want it turns it off once and it is gone.
        /// </summary>
        public bool ClearAnnouncementsEnabled { get; set; } = true;

        /// <summary>
        /// Where the announcement sits, as a nudge in pixels from where it would otherwise be.
        ///
        /// The resting place is horizontally centred and a little above the middle - see
        /// ClearAnnounceTopFraction. These move it from there rather than positioning it outright,
        /// so the default stays right on a screen of any size and an offset stays meaningful when
        /// the resolution changes underneath it.
        /// </summary>
        public int ClearAnnouncementOffsetX { get; set; }
        public int ClearAnnouncementOffsetY { get; set; }

        /// <summary>
        /// How long it stays up, in seconds, before it fades. The hover pause is on top of this - a
        /// countdown that runs out while somebody is reaching for the thing is a countdown that
        /// makes the click impossible.
        ///
        /// TEN RATHER THAN SIX. Six was sized against the reading: a name, a fight, and time to
        /// take it in. What it was not sized against is the reaching - the banner carries a heart
        /// and a close, and somebody in a duty who glances up, decides they want to heart it and
        /// moves the mouse has spent most of six seconds before the cursor is anywhere near. Ten
        /// leaves the pause on hover as the thing that saves an interrupted press rather than the
        /// thing every press depends on.
        /// </summary>
        public int ClearAnnouncementSeconds { get; set; } = 10;

        /// <summary>
        /// Whether the banner ignores the mouse entirely and lets clicks reach the game behind it.
        ///
        /// OFF BY DEFAULT, because the interactive version is the better feature: the point of
        /// being told about a clear is being able to react to it, and reacting means a heart, which
        /// means a target. On costs all of that at once - no heart, no close, no hover pause, and
        /// nothing to press - and buys back a rectangle of screen that can never eat a click meant
        /// for the game. That is a real thing to want in a fight, and it is a choice rather than a
        /// default because most people are not in one.
        /// </summary>
        public bool ClearAnnouncementClickThrough { get; set; }

        /// <summary>
        /// Which face it is set in: 0 the plugin's own, 1 the game's Axis, 2 the game's Jupiter.
        ///
        /// JUPITER BY DEFAULT, which is the one setting here chosen for how it feels rather than for
        /// how safe it is. Jupiter is the face the game sets its own full-screen announcements in,
        /// and an announcement in it reads as something the game said - which is the whole idea
        /// being borrowed. It is a display face and carries Latin only, so a name it cannot draw is
        /// set in the plugin's own face for that run rather than coming out as boxes; see
        /// AnnounceFontFor. That fallback is what makes this default defensible.
        ///
        /// An int rather than an enum because this file is deserialised from disk by Newtonsoft and
        /// a value it has never heard of has to survive round-tripping; the reader clamps.
        /// </summary>
        public int ClearAnnouncementFont { get; set; } = 2;

        /// <summary>
        /// The newest clear that has already been announced, as the SERVER's clock (unix ms).
        ///
        /// On disk so that closing the game and coming back five minutes later does not replay the
        /// last twenty minutes of clears at somebody. Zero means this install has never announced
        /// one, which is a state in its own right: the first read seeds this and announces nothing,
        /// because a backlog dumped across the screen at login is the opposite of news.
        /// </summary>
        public long ClearAnnouncementMark { get; set; }

        /// <summary>
        /// How far down the feed the announcer has accounted for, as the SERVER's rank clock
        /// (unix ms). Zero means this install has never announced one.
        ///
        /// A SECOND FIELD RATHER THAN A NEW MEANING FOR THE ONE ABOVE, and the two are not
        /// interchangeable. <see cref="ClearAnnouncementMark"/> held the newest CLEAR TIME the
        /// announcer had seen, which is not the order the feed is served in - so a clear published
        /// after one that happened later than it fell permanently behind the mark and was never
        /// announced to that client, while a client whose poll happened to catch both in one read
        /// announced both. That is the "my partner got the banner and I did not" bug, and it is why
        /// this is measured against the feed's own ordering instead.
        ///
        /// Read back as zero on the first run after the change, which seeds and announces nothing -
        /// one quiet poll, rather than re-announcing everything inside the freshness window because
        /// two marks in two different clocks were compared as if they were one.
        /// </summary>
        public long ClearAnnouncementRankMark { get; set; }

        /// <summary>
        /// The stats setting was stepped down to Basic by the server's answer at login, not by the
        /// player: the character that logged in is opted out there, and a fresh install's Full
        /// would have put them back in.
        ///
        /// IT IS REMEMBERED BECAUSE OF WHAT HAPPENS NEXT. Below Full, the plugin makes the server
        /// agree for every character that logs in - that is what "out" means on an install with
        /// several characters. If that rule ran after the SERVER lowered the setting, one
        /// character opted out long ago would opt out every other character on the machine the
        /// next time each logged in, and nobody would have chosen that. So while this is set the
        /// rule stands down, and it is cleared the moment the player moves the setting themselves.
        /// </summary>
        public bool StatsLoweredByServer { get; set; }

        /// <summary>
        /// The stats setting is at Basic because the setup was skipped, which leaves only the presets.
        ///
        /// That is about this install and not about the character, so the server is never told: their profile and clears stay
        /// as others see them. Setting it back to Full asks the server nothing either, and ends this.
        /// </summary>
        public bool CommunityOffBySkip { get; set; }

        /// <summary>
        /// The poll whose Vote tab has actually been opened, by slug. Empty until one has been.
        ///
        /// A slug rather than a flag, so the next poll marks the tab by itself: a boolean would have
        /// to be found and reset by hand every time one starts, and the time somebody forgets is the
        /// time nobody is told there is a poll.
        /// </summary>
        public string PollSeenSlug { get; set; } = string.Empty;

        /// <summary>Whether to show ratings beside the members of the party you are actually in.
        /// Deliberately not offered while browsing the Party Finder: a score attached to a listing
        /// you haven't joined turns the feature into a screening tool for strangers, which is not
        /// what it is for.</summary>
        public bool PartyRatingsEnabled { get; set; } = true;

        /// <summary>Whether to keep the local log of players met in duties. Turning this off
        /// empties the rateable list and with it the ability to rate anyone, since rating is gated
        /// on having actually played with the person. Lookup still works.</summary>
        public bool TrackEncounters { get; set; } = true;

        // ListingDetailsAutoLookup WAS DECLARED HERE AND IS GONE (2026-08-17).
        //
        // It was added for an auto-lookup that was then deliberately not built - the progression
        // button is a button precisely so that browsing the party finder does not fire a network
        // call about every stranger whose listing you open. Nothing ever read the setting, so it
        // was a switch in the config file that could not do anything, which is worse than no switch.

        /// <summary>Dancing Mad (Ultimate): name the mechanic a party member's progress most likely
        /// means, from their phase and boss HP, in a roomier party list. On by default.</summary>
        public bool DmuProgressMechanicsEnabled { get; set; } = true;

        /// <summary>
        /// Override for the rating server, for development and for anyone self-hosting. Empty
        /// means the built-in endpoint.
        ///
        /// Read once when the client is constructed, so a change needs a plugin reload to take
        /// effect. Whatever is set here receives your character name and the names you look up, so
        /// it should only ever point somewhere you control.
        /// </summary>
        public string RatingApiBaseUrl { get; set; } = string.Empty;

        /// <summary>
        /// The last time this install rated each player, keyed by the canonical "name@world".
        /// Drives the instant client-side half of the 24h cooldown; the server enforces the real
        /// one. Entries are pruned once expired, so this stays small.
        /// </summary>
        // RETIRED with ratings (2026-09-25): read by nothing, kept so saved configs still load.
        public Dictionary<string, DateTime> LocalCooldowns { get; set; } = new();

        /// <summary>
        /// When this install last reported each player, keyed by the canonical "name@world".
        ///
        /// Serves two limits at once: an entry inside the repeat window blocks reporting the same
        /// person again, and the number of entries inside the last hour is how many reports have
        /// been filed in that hour. Both are client-side courtesy checks - the server enforces its
        /// own, and is authoritative if the two disagree.
        /// </summary>
        public Dictionary<string, DateTime> ReportCooldowns { get; set; } = new();

        /// <summary>Whether the window has the Finder tab, the list of everything in the Party Finder.</summary>
        public bool FinderTab { get; set; }

        /// <summary>
        /// Whether there is Battle History: its tab, the marks out of it on profiles and in the party, the cards that ask
        /// about a run, and FFLogs. Off, none of it runs, whatever the settings under it say.
        /// </summary>
        public bool BattleHistory { get; set; } = true;

        /// <summary>
        /// Whether the damage meter runs - see <see cref="MeterHost"/>.
        ///
        /// Off by default, also for somebody who has the separate NativeMeter plugin: that one stays as it is until they
        /// turn this one on.
        /// </summary>
        public bool MeterEnabled { get; set; }

#if PFP_RATINGS
        /// <summary>The meter's switch and its log's, as the one choice they are.</summary>
        [Newtonsoft.Json.JsonIgnore]
        public MeterChoice MeterChoice
        {
            get => !MeterEnabled ? MeterChoice.Act : MeterWriteLog ? MeterChoice.Native : MeterChoice.Both;
            set => (MeterEnabled, MeterWriteLog) = (value != MeterChoice.Act, value == MeterChoice.Native);
        }
#endif

        /// <summary>Whether it has been on before, so the old plugin's data is brought over once.</summary>
        public bool MeterImported { get; set; }

        /// <summary>The keys that open the Battle Record, such as "Ctrl+Shift+B". Empty for none.</summary>
        public string MeterHotkey { get; set; } = "Ctrl+Shift+B";

        /// <summary>
        /// Whether the meter takes its numbers from the log ACT or IINACT is writing, for as long as one is, instead of
        /// reading the game a second time.
        /// </summary>
        public bool MeterUseLog { get; set; }

        /// <summary>Whether the meter writes a log of its own in ACT's format, for as long as it runs.</summary>
        public bool MeterWriteLog { get; set; }

        /// <summary>Whether the small window asks, on going into a raid or trial, to send it to FFLogs live.</summary>
        public bool FightsAskLive { get; set; }

        /// <summary>Go live by itself in every high-end duty, and leave the others alone. Comes before <see cref="FightsAskLive"/>.</summary>
        public bool FightsLiveHighEnd { get; set; }

        /// <summary>The two above as the one setting they are.</summary>
        [Newtonsoft.Json.JsonIgnore]
        public NativeMeter.Logs.LiveLogs FightsLive
        {
            get => FightsLiveHighEnd ? NativeMeter.Logs.LiveLogs.HighEnd : FightsAskLive ? NativeMeter.Logs.LiveLogs.Ask : NativeMeter.Logs.LiveLogs.Never;
            set => (FightsLiveHighEnd, FightsAskLive) = (value == NativeMeter.Logs.LiveLogs.HighEnd, value == NativeMeter.Logs.LiveLogs.Ask);
        }

        // RETIRED (2026-12-31): the grades have no switch any more, they come with Battle History. Kept so saved configs load.
        public bool MeterAnalyse { get; set; }

        /// <summary>How many raids Battle History has on a page: 10, 20 or 30.</summary>
        public int FightsPerPage { get; set; } = 10;

        /// <summary>After how many days old combat logs are deleted. 0 keeps all of them.</summary>
        public int MeterKeepLogDays { get; set; } = 30;

        /// <summary>That also goes for the ones ACT and IINACT have written, and not only for our own.</summary>
        public bool MeterDeleteOtherLogs { get; set; }

        /// <summary>Whether it asks, on coming out of a raid or trial, if they want to read that.</summary>
        public bool FightsAskAnalysis { get; set; }

        /// <summary>Whether a card says how a pull went as soon as it is over.</summary>
        public bool FightsShowPull { get; set; }

        /// <summary>A player's profile in the game's own menus.</summary>
        public bool ProfileInGameMenus { get; set; }

        /// <summary>Whether it asks, on coming out of one that wasn't live, to upload it.</summary>
        public bool FightsAskUpload { get; set; }

        // RETIRED (2026-12-31): Battle History always says how Archon is doing. Kept so saved configs load.
        public bool ArchonSetupAway { get; set; }

        /// <summary>A folder with such logs besides the ones ACT and IINACT use themselves. Empty for none.</summary>
        public string MeterLogFolder { get; set; } = string.Empty;

        /// <summary>Extreme Clipping's settings, learned locks and totals. Null until the first load
        /// of a build that has it, which is when the standalone plugin's are copied in - see
        /// ExtremeClipping.Import.</summary>
        public Clipping.ClippingSettings? ExtremeClipping { get; set; }
#endif

        /// <summary>
        /// Whether to show the extra detail the game already has about a listing you open.
        ///
        /// Reads the structure the client fills in to draw the listing window - the jobs sitting in
        /// each slot, the leader, the comment - and shows the parts the window leaves out. Nothing
        /// is fetched and nobody is asked; it is on this machine already.
        ///
        /// Turns itself off while PFRadar is running. Both hook the same game function, and the
        /// second hook onto one function is how unload order starts to matter.
        /// </summary>
        public bool ListingDetailsEnabled { get; set; } = true;

        [NonSerialized]
        private IDalamudPluginInterface? pluginInterface;

        public void Initialize(IDalamudPluginInterface pi)
        {
            this.pluginInterface = pi;
        }

        public void Save()
        {
            this.pluginInterface?.SavePluginConfig(this);
        }

        // ── Migration ─────────────────────────────────────────────

        /// <summary>
        /// Brings a config saved by an older build up to <see cref="CurrentVersion"/>. Called once at
        /// startup, after the duty data is available. Saves only when something actually changed, so
        /// a current config costs nothing.
        /// </summary>
        public void Migrate(DutyDataHelper dutyDataHelper, IPluginLog log)
        {
            if (Version >= CurrentVersion)
                return;

            int startVersion = Version;

            // v0 -> v1: presets referenced their duty by name only. Back-fill the ContentFinderCondition
            // row id so applying a preset no longer depends on matching display strings.
            if (Version < 1)
            {
                int resolved = 0, unresolved = 0;
                foreach (var preset in Presets)
                {
                    if (preset.DutyRowId != 0 || preset.DutyCategoryId == 0)
                        continue;

                    var duty = dutyDataHelper.FindDutyByName(preset.DutyCategoryName, preset.DutyName);
                    if (duty == null)
                    {
                        unresolved++;
                        continue;
                    }

                    // Synthetic entries have unstable ids, so those keep using the name.
                    if (!DutyDataHelper.IsSyntheticRowId(duty.RowId))
                    {
                        preset.DutyRowId = duty.RowId;
                        resolved++;
                    }
                }
                log.Information($"[Migration] v0 -> v1: resolved {resolved} preset duty id(s), {unresolved} left on name lookup.");
                Version = 1;
            }

            // v1 -> v2: added the community rating settings. Every new field has a usable default
            // and Newtonsoft fills them in on load, so there is nothing to convert - this only
            // repairs a collection that an older hand-edited config could have left null.
            if (Version < 2)
            {
#if PFP_RATINGS
                LocalCooldowns ??= new Dictionary<string, DateTime>();
#endif
                Version = 2;
            }

            // v2 -> v3: added the report cooldown list. Same shape as the v1 -> v2 step - the field
            // has a usable default, so this only repairs a config that predates it or that a hand
            // edit left null.
            if (Version < 3)
            {
#if PFP_RATINGS
                ReportCooldowns ??= new Dictionary<string, DateTime>();
#endif
                Version = 3;
            }

            // v3 -> v4: the analytics on/off switch became a three-level mode. Only an explicit
            // "off" carries meaning - a missing flag is an install that never saw the setting, and
            // consent to send everything is not something to infer from silence either way, so it
            // keeps the default. The old field is cleared so it can never re-apply.
            if (Version < 4)
            {
                if (AnalyticsEnabled == false)
                    AnalyticsMode = AnalyticsMode.Off;

                AnalyticsEnabled = null;
                Version = 4;
            }

            // v4 -> v5: the two progress counters became one. Only the single-fight tally ever
            // moved - the other counted a kind of lookup that was never built - so it carries over
            // whole and nothing is lost.
            if (Version < 5)
            {
                if (LifetimeProgressSpecificFight is int previous && previous > LifetimeProgressFetches)
                    LifetimeProgressFetches = previous;

                LifetimeProgressSpecificFight = null;
                Version = 5;
            }

            // v5 -> v6: presets learned how big a party the duty actually fields, and auto-adjust
            // became an option only trials, raids and high-end duties get. Saved presets predate
            // both, so every one of them is checked against the two rules here rather than left to
            // be discovered wrong: a dungeon preset still advertising eight seats posts four
            // openings nobody can fill, and one still carrying auto-adjust ignores its own slots
            // while greying out the editor you would fix them in.
            //
            // Deliberately built compositions survive - see DutyComposition.Normalize for exactly
            // what is and is not overwritten.
            if (Version < 6)
            {
                int autoCleared = 0, reshaped = 0;
                foreach (var preset in Presets)
                {
                    bool hadAuto = preset.AutoAdjustRoles;
                    int hadSeats = preset.Slots?.Count ?? 0;

                    if (!DutyComposition.Normalize(preset))
                        continue;

                    if (hadAuto && !preset.AutoAdjustRoles) autoCleared++;
                    if ((preset.Slots?.Count ?? 0) != hadSeats) reshaped++;
                }
                log.Information($"[Migration] v5 -> v6: cleared auto-adjust on {autoCleared} preset(s), resized {reshaped}.");
                Version = 6;
            }

            // v6 -> v7: the mentor roulette is entered alone, so a listing for it is one nobody can
            // join - the plugin stopped offering it and the presets already written for it go too.
            //
            // DELETED RATHER THAN REPOINTED. A preset is for a duty; with the duty gone there is
            // nothing left of it worth keeping, and silently aiming it at some other roulette would
            // be worse than removing it - the next time it was applied it would post something
            // nobody chose. The names are logged so it is possible to see what went.
            if (Version < 7)
            {
                var doomed = Presets.Where(DutyDataHelper.IsMentorRoulette).ToList();

                foreach (var preset in doomed)
                    Presets.Remove(preset);

                if (doomed.Count > 0)
                    log.Information("[Migration] v6 -> v7: removed "
                        + $"{doomed.Count} mentor roulette preset(s): "
                        + string.Join(", ", doomed.Select(p => $"\"{p.Name}\"")));

                Version = 7;
            }

            // v7 -> v8: the announcement's default life went from six seconds to ten.
            //
            // A DEFAULT ONLY REACHES NEW INSTALLS, which would have left every existing one on a
            // number nobody ever chose - six was never a preference, it was just what the field
            // was initialised to, and it is the wrong number for a banner somebody is expected to
            // be able to reach the heart on. So exactly six moves, and anything else does not:
            // somebody who dragged that slider to five or to twenty picked that, and a migration
            // that overwrote it would be this file deciding it knows better than the person.
            //
            // The one case it gets wrong is somebody who deliberately set six, and it costs them
            // one drag of a slider they have already found once.
            // The field only exists in the ratings build, so the step is guarded and the version
            // bump is not - the two builds have to agree on the number or a config written by one
            // stops loading cleanly in the other. Same shape as the v1 -> v2 step above.
            if (Version < 8)
            {
#if PFP_RATINGS
                if (ClearAnnouncementSeconds == 6)
                {
                    ClearAnnouncementSeconds = 10;
                    log.Information("[Migration] v7 -> v8: clear announcement life 6s -> 10s.");
                }
#endif
                Version = 8;
            }

            // 4.0.2: all-night Party Finder collection starts off for everyone; it can be turned
            // back on in Settings.
            if (Version < 9)
            {
                Version = 9;
            }

            // 4.2.0: the "Take part in the community" switch is gone and the stats setting alone
            // decides. Somebody who had switched it off while leaving stats on Full said they were
            // out, and with the switch removed Full would quietly put them back in - so they move
            // to Basic, which is the nearest setting that still means out. Dragging it back to Full
            // is how they rejoin, and that is their decision to make.
            if (Version < 10)
            {
#if PFP_RATINGS
                if (!RatingsEnabled && AnalyticsMode == AnalyticsMode.Full)
                {
                    AnalyticsMode = AnalyticsMode.Basic;

                    // MARKED AS NOT THE PLAYER'S OWN MOVE ON THIS SETTING, because it was not. The
                    // old switch followed the server at every login, so "off" says the character
                    // that logged in last had left - not that every character on this install
                    // should. Without the marker the login read would opt the others out one by
                    // one, on the strength of a migration. See StatsLoweredByServer.
                    StatsLoweredByServer = true;
                    log.Information("[Migration] v9 -> v10: community was off, usage stats Full -> Basic.");
                }

                RatingsEnabled = true;
#endif
                Version = 10;
            }

            // 5.0.0: the Finder tab and Battle History have a switch, and it is off. Only a build from before they had one
            // has set MeterImported by now, and whoever ran that keeps the two tabs.
            if (Version < 11)
            {
#if PFP_RATINGS
                FinderTab = BattleHistory = MeterImported;
#endif
                Version = 11;
            }

            // Battle History is on for everybody now, once: whoever turns it off after this keeps it off.
            if (Version < 12)
            {
#if PFP_RATINGS
                BattleHistory = true;
#endif
                Version = 12;
            }

            log.Information($"[Migration] Configuration upgraded from v{startVersion} to v{Version}.");
            Save();
        }

        // ── CRUD Operations ───────────────────────────────────────

        /// <summary>
        /// Builds a preset and does NOT keep it.
        ///
        /// The editor opens on one of these. Pressing "New preset" used to call
        /// <see cref="AddPreset"/>, which added the thing to the list and wrote it to disk before
        /// a single field had been filled in - so the preset appeared behind the sheet immediately,
        /// and a session that ended without touching Cancel left it there for good. Cancelling
        /// deleted it again, which is a repair rather than a design: nothing should have to be
        /// unmade because a window was opened.
        ///
        /// Nothing is saved until <see cref="CommitNewPreset"/>.
        /// </summary>
        public PfPresetData CreateDetachedPreset(string? name = null) => new()
        {
            Name = name ?? $"Preset {Presets.Count + 1}",
            LangJapanese = true,
            LangEnglish = true,
            LangGerman = true,
            LangFrench = true,
        };

        /// <summary>Keeps a preset built by <see cref="CreateDetachedPreset"/>. This is the moment
        /// it becomes real: it joins the list, counts towards the tally, and reaches disk.</summary>
        public void CommitNewPreset(PfPresetData preset)
        {
            if (Presets.Any(p => p.Id == preset.Id))
            {
                Save();
                return;
            }

            Presets.Add(preset);
            CountPresetCreated();
            Save();
        }

        /// <summary>Builds a preset and keeps it in one step, for callers with nothing to fill in
        /// first.</summary>
        public PfPresetData AddPreset(string? name = null)
        {
            var preset = CreateDetachedPreset(name);
            CommitNewPreset(preset);
            return preset;
        }

        /// <summary>Adds a preset that came from a share code, giving it a name that doesn't collide
        /// with an existing one. The caller has already validated and sanitized it.</summary>
        public PfPresetData AddImportedPreset(PfPresetData preset)
        {
            string baseName = preset.Name;
            int suffix = 2;
            while (Presets.Any(p => p.Name.Equals(preset.Name, StringComparison.OrdinalIgnoreCase)))
                preset.Name = $"{baseName} ({suffix++})";

            // A share code can carry either of the mistakes the v6 migration repairs, since it may
            // well have been exported by a build from before this.
            DutyComposition.Normalize(preset);

            Presets.Add(preset);
            CountPresetCreated();
            CountPresetImported();
            Save();
            return preset;
        }

        /// <summary>Finds a preset by name for the <c>/pfp apply</c> command: an exact
        /// case-insensitive match wins, otherwise a unique prefix or substring match. Returns null
        /// when nothing matches or when the name is ambiguous (<paramref name="ambiguous"/> tells
        /// the caller which it was).</summary>
        public PfPresetData? FindPresetByName(string name, out bool ambiguous)
        {
            ambiguous = false;
            if (string.IsNullOrWhiteSpace(name))
                return null;

            string query = name.Trim();

            var exact = Presets.Where(p => p.Name.Equals(query, StringComparison.OrdinalIgnoreCase)).ToList();
            if (exact.Count > 0)
                return exact[0];

            foreach (var candidates in new[]
            {
                Presets.Where(p => p.Name.StartsWith(query, StringComparison.OrdinalIgnoreCase)).ToList(),
                Presets.Where(p => p.Name.Contains(query, StringComparison.OrdinalIgnoreCase)).ToList(),
            })
            {
                if (candidates.Count == 1)
                    return candidates[0];
                if (candidates.Count > 1)
                {
                    ambiguous = true;
                    return null;
                }
            }

            return null;
        }

        public bool UpdatePreset(PfPresetData updated)
        {
            int idx = Presets.FindIndex(p => p.Id == updated.Id);
            if (idx < 0)
                return false;

            Presets[idx] = updated;
            Save();
            return true;
        }

        public PfPresetData? DuplicatePreset(string id)
        {
            var original = Presets.Find(p => p.Id == id);
            if (original == null)
                return null;

            var copy = original.Duplicate();
            Presets.Add(copy);
            CountPresetCreated();
            Save();
            return copy;
        }

        public bool DeletePreset(string id)
        {
            int removed = Presets.RemoveAll(p => p.Id == id);
            if (removed > 0)
            {
                Save();
                return true;
            }
            return false;
        }

        public PfPresetData? GetPreset(string id)
        {
            return Presets.Find(p => p.Id == id);
        }

        public void MarkPresetUsed(string id)
        {
            var preset = Presets.Find(p => p.Id == id);
            if (preset != null)
            {
                preset.LastUsedAt = DateTime.UtcNow;
                CountPresetApplied();
                CountDutyApplied(preset.DutyRowId, preset.DutyName, preset.DutyCategoryName);
                Save();
            }
        }

        /// <summary>Moves a preset up in the list order.</summary>
        public void MovePresetUp(string id)
        {
            int idx = Presets.FindIndex(p => p.Id == id);
            if (idx > 0)
            {
                (Presets[idx], Presets[idx - 1]) = (Presets[idx - 1], Presets[idx]);
                Save();
            }
        }

        /// <summary>Moves a preset down in the list order.</summary>
        public void MovePresetDown(string id)
        {
            int idx = Presets.FindIndex(p => p.Id == id);
            if (idx >= 0 && idx < Presets.Count - 1)
            {
                (Presets[idx], Presets[idx + 1]) = (Presets[idx + 1], Presets[idx]);
                Save();
            }
        }
    }
}
