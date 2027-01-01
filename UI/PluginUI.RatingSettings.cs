#if PFP_RATINGS
using System;
using System.Collections.Generic;
using System.Linq;
using System.Numerics;
using Dalamud.Bindings.ImGui;
using Dalamud.Interface;

namespace PfPresets
{
    /// <summary>
    /// The Settings tab: ruled sections of toggle rows, each row one switch and one line saying
    /// what it does.
    ///
    /// Every explanation lives on the "?" beside its control. Printed underneath, the same
    /// sentences turned a page of six decisions into a wall of prose where the switches were the
    /// hardest thing to find; on the dot, the page reads as a list of settings and the reasoning is
    /// one hover away.
    /// </summary>
    public partial class PluginUI
    {

        /// <summary>
        /// A page of settings: what the list on the left calls it, and what the right draws.
        ///
        /// GROUPED BY WHAT SOMEBODY CAME HERE TO CHANGE, not by which file the code lives in. The
        /// old layout dealt seven sections into two columns by height, so the Party Finder buttons
        /// sat above the radar and beside the accent picker for no reason anybody could name, and
        /// three of the seven were four lines long - a page of half-empty boxes.
        /// </summary>
        private readonly record struct SettingsPage(string Label, FontAwesomeIcon Icon, Action Draw, string Lucide = "info");

        /// <summary>The tab Back in the settings sidebar returns to: whichever was on screen before
        /// Settings was opened.</summary>
        private MainTab settingsReturnTab = MainTab.Presets;

        private int settingsPage;

        /// <summary>Built once. Each page's delegate captures nothing but this object, so one list
        /// is good for the plugin's life - and it used to be rebuilt, closures and all, up to four
        /// times a frame while Settings was open.</summary>
        private List<SettingsPage>? settingsPages;

        private List<SettingsPage> SettingsPages() => settingsPages ??= new()
        {
            // Everything that changes what the plugin puts in front of you while you are using the
            // Party Finder: the two buttons it adds, and the radar that reads listings.
            new("Party Finder", FontAwesomeIcon.UserFriends, () =>
            {
                DrawPartyFinderSettings();
                DrawPfRadarSettings();
            }, "sliders-horizontal"),

            // What changes how a fight plays, as opposed to what the plugin shows.
            new("Combat", FontAwesomeIcon.FistRaised, DrawCombatSettings, "swords"),

            // The community half and the data behind it, together.
            //
            // They were two pages and should not have been: every question on this page is the same
            // question in a different form - what the plugin knows about other people, what it tells
            // them about you, and what leaves the machine at all. Splitting "community" from "data"
            // meant somebody turning the system off had to visit two places to find out what that
            // actually did.
            new("Community & privacy", FontAwesomeIcon.UserShield, () =>
            {
                // FIRST, because it is the one control that decides everything under it. It used
                // to be the last thing on the page, below a separate "Take part" switch it could
                // overrule - so somebody opted out by it had to scroll past two sections of
                // settings that no longer did anything to find out why.
                DrawDataSettings();

                DrawRatingsSettings();

                // Under the section that ends on "broadcast my clears", because this is the other
                // half of that question: one decides whether the feed hears about you, the other
                // whether you hear about the feed. Somebody deciding one is usually deciding both,
                // and putting the display half on the Appearance page would have split a single
                // question across two screens.
                DrawClearAnnounceSettings();
            }, "shield-check"),

            new("Meter", FontAwesomeIcon.TachometerAlt, DrawMeterSettings, "gauge"),

            // What the fight shouts on screen. There is no Lucide bell here, so it takes the glyph.
            new("Triggers", FontAwesomeIcon.Bell, DrawTriggerSettings, "bell"),

            // Lag compensation for your own actions. A plugin of its own until it moved in here, so
            // it keeps its name and has a page to itself.
            new(ClippingPageLabel, FontAwesomeIcon.Stopwatch, DrawClippingSettings, "timer"),

            // How the plugin looks, including how names are written in it.
            //
            // Player names sat with the community settings for a while on the reasoning that it is a setting about
            // other players. It is not - it is a setting about typography. Nothing about it changes
            // what is sent, stored or shown to anybody else; it changes how a name is drawn on this
            // screen, which is the same kind of choice as the accent colour beside it.
            new("Appearance", FontAwesomeIcon.Palette, () =>
            {
                DrawTabSettings();
                DrawAppearanceSettings();
                DrawPlayerNameSettings();
            }, "palette"),

            // Version, changelog, the ask.
            new("About", FontAwesomeIcon.InfoCircle, DrawAboutSettings, "info"),
        };

        /// <summary>
        /// The Settings tab: a list of pages on the left, the chosen page on the right.
        ///
        /// TWO SCROLLBARS FOR ONE PAGE WAS THE PROBLEM. The old layout put four sections in one
        /// scrolling column and three in another, side by side, so the two halves of a single page
        /// slid independently under the cursor and nothing lined up with anything for more than a
        /// moment. It is also not how a settings screen works on the system this design is modelled
        /// on: there, the left is a list of places and only the right scrolls.
        /// </summary>
        private void DrawSettingsTab()
        {
            var pages = SettingsPages();
            if (pages.Count == 0)
                return;

            settingsPage = Math.Clamp(settingsPage, 0, pages.Count - 1);

            // Escape goes back, as Back does. Not while it is for something else: a field being typed in, an open menu
            // or sheet, or the hotkey that is waiting for its keys.
            if (ImGui.IsKeyPressed(ImGuiKey.Escape, false) && ImGui.IsWindowFocused(ImGuiFocusedFlags.RootAndChildWindows)
                && !ImGui.IsAnyItemActive() && !ImGui.IsPopupOpen(string.Empty, ImGuiPopupFlags.AnyPopup)
                && activeSheet == SheetKind.None && !meterHotkeyWaiting && ImGui.GetFrameCount() != triggerEscapeFrame)
            {
                LeaveSettings();
            }

            // The mockup's content pane: generous padding round the page.
            const float pagePad = 20f;
            ImGui.SetCursorPosX(pagePad);
            ImGui.BeginChild("SettingsBody",
                new Vector2(ImGui.GetWindowWidth() - pagePad * 2f, -1), false);
            try
            {
                // THE PAGE LIST IS THE SIDEBAR NOW. Opening Settings swaps the sidebar's tabs for
                // its pages and a way back, as the system this is modelled on does - a list of
                // pages inside the body beside a list of tabs outside it was two navigations for
                // one screen. The phone's bottom bar does the same. So the body is the page.
                ImGui.Dummy(new Vector2(0, pagePad));
                pages[settingsPage].Draw();

                // Erased entirely in an ordinary build - see PluginUI.AdminHooks.cs.
                if (settingsPage == pages.Count - 1)
                    DrawPanelSettings();
                return;
            }
            finally
            {
                ImGui.EndChild();
            }
        }

        /// <summary>Back to whichever tab was open before Settings.</summary>
        private void LeaveSettings()
        {
            activeTab = settingsReturnTab == MainTab.Settings ? MainTab.Presets : settingsReturnTab;
            profileReturnTab = null;
        }

        // ── Sections ──────────────────────────────────────────────

        /// <summary>
        /// How far section content sits inside the column.
        ///
        /// Not decoration: the swatches' selected ring and the outlined buttons' borders are drawn
        /// outside their own rects, and a child window clips anything left of its content origin -
        /// so at zero inset the purple swatch lost the whole left side of its ring and the buttons
        /// lost their left border. The rules still span the full column width; only the content
        /// steps in.
        /// </summary>
        /// <summary>
        /// Zero, and kept only so the branches that indent and unindent inside a section do not
        /// have to be unpicked one by one.
        ///
        /// It used to step a section's rows six pixels in from a heading that had no box around it.
        /// The section is a card now and the card's own padding does that job, at the same distance
        /// as every other card in the plugin - a second inset inside it would put settings rows
        /// further in than anything else on any tab.
        /// </summary>

        private void DrawPartyFinderSettings()
        {
            BeginSettingsSection("Party Finder");

            DrawSetting("\"Apply a recruitment preset\" button", () => config.ShowPartyFinderButton,
                v => config.ShowPartyFinderButton = v,
                "Puts the button next to Recruit Members, so the plugin opens from where you "
                + "already are. Off leaves the Party Finder untouched; /pfa still opens it.");

            DrawSetting("\"Save as Preset\" button", () => config.ShowSaveListingButton,
                v => config.ShowSaveListingButton = v,
                "Puts a button under a listing you're viewing that keeps it as one of your "
                + "presets. Off leaves listings untouched.");

            DrawSetting("Hide locked duties from the presets", () => config.HideLockedDuties,
                v => config.HideLockedDuties = v,
                "Keeps content this character hasn't unlocked out of the duty picker, and shows "
                + "such a preset as \"(Locked duty)\" instead of naming the fight. Off shows "
                + "everything and marks the locked ones. Either way a locked preset can't be "
                + "applied - the game won't take the listing.");

            DrawAlphaSetting("Profiles in the game's menus", () => config.ProfileInGameMenus, v => config.ProfileInGameMenus = v,
                "Right-click somebody in the chat, the party list or the friend list to open their profile here.");

            // Its setter goes through the confirmation rather than straight at the config - see
            // AskThenSetShowLockedDutyNames. The toggle still reads the config, so declining the
            // warning leaves the switch where it was without any undo step.
            DrawSetting("Show names of locked duties in party finder", () => config.ShowLockedDutyNames,
                AskThenSetShowLockedDutyNames,
                "Party Finder listings for content you haven't unlocked say \"Locked Duty\" instead "
                + "of naming the fight. On replaces that with the duty's real name, still marked "
                + "\"(Locked Duty)\". SPOILERS - the game hides these names on purpose.");

            // No hairline under it when the two numbers follow: they are the rest of this setting,
            // not the next one.
            bool numbersFollow = config.AutoRefresherEnabled && !IsRecruitmentRefresherActive();

            DrawSetting("Auto-refresh listing", () => config.AutoRefresherEnabled,
                v => config.AutoRefresherEnabled = v,
                IsRecruitmentRefresherActive()
                    ? "Handled by RecruitmentRefresher while that plugin is running."
                    : "Re-posts your listing before it expires so it is near the top of the list again.",
                joinNext: numbersFollow);

            // THE TWO NUMBERS THAT USED TO LIVE ONLY IN THE FOOTER.
            //
            // The footer's copy is hidden unless a listing is actually up - see
            // FooterOffersSettings - which is right for a strip that also carries a countdown, and
            // would otherwise mean these two were unreachable for most of an evening. A number you
            // set once and live with belongs on a settings page regardless; the footer's copy is
            // the convenience, not the home.
            if (config.AutoRefresherEnabled && !IsRecruitmentRefresherActive())
            {
                int interval = pfAutomation.RefreshAtMinutesLeft;
                int maxHours = Math.Clamp(config.AutoRefresherMaxHours, 0,
                    PfAutomation.MaxRefreshDurationHours);

                // ONE LINE UNDER THE SWITCH THEY BELONG TO. They were a row each, and two rows for
                // "how often" and "until when" made the pair look like two unrelated settings that
                // happened to follow the one they qualify. They read as a sentence: refresh every
                // this, stop after that.
                // Two iOS value rows under the switch: the name on the left, and a stepper on the
                // right - minus, the value, plus. Double-click the value to type any number.
                bool changedA = DrawStepperRow("Refresh at", ref interval,
                    PfAutomation.MinRefreshAtMinutesLeft, PfAutomation.MaxRefreshAtMinutesLeft, 5,
                    "min left", null,
                    "Re-posts your listing once this many minutes or fewer are left on it. A "
                    + "listing lasts 60 minutes, so 30 refreshes it every half hour. Each "
                    + "refresh is checked 30 seconds later and tried again if it didn't take "
                    + $"({PfAutomation.MinRefreshAtMinutesLeft}-{PfAutomation.MaxRefreshAtMinutesLeft} minutes).");
                bool changedB = DrawStepperRow("Stop after", ref maxHours,
                    0, PfAutomation.MaxRefreshDurationHours, 1, "h", "Never",
                    "Stops auto-refreshing after this long, so a listing is not up all "
                    + "night unattended. Your listing is not cancelled - it just expires "
                    + "normally. Zero means never stop.");
                if (changedA || changedB)
                {
                    config.AutoRefreshAtMinutesLeft = interval;
                    config.AutoRefresherMaxHours = maxHours;
                    config.Save();
                }
            }

            DrawSetting("Auto-adjust locked slots", () => config.AutoAdjustLockedJobsEnabled,
                v => config.AutoAdjustLockedJobsEnabled = v,
                "Reopens a seat left locked to one job when its player leaves. "
                + "Omitted slots aren't changed, and nothing is re-posted unless a seat needs it.",
                last: true);

            EndSettingsSection();
        }

        private void DrawCombatSettings()
        {
            BeginSettingsSection("Warrior");

            DrawSetting("Always use Holmgang on yourself", () => config.HolmgangOnSelf,
                v => config.HolmgangOnSelf = v,
                "Holmgang goes on you, whatever you have targeted. It works with no enemy in range, and "
                + "it doesn't end when an enemy dies. No macro needed.",
                last: true);

            EndSettingsSection();
        }

        private void DrawPlayerNameSettings()
        {
            BeginSettingsSection("Player names");

            DrawChoiceSetting("Show names as", PlayerNameFormat.StyleLabels,
                () => (int)config.PlayerNameStyle,
                v => config.PlayerNameStyle = (PlayerNameStyle)v,
                "Applies everywhere a name appears - the recruitment card, your party, the Party "
                + "Finder board, recent players and profiles. Lookups and links still use the full name.");

            EndSettingsSection();
        }

        private void DrawRatingsSettings()
        {
            BeginSettingsSection("Community");

            // NO SWITCH OF ITS OWN. Whether this install takes part is the stats setting above, and
            // only that - there used to be a "Take part in the community" switch here as well, which
            // was a second control for the same decision and a second place to look when it was
            // off. Below Full this section says so and points at the one setting that decides.
            //
            // EVERY EXIT FROM THIS SECTION CLOSES IT. The section is not a heading - it is a card
            // built by splitting the window's draw list in two and merging it back in
            // EndSettingsSection. Returning past that leaves the list split: no card is painted
            // behind the rows, and the next section to open would split an already-split list.
            if (!config.CommunityEnabled && config.CommunityOffBySkip)
            {
                DrawStatusRow("Community: off, because you skipped the setup. Set \"Anonymous usage stats\" to Full, above, for "
                    + "profiles and clears.", last: true);
                EndSettingsSection();
                return;
            }

            if (!config.CommunityEnabled)
            {
                DrawStatusRow("Community: off. Taking part needs \"Anonymous usage stats\" set "
                    + "to Full, above. Below that, this install sends nothing and you are opted "
                    + "out of the clears feed and progress lookups.");
                DrawBroadcastSetting();

                EndSettingsSection();
                return;
            }

            DrawSetting("Show your party's progress", () => config.PartyRatingsEnabled,
                v => config.PartyRatingsEnabled = v,
                "Shows each party member's prog point beside their name.");

            DrawBroadcastSetting();

            EndSettingsSection();
        }

        // ── Asking first ──────────────────────────────────────────
        //
        // THE SETTINGS THAT MOVE DATA ASK BEFORE THEY MOVE IT: usage stats, which is also taking
        // part in the community, and broadcasting. Not because a checkbox is hard to undo, but
        // because the thing being decided is not the checkbox - it is what leaves this machine,
        // and nobody should learn that from a help dot they did not hover.
        //
        // Short on purpose. Each one says what is sent, what is lost, and that it is anonymous and
        // hashed. The full text lives in the help dots and the About tab; a dialog long enough to
        // need scrolling is a dialog people dismiss to make it go away, which is the opposite of
        // consent.

        /// <summary>The sentence every one of these dialogs ends on. One copy, so the promise cannot
        /// drift into three slightly different promises.</summary>
        private const string AnonymityLine =
            "Everything sent is anonymous: names are hashed before they are stored, and no chat, "
            + "combat or hardware data is ever included.";

        /// <summary>
        /// Whether broadcasting is even on offer.
        ///
        /// Being opted out means being out of all of it. This used to be the other way round - the
        /// toggle was drawn from every branch on the grounds that somebody who wants nothing to do
        /// with ratings might still want their Ultimate celebrated. That reasoning does not survive
        /// contact with what opting out actually does: the server hides an opted-out character's
        /// posts, so the switch was offering to broadcast into a feed that would not show them.
        /// A control that cannot do what it says is worse than an absent one.
        /// </summary>
        private bool BroadcastAvailable => config.CommunityEnabled;

        /// <summary>
        /// The achievements feed, which is its own system - but not a way around the opt-out.
        ///
        /// Gone rather than greyed out while opted out, with a line saying why. A disabled checkbox
        /// invites people to work out what unlocks it; a sentence tells them, and points at the one
        /// setting that does.
        /// </summary>
        private void DrawBroadcastSetting()
        {
            if (!BroadcastAvailable)
            {
                DrawStatusRow("Broadcasting is unavailable while you are opted out. Your existing posts "
                    + "are hidden, not deleted - opting back in restores them.", last: true);
                return;
            }

            // Wording as the author wrote it. Left alone deliberately - it is the sentence people
            // will read when deciding whether to be in the feed, and it says what it does.
            DrawSetting("Broadcast my ultimate and savage clears",
                () => config.BroadcastAchievements,
                AskThenSetBroadcast,
                "This options allows other raiders to celebrate your clears, turn this off and "
                + "your clears won't be broadcasted anymore.", last: true);
        }

        /// <summary>
        /// Confirms before the feed gains or loses this character's clears.
        ///
        /// The off direction is the one worth spelling out: it does not only stop future posts, it
        /// takes down the ones already up. People expect a broadcast switch to be about what
        /// happens next, so the dialog says plainly that the back catalogue goes too - and that it
        /// comes back, because "hidden" and "deleted" are very different promises.
        /// </summary>
        private void AskThenSetBroadcast(bool enabled)
        {
            if (IsConfirming)
                return;

            if (enabled)
            {
                AskConfirm(
                    "Broadcast your clears?",
                    "Your ultimate and savage clears will appear in the Clears feed.",
                    "Broadcast them",
                    () => SetBroadcast(true),
                    detail: "Others see the fight, your job, and your character name and world on "
                        + "the card. Only clears the server can verify are ever posted. " + AnonymityLine,
                    danger: false);
                return;
            }

            AskConfirm(
                "Stop broadcasting your clears?",
                "Your clears will be taken out of the Clears feed.",
                "Stop broadcasting",
                () => SetBroadcast(false),
                detail: "Posts already on the feed come down too. Nothing is deleted - turning this "
                    + "back on puts them where they were.");
        }

        /// <summary>
        /// Confirms before locked duty names appear, and does not confirm when they stop.
        ///
        /// ASYMMETRIC ON PURPOSE, and it is the one setting in here where that is the whole point.
        /// The warning exists because turning this on cannot be undone in the head of whoever read
        /// the spoiler - so the question is asked while there is still something to protect, and
        /// asked in front of the answer rather than in a tooltip beside it. Turning it back off
        /// takes something away that the player asked for and does not need guarding.
        ///
        /// No OnCancel, because nothing has moved yet: DrawSetting reads the config back every
        /// frame, so a switch whose setter declined to write simply stays where it was.
        /// </summary>
        private void AskThenSetShowLockedDutyNames(bool enabled)
        {
            if (IsConfirming)
                return;

            if (!enabled)
            {
                config.ShowLockedDutyNames = false;
                config.Save();
                return;
            }

            // SHORT ON PURPOSE. The first draft explained the mechanism, the marking, the way
            // back and the reason to decline - five sentences, which in a centred alert is a wall
            // nobody reads before pressing something. What a warning has to land is the risk and
            // the fact that it does not come back; the detail belongs on the setting's own help
            // mark, where somebody deciding at leisure will find it.
            AskConfirm(
                "Spoilers",
                "Party Finder will name duties you haven't unlocked.",
                "Show names",
                () =>
                {
                    config.ShowLockedDutyNames = true;
                    config.Save();
                },
                detail: "You can turn this back off, but you can't unread a name.",
                danger: true);
        }

        private void SetBroadcast(bool enabled)
        {
            config.BroadcastAchievements = enabled;
            config.Save();

            // Tells the server too, which is what hides clears that are already up. Turning
            // this off and leaving last week's posts on the feed would not be honest.
            Ratings?.PushBroadcastSetting(enabled);
        }

        private string analyticsOptOutNote = string.Empty;
        private bool analyticsOptOutFailed;

        /// <summary>
        /// Asks about the stats setting's new position before letting it stand.
        ///
        /// THIS IS THE ONE CONTROL THAT DECIDES WHETHER YOU TAKE PART. Full is in; anything below
        /// it is out, on this machine and on the server. So crossing Full in either direction is a
        /// bigger decision than the label on the row suggests, and the dialog says which one is
        /// being made: leaving hides your profile and clears from everybody, coming back shows them
        /// again. Moving between Basic and Off changes only what this install reports about itself.
        ///
        /// THE ONE CONTROL WHERE "NO" HAS WORK TO DO. A checkbox is asked before it moves; this has
        /// already moved by the time the choice is made, so declining has to put it back - which
        /// is what <see cref="ConfirmRequest.OnCancel"/> exists for. Without that it would sit
        /// showing a setting the person had just refused.
        /// </summary>
        private void CommitAnalyticsMode(AnalyticsMode was)
        {
            var mode = config.AnalyticsMode;
            if (mode == was)
                return;

            // Unlike the checkboxes, the setting has already moved - so refusing a second question
            // means putting it back, not just declining to ask one.
            if (IsConfirming)
            {
                config.AnalyticsMode = was;
                config.Save();
                return;
            }

            bool leaving = was == AnalyticsMode.Full;
            bool joining = mode == AnalyticsMode.Full;

            (string title, string question, string detail) = mode switch
            {
                AnalyticsMode.Full => (
                    "Take part in the community?",
                    "Your clears can be posted to the feed and your progress looked up, and this "
                    + "install sends counts of which plugin features get used.",
                    "Sent: who you finished a duty with, clears worth posting to the feed, and "
                    + "feature-use counts on top of the random install id and version. If you had "
                    + "opted out, this opts you back in."),

                AnalyticsMode.Basic => (
                    leaving ? "Leave the community?" : "Send basic usage stats only?",
                    "Only a random install id and the plugin version will be sent.",
                    "Feature-use counts stop."),

                _ => (
                    leaving ? "Leave the community?" : "Turn off usage stats?",
                    "Nothing will be sent from this install at all.",
                    "This install stops being counted."),
            };

            // LEAVING GETS ONE SENTENCE, AND IT IS THE ONE ABOUT LEAVING. Somebody changing a stats
            // setting is not expecting to leave the community, and finding out afterwards is the
            // surprise this dialog is for - so that is what the detail says, alone. The reassurance
            // about what is in the stats belongs on the other two dialogs, where data is being
            // sent; tacked on here it made a wall nobody reads before pressing something.
            if (leaving)
            {
                detail = "You are also opted out of the community: no Clears feed or lookups, and "
                    + "your profile and clears are hidden from everyone, until you set this back "
                    + "to Full.";
            }
            else
            {
                detail += " The install id is random and is never your character name; no chat, "
                    + "combat or hardware data is included.";
            }

            AskConfirm(
                title, question,
                joining ? "Take part" : leaving ? "Leave" : "Apply",
                () => ApplyAnalyticsMode(was),
                detail: detail,
                danger: !joining,
                onCancel: () =>
                {
                    config.AnalyticsMode = was;
                    config.Save();
                });
        }

        /// <summary>
        /// The server half of crossing Full, in whichever direction it was crossed.
        ///
        /// The setting has already moved and been saved, so everything local is true the moment
        /// this is called: below Full nothing more is sent and the community is hidden here. What
        /// is left is telling the server, so it is true for everybody else as well.
        ///
        /// THE TWO DIRECTIONS FAIL DIFFERENTLY, and on purpose.
        ///
        ///   leaving   The setting stays down whatever the server says. Somebody who moved it has
        ///             said what they want, and carrying on sending their duties because a request
        ///             failed to file is the one outcome nobody asked for. The line underneath
        ///             says it did not reach the server.
        ///   joining   The setting goes back. Full with the server still holding an opt-out is a
        ///             feed you can read and cannot appear on, with a control claiming otherwise -
        ///             so it returns to where it was and says why.
        /// </summary>
        private void ApplyAnalyticsMode(AnalyticsMode was)
        {
            var mode = config.AnalyticsMode;
            if (mode == was)
                return;

            analyticsOptOutFailed = false;
            analyticsOptOutNote = string.Empty;

            var service = Ratings;

            bool leaving = was == AnalyticsMode.Full;
            bool joining = mode == AnalyticsMode.Full;

            // THE "LOWERED BY THE SERVER" MARKER GOES WHEN THE PLAYER HAS SETTLED THE MATTER, and
            // not a moment before. Two ways that happens: they move the setting somewhere that is
            // still below Full, which is choosing out for themselves; or they raise it to Full and
            // the server takes them back.
            //
            // It used to be cleared the instant the setting was touched. An opt-in the server then
            // refused - too new on this device, too many changes today - put the setting back at
            // Basic with the marker gone, which reads as "the player chose out", and from then on
            // every other character that logged in here was opted out with it. So a refusal
            // leaves the marker exactly as it found it; see the success branch below for the
            // other half.
            bool wasLowered = config.StatsLoweredByServer;
            if (wasLowered && !joining)
            {
                config.StatsLoweredByServer = false;
                config.Save();
            }

            // Basic to Off and back is about this install only; the server has nothing to hear.
            if (!leaving && !joining)
                return;

            // The server was never told that this one was off, see CommunityOffBySkip. A character that left for
            // real, on this computer or another, is found by the same read as at login.
            if (joining && config.CommunityOffBySkip)
            {
                config.CommunityOffBySkip = false;
                config.Save();
                service?.SyncOptOutSetting();
                return;
            }

            if (service == null)
                return;

            analyticsOptOutNote = leaving ? "Opting you out..." : "Opting you back in...";

            service.RequestOptOut(leaving, outcome =>
            {
                if (outcome.Ok)
                {
                    // Taken back, so the setting is the player's again. Written by the frame.
                    if (joining && wasLowered)
                    {
                        config.StatsLoweredByServer = false;
                        analyticsSavePending = true;
                    }

                    analyticsOptOutFailed = false;
                    analyticsOptOutNote = joining
                        ? "You're taking part. Your profile and clears are visible again."
                        : outcome.Waiting
                            ? "Opt-out filed. The community is hidden here now; your profile and "
                              + "clears stop being visible to others once it has been processed."
                            : "Opted out. The community is hidden here, and your profile and clears "
                              + "are no longer visible to others.";
                    return;
                }

                analyticsOptOutFailed = true;

                if (joining)
                {
                    // Back to where it was - see the note above. Saved on the next frame rather
                    // than here: this runs on a worker, and the config file belongs to the frame.
                    config.AnalyticsMode = was;
                    analyticsSavePending = true;
                    analyticsOptOutNote = outcome.Error;
                    return;
                }

                // Nothing to remember: below Full with the server still showing this character
                // is exactly what the login read looks for - see RatingService.SyncOptOutSetting.
                analyticsOptOutNote = "Nothing more is sent from this install, but the server "
                    + "could not be told you have left (" + outcome.Error.TrimEnd('.') + "). It "
                    + "will be tried again the next time you log in.";
            });
        }

        /// <summary>Set on a worker when a refused opt-in put the setting back; the frame writes
        /// the file, on the thread that owns it.</summary>
        private volatile bool analyticsSavePending;

        /// <summary>
        /// Writes a config change a worker made. Called from Draw on every frame, not from the
        /// settings page: the answer it waits on can arrive after the window has been closed, and
        /// a setting put back in memory but never on disk would return on the next launch.
        /// </summary>
        private void FlushSettingsSave()
        {
            if (!analyticsSavePending)
                return;

            analyticsSavePending = false;
            config.Save();
        }

        /// <summary>
        /// The listing panel's settings.
        ///
        /// It reports the conflict rather than only obeying it. A toggle that is on while the
        /// feature visibly does nothing is a bug report waiting to happen, and "PFRadar is doing
        /// this instead" is the entire explanation - so it is said in four words on the row it
        /// applies to, with the reasoning behind the row's own question mark for anybody who wants
        /// it. It was a paragraph under the whole section, attached to the wrong setting.
        /// </summary>
        private void DrawPfRadarSettings()
        {
            BeginSettingsSection("PF Radar settings");

            // THE CONFLICT IS A TAG ON THIS ROW, because this row is the only thing it affects.
            // Only while the setting is on: with it off, "disabled" is what the switch already
            // says, and naming PFRadar as the reason would be untrue.
            bool takenOver = Listings?.SuppressedByPfRadar == true && config.ListingDetailsEnabled;

            DrawSetting("Show listing details", () => config.ListingDetailsEnabled,
                v => config.ListingDetailsEnabled = v,
                "Shows a panel beside a party finder listing with the jobs already in the party, "
                + "the leader and the item level. All of it comes from what the game has already "
                + "loaded to draw that window - nothing is fetched and nobody is asked."
                + (takenOver
                    ? "\n\nPFRadar is running and does the same job from the same part of the game, "
                      + "so this one is turned off."
                    : string.Empty),
                last: true,
                tag: takenOver ? "Disabled - PFRadar active" : string.Empty);

            EndSettingsSection();
        }

        private bool meterHotkeyWaiting;

        /// <summary>
        /// The damage meter: its switch, and what there is to do with it while it runs.
        ///
        /// The other rows follow whether the meter is UP rather than where the switch sits. Until it is there is no
        /// window to open and nothing listening for a key, and when it cannot start the line under the switch says why.
        /// </summary>
        private void DrawMeterSettings()
        {
            BeginSettingsSection("NativeMeter");

            string problem = Meter?.Problem ?? string.Empty;

            bool up = Meter?.OnScreen == true;
            int choice = (int)config.MeterChoice;
            if (DrawDropdownRow("Damage meter (Alpha)", MeterChoices, ref choice,
                    "Keep using ACT: no NativeMeter, and nothing changes in your setup. NativeMeter as an overlay: a DPS meter beside your party list, and it needs ACT on. NativeMeter only: a DPS meter next to your party list that also writes logs for FFLogs, without ACT. None of this deletes your saved fights.",
                    last: problem.Length == 0 && !up))
            {
                if (config.MeterChoice == MeterChoice.Act)
                    AskAlpha("NativeMeter", () => SetMeterChoice((MeterChoice)choice));
                else
                    SetMeterChoice((MeterChoice)choice);
            }

            if (problem.Length > 0)
                DrawStatusRow(problem, last: !up);
            if (up)
                DrawBattleRecordRows();

            EndSettingsSection();

            if (Meter == null)
                return;

            BeginSettingsSection("Battle History");
            DrawBattleHistorySwitch(last: true);
            EndSettingsSection();

            if (config.BattleHistory || up)
                DrawLogSections();
        }

        /// <summary>In the order of <see cref="MeterChoice"/>.</summary>
        private static readonly string[] MeterChoices = { "Keep using ACT", "NativeMeter as an overlay", "NativeMeter only" };

        private void SetMeterChoice(MeterChoice choice)
        {
            config.MeterChoice = choice;
            config.Save();
            Meter?.Apply();
        }

        /// <summary>The tabs that are only there for who wants them. For anybody, and nothing else has to be on first.</summary>
        private void DrawTabSettings()
        {
            BeginSettingsSection("Tabs");
            DrawAlphaSetting("Finder", () => config.FinderTab, v => config.FinderTab = v,
                "Lists everything in the Party Finder, with a search.", feature: "the Finder tab");
            DrawBattleHistorySwitch(last: true);
            EndSettingsSection();
        }

        private void DrawBattleHistorySwitch(bool last)
            // On from the start, so turning it back on asks nothing.
            => DrawSetting("Battle History", () => config.BattleHistory,
                v =>
                {
                    config.BattleHistory = v;
                    Meter?.Apply(); // the grades come and go with it
                    if (v)
                        Meter?.FfLogs.Start();
                },
                "Your raids, pull by pull, with a grade for each pull and a button to send them to FFLogs. PF Analysis doesn't upload your grades. If the raid is on FFLogs, other players can see a grade for it.",
                last, tag: AlphaTag);

        private void DrawBattleRecordRows()
        {
            if (config.MeterChoice == MeterChoice.Both)
                DrawAlphaSetting("Use ACT's numbers", () => config.MeterUseLog,
                    v =>
                    {
                        config.MeterUseLog = v;
                        Meter!.Apply();
                    },
                    "While ACT or IINACT is running, the meter reads their log and doesn't work everything out a second time.");

            if (DrawButtonRow("Battle Record", string.Empty, Meter!.IsWindowOpen ? "Close" : "Open", FontAwesomeIcon.ExternalLinkAlt))
                Meter.ToggleWindow();

            string keys = config.MeterHotkey.Length > 0 ? config.MeterHotkey : "None";
            if (DrawButtonRow("Hotkey", "Click, then press the keys. Escape keeps the old ones, Delete leaves it without any.",
                    meterHotkeyWaiting ? "Press the keys" : keys, FontAwesomeIcon.Pen, last: true))
                meterHotkeyWaiting = !meterHotkeyWaiting;

            if (meterHotkeyWaiting && Meter.CaptureHotkey())
                meterHotkeyWaiting = false;
        }

        /// <summary>The help on the stats row: every stop and what it means. Built once - it was
        /// being joined out of three formatted strings on every frame the page was open.</summary>
        private static readonly string AnalyticsExplain = string.Join("\n\n",
            AnalyticsModeInfo.Labels.Select((stop, i) =>
                $"{stop} - {AnalyticsModeInfo.Explain(AnalyticsModeInfo.FromIndex(i))}"));

        /// <summary>
        /// The one setting that decides whether this install takes part: Full is in, anything
        /// below is out. Everything else on the page hangs off it.
        /// </summary>
        private void DrawDataSettings()
        {
            BeginSettingsSection("Data");

            // The server moved it, at login, because it holds an opt-out for this character. Said
            // here because otherwise the setting is simply not where it was left.
            string note = analyticsOptOutNote;

            // Red is for an attempt of the player's own that failed, and only that. The server's
            // note below is information, and must not inherit the colour of whatever was tried last.
            bool failed = note.Length > 0 && analyticsOptOutFailed;

            if (note.Length == 0 && config.StatsLoweredByServer && !config.CommunityEnabled)
            {
                note = "Set to Basic because this character had left the community. Set it back "
                    + "to Full to take part again.";
            }
            else if (note.Length == 0 && config.CommunityOffBySkip && !config.CommunityEnabled)
                note = "Off because you skipped the setup. Set it to Full for profiles and clears.";

            var stops = AnalyticsModeInfo.Labels;
            int mode = AnalyticsModeInfo.IndexOf(config.AnalyticsMode);
            if (DrawDropdownRow("Anonymous usage stats", stops, ref mode, AnalyticsExplain, last: note.Length == 0))
            {
                var was = config.AnalyticsMode;
                config.AnalyticsMode = AnalyticsModeInfo.FromIndex(mode);
                config.Save();
                CommitAnalyticsMode(was);
            }

            if (note.Length > 0)
                DrawStatusRow(note, failed ? Negative : null, last: true);

            EndSettingsSection();
        }

        private void DrawAppearanceSettings()
        {
            BeginSettingsSection("Appearance");

            // THE WINDOW FIRST, above the accent: it reshapes the window, the accent recolours it.
            int device = (int)config.Device;
            string[] deviceLabels = { "Portrait", "Landscape" };
            if (DrawSegmentRow("Window", "device", deviceLabels, ref device,
                    $"Portrait ({DeviceMetrics.SizeLabel(DeviceLayout.Portrait)}) is one column with a tab bar "
                    + "along the bottom, and fits beside the game. Landscape "
                    + $"({DeviceMetrics.SizeLabel(DeviceLayout.Landscape)}) is wider, with a sidebar and "
                    + "two-column pages, and wants a big monitor. Neither can be resized - each is drawn "
                    + "for the size it is."))
            {
                config.Device = (DeviceLayout)device;
                config.Save();
            }

            DrawSwatchRow("Accent colour",
                "Colours the primary action, the page you are on and the countdown. Role "
                + "colours never change.", last: true);

            EndSettingsSection();
        }

        private void DrawAboutSettings()
        {
            BeginSettingsSection("About PF Analysis");

            // The settings mockup's About card: the name and version in bold, a line of what it is,
            // then the two things you can do from here.
            ImGui.Dummy(new Vector2(0, 12f));
            using (UiTitleFont.Push())
                ImGui.TextColored(new Vector4(1, 1, 1, 1), $"PF Analysis {VersionLabel}");
            ImGui.Dummy(new Vector2(0, 2f));
            using (UiHelpFont.Push())
            {
                ImGui.PushTextWrapPos(ImGui.GetCursorPosX() + SettingsContentWidth());
                ImGui.TextColored(PfSlate300, "Party Finder presets, recruitment and clears for Final Fantasy XIV.");
                ImGui.PopTextWrapPos();
            }
            ImGui.Dummy(new Vector2(0, 10f));

            float w = MathF.Min(200f, (SettingsContentWidth() - 8f) * 0.5f);
            if (DrawIosButton("View changelog", "##OpenChangelog", FontAwesomeIcon.FileAlt, new Vector2(w, 32f), primary: false))
            {
                // A sheet only appears once it is opened as one - setting the flag alone left the
                // button doing nothing at all.
                isChangelogVisible = true;
                OpenSheet(SheetKind.Changelog);
            }
            ImGui.SameLine(0, 8f);
            // The whole run again, from the fork - where the window shape, the accent and the
            // announcements were first asked about, and a way to re-read the tour.
            if (DrawIosButton("Replay onboarding", "##ReplayOnboarding", FontAwesomeIcon.Redo, new Vector2(w, 32f), primary: false))
                ReplayOnboarding();
            if (Ratings != null)
            {
                ImGui.Dummy(new Vector2(0, 8f));
                if (DrawIosButton("Send feedback", "##OpenFeedback", FontAwesomeIcon.CommentDots, new Vector2(w, 32f), primary: false))
                    activeTab = MainTab.Feedback;
            }

            ImGui.Dummy(new Vector2(0, 14f));
            EndSettingsSection();

            // Room so the last card clears the bottom of the scroll region.
            ImGui.Dummy(new Vector2(0, 24));
        }

        // The rating server override has no settings UI on purpose.
        //
        // It is a development affordance - pointing a dev build at a local API - and it is the
        // one setting where a wrong value silently breaks every rating, report and progress
        // lookup at once. Nobody running the plugin normally has a reason to change it, and
        // showing the address invites exactly that. RatingApiBaseUrl is still read from the
        // config file for anyone who genuinely needs it.

        // ── Row shapes ────────────────────────────────────────────

        /// <summary>
        /// A toggle row: switch, name, and the line that explains it, closed by a hair rule.
        ///
        /// The rule is what separates rows - never whitespace on its own, or a column of settings
        /// turns into a paragraph of switches with no edges to scan by.
        /// </summary>
        /// <param name="joinNext">Suppresses the hairline under this row because what follows
        /// belongs to it. A switch and the numbers that qualify it are one setting written on two
        /// lines, and a line between them says they are two.</param>
        /// <param name="tag">A short status word at the right end of the row, or empty for none.
        ///
        /// FOR "THIS IS ON BUT SOMETHING ELSE HAS TAKEN IT OVER", which a switch cannot say by
        /// itself - it reads as on, and the feature does nothing. It goes ON the row it describes
        /// and it is a few words, because the version of this that was a sentence under the whole
        /// section sat beneath a different setting than the one it was about, ran off the side of
        /// the page, and explained at paragraph length something the reader only needed named.</param>
        /// <summary>Settings rows whose explanation is open under them, by label.</summary>
        private readonly HashSet<string> settingsHelpOpen = new();

        // ── The row every setting is ──────────────────────────────
        //
        // THE SETTINGS MOCKUP'S ROW, AND EVERY SETTING IS ONE: 48px or more, the name in white on the left
        // with a round info button after it that opens the explanation on a darker panel under the
        // row, the control at the right edge, and a hairline across the whole card between rows.
        // The switch, the stepper, the menu, the swatches and the rest differ only in what sits on
        // the right.

        private readonly record struct SettingsRow(Vector2 Min, float Height, float Width, bool Open, string Key, string Help)
        {
            public float CentreY => Min.Y + Height * 0.5f;
        }

        /// <summary>Starts a row: the name and its info button. <paramref name="rightReserve"/> is
        /// the room the control on the right takes: a name that would reach it goes on to a second line,
        /// and the row grows with it.</summary>
        private SettingsRow BeginSettingsRow(string label, string help, float rightReserve)
        {
            const float info = 20f;
            var dl = ImGui.GetWindowDrawList();
            float width = SettingsContentWidth();
            Vector2 min = ImGui.GetCursorScreenPos();
            bool open = settingsHelpOpen.Contains(label);

            float labelW = 0f, height, cy;
            using (UiBodyFont.Push())
            {
                float lh = ImGui.GetTextLineHeight() + 1f;
                List<string> lines = WrapToWidth(label, MathF.Max(40f, width - rightReserve - info - 20f));
                height = MathF.Max(SettingRowHeight, lines.Count * lh + 18f);
                cy = min.Y + height * 0.5f;
                for (int i = 0; i < lines.Count; i++)
                {
                    labelW = MathF.Max(labelW, ImGui.CalcTextSize(lines[i]).X);
                    dl.AddText(new Vector2(min.X, cy + (i - lines.Count * 0.5f) * lh),
                        ImGui.ColorConvertFloat4ToU32(new Vector4(1, 1, 1, 1)), lines[i]);
                }
            }

            if (help.Length > 0)
            {
                var infoMin = new Vector2(min.X + labelW + 8f, cy - info * 0.5f);
                ImGui.SetCursorScreenPos(infoMin);
                if (ImGui.InvisibleButton($"##rowhelp{label}", new Vector2(info)))
                {
                    if (!settingsHelpOpen.Remove(label))
                        settingsHelpOpen.Add(label);
                    open = !open;
                }
                bool hot = ImGui.IsItemHovered();
                if (hot)
                    ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                DrawInfoCircle(dl, infoMin, hot, open);
            }

            ImGui.SetCursorScreenPos(min);
            return new SettingsRow(min, height, width, open, label, help);
        }

        /// <summary>Ends a row: its explanation when open, the hairline, and the cursor past it.</summary>
        private void EndSettingsRow(SettingsRow row, bool last)
        {
            var dl = ImGui.GetWindowDrawList();
            float bottom = row.Min.Y + row.Height;

            if (row.Open && row.Help.Length > 0)
            {
                const float pad = 10f;
                using (UiHelpFont.Push())
                {
                    float lh = ImGui.GetTextLineHeight() + 2f;
                    var lines = new List<string>();
                    foreach (string para in row.Help.Replace("\r", string.Empty).Split('\n'))
                    {
                        if (para.Trim().Length == 0)
                            lines.Add(string.Empty);
                        else
                            lines.AddRange(FbWrap(para.Trim(), row.Width - pad * 2f));
                    }
                    var hMin = new Vector2(row.Min.X, bottom);
                    var hMax = hMin + new Vector2(row.Width, pad * 2f + lines.Count * lh);
                    dl.AddRectFilled(hMin, hMax, ImGui.ColorConvertFloat4ToU32(new Vector4(0, 0, 0, 0.4f)), Radius.Card);
                    dl.AddRect(hMin, hMax, ImGui.ColorConvertFloat4ToU32(new Vector4(1, 1, 1, 0.05f)), Radius.Card, ImDrawFlags.None, 1f);
                    for (int i = 0; i < lines.Count; i++)
                        dl.AddText(hMin + new Vector2(pad, pad + i * lh), ImGui.ColorConvertFloat4ToU32(FbSlate400), lines[i]);
                    bottom = hMax.Y + 10f;
                }
            }

            if (!last)
                dl.AddRectFilled(new Vector2(settingsCardMin.X, bottom), new Vector2(settingsCardMin.X + settingsCardWidth, bottom + 1f),
                    ImGui.ColorConvertFloat4ToU32(new Vector4(1, 1, 1, 0.08f)));
            ImGui.SetCursorScreenPos(new Vector2(row.Min.X, bottom + (last ? 0f : 1f)));
        }

        /// <summary>
        /// A choice as an iOS menu: the current value in grey at the right with an up-down chevron,
        /// and a menu of the options, the chosen one ticked, opening under it. True when changed.
        /// </summary>
        private bool DrawDropdownRow(string label, string[] options, ref int value, string help, bool last = false)
        {
            if (options.Length == 0)
                return false;
            value = Math.Clamp(value, 0, options.Length - 1);

            float valueW;
            using (UiBodyFont.Push())
                valueW = ImGui.CalcTextSize(options[value]).X + 34f;
            var row = BeginSettingsRow(label, help, valueW);
            var dl = ImGui.GetWindowDrawList();

            string current = options[value];
            float curW;
            using (UiBodyFont.Push())
                curW = ImGui.CalcTextSize(current).X;
            float boxW = curW + 34f;
            var bMin = new Vector2(row.Min.X + row.Width - boxW, row.CentreY - 15f);
            var bSize = new Vector2(boxW, 30f);
            ImGui.SetCursorScreenPos(bMin);
            string popup = $"##dropdown{label}";
            if (ImGui.InvisibleButton($"##dropbtn{label}", bSize))
                ImGui.OpenPopup(popup);
            bool hot = ImGui.IsItemHovered();
            bool isOpen = ImGui.IsPopupOpen(popup);
            if (hot)
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
            if (hot || isOpen)
                dl.AddRectFilled(bMin, bMin + bSize, ImGui.ColorConvertFloat4ToU32(new Vector4(1, 1, 1, 0.08f)), Radius.Small);

            using (UiBodyFont.Push())
            {
                float lh = ImGui.GetTextLineHeight();
                dl.AddText(new Vector2(bMin.X + 8f, row.CentreY - lh * 0.5f),
                    ImGui.ColorConvertFloat4ToU32(hot || isOpen ? new Vector4(1, 1, 1, 1) : FbSlate400), current);
            }
            // The up-down chevron iOS puts on a menu button.
            var cx = bMin.X + boxW - 13f;
            uint ink = ImGui.ColorConvertFloat4ToU32(hot || isOpen ? new Vector4(1, 1, 1, 1) : FbSlate400);
            dl.AddLine(new Vector2(cx - 3.5f, row.CentreY - 1.5f), new Vector2(cx, row.CentreY - 5f), ink, 1.4f);
            dl.AddLine(new Vector2(cx, row.CentreY - 5f), new Vector2(cx + 3.5f, row.CentreY - 1.5f), ink, 1.4f);
            dl.AddLine(new Vector2(cx - 3.5f, row.CentreY + 1.5f), new Vector2(cx, row.CentreY + 5f), ink, 1.4f);
            dl.AddLine(new Vector2(cx, row.CentreY + 5f), new Vector2(cx + 3.5f, row.CentreY + 1.5f), ink, 1.4f);

            bool changed = false;

            // A long list scrolls, and a menu that does not fit under its row opens above it. ImGui does
            // not keep one placed by hand on the screen, and what runs off it cannot be reached.
            const float maxH = 330f;
            var viewport = ImGui.GetMainViewport();
            bool up = bMin.Y + bSize.Y + 4f + MathF.Min(options.Length * 34f + 16f, maxH) > viewport.Pos.Y + viewport.Size.Y;
            ImGui.SetNextWindowPos(bMin + new Vector2(boxW, up ? -4f : bSize.Y + 4f), ImGuiCond.Always, new Vector2(1f, up ? 1f : 0f));
            ImGui.SetNextWindowSizeConstraints(Vector2.Zero, new Vector2(float.MaxValue, maxH));
            if (BeginIosMenu(popup))
            {
                for (int i = 0; i < options.Length; i++)
                {
                    if (IosMenuCheckItem(options[i], i == value) && i != value)
                    {
                        value = i;
                        changed = true;
                    }
                }
                EndIosMenu();
            }

            EndSettingsRow(row, last);
            return changed;
        }

        /// <summary>The segmented picker at the right of a row, sized to its labels.</summary>
        private bool DrawSegmentRow(string label, string id, string[] options, ref int value, string help, bool last = false)
        {
            float fit = IosSegmentedFitWidth(options, SettingsContentWidth() * 0.62f);
            var row = BeginSettingsRow(label, help, fit);
            ImGui.SetCursorScreenPos(new Vector2(row.Min.X + row.Width - fit, row.CentreY - 17f));
            bool changed = DrawIosSegmented(id, options, ref value, fit);
            EndSettingsRow(row, last);
            return changed;
        }

        /// <summary>The accent colours as circles at the right of a row.</summary>
        private void DrawSwatchRow(string label, string help, bool last = false)
        {
            float swatchesW = AccentChoices.Length * 28f + (AccentChoices.Length - 1) * 10f;
            var row = BeginSettingsRow(label, help, swatchesW);
            ImGui.SetCursorScreenPos(new Vector2(row.Min.X + row.Width - swatchesW, row.CentreY - 14f));
            ImGui.PushStyleVar(ImGuiStyleVar.ItemSpacing, new Vector2(ImGui.GetStyle().ItemSpacing.X, 0f));
            DrawAccentSwatches();
            ImGui.PopStyleVar();
            EndSettingsRow(row, last);
        }

        /// <summary>A row whose control is a small button at the right - "Play" for the preview.</summary>
        private bool DrawButtonRow(string label, string help, string button, FontAwesomeIcon icon, bool last = false)
        {
            // In the font the button draws its label in, which is a size up from the row's.
            float bw = ImGui.CalcTextSize(button).X + 44f;
            var row = BeginSettingsRow(label, help, bw);
            ImGui.SetCursorScreenPos(new Vector2(row.Min.X + row.Width - bw, row.CentreY - 15f));
            bool clicked = DrawIosButton(button, $"##rowbtn{label}", icon, new Vector2(bw, 30f), primary: true);
            EndSettingsRow(row, last);
            return clicked;
        }

        /// <summary>A number changed by dragging sideways across its value, or typed on a
        /// double-click - for offsets, which are found by moving and looking.</summary>
        private bool DrawDragRow(string label, ref int value, int min, int max, string suffix, string help, bool last = false)
        {
            const float pillW = 96f, pillH = 28f;
            var row = BeginSettingsRow(label, help, pillW);
            bool changed = DrawDragNumberChip($"drag{label}", ref value, suffix, min, max,
                new Vector2(row.Min.X + row.Width - pillW, row.CentreY - pillH * 0.5f), new Vector2(pillW, pillH));
            EndSettingsRow(row, last);
            return changed;
        }

        /// <summary>A line of status on its own row: grey, or tinted when it is a result.</summary>
        private void DrawStatusRow(string text, Vector4? tint = null, bool last = false)
        {
            var dl = ImGui.GetWindowDrawList();
            float width = SettingsContentWidth();
            Vector2 min = ImGui.GetCursorScreenPos();
            float lh;
            List<string> lines;
            using (UiHelpFont.Push())
            {
                lh = ImGui.GetTextLineHeight() + 2f;
                lines = FbWrap(text, width);
            }
            float h = MathF.Max(SettingRowHeight, lines.Count * lh + 24f);
            float top = min.Y + (h - lines.Count * lh) * 0.5f;
            using (UiHelpFont.Push())
                for (int i = 0; i < lines.Count; i++)
                    dl.AddText(new Vector2(min.X, top + i * lh), ImGui.ColorConvertFloat4ToU32(tint ?? FbSlate400), lines[i]);
            float bottom = min.Y + h;
            if (!last)
                dl.AddRectFilled(new Vector2(settingsCardMin.X, bottom), new Vector2(settingsCardMin.X + settingsCardWidth, bottom + 1f),
                    ImGui.ColorConvertFloat4ToU32(new Vector4(1, 1, 1, 0.08f)));
            ImGui.SetCursorScreenPos(new Vector2(min.X, bottom + (last ? 0f : 1f)));
        }

        private const string AlphaTag = "Alpha";

        /// <summary>
        /// What is new and not finished: it says so before it goes on, every time, and never when it goes off.
        /// </summary>
        /// <param name="feature">As it is said in "Turn on ...?".</param>
        private void AskAlpha(string feature, Action turnOn)
        {
            if (IsConfirming)
                return;
            AskConfirm("Alpha feature", $"Turn on {feature}?", "Turn on",
                () =>
                {
                    turnOn();
                    config.Save();
                },
                detail: "This is unfinished work and needs more testing. It is experimental, and may or may not break.");
        }

        /// <summary>The switch of something new: tagged, and with <see cref="AskAlpha"/> before it goes on.</summary>
        private void DrawAlphaSetting(string label, Func<bool> get, Action<bool> set, string explanation, bool last = false, string? feature = null)
            => DrawSetting(label, get,
                v =>
                {
                    if (v)
                        AskAlpha(feature ?? $"\"{label}\"", () => set(true));
                    else
                        set(false);
                },
                explanation, last, tag: AlphaTag);

        private void DrawSetting(string label, Func<bool> get, Action<bool> set, string explanation,
            bool last = false, bool joinNext = false, string tag = "")
        {
            bool value = get();
            float tagW = 0f;
            if (tag.Length > 0)
                using (UiHelpFont.Push())
                    tagW = ImGui.CalcTextSize(tag).X + 12f;

            var row = BeginSettingsRow(label, explanation, FbSwitchW + tagW);
            var dl = ImGui.GetWindowDrawList();

            // The whole row toggles; the info button, submitted first, keeps its own clicks.
            bool rowClicked = ImGui.InvisibleButton($"##setrow{label}", new Vector2(row.Width, row.Height));
            if (ImGui.IsItemHovered())
                ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);

            float switchX = row.Min.X + row.Width - FbSwitchW;
            if (tag.Length > 0)
                using (UiHelpFont.Push())
                {
                    Vector2 ts = ImGui.CalcTextSize(tag);
                    dl.AddText(new Vector2(switchX - 12f - ts.X, row.CentreY - ts.Y * 0.5f),
                        ImGui.ColorConvertFloat4ToU32(AccentYellow), tag);
                }

            DrawFbSwitch(dl, new Vector2(switchX, row.CentreY - FbSwitchH * 0.5f), value, $"##setrow{label}");

            if (rowClicked)
            {
                set(!value);
                config.Save();
            }

            EndSettingsRow(row, last);
        }


        /// <summary>A settings row's height and the gap between its control and its words - 8px of
        /// padding either side of a 20px switch, and 11px across, from the mockup.</summary>
        private const float SettingRowHeight = 48f;


        /// <summary>
        /// A number as an iOS row: the name and its info button on the left, and on the right the
        /// value beside a stepper - a small grey pill split into minus and plus. The value is typed
        /// by double-clicking it, as it always could be; the stepper nudges it by <paramref name="step"/>.
        /// </summary>
        private bool DrawStepperRow(string label, ref int value, int min, int max, int step,
            string suffix, string? zeroLabel, string help, bool last = false)
        {
            const float pillW = 84f, pillH = 28f, valueW = 86f;
            var row = BeginSettingsRow(label, help, pillW + valueW + 8f);
            var dl = ImGui.GetWindowDrawList();
            bool changed = false;

            // The stepper: a grey pill split into minus and plus.
            var pMin = new Vector2(row.Min.X + row.Width - pillW, row.CentreY - pillH * 0.5f);
            dl.AddRectFilled(pMin, pMin + new Vector2(pillW, pillH), ImGui.ColorConvertFloat4ToU32(new Vector4(1, 1, 1, 0.1f)), 9f);
            dl.AddRectFilled(new Vector2(pMin.X + pillW * 0.5f - 0.5f, pMin.Y + 6f), new Vector2(pMin.X + pillW * 0.5f + 0.5f, pMin.Y + pillH - 6f),
                ImGui.ColorConvertFloat4ToU32(new Vector4(1, 1, 1, 0.15f)));
            for (int i = 0; i < 2; i++)
            {
                bool minus = i == 0;
                var sMin = new Vector2(pMin.X + pillW * 0.5f * i, pMin.Y);
                var sSize = new Vector2(pillW * 0.5f, pillH);
                bool enabled = minus ? value > min : value < max;
                ImGui.SetCursorScreenPos(sMin);
                bool clicked = ImGui.InvisibleButton($"##step{label}{i}", sSize) && enabled;
                bool hot = ImGui.IsItemHovered() && enabled;
                if (hot)
                {
                    ImGui.SetMouseCursor(ImGuiMouseCursor.Hand);
                    dl.AddRectFilled(sMin, sMin + sSize, ImGui.ColorConvertFloat4ToU32(new Vector4(1, 1, 1, 0.08f)), 9f,
                        minus ? ImDrawFlags.RoundCornersLeft : ImDrawFlags.RoundCornersRight);
                }
                // Drawn strokes, sharp at any size.
                var c = sMin + sSize * 0.5f;
                uint ink = ImGui.ColorConvertFloat4ToU32(enabled ? new Vector4(1, 1, 1, 1) : FbSlate500);
                dl.AddLine(c - new Vector2(5f, 0f), c + new Vector2(5f, 0f), ink, 1.6f);
                if (!minus)
                    dl.AddLine(c - new Vector2(0f, 5f), c + new Vector2(0f, 5f), ink, 1.6f);
                if (clicked)
                {
                    value = Math.Clamp(minus ? value - step : value + step, min, max);
                    changed = true;
                }
            }

            // The value, just left of the stepper; double-click to type it.
            string id = $"step{label}";
            var vMin = new Vector2(pMin.X - 8f - valueW, row.CentreY - pillH * 0.5f);
            if (chipEditingId == id)
            {
                changed |= DrawEditableNumberChip(id, ref value, suffix, zeroLabel, min, max, vMin,
                    new Vector2(valueW, pillH), "Type a number, then Enter.");
            }
            else
            {
                ImGui.SetCursorScreenPos(vMin);
                ImGui.InvisibleButton($"##stepvalue{label}", new Vector2(valueW, pillH));
                bool vHot = ImGui.IsItemHovered();
                if (vHot)
                {
                    PaddedTooltip("Double-click to type a number.");
                    if (ImGui.IsMouseDoubleClicked(ImGuiMouseButton.Left))
                    {
                        chipEditingId = id;
                        chipEditValue = value;
                        chipEditFocusPending = true;
                    }
                }
                string shown = value <= 0 && zeroLabel != null ? zeroLabel : $"{value} {suffix}";
                using (UiBodyFont.Push())
                {
                    Vector2 ts = ImGui.CalcTextSize(shown);
                    dl.AddText(new Vector2(vMin.X + valueW - ts.X, row.CentreY - ts.Y * 0.5f),
                        ImGui.ColorConvertFloat4ToU32(vHot ? new Vector4(1, 1, 1, 1) : FbSlate400), shown);
                }
            }

            EndSettingsRow(row, last);
            return changed;
        }

        /// <summary>
        /// How wide a row inside a settings card is.
        ///
        /// THE RIGHT EDGE IS THE CARD'S, and the width is whatever is left between the cursor and
        /// it. Taking the card's width and backing off two paddings assumes the row starts exactly
        /// one padding in, which it did not: the sections called ImGui.Indent(SectionInset) with
        /// SectionInset at zero, and ImGui reads a zero there as "use IndentSpacing" - twenty-one
        /// pixels of it. So every row began 21px right of where the arithmetic thought and ended
        /// 21px past the card, which is the line hanging out of the box.
        ///
        /// Measuring back from the card cannot drift like that, whatever any caller indents by.
        /// </summary>
        private float SettingsContentWidth()
            => settingsCardMin.X + settingsCardWidth - CardPadding - ImGui.GetCursorScreenPos().X;

        /// <summary>
        /// A dropdown with its label above it and its explanation below, matching the toggle rows.
        ///
        /// The label sits above the control rather than beside it: ImGui puts a combo's label on the
        /// right, which would leave it dangling off the end of a full-width dropdown.
        /// </summary>
        private void DrawChoiceSetting(string label, string[] options, Func<int> get, Action<int> set,
            string explanation, bool last = false)
        {
            int value = Math.Clamp(get(), 0, options.Length - 1);
            if (DrawDropdownRow(label, options, ref value, explanation, last))
            {
                set(value);
                config.Save();
            }
        }

        // ── Appearance ────────────────────────────────────────────

        // DrawAccentSwatches used to live here. It is in PluginUI.Theme.cs now: the accent is a
        // theme setting, not a rating one, and the onboarding - which is compiled into every build
        // - needs the same control. See the note on it there.

        // The "Clear local data" button used to live here, and it was the worst hole in the
        // whole rating system.
        //
        // It forgot your local history AND called DELETE /me/ledger, which erased your cooldown
        // rows on the server. The cooldown is what stops you rating the same person twice, and the
        // repeat-vote discount is computed from the vote_count on those very rows - so clearing
        // them did not just let you vote again, it made every repeat count at FULL weight. Vote,
        // click, vote, click. No script, no Tor, no skill: a supported button in the settings that
        // handed anybody an unlimited supply of full-weight votes against one person.
        //
        // The endpoint is gone too. A button removed from one build is still an endpoint anybody
        // can call, and it took a claimed name - so it could be used on somebody else's ledger.

    }
}
#endif
