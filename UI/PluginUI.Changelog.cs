using System;
using System.Collections.Generic;
using System.Numerics;
using Dalamud.Bindings.ImGui;

namespace PfPresets
{
    /// <summary>
    /// What changed, version by version.
    ///
    /// One short line per change, in the plainest words that are still true. Nobody opens a
    /// changelog to read: they skim it once after an update to find out what moved. Paragraphs
    /// explaining why a change was made get skipped along with everything around them, so the
    /// reasoning stays in the code where it belongs and this file gets the outcome only.
    ///
    /// Two rules for what goes in:
    /// - only what a user can see. No refactors, no internals.
    /// - only what a user could have run into. A bug introduced and fixed between releases never
    ///   existed as far as anyone outside this repository is concerned, and listing it invents a
    ///   problem people then go looking for.
    ///
    /// Newest first, and the newest one starts open - it is the only entry most people will read.
    /// </summary>
    public partial class PluginUI
    {
        private sealed record ChangeEntry(string Version, string Date, string[] Changes);

        private static readonly ChangeEntry[] Changelog =
        {
            new("5.0.2", "January 2027", new[]
            {
                "The setup has a Skip button. Skip leaves only presets on, and everything else is turned off.",
                "The setup says what a grade is: another way to say your casting uptime, and nothing else.",
                "The Archon step says what Archon is for, and shows a check mark for each part that is done.",
                "Buttons no longer move towards the pointer.",
            }),

            new("5.0.1", "December 2026", new[]
            {
                "The setup opens once more for everybody and shows what is new. It waits until you are out of a duty.",
                "Battle History is on. It lists every raid you do, with each pull, a grade for it and what went wrong. You can turn it off in Settings.",
                "Pick your damage meter: NativeMeter only, ACT as you use it now, or both.",
                "Upload to FFLogs from Battle History. PF Analysis installs Archon for you and you log in once.",
                "Extreme Clipping makes weaving easier. The setup turns it on, or asks first if you have NoClippy or XivAlexander.",
                "Holmgang on yourself is in the setup, with two videos. Accept or decline it there.",
                "Open a fight on somebody's profile and you see their whole raid team.",
                "Ultimates have boss pictures like Savage does.",
                "If an upload fails, the message says what went wrong.",
                "Fixed: Reapers were told that Death's Design was never up in fights read from FFLogs.",
            }),

            new("5.0.0", "December 2026", new[]
            {
                "The window follows the size set in Dalamud, and text is easier to read.",
                "Profiles and the Clears page are tidied up. People who clear together share one post and one notification.",
                "Feedback has moved to Settings, About.",
                "Fixed on Linux: with the launcher closed, links did nothing.",
                "Small fixes when the plugin unloads or updates.",
            }),

            new("4.2.3", "December 2026", new[]
            {
                "New for Warriors: Settings, Combat, Always use Holmgang on yourself. It works with no enemy in range and doesn't end when an enemy dies. Off until you turn it on.",
            }),

            new("4.2.1", "December 2026", new[]
            {
                "Fixed: if opting back in was refused, other characters on the same install could be opted out the next time they logged in.",
                "Clears lit up on the feed no longer tint the fight's picture.",
            }),

            new("4.2.0", "December 2026", new[]
            {
                "Missed clears arrive as one notification. Log in after a busy evening, or come out of a duty or a fight, and everything that was waiting is one line saying how many - instead of a banner per clear.",
                "Click it and the feed opens with every one of those clears lit up. Settings has a second Preview button for it.",
                "Clears you missed while logged out are no longer skipped when another clear is announced the moment you log in.",
                "One setting decides whether you take part. Anonymous usage stats on Full is taking part; Basic or Off is opted out, and it takes effect straight away. The separate \"Take part in the community\" switch is gone, and setting it back to Full opts you back in. Below Full, every character you log in on is opted out.",
                "The three Party Finder settings left over from the retired board are gone: sharing who is in your listing, collecting Party Finder data all night, and coordinated joining.",
                "Auto-adjust locked slots keeps track of which jobs people joined on again. It had stopped when the board retired.",
                "The plugin does less work each frame while you play.",
            }),

            new("4.1.0", "November 2026", new[]
            {
                "Japan's data centres are one Party Finder, so the board became one JP pool.",
                "The Party Finder board, its Join and Apply buttons and coordinated joining ended on 10 November 2026, when patch 7.58 gave every region one Party Finder of its own. Presets, party progression, lookups and clears are unchanged.",
            }),

            new("4.0.2", "September 2026", new[]
            {
                "PF Analysis no longer opens the Party Finder on its own while you play. It reads it after an hour away, when you press Refresh on your own data centre, or when you open it yourself.",
                "Alliance raids are no longer opened in the background, which ends the \"Could not retrieve party recruitment information\" messages.",
                "New setting: Collect Party Finder data all night. It is off for everyone after this update; turn it back on under Settings, Party Finder.",
                "The refresh button just says Refresh.",
                "Fixed an error that could stop Party Finder reads.",
            }),

            new("4.0.1", "September 2026", new[]
            {
                "Alliance raids fill in by themselves. Any plugin user on a data centre now reads its alliance listings in full whenever they are idle for a moment, so every party's seats and who is in them show up for everybody - not only after a full Party Finder read.",
                "Only real listings are on the board. A party is shown once its actual listing - the recruiter's own comment and seats - has been read; plugin users' names appear on it when they are in it, and party members now share the listing they joined through.",
                "Locked content reads as Locked Duty, sorts to the bottom and cannot be joined - FATE listings included, which check the zone's aetherytes.",
                "Join as a party leader and bring your party: every member's job and level is checked against the listing first.",
                "Send a tell to any recruiter from their card or the watch window. The watch window also shows the listing's comment and its count on the top line.",
                "Taken seats come first and open seats are dimmer, and a beginners-welcome listing shows the game's sprout.",
            }),

            new("4.0.0", "September 2026", new[]
            {
                "Ratings are retired. Nobody can vote on anybody, scores are no longer shown anywhere, and the window after a duty is gone. The Players tab keeps search, profiles, clears and everyone you have met.",
                "A new Party Finder tab: every recruitment listing on a data centre you choose, in cards or a compact list, with search, paging, and a watch that floats any listing into its own window.",
                "Join any party on your own data centre straight from the board. It opens the listing and checks it as it stands this second - seats, your job, one player per job, item level, completion requirement, level and unlock - and says why in a sentence if it can't let you in.",
                "Alliance raids get a Join for each party separately, and private listings are marked with a lock and ask for their password.",
                "Plugin parties also take applications from other data centres: press Apply, stay free until the listing is full, then accept and PF Analysis travels to the host's data centre and joins you in. Or press Join party now to go straight in without waiting.",
                "Your own listing reaches the board the moment you post it, rather than the next time somebody happens to browse that data centre.",
                "Refresh on your own data centre reads the Party Finder there and then, every page, so the board matches the game exactly instead of whatever it was a minute ago.",
                "The plugin reads the Party Finder itself while you are away from the machine, so a data centre nobody is browsing still fills up.",
                "Auto Refresh now runs off your listing's own clock instead of a timer of its own. The footer says whether it is checking, refreshing, or holding a refresh up and why. The setting is Refresh at N min left, and every refresh is checked 30 seconds later and tried again if it did not take.",
                "A new look throughout, settings included: line icons, iOS rows, switches, steppers and dropdowns, and a sidebar instead of a list of settings pages.",
                "A Feedback tab for bug reports, feature requests and questions, which reaches the author without the Discord address ever being in the plugin.",
                "Clears are announced to everybody in the same second instead of up to two minutes apart.",
                "Progress is shown in a pill, and a reading from over a day ago says so rather than passing for current.",
                "While a listing is up your party list shows every seat, including the empty ones and the ones you omitted.",
                "Dancing Mad party members show which mechanic their progress most likely means, with a switch under the list.",
                "Fixed a listing losing its healer and gaining a fifth DPS, a full party staying on the board as 8/8, stepping away from the keyboard looking like you had stopped recruiting, a page-forward arrow that stopped working on page two, a clear banner that drew over other windows but was behind them for clicks, a search box whose cross could not be pressed, and a settings button that did nothing.",
            }),

            new("3.5.1.1", "August 2026", new[]
            {
                "Everyone's vote on you counts once. Rating the same person again used to stack another vote on top of the last one, so a group who play together every week piled up hundreds between them - a score of +300 could be eight people rather than three hundred.",
                "Your vote is now a position, like a link aggregator: upvote somebody and you have upvoted them, however many times you press it.",
                "You can change your mind whenever you like. Downvoting someone you upvoted moves your one vote across instead of adding to it, and there is no day to wait out first - what counts is the last thing you said.",
                "Every vote is worth the same. An upvote is +1 and a downvote is -1, from anybody: no more half a vote for a friend or a quarter for a new account. A vote from an account that has not earned its place yet simply doesn't count, which is what keeps fake ones out.",
                "Existing scores were rebuilt to match. Almost nobody's percentage moved - the totals came down because the duplicates went, not because opinions changed.",
                "Clears loads sixteen at a time and fetches the next sixteen as you scroll, instead of numbered pages. It also remembers where you were when you come back to the tab.",
                "Clears arriving while you are reading no longer shove the list around. A button floats at the top of it instead, and pressing it takes you to the newest.",
                "Clears has two tabs: Broadcast, the feed of everybody's clears as before, and My clears, every clear of your own that has gone up on it. My clears appears with your first clear.",
                "Removed the divider above \"Recent clears\".",
            }),

            new("3.5.1", "August 2026", new[]
            {
                "Looking at a listing? The panel beside it now shows who is already in that party. One person in it running the plugin is enough for everybody looking to see the rest.",
                "That means you show up in listings you sit in, too - your party is published while it's listed, and only while it's listed. Turn it off under Settings \u2192 PF Radar.",
                "Recruiting on your own now lists you, with your progression and a way to fetch it, instead of showing nothing until somebody joins.",
                "Progression stopped vanishing. Prog points would fall back to \"Fetch\" while the server had the answer all along, usually with a listing open next to your party list.",
                "\"Update progress\" no longer eats a press. If it can't go through right now, it says so.",
                "Omit works after somebody leaves. Omitted slots used to come back and start recruiting for the roles you had struck off.",
                "Omitted slots are also posted where the game puts them - at the end - so the roles you kept keep their order.",
            }),

            new("3.4.5", "August 2026", new[]
            {
                "New clears to see? The Achievements tab now wears a badge telling you how many people have posted since you last looked.",
                "The badge shows even when the window is rolled up, so you won't miss it while you're busy.",
                "The Vote tab gets one too, so you know when there's a new poll waiting for your say.",
                "Filled your party? The fight you recruited for stays on screen now, so you can see how everyone's doing while you get ready.",
                "Want to know where the plugin is heading? There's a \"Read the update\" button in About now.",
            }),

            new("3.4.4", "August 2026", new[]
            {
                "Security and performance improvements on the server side. Nothing to do at your end.",
            }),

            new("3.4.3", "August 2026", new[]
            {
                "New Vote tab. There is a poll running on the future of the plugin, and the option with the most votes will be implemented in the next update. You can share it with a link so other people can vote too.",
                "I have written a post about where the plugin is going and the thinking behind it. Please read it at pfa.marobotic.dev/blog before you vote.",
                "The vote reminder appears once, never again after you have voted, and has a \"Don't ask again\" button that stops it for good.",
            }),

            new("3.4.2", "August 2026", new[]
            {
                "New Achievements tab. Share your Ultimate clears and your savage tier clear on the achievement feed, and heart everybody else's.",
                "You can now opt out: turn off the ratings system in Settings, or visit pfa.marobotic.dev/optout. Opting out hides you completely, and opting back in restores everything.",
            }),

            new("3.4.0", "August 2026", new[]
            {
                "Profile cards now show clears: every Ultimate, the current savage tier, and every Extreme and Unreal of the expansion, with the best parse on each.",
                "Only clears are shown: a section appears once that player has cleared something in it, and lists what they've cleared. The count beside the heading says how many of the section there are.",
                "The button at the bottom of a card fetches those clears from Tomestone and FFLogs. Once anyone fetches a player everybody sees the same answer, and any player can be read again an hour later.",
                "A clear counts whether it was logged or not - an achievement on the Lodestone proves it as well as a kill on FFLogs does - so people who never upload logs no longer read as having cleared nothing.",
                "FFLogs, Tomestone and the Lodestone are now icons in the card's top corner rather than three buttons across it, which is where the clears went.",
                "Reporting a player has moved off the profile card. It's on the right-click menu in the party list, with the other things you do about somebody.",
            }),

            new("3.3.6", "August 2026", new[]
            {
                "A listing you're viewing now shows the leader's community score beside their name, so you see it before joining rather than after. Turn it off under Settings → Party Finder.",
                "Blacklisting from the player menu has been removed. The game only lets a plugin blacklist someone in narrow circumstances, and the result was an option that often couldn't do what it offered - blacklisting is better done from the game's own Contact List or blacklist window, where it always works.",
                "Profile cards lead with the job icon beside the name, at the name's own size, and the line below is left to the world, level and job.",
                "Recent players shows the community score on its own. Your own vote sat beside it as a second arrow in the same green, so a player you had rated appeared to have two; it now reads in the score's tooltip.",
                "Auto-translate phrases in a listing's comment now read as the phrase, in the game's green and red brackets, instead of as blank space or stray characters.",
                "A preset saved from a listing that used auto-translate posts that phrase back exactly as it was, rather than replacing it with ordinary text.",
                "The comment counter now counts bytes, which is what the game's limit actually measures: symbols and auto-translate cost three bytes each, so a comment can be full well before it looks it.",
            }),

            new("3.3.5", "August 2026", new[]
            {
                "Buttons anchored to game windows (PF Analysis, Save as Preset) now position correctly on multi-monitor and windowed setups.",
                "The listing watcher now probes once instead of repeating when no listing exists, keeping chat clean.",
                "Update Progress shows cooldown status (\"Updated · 12m\") with a tooltip when members are within the refresh window.",
            }),

            new("3.3.4", "August 2026", new[]
            {
                "A party member with no Tomestone record now reads \"Not listed yet\", instead of a Fetch button that never turns anything up.",
                "The button beside Recruit Members now reads \"PF Analysis\".",
            }),

            new("3.3.3", "August 2026", new[]
            {
                "Right-click anyone in your party for a menu: profile, report, kick, blacklist.",
                "Blacklist now works outside duties too. It uses the game's own blacklist.",
                "The button by Recruit Members now says \"PF Analysis\", and hides while the plugin is open.",
                "Settings: switches for that button and for the Save as Preset button.",
                "Clear and prog no longer trail a party around after recruiting. They stay while the party is full, queued for that duty, or in it.",
                "Solo in a duty, the window now names it and offers Leave duty instead of showing nothing.",
                "Leading a cross-world party, Leave Party now says Disband Party - because that is what it does.",
                "Auto-adjust now asks for one pure healer and one barrier healer, not two of the same.",
                "Recent players keeps everyone you meet, not just the people you rated.",
                "Search covers all of them, with job icons.",
                "Ratings and jobs show the moment you open someone.",
                "Parse percentages come from the current expansion's page, so old clears read correctly.",
                "A clear with no parse shows as a clear, not as a zero.",
            }),

            new("3.3.2", "August 2026", new[]
            {
                "Anonymous usage stats is now Full, Basic or Off. Off sends nothing.",
                "Still counts only - no names, no duties, nothing you type.",
            }),

            new("3.2.3", "July 2026", new[]
            {
                "The party card always shows everyone's name.",
                "Joining someone else's Party Finder shows what they are recruiting for, across worlds too.",
                "Opening a profile re-reads their rating, so other people's votes show up.",
                "Update player progress queues up instead of failing when it is busy.",
                "Someone you looked up is checked again later, instead of never.",
            }),

            new("3.2.2", "July 2026", new[]
            {
                "Progress stays put when the party fills or goes quiet.",
                "PvP duties bring up the rating prompt when they finish.",
            }),

            new("3.2.1", "July 2026", new[]
            {
                "Downvotes were being rejected. Fixed.",
                "Community ratings are on by default.",
            }),

            new("3.2.0", "July 2026", new[]
            {
                "Community ratings. Rate the people you finish duties with, and look up anyone by name and world.",
                "A prompt after a duty offers to rate the group. It asks once.",
                "Player profiles: rating, job, and the duties you have run together.",
                "Party progression on savage, ultimate, extreme, criterion and current raids.",
                "Recent players, with links to FFLogs, Tomestone and the Lodestone.",
                "Report a player, anonymously if you want.",
                "Ratings can be switched off entirely in Settings. Presets are unaffected.",
                "This changelog.",
            }),

            new("3.0.0", "July 2026", new[]
            {
                "Rebuilt window: presets and settings as tabs rather than separate windows.",
                "Presets can be shared as codes and imported from them.",
                "Auto-refresh keeps a Party Finder listing alive without retyping it.",
                "Locked job slots adjust themselves while recruiting.",
            }),
        };

        private int changelogOpen;
        private bool isChangelogVisible;

        /// <summary>
        /// Its own window, opened from Settings.
        ///
        /// Not a tab: a changelog is read once after an update and then not again for weeks, and a
        /// permanent seat in the strip alongside the things people use every session overstates
        /// how often it matters.
        /// </summary>
        private void DrawChangelogSheet()
        {
            if (!isChangelogVisible)
            {
                CloseSheet();
                return;
            }

            if (!BeginSheet("Changelog", "What's new", 620f))
                return;

            try
            {
                if (BeginSheetBody(0f))
                {
                    try
                    {
                        for (int i = 0; i < Changelog.Length; i++)
                            DrawChangelogVersion(Changelog[i], i);

                        ImGui.Dummy(new Vector2(0, 8));
                    }
                    finally
                    {
                        EndSheetBody();
                    }
                }
                else
                {
                    EndSheetBody();
                }
            }
            finally
            {
                EndSheet();
            }
        }

        private void DrawChangelogVersion(ChangeEntry entry, int index)
        {
            bool open = changelogOpen == index;

            // The whole header is the control, not a chevron beside it. A row that looks like a
            // heading but only responds on one glyph is a row people click twice.
            float width = ImGui.GetContentRegionAvail().X - 8f;
            Vector2 at = ImGui.GetCursorScreenPos();
            const float headerH = 30f;

            ImGui.PushStyleColor(ImGuiCol.Button, open ? BgCardExpanded : BgCard);
            ImGui.PushStyleColor(ImGuiCol.ButtonHovered, BorderHover);
            ImGui.PushStyleColor(ImGuiCol.ButtonActive, BorderHover);
            ImGui.PushStyleVar(ImGuiStyleVar.FrameRounding, Radius.Control);

            if (ImGui.Button($"##ver{entry.Version}", new Vector2(width, headerH)))
                changelogOpen = open ? -1 : index;

            ImGui.PopStyleVar();
            ImGui.PopStyleColor(3);

            var dl = ImGui.GetWindowDrawList();

            DrawGlyphCentered(
                open ? Dalamud.Interface.FontAwesomeIcon.ChevronDown
                     : Dalamud.Interface.FontAwesomeIcon.ChevronRight,
                new Vector2(at.X + 6f, at.Y),
                new Vector2(at.X + 6f + 22f, at.Y + headerH),
                TextMuted);

            float textY = at.Y + ((headerH - ImGui.GetTextLineHeight()) * 0.5f);
            dl.AddText(new Vector2(at.X + 32f, textY),
                ImGui.ColorConvertFloat4ToU32(open ? TextPrimary : TextSecondary), entry.Version);

            float dateW = ImGui.CalcTextSize(entry.Date).X;
            dl.AddText(new Vector2(at.X + width - dateW - 12f, textY),
                ImGui.ColorConvertFloat4ToU32(TextMuted), entry.Date);

            if (!open)
            {
                ImGui.Dummy(new Vector2(0, 4));
                return;
            }

            ImGui.Dummy(new Vector2(0, 6));
            ImGui.Indent(14);
            ImGui.PushTextWrapPos(ImGui.GetContentRegionMax().X - 10);

            foreach (string change in entry.Changes)
            {
                ImGui.TextColored(AccentBlue, "•");
                ImGui.SameLine(0, 8);
                ImGui.TextColored(TextSecondary, change);
                ImGui.Dummy(new Vector2(0, 3));
            }

            ImGui.PopTextWrapPos();
            ImGui.Unindent(14);
            ImGui.Dummy(new Vector2(0, 10));
        }
    }
}
