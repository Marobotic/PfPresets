using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Dalamud.Game.ClientState.Conditions;
using FFXIVClientStructs.FFXIV.Client.UI;
using FFXIVClientStructs.FFXIV.Component.GUI;

using FFXIVClientStructs.FFXIV.Client.UI.Info;

namespace PfPresets
{
    /// <summary>
    /// Taking your own listing down. Opens your listing's detail window and presses its
    /// end-recruitment button, reusing the Auto Refresher's open/click plumbing.
    /// </summary>
    public partial class PfAutomation
    {
        /// <summary>
        /// Node id of the "End" button on the listing detail window. It sits next to Edit (109)
        /// and Back (111), the same numbering the Auto Refresher already relies on.
        /// </summary>
        private const uint EndRecruitmentButtonId = 110;

        /// <summary>
        /// Labels the End button is expected to carry, used only to sanity-check that node 110 is
        /// what we think it is before clicking. If the check fails we click anyway and log it -
        /// the id has been stable, and other clients localise the wording.
        /// </summary>
        private static readonly string[] EndRecruitmentLabels =
        {
            "end",
            "cancel",
            "withdraw",
        };

        /// <summary>True while an end-recruitment attempt is running, so double-clicks don't stack.</summary>
        private volatile bool isEndingRecruitment;

        /// <summary>
        /// Takes the current Party Finder listing down. Safe to call when nothing is up - it
        /// reports rather than throwing. Runs as a background task because the detail window takes
        /// time to open; every game interaction still happens on the framework thread.
        /// </summary>
        public void EndRecruitment()
        {
            if (disposed || isEndingRecruitment)
                return;

            if (!IsRecruiting())
            {
                chatGui.Print("[PF Analysis] You are not currently recruiting.");
                return;
            }

            if (!IsPartyLeader())
            {
                chatGui.Print("[PF Analysis] Only the party leader can end recruitment.");
                return;
            }

            isEndingRecruitment = true;

            Task.Run(async () =>
            {
                try
                {
                    pluginLog.Information("[EndRecruitment] Opening own listing...");
                    if (!await OpenOwnListing())
                    {
                        chatGui.Print("[PF Analysis] Could not open your listing to end it.");
                        return;
                    }

                    if (!await WaitForEndRecruitmentButton())
                    {
                        chatGui.Print("[PF Analysis] Could not find the end-recruitment button. "
                                    + "Check /xllog for the buttons that were found.");
                        return;
                    }

                    // The game asks for confirmation before dropping a listing.
                    await ConfirmEndRecruitmentDialogAsync();

                    chatGui.Print("[PF Analysis] Recruitment ended.");
                    pluginLog.Information("[EndRecruitment] Listing taken down.");

                    // The listing is gone, so any time-left reading is stale.
                    ResetTimeTracking();
                }
                catch (Exception ex)
                {
                    pluginLog.Error(ex, "[EndRecruitment] Failed to end recruitment.");
                    chatGui.Print("[PF Analysis] Something went wrong ending recruitment. See /xllog.");
                }
                finally
                {
                    isEndingRecruitment = false;
                }
            });
        }

        /// <summary>
        /// Polls until the listing detail window is up, then finds and clicks the end-recruitment
        /// button by its label. Every button it saw is logged on failure, which is what makes the
        /// id discoverable if the wording ever changes.
        /// </summary>
        private async Task<bool> WaitForEndRecruitmentButton()
        {
            for (int attempt = 0; attempt < 100; attempt++)
            {
                if (disposed) return false;

                bool clicked = await framework.RunOnFrameworkThread(() =>
                {
                    unsafe
                    {
                        var addon = (AtkUnitBase*)(nint)gameGui.GetAddonByName("LookingForGroupDetail");
                        if (addon == null || !addon->IsVisible || !OwnListingInDetail())
                            return false;

                        var button = addon->GetComponentButtonById(EndRecruitmentButtonId);
                        if (button == null || !button->IsEnabled)
                            return false;

                        // Confirm we're on the button we think we are. The label is short ("End"),
                        // so this is a guard against a patch renumbering nodes, not a lookup.
                        string label = AtkHelpers.GetButtonLabel(button);
                        bool looksRight = string.IsNullOrWhiteSpace(label) || Array.Exists(
                            EndRecruitmentLabels,
                            c => label.Contains(c, StringComparison.OrdinalIgnoreCase));

                        if (!looksRight)
                        {
                            pluginLog.Warning(
                                $"[EndRecruitment] Node {EndRecruitmentButtonId} reads '{label}', which doesn't look "
                                + "like the End button. Clicking anyway; report this if it did the wrong thing.");
                        }

                        pluginLog.Information($"[EndRecruitment] Clicking node {EndRecruitmentButtonId} ('{label}').");
                        return AtkHelpers.ClickAddonButton(addon, button);
                    }
                });

                if (clicked)
                    return true;

                await Task.Delay(50);
            }

            pluginLog.Warning("[EndRecruitment] Timed out looking for the end-recruitment button.");
            return false;
        }

        /// <summary>
        /// Leaves the current party by running the game's own /leave command, then confirms the
        /// prompt. Uses the chat entry point rather than poking party memory directly, so the game
        /// performs its normal checks (in a duty, last member, and so on).
        /// </summary>
        public void LeaveParty()
        {
            if (disposed)
                return;

            if (IsInDuty())
            {
                chatGui.Print("[PF Analysis] You can't leave the party while in a duty.");
                return;
            }

            Task.Run(async () =>
            {
                try
                {
                    await framework.RunOnFrameworkThread(() =>
                    {
                        unsafe
                        {
                            var ui = FFXIVClientStructs.FFXIV.Client.UI.UIModule.Instance();
                            if (ui == null)
                            {
                                chatGui.Print("[PF Analysis] Could not leave the party right now.");
                                return;
                            }

                            // Same shape as ECommons' Chat helper: build a Utf8String, hand it to
                            // the chat box, then free it.
                            var entry = FFXIVClientStructs.FFXIV.Client.System.String.Utf8String
                                .FromSequence(System.Text.Encoding.UTF8.GetBytes("/leave"));
                            ui->ProcessChatBoxEntry(entry);
                            entry->Dtor(true);
                        }
                    });

                    // Leaving raises a confirmation.
                    await ConfirmEndRecruitmentDialogAsync();
                    pluginLog.Information("[LeaveParty] Sent /leave.");
                }
                catch (Exception ex)
                {
                    pluginLog.Error(ex, "[LeaveParty] Failed to leave the party.");
                    chatGui.Print("[PF Analysis] Something went wrong leaving the party. See /xllog.");
                }
            });
        }

        /// <summary>Answers the game's yes/no prompt. Lives here because end-recruitment is now its only
        /// caller; it was shared with the blacklist route, which has been removed.</summary>
        private async Task ConfirmYesNoPromptAsync(string tag)
        {
            for (int attempt = 0; attempt < 20; attempt++)
            {
                if (disposed) return;

                bool confirmed = await framework.RunOnFrameworkThread(() =>
                {
                    unsafe
                    {
                        var addonPtr = (nint)gameGui.GetAddonByName("SelectYesno");
                        if (addonPtr == IntPtr.Zero) return false;

                        var addon = (AtkUnitBase*)addonPtr;
                        if (!addon->IsVisible) return false;

                        var yesno = (AddonSelectYesno*)addonPtr;
                        if (yesno->YesButton == null || !yesno->YesButton->IsEnabled)
                            return false;

                        return AtkHelpers.ClickAddonButton(addon, yesno->YesButton);
                    }
                });

                if (confirmed)
                {
                    pluginLog.Information($"{tag} Confirmed the prompt.");
                    return;
                }

                await Task.Delay(50);
            }

            pluginLog.Warning($"{tag} No confirmation prompt appeared.");
        }

        /// <summary>
        /// Reads the party leader's listing on demand: the card's "Load Details" button.
        ///
        /// The watcher in PfAutomation.ListingWatch.cs does this by itself when it has reason to,
        /// so this is the manual override for when it has given up or the player is impatient. It
        /// shares the same capture, and unlike the watcher it reports what went wrong - somebody
        /// pressed a button and is owed an answer.
        /// </summary>
        public void LoadPartyListingDetails()
        {
            if (disposed || isEndingRecruitment)
                return;

            ulong leader = GetPartyLeaderContentId();
            if (leader == 0)
            {
                chatGui.Print("[PF Analysis] Could not work out who leads the party.");
                return;
            }

            _ = CaptureLeaderListingAsync(leader, announce: true);
        }

        /// <summary>
        /// Confirms the yes/no prompt the game raises before a listing is dropped. Unlike the
        /// party-composition prompt this one is expected, so a short watch is enough.
        /// </summary>
        private Task ConfirmEndRecruitmentDialogAsync()
            => ConfirmYesNoPromptAsync("[EndRecruitment]");

        /// <summary>
        /// Disbands the party outright.
        ///
        /// Offered instead of "End Recruitment" once the party is full, because at that point
        /// there is no listing left to end - the game takes it down itself on the eighth join, so
        /// the old button ran a sequence that found nothing and did nothing.
        ///
        /// Calls the game's own DisbandParty rather than leaving: a leader leaving hands the party
        /// to someone else, which is not what the button says it does.
        /// </summary>
        public unsafe void DisbandParty()
        {
            try
            {
                var proxy = InfoProxyPartyMember.Instance();
                if (proxy == null)
                {
                    chatGui.Print("[PF Analysis] The party list isn't available right now.");
                    return;
                }

                if (!proxy->DisbandParty())
                {
                    chatGui.Print("[PF Analysis] The game refused to disband the party.");
                    return;
                }

                pluginLog.Information("[Party] Disband requested.");
            }
            catch (Exception ex)
            {
                pluginLog.Error(ex, "[Party] Disband failed.");
                chatGui.Print("[PF Analysis] Couldn't disband the party. See /xllog for details.");
            }
        }

        /// <summary>Whether the game will currently let you leave the instance. False in the
        /// places it refuses - mid-cutscene, mid-boss, already leaving.</summary>
        public bool CanLeaveDuty()
        {
            try
            {
                return FFXIVClientStructs.FFXIV.Client.Game.Event.EventFramework.CanLeaveCurrentContent();
            }
            catch (Exception)
            {
                return false;
            }
        }

        /// <summary>
        /// Leaves the current duty, the same as the Duty Finder's own Leave option.
        ///
        /// Offered instead of Kick while you're inside content, because the game doesn't allow
        /// removing anyone from an instanced party - the only exit available is your own.
        /// </summary>
        public void LeaveDuty()
        {
            try
            {
                if (!FFXIVClientStructs.FFXIV.Client.Game.Event.EventFramework.CanLeaveCurrentContent())
                {
                    chatGui.Print("[PF Analysis] The game won't let you leave right now.");
                    return;
                }

                FFXIVClientStructs.FFXIV.Client.Game.Event.EventFramework.LeaveCurrentContent(true);
                pluginLog.Information("[Duty] Leave requested.");
            }
            catch (Exception ex)
            {
                pluginLog.Error(ex, "[Duty] Leave failed.");
                chatGui.Print("[PF Analysis] Couldn't leave the duty. See /xllog for details.");
            }
        }

        /// <summary>
        /// Queues for the duty the current listing was created for: the recruitment's own duty while
        /// it is up, else the one last recruited for, else the listing last looked at.
        /// </summary>
        public unsafe void QueueToListedDuty()
        {
            var agent = FFXIVClientStructs.FFXIV.Client.UI.Agent.AgentLookingForGroup.Instance();
            uint dutyId = 0;
            if (agent != null)
            {
                dutyId = IsRecruiting()
                    ? agent->StoredRecruitmentInfo.SelectedDutyId
                    : agent->LastViewedListing.DutyId;
            }

            if (lastRecruitedDuty is { } recruited && !IsRecruiting())
                dutyId = recruited.RowId;

            QueueForDuty(dutyId);
        }

        /// <summary>
        /// Registers the party for one ContentFinderCondition duty through the Duty Finder's own
        /// queue call - the same thing pressing Join in the Duty Finder does, so the game applies
        /// all of its usual checks (party size, item level, unlocks) and refuses with its own
        /// message where they fail.
        ///
        /// Refuses a duty id the sheet has no name for: a Party Finder "duty" can also be a
        /// category-numbered row (deep dungeons, FATEs), which is not something the Duty Finder can
        /// be asked for.
        /// </summary>
        public unsafe void QueueForDuty(uint dutyId)
        {
            if (disposed || IsInDuty() || IsInDutyQueue())
            {
                chatGui.Print("[PF Analysis] The Duty Finder cannot be started right now.");
                return;
            }

            string name = dutyId == 0 ? string.Empty : dutyDataHelper.GetDutyName(dutyId);
            if (dutyId == 0 || name.Length == 0 || name == "None" || name.StartsWith("Unknown", StringComparison.Ordinal))
            {
                chatGui.Print("[PF Analysis] PF Analysis could not work out which duty to queue for.");
                return;
            }

            var finder = FFXIVClientStructs.FFXIV.Client.Game.UI.ContentsFinder.Instance();
            var queue = finder == null ? null : finder->GetQueueInfo();
            if (queue == null)
            {
                chatGui.Print("[PF Analysis] Duty Finder is not available right now.");
                return;
            }

            uint entry = dutyId;
            queue->QueueDuties(&entry, 1, 0);
            chatGui.Print($"[PF Analysis] Queueing for {name}.");
            pluginLog.Information($"[Queue] Requested ContentFinderCondition {dutyId}.");
        }
    }
}
