using System;
using System.Collections.Generic;
using System.Linq;
using System.Runtime.InteropServices;
using Dalamud.Game.ClientState.Conditions;
using Dalamud.Plugin.Services;
using FFXIVClientStructs.FFXIV.Client.Game.Group;
using FFXIVClientStructs.FFXIV.Client.UI;
using FFXIVClientStructs.FFXIV.Client.UI.Agent;
using FFXIVClientStructs.FFXIV.Client.UI.Info;
using FFXIVClientStructs.FFXIV.Component.GUI;

namespace PfPresets
{
    /// <summary>
    /// A party member as the game's party proxies report them. The home world is a World sheet
    /// row id, not a name - see <see cref="WorldHelper"/> for turning it into one.
    ///
    /// <paramref name="FcTag"/> is empty for cross-world party members: the cross-realm proxy
    /// doesn't carry it. That costs nothing, because Free Companies are world-locked and a
    /// cross-world member is on a different world by definition.
    ///
    /// <paramref name="AllianceIndex"/> is 0, 1 or 2 in an alliance raid and 0 otherwise. It comes
    /// from the cross-realm proxy's group array; GroupManager only exposes MainGroup, so a
    /// pre-formed same-world alliance reports everyone as group 0 and the UI falls back to one list.
    ///
    /// <paramref name="IsOffline"/> is only ever true for a same-world party. The cross-realm proxy
    /// carries no status field at all - see GetOtherPartyMemberDetails - so cross-world members
    /// always report as online whether they are or not.
    /// </summary>
    public readonly record struct PartyMemberInfo(
        ulong ContentId,
        uint JobId,
        string Name,
        uint HomeWorldId,
        string FcTag,
        int AllianceIndex,
        bool IsOffline)
    {
        /// <summary>
        /// Whether this "member" is a Duty Support / Trust NPC rather than a person.
        ///
        /// The party proxies list them alongside real members, but with no content id and no name -
        /// which is why they rendered as blank rows carrying the local player's world and a Report
        /// button pointed at nobody. Square Enix's own NPCs are not rateable, reportable, or worth
        /// remembering, so everything downstream needs to be able to tell them apart.
        ///
        /// Both halves matter: the content id is the reliable discriminator, and the blank name
        /// catches an entry that is unusable for our purposes either way.
        /// </summary>
        public bool IsSupportNpc => ContentId == 0 || string.IsNullOrWhiteSpace(Name);
    }

    /// <summary>
    /// Applies a saved preset to the Party Finder by populating the native
    /// AgentLookingForGroup memory and driving the Recruitment Criteria window.
    /// The auto-refresher half of this class lives in PfAutomation.Refresher.cs.
    /// </summary>
    public partial class PfAutomation : IDisposable
    {
        // ── Game memory layout ────────────────────────────────────
        // Fields not yet mapped by FFXIVClientStructs, as byte offsets from the
        // owning struct's start. Verified by diffing recruitment memory before/after
        // manual interactions; a game patch can move these.

        /// <summary>
        /// StoredRecruitmentInfo: which numbering SelectedDutyId is in. 2 for a
        /// ContentFinderCondition row - dungeons, raids, trials, the high-end duties - and 0 both
        /// for "any duty in the category" and for a category that numbers its own content, which so
        /// far means the deep dungeons. Without the 2 a CFC row falls back to "All" even though
        /// SelectedDutyId is set; with it, a number that is not a CFC row names nothing and the
        /// listing shows no duty at all.
        ///
        /// A ZERO ID MUST TAKE A ZERO BYTE. There is no ContentFinderCondition row 0, so a 2 beside
        /// a zero points the client at nothing and it faults populating the listing's detail. See
        /// DutyDataHelper.SpecificDutyFlag, which is the single place that decides this and carries
        /// the measurements.
        /// </summary>
        private const int OffsetSpecificDutyFlag = 0x12;

        /// <summary>StoredRecruitmentInfo: ulong[8], one accepted-job game mask per party slot.</summary>
        private const int OffsetSlotFlags = 0x1B0;

        /// <summary>StoredRecruitmentInfo: 192-byte UTF-8 comment buffer.</summary>
        private const int OffsetComment = 0x330;

        /// <summary>Maximum comment length in characters (the buffer keeps 1 byte for the terminator).</summary>
        public const int MaxCommentLength = 191;

        /// <summary>AgentLookingForGroup.SearchAreaTab value for the Data Centre tab, the only one
        /// recruitment can be set up from (1 = World, 2 = Private).</summary>
        private const byte SearchAreaTabDataCentre = 0;

        /// <summary>AddonLookingForGroupCondition: AtkComponentCheckBox*[4] for the J/E/D/F
        /// language checkboxes.</summary>
        private const int OffsetLanguageCheckboxes = 0x378;

        // ── Services ──────────────────────────────────────────────
        private readonly IGameGui gameGui;
        private readonly IPluginLog pluginLog;
        private readonly IChatGui chatGui;
        private readonly Configuration config;
        private readonly IClientState clientState;
        private readonly IPlayerState playerState;
        private readonly IFramework framework;
        private readonly DutyDataHelper dutyDataHelper;
        private readonly IObjectTable objectTable;
        private readonly ITargetManager targets;
        private readonly ICondition condition;
        private readonly IGameInteropProvider interop;

        /// <summary>Exposed for the UI (slot 1 shows the local player's current job).</summary>
        public IPlayerState PlayerState => playerState;

        // ── Automation state ──────────────────────────────────────
        private enum AutomationStep
        {
            Idle,
            ClosingAddon,
            OpeningLfg,
            OpeningAddon,
            WritingDutyCategory,
            DelayingAfterCategory,
            OpeningDutyDropdown,
            SelectingDuty,
            WritingDutyId,
            DelayingAfterDutyId,
            WritingRoles,
            DelayingAfterRoles,
            WritingEverythingElse,
            DelayingAfterSync,
            SubmittingAddon,
            ConfirmingComposition,
            Done,
        }

        private AutomationStep currentStep = AutomationStep.Idle;
        private bool waitingForAddon = false;
        private int submitRetryCount = 0;
        private int confirmAttempts = 0;
        private long delayExpirationTime = 0;

        // Retry counter for forcing the duty dropdown list to populate.
        private int dropdownPopulateRetryCount = 0;
        private const int MaxDropdownPopulateAttempts = 5;
        private const int MaxSubmitAttempts = 100;

        public PfPresetData? ActivePreset { get; private set; }
        public bool ShowChecklist { get; set; } = false;
        public string AutomationStatus { get; private set; } = "Idle";

        /// <summary>Progress of the apply-preset automation, 0..1, for the status window's bar.</summary>
        public float AutomationProgress
        {
            get
            {
                int max = (int)AutomationStep.Done;
                int cur = Math.Clamp((int)currentStep, 0, max);
                return max == 0 ? 0f : (float)cur / max;
            }
        }

        /// <summary>True once the automation has finished, whether it succeeded or failed.</summary>
        public bool IsAutomationDone => currentStep == AutomationStep.Done;

        /// <summary>True if the automation finished but could not create the listing.</summary>
        public bool IsAutomationFailed =>
            currentStep == AutomationStep.Done &&
            AutomationStatus.StartsWith("Recruitment Failed", StringComparison.Ordinal);

        /// <summary>Friendly, user-facing description of what the automation is doing now.</summary>
        public string AutomationStage => currentStep switch
        {
            AutomationStep.Idle => "Getting ready...",
            AutomationStep.ClosingAddon => "Closing the old Party Finder window...",
            AutomationStep.OpeningLfg or AutomationStep.OpeningAddon => "Opening Party Finder...",
            AutomationStep.WritingDutyCategory or AutomationStep.DelayingAfterCategory => "Choosing the duty category...",
            AutomationStep.OpeningDutyDropdown or AutomationStep.SelectingDuty
                or AutomationStep.WritingDutyId or AutomationStep.DelayingAfterDutyId => "Selecting your duty...",
            AutomationStep.WritingRoles or AutomationStep.DelayingAfterRoles => "Setting up roles...",
            AutomationStep.WritingEverythingElse or AutomationStep.DelayingAfterSync => "Applying your settings...",
            AutomationStep.SubmittingAddon or AutomationStep.ConfirmingComposition => "Posting your listing...",
            AutomationStep.Done => IsAutomationFailed ? "Something went wrong while posting." : "All set, PF is up!",
            _ => AutomationStatus,
        };

        // ── Auto-adjust slot cache ────────────────────────────────
        private List<(RoleType Role, uint? JobId, string Tooltip, JobCategory? Category)>? cachedAutoAdjustedSlots = null;
        private DateTime lastAutoAdjustUpdate = DateTime.MinValue;
        private static readonly TimeSpan AutoAdjustCacheDuration = TimeSpan.FromSeconds(1);

        public PfAutomation(
            IGameGui gameGui,
            IPluginLog pluginLog,
            IChatGui chatGui,
            Configuration config,
            IClientState clientState,
            IPlayerState playerState,
            IFramework framework,
            DutyDataHelper dutyDataHelper,
            IObjectTable objectTable,
            ITargetManager targets,
            ICondition condition,
            ISigScanner sigScanner,
            IGameInteropProvider interop)
        {
            this.gameGui = gameGui;
            this.pluginLog = pluginLog;
            this.chatGui = chatGui;
            this.config = config;
            this.clientState = clientState;
            this.playerState = playerState;
            this.framework = framework;
            this.dutyDataHelper = dutyDataHelper;
            this.objectTable = objectTable;
            this.targets = targets;
            this.condition = condition;
            this.interop = interop;

            openPartyFinder = ResolveOpenPartyFinder(sigScanner);
            ResolveListingRequests(sigScanner);
        }

        public void Dispose()
        {
            disposed = true;
            framework.Update -= OnFrameworkUpdate;
            receiveListingsHook?.Dispose();
        }

        // ══════════════════════════════════════════════════════════
        //  PRECONDITIONS
        // ══════════════════════════════════════════════════════════

        /// <summary>
        /// Whether this character may join somebody else's party right now, and why not - the same
        /// limits as applying a preset, turned round: not while recruiting, in a duty, in the Duty
        /// Finder queue, in combat, or already in a party.
        /// </summary>
        public bool CanJoinParty(out string reason)
        {
            reason = string.Empty;
            if (!clientState.IsLoggedIn)
                reason = "You are not logged in.";
            else if (RecruitingStatusSet() || IsRecruiting())
                reason = "You are recruiting on the Party Finder. End your listing to join another party.";
            else if (IsInDuty())
                reason = "You are in a duty.";
            else if (IsInDutyQueue())
                reason = "You are in the Duty Finder queue.";
            else if (IsInCombat())
                reason = "You are in combat.";
            // A party can join together, led by its leader - the game takes the whole group into the
            // listing when the seats fit all of them. A member who is not leading cannot.
            else if (GetOtherPartyMemberDetails().Count > 0 && !IsPartyLeader())
                reason = "Only your party's leader can join another party, and brings everyone with them.";
            else if (GetOtherPartyMemberDetails().Any(m => m.IsSupportNpc))
                reason = "Your party has support NPCs in it, which can't join a Party Finder listing.";
            return reason.Length == 0;
        }

        /// <summary>
        /// Everyone who would go into a listing with this character - themselves first - with the
        /// job and level each is on now. A party joins together when its leader joins, so every one
        /// of them has to meet the duty. Levels come from the game's own party data: the cross-world
        /// party's list for a cross-world party, the party group otherwise.
        /// </summary>
        public unsafe List<(string Name, uint JobId, int Level)> JoiningGroupMembers()
        {
            var (myJob, myLevel) = GetLocalJobAndLevel();
            var group = new List<(string, uint, int)> { ("You", myJob, myLevel) };

            var cross = InfoProxyCrossRealm.Instance();
            if (cross != null && cross->IsInCrossRealmParty)
            {
                for (int i = 0; i < cross->GroupCount; i++)
                {
                    var g = cross->CrossRealmGroups[i];
                    for (int c = 0; c < g.GroupMemberCount; c++)
                    {
                        var m = g.GroupMembers[c];
                        if (m.ContentId != 0 && m.ContentId != playerState.ContentId)
                            group.Add((m.NameString, m.ClassJobId, m.Level));
                    }
                }
                return group;
            }

            var gm = GroupManager.Instance();
            if (gm != null)
            {
                for (int i = 0; i < gm->MainGroup.MemberCount; i++)
                {
                    var m = gm->MainGroup.GetPartyMemberByIndex(i);
                    if (m == null || m->ContentId == 0 || m->ContentId == playerState.ContentId)
                        continue;
                    group.Add((m->NameString, m->ClassJob, m->Level));
                }
            }
            return group;
        }

        /// <summary>
        /// The jobs of everyone who would go into a listing with this character: their own, then
        /// each other player in the party. A party joins together when its leader joins.
        /// </summary>
        public List<uint> JoiningGroupJobs()
        {
            var jobs = new List<uint> { GetLocalJobAndLevel().JobId };
            foreach (var m in GetOtherPartyMemberDetails())
                if (!m.IsSupportNpc)
                    jobs.Add(m.JobId);
            return jobs;
        }

        public unsafe bool CanRecruit(out string reason)
        {
            reason = string.Empty;
            if (!clientState.IsLoggedIn)
            {
                reason = "You are not logged in.";
                return false;
            }

            // Check if player's online status is "Recruiting Party Members" (ID 26)
            if (RecruitingStatusSet())
            {
                reason = "You are already recruiting on the Party Finder.";
                return false;
            }

            // Inside a duty the Party Finder can't be set up at all, and while queued the game
            // drops your registration the moment a listing is posted - so neither is a state we
            // should let the user apply from.
            if (IsInDuty())
            {
                reason = "You are in a duty.";
                return false;
            }

            if (IsInDutyQueue())
            {
                reason = "You are in the Duty Finder queue.";
                return false;
            }

            // A full party (8/8) has no seat to recruit for - the Party Finder can't post a
            // listing with nothing to fill. Only alliance raids could, and those aren't supported.
            // Duty Support NPCs would pad this count, but they only exist inside a duty, which is
            // already excluded above, so seven others plus you is a real, full party.
            if (GetOtherPartyMemberDetails().Count >= 7)
            {
                reason = "Your party is already full.";
                return false;
            }

            var crossRealmProxy = InfoProxyCrossRealm.Instance();
            if (crossRealmProxy != null && crossRealmProxy->IsInCrossRealmParty)
            {
                if (!InfoProxyCrossRealm.IsLocalPlayerPartyLeader())
                {
                    reason = "You are in a cross-world party but you are not the leader.";
                    return false;
                }
            }
            else
            {
                // Use GroupManager (the live party data) rather than IPartyList so that:
                //  1. Leadership detection is always current - PartyLeaderIndex is read at
                //     the moment of the check, so a lead that was just passed to us is
                //     reflected immediately (no caching, no need to watch chat messages).
                //  2. It works regardless of which zone party members are in.
                // We compare the current leader's ContentId to our own instead of assuming
                // the local player sits at index 0 (which is not guaranteed).
                var groupManager = GroupManager.Instance();
                if (groupManager != null && groupManager->MainGroup.MemberCount > 0)
                {
                    var leader = groupManager->MainGroup.GetPartyMemberByIndex((int)groupManager->MainGroup.PartyLeaderIndex);
                    if (leader == null || leader->ContentId != playerState.ContentId)
                    {
                        reason = "You are in a party but you are not the leader.";
                        return false;
                    }
                }
            }

            return true;
        }

        /// <summary>
        /// Every party member except the local player, with their job and name. Reads the
        /// cross-world proxy when in a cross-world party, otherwise the social party list - which,
        /// unlike IPartyList, still reports jobs for members standing in a different zone.
        /// </summary>
        public List<(uint JobId, string Name)> GetOtherPartyMembers()
        {
            var details = GetOtherPartyMemberDetails();
            var members = new List<(uint JobId, string Name)>(details.Count);
            foreach (var m in details)
                members.Add((m.JobId, m.Name));
            return members;
        }

        /// <summary>
        /// The same party read as <see cref="GetOtherPartyMembers"/>, but carrying the home world
        /// and content id as well. The rating system addresses characters as "name@world", and
        /// names alone are ambiguous across worlds, so it needs the fuller picture.
        /// </summary>
        public unsafe List<PartyMemberInfo> GetOtherPartyMemberDetails()
        {
            var members = new List<PartyMemberInfo>();

            // The party proxies keep the last party's members for a beat after logout, and with no
            // local ContentId to filter against ("you" reads as 0) they'd even list yourself. This
            // is the one source feeding every party read - the rows, the Leave Party button, the
            // duty sampler - so a stale party anywhere traces back to here.
            if (!clientState.IsLoggedIn)
                return members;

            var crossRealmProxy = InfoProxyCrossRealm.Instance();
            if (crossRealmProxy != null && crossRealmProxy->IsInCrossRealmParty)
            {
                for (int i = 0; i < crossRealmProxy->GroupCount; i++)
                {
                    var group = crossRealmProxy->CrossRealmGroups[i];
                    for (int c = 0; c < group.GroupMemberCount; c++)
                    {
                        var member = group.GroupMembers[c];
                        if (member.ContentId != playerState.ContentId)
                        {
                            members.Add(new PartyMemberInfo(
                                member.ContentId,
                                member.ClassJobId,
                                member.NameString,
                                (uint)(ushort)member.HomeWorld,
                                string.Empty,
                                i,
                                // CrossRealmMember has no online-status field. Reporting everyone
                                // as online is the honest default: a wrong "disconnected" badge on
                                // someone who is fine is worse than no badge.
                                false));
                        }
                    }
                }
                return members;
            }

            var partyInfo = InfoProxyPartyMember.Instance();
            if (partyInfo != null)
            {
                uint count = partyInfo->GetEntryCount();
                for (uint i = 0; i < count; i++)
                {
                    var entry = partyInfo->GetEntry(i);
                    if (entry == null) continue;
                    if (entry->ContentId == playerState.ContentId) continue;
                    members.Add(new PartyMemberInfo(
                        entry->ContentId,
                        (uint)entry->Job,
                        entry->NameString,
                        entry->HomeWorld,
                        entry->FCTagString,
                        0,
                        IsOfflineStatus(entry->State)));
                }
            }
            return members;
        }

        /// <summary>
        /// Whether a party member's status means they aren't actually there.
        ///
        /// OnlineStatus is a flags enum, but Offline is 0 - so it can't be tested with a bitwise
        /// AND and has to be compared directly. Disconnected and OfflineExd are real bits.
        /// </summary>
        private static bool IsOfflineStatus(InfoProxyCommonList.CharacterData.OnlineStatus state)
        {
            const InfoProxyCommonList.CharacterData.OnlineStatus gone =
                InfoProxyCommonList.CharacterData.OnlineStatus.Disconnected
                | InfoProxyCommonList.CharacterData.OnlineStatus.OfflineExd;

            return state == InfoProxyCommonList.CharacterData.OnlineStatus.Offline
                || (state & gone) != 0;
        }

        /// <summary>True while the player is inside a duty. The game uses several "bound by duty"
        /// flags depending on the content type, so all of them are checked. PvP instances
        /// (Frontline, Crystalline Conflict) use a separate flag that is also checked here.</summary>
        public bool IsInDuty() =>
            condition[ConditionFlag.BoundByDuty] ||
            condition[ConditionFlag.BoundByDuty56] ||
            condition[ConditionFlag.BoundByDuty95] ||
            clientState.IsPvP;

        /// <summary>True while the player is in combat.</summary>
        public bool IsInCombat() => condition[ConditionFlag.InCombat];

        /// <summary>True while the player is registered in the Duty Finder queue, including the
        /// window where the duty has popped and is waiting to be accepted.</summary>
        public bool IsInDutyQueue() =>
            condition[ConditionFlag.InDutyQueue] ||
            condition[ConditionFlag.WaitingForDutyFinder];

        /// <summary>True when the local player leads the current party (or is solo). Unlike
        /// <see cref="CanRecruit"/> this makes no claim about whether a listing is already up, so
        /// it's usable while actively recruiting (e.g. the locked-slot auto-adjuster).</summary>
        public unsafe bool IsPartyLeader()
        {
            var crossRealmProxy = InfoProxyCrossRealm.Instance();
            if (crossRealmProxy != null && crossRealmProxy->IsInCrossRealmParty)
                return InfoProxyCrossRealm.IsLocalPlayerPartyLeader();

            var groupManager = GroupManager.Instance();
            if (groupManager != null && groupManager->MainGroup.MemberCount > 0)
            {
                var leader = groupManager->MainGroup.GetPartyMemberByIndex((int)groupManager->MainGroup.PartyLeaderIndex);
                return leader != null && leader->ContentId == playerState.ContentId;
            }

            return true; // solo: you are effectively the leader of your own listing
        }

        /// <summary>True when any current party member (including you) is on a non-combat job -
        /// crafter or gatherer. Applying a battle-duty listing with such a job in the party makes
        /// the game raise the "party composition" warning, so the UI flags it in advance.</summary>
        public unsafe bool PartyHasNonBattleJob()
        {
            if (IsNonBattleJob(GetLocalPlayerJobId()))
                return true;

            var crossRealmProxy = InfoProxyCrossRealm.Instance();
            if (crossRealmProxy != null && crossRealmProxy->IsInCrossRealmParty)
            {
                for (int i = 0; i < crossRealmProxy->GroupCount; i++)
                {
                    var group = crossRealmProxy->CrossRealmGroups[i];
                    for (int c = 0; c < group.GroupMemberCount; c++)
                        if (IsNonBattleJob(group.GroupMembers[c].ClassJobId))
                            return true;
                }
                return false;
            }

            var partyInfo = InfoProxyPartyMember.Instance();
            if (partyInfo != null)
            {
                uint count = partyInfo->GetEntryCount();
                for (uint i = 0; i < count; i++)
                {
                    var entry = partyInfo->GetEntry(i);
                    if (entry != null && IsNonBattleJob((uint)entry->Job))
                        return true;
                }
            }
            return false;
        }

        /// <summary>A ClassJob row id that is a real job but not a combat one (crafter/gatherer):
        /// it has no entry in <see cref="JobData"/>, which only lists Disciples of War/Magic.</summary>
        private static bool IsNonBattleJob(uint jobId) => jobId > 0 && JobData.FindById(jobId) == null;

        // ══════════════════════════════════════════════════════════
        //  APPLY PRESET
        // ══════════════════════════════════════════════════════════

        /// <summary>
        /// Applies the given preset by populating the Agent's StoredRecruitmentInfo,
        /// opening the PF Recruitment Criteria window, and clicking Recruit.
        /// </summary>
        public unsafe void ApplyPreset(PfPresetData preset)
        {
            try
            {
                if (!CanRecruit(out var reason))
                {
                    chatGui.Print($"[PF Analysis] Cannot apply preset: {reason}");
                    return;
                }

                // Checked here rather than only on the button, because /pfp apply comes in this way
                // too. The game refuses a listing for content the character cannot enter, so this
                // is a refusal that would happen anyway - the only question is whether it happens
                // now, with a sentence saying why, or three windows later with nothing.
                string? lockReason = dutyDataHelper.DescribePresetLock(preset);
                if (lockReason != null)
                {
                    chatGui.Print($"[PF Analysis] Cannot apply \"{preset.Name}\": {lockReason}.");
                    return;
                }

                var agent = AgentLookingForGroup.Instance();
                if (agent == null)
                {
                    pluginLog.Warning("AgentLookingForGroup not available.");
                    chatGui.Print("[PF Analysis] Could not access Party Finder. Make sure you are logged in.");
                    return;
                }

                config.MarkPresetUsed(preset.Id);
                ActivePreset = preset;
                submitRetryCount = 0;
                delayExpirationTime = 0;
                dropdownPopulateRetryCount = 0;

                // If the recruitment window is already open, close it first so the new
                // settings are applied to a freshly-opened window.
                var addon = GetVisibleConditionAddon();
                if (addon != null)
                {
                    pluginLog.Information("LookingForGroupCondition is already open. Closing it first to apply new settings.");
                    AutomationStatus = "Closing active PF window...";
                    currentStep = AutomationStep.ClosingAddon;
                    waitingForAddon = true;

                    if (addon->CancelButton != null)
                        AtkHelpers.ClickButton(&addon->AtkUnitBase, addon->CancelButton);

                    SubscribeFrameworkUpdate();
                    ShowChecklist = true;
                    chatGui.Print($"[PF Analysis] Applying preset: {preset.Name}...");
                    return;
                }

                WriteSettingsToMemory(preset);
                OpenAddonWindow();
                chatGui.Print($"[PF Analysis] Applying preset: {preset.Name}...");
            }
            catch (Exception ex)
            {
                pluginLog.Error(ex, "Failed to apply preset.");
                chatGui.Print("[PF Analysis] Error applying preset. Check the plugin log for details.");
            }
        }

        /// <summary>Cancels a running (or finished) automation and hides the status window.</summary>
        public void DismissChecklist()
        {
            ShowChecklist = false;
            ActivePreset = null;
            waitingForAddon = false;
            submitRetryCount = 0;
            currentStep = AutomationStep.Idle;
            AutomationStatus = "Idle";
            framework.Update -= OnFrameworkUpdate;
        }

        public void ClearAutoAdjustCache()
        {
            cachedAutoAdjustedSlots = null;
            lastAutoAdjustUpdate = DateTime.MinValue;
        }

        private void SubscribeFrameworkUpdate()
        {
            framework.Update -= OnFrameworkUpdate;
            framework.Update += OnFrameworkUpdate;
        }

        private unsafe void OpenAddonWindow()
        {
            if (ActivePreset == null) return;

            var agent = AgentLookingForGroup.Instance();
            if (agent == null) return;

            pluginLog.Information("Opening LFG window first natively via agent...");

            // Recruiting is only possible from the Data Centre tab. If the player last left the
            // Party Finder on World or Private, the Recruit button drives a different flow and
            // the setup sequence falls apart, so force the tab back before the window opens.
            EnsureDataCentreTab(agent);

            // If LookingForGroup is already open and visible we can skip agent->Show().
            var lfgAddon = GetVisibleAddon("LookingForGroup");
            if (lfgAddon != null)
            {
                pluginLog.Information("LookingForGroup is already visible. Transitioning to OpeningLfg step.");
                AutomationStatus = "Opening recruitment window...";
            }
            else
            {
                AutomationStatus = "Opening Party Finder...";
                agent->Show();
            }

            currentStep = AutomationStep.OpeningLfg;
            waitingForAddon = true;
            delayExpirationTime = Environment.TickCount64 + 500; // wait 500ms for UI to settle

            SubscribeFrameworkUpdate();
            ShowChecklist = true;
            if (lfgAddon != null)
                chatGui.Print($"[PF Analysis] Applying preset: {ActivePreset.Name}...");
        }

        // ══════════════════════════════════════════════════════════
        //  STATE MACHINE (runs on the framework thread)
        // ══════════════════════════════════════════════════════════

        private unsafe void OnFrameworkUpdate(IFramework _)
        {
            if (ActivePreset == null || !waitingForAddon) return;
            if (Environment.TickCount64 < delayExpirationTime) return; // Non-blocking wait

            switch (currentStep)
            {
                case AutomationStep.ClosingAddon: StepClosingAddon(); break;
                case AutomationStep.OpeningLfg: StepOpeningLfg(); break;
                case AutomationStep.OpeningAddon: StepOpeningAddon(); break;
                case AutomationStep.WritingDutyCategory: StepWritingDutyCategory(); break;
                case AutomationStep.DelayingAfterCategory: StepDelayingAfterCategory(); break;
                case AutomationStep.OpeningDutyDropdown: StepOpeningDutyDropdown(); break;
                case AutomationStep.SelectingDuty: StepSelectingDuty(); break;
                case AutomationStep.WritingDutyId: StepWritingDutyId(); break;
                case AutomationStep.DelayingAfterDutyId: StepDelay("Delay after duty ID complete. Transitioning to writing roles.", "Setting up roles...", AutomationStep.WritingRoles); break;
                case AutomationStep.WritingRoles: StepWritingRoles(); break;
                case AutomationStep.DelayingAfterRoles: StepDelay("Delay after roles complete. Transitioning to writing general settings.", "Syncing settings directly to UI...", AutomationStep.WritingEverythingElse); break;
                case AutomationStep.WritingEverythingElse: StepWritingEverythingElse(); break;
                case AutomationStep.DelayingAfterSync: StepDelay("Stabilization delay complete. Proceeding to submit.", null, AutomationStep.SubmittingAddon, 200); break;
                case AutomationStep.SubmittingAddon: StepSubmittingAddon(); break;
                case AutomationStep.ConfirmingComposition: StepConfirmingComposition(); break;
            }
        }

        /// <summary>Advances a pure delay step: logs, optionally updates the status text, and
        /// schedules the next step.</summary>
        private void StepDelay(string logMessage, string? status, AutomationStep next, int delayMs = 100)
        {
            pluginLog.Information(logMessage);
            if (status != null) AutomationStatus = status;
            currentStep = next;
            delayExpirationTime = Environment.TickCount64 + delayMs;
        }

        private unsafe void StepClosingAddon()
        {
            // Wait for the window to close fully.
            if ((nint)gameGui.GetAddonByName("LookingForGroupCondition") == IntPtr.Zero)
            {
                pluginLog.Information("Addon closed. Proceeding to open LFG / PF window.");
                OpenAddonWindow();
            }
        }

        private unsafe void StepOpeningLfg()
        {
            var lfgAddon = GetVisibleAddon("LookingForGroup");
            if (lfgAddon == null) return;

            var recruitBtn = lfgAddon->GetComponentButtonById(46);
            if (recruitBtn != null && recruitBtn->IsEnabled)
            {
                pluginLog.Information("LookingForGroup window is visible. Writing memory and clicking Recruit Members button.");
                // Re-assert the tab on the click frame: the window may already have been open on
                // World or Private, where the memory write in OpenAddonWindow lands before the
                // addon reads it.
                EnsureDataCentreTab(AgentLookingForGroup.Instance());
                WriteSettingsToMemory(ActivePreset!);
                AutomationStatus = "Opening recruitment window...";
                currentStep = AutomationStep.OpeningAddon;
                delayExpirationTime = Environment.TickCount64 + 500; // wait for recruitment window to open
                AtkHelpers.ClickButton(lfgAddon, recruitBtn);
            }
        }

        private unsafe void StepOpeningAddon()
        {
            if (GetVisibleConditionAddon() == null) return;

            pluginLog.Information("LookingForGroupCondition is visible. Transitioning to writing duty category.");
            AutomationStatus = "Selecting duty category...";
            currentStep = AutomationStep.WritingDutyCategory;
            delayExpirationTime = Environment.TickCount64 + 100;
        }

        private unsafe void StepWritingDutyCategory()
        {
            if (GetVisibleConditionAddon() == null) return;

            pluginLog.Information("Writing duty category to memory...");
            WriteDutyCategoryToMemory(ActivePreset!);

            currentStep = AutomationStep.DelayingAfterCategory;
            delayExpirationTime = Environment.TickCount64 + 500;
        }

        private unsafe void StepDelayingAfterCategory()
        {
            if (GetVisibleConditionAddon() == null) return;

            // No category means there is no duty to select. Skip straight to writing the
            // (empty) duty id so SelectedDutyId is cleared to 0.
            if (ActivePreset!.DutyCategoryId == 0)
            {
                pluginLog.Information("No duty category set. Skipping duty dropdown selection.");
                currentStep = AutomationStep.WritingDutyId;
                delayExpirationTime = Environment.TickCount64 + 100;
                return;
            }

            pluginLog.Information("Delay after category complete. Preparing duty dropdown...");
            dropdownPopulateRetryCount = 0;
            currentStep = AutomationStep.OpeningDutyDropdown;
            delayExpirationTime = Environment.TickCount64 + 100;
        }

        private unsafe void StepOpeningDutyDropdown()
        {
            var addon = GetVisibleConditionAddon();
            if (addon == null) return;

            var dropdown = addon->DutyDropDown;
            if (dropdown == null)
            {
                pluginLog.Warning("Duty dropdown is null. Falling back to direct memory write only.");
                currentStep = AutomationStep.WritingDutyId;
                delayExpirationTime = Environment.TickCount64 + 100;
                return;
            }

            // The game populates the duty list lazily. If it is already populated we can
            // select immediately; otherwise open the dropdown to force the game to build
            // the list - this mirrors a manual user interaction with the menu.
            if (AtkHelpers.IsListPopulated(dropdown))
            {
                pluginLog.Information("Duty list is populated. Proceeding to selection.");
                currentStep = AutomationStep.SelectingDuty;
                delayExpirationTime = Environment.TickCount64 + 100;
                return;
            }

            if (dropdownPopulateRetryCount >= MaxDropdownPopulateAttempts)
            {
                pluginLog.Warning($"Duty list did not populate after {MaxDropdownPopulateAttempts} attempts. Attempting selection anyway.");
                currentStep = AutomationStep.SelectingDuty;
                delayExpirationTime = Environment.TickCount64 + 100;
                return;
            }

            dropdownPopulateRetryCount++;
            pluginLog.Information($"Opening duty dropdown to populate list (attempt {dropdownPopulateRetryCount}/{MaxDropdownPopulateAttempts})...");
            AtkHelpers.OpenDropDownList(dropdown);
            delayExpirationTime = Environment.TickCount64 + 300; // wait for the list to build, then re-check
        }

        private unsafe void StepSelectingDuty()
        {
            var addon = GetVisibleConditionAddon();
            if (addon == null) return;

            // Update the dropdown's visible selection so the in-game window matches the
            // preset. This is purely cosmetic - the authoritative duty is written to memory
            // in WritingDutyId.
            var dropdown = addon->DutyDropDown;
            if (dropdown != null && AtkHelpers.IsListPopulated(dropdown))
            {
                int index = FindDropDownListIndex(dropdown, ActivePreset!.DutyName);
                if (index >= 0)
                {
                    try
                    {
                        if (!AtkHelpers.TrySelectDropDownItem(dropdown, index))
                            pluginLog.Warning($"Could not select duty dropdown index {index}.");
                        else
                            pluginLog.Information($"Selected duty dropdown index {index} for '{ActivePreset!.DutyName}'.");
                    }
                    catch (Exception ex)
                    {
                        pluginLog.Error(ex, $"Exception when selecting duty dropdown index {index}.");
                    }
                }
                else
                {
                    // WHAT WAS IN THE LIST, not just what was missing from it. A name that does not
                    // match is either our name being wrong or the list belonging to another
                    // category, and those two want opposite fixes - the warning on its own could not
                    // tell them apart, so it sent everybody looking at the wrong half.
                    pluginLog.Warning($"Duty '{ActivePreset!.DutyName}' not found in dropdown list. It holds: {DescribeDropDown(dropdown)}");
                }
            }

            currentStep = AutomationStep.WritingDutyId;
            delayExpirationTime = Environment.TickCount64 + 300;
        }

        private unsafe void StepWritingDutyId()
        {
            var addon = GetVisibleConditionAddon();
            if (addon == null) return;

            // Close the duty dropdown if it is still open from the populate/select steps.
            if (addon->DutyDropDown != null && addon->DutyDropDown->IsOpen)
                AtkHelpers.CloseDropDownList(addon->DutyDropDown);

            // The submit reads agent->SelectedDutyId (plus the "specific duty" flag)
            // directly; the dropdown's visual selection does not feed it. Write the resolved
            // duty to memory here - this is the authoritative step.
            WriteDutyIdToMemory(ActivePreset!);

            currentStep = AutomationStep.DelayingAfterDutyId;
            delayExpirationTime = Environment.TickCount64 + 500;
        }

        // Note: the WritingRoles step is dispatched from OnFrameworkUpdate below.
        private unsafe void StepWritingRoles()
        {
            if (GetVisibleConditionAddon() == null) return;

            pluginLog.Information("Writing slot flags to memory...");
            WriteSlotFlagsToMemory(ActivePreset!);

            currentStep = AutomationStep.DelayingAfterRoles;
            delayExpirationTime = Environment.TickCount64 + 500;
        }

        private unsafe void StepWritingEverythingElse()
        {
            var addon = GetVisibleConditionAddon();
            if (addon == null) return;
            var preset = ActivePreset!;

            pluginLog.Information("Writing general settings to memory...");
            WriteGeneralSettingsToMemory(preset);

            // Direct updates to UI controls to make absolutely sure they are synced and
            // visually correct.

            // 1. Comment
            //
            // Bytes, not a string: the widget is what the Recruit button reads back, so handing it
            // text would undo the payload-preserving write that WriteGeneralSettingsToMemory just
            // made and post literal bracket glyphs instead of a real auto-translate phrase.
            if (addon->CommentTextInput != null)
                addon->CommentTextInput->SetText(preset.ResolveCommentBytes(MaxCommentLength));

            // 2. Private party passcode
            if (addon->FormPrivatePartyCheckbox != null)
            {
                addon->FormPrivatePartyCheckbox->SetChecked(preset.FormPrivateParty);
                if (preset.FormPrivateParty && addon->PasswordNumericInput != null &&
                    int.TryParse(preset.PrivatePartyPassword, out int pwdVal))
                {
                    addon->PasswordNumericInput->SetValue(pwdVal);
                    addon->PasswordNumericInput->Value = pwdVal;
                    addon->PasswordNumericInput->UpdateTextNode();
                }
            }

            // 3. Checkboxes
            SetChecked(addon->LimitToWorldServerCheckbox,
                preset.LimitRecruitingToWorld || DutyComposition.RequiresHomeWorld(preset.DutyCategoryId));
            SetChecked(addon->OnePlayerPerJobCheckbox, preset.OnePlayerPerJob);
            SetChecked(addon->BeginnersWelcomeCheckBox, preset.BeginnersWelcome);
            SetChecked(addon->CompletionStatusCheckBox, preset.CompletionStatusEnabled);

            // Force Duty Finder settings to be unchecked if category is None (0) to prevent
            // the native button greying out.
            bool hasDuty = preset.DutyCategoryId > 0;
            SetChecked(addon->UnrestrictedPartyCheckBox, hasDuty && preset.UnrestrictedParty);
            SetChecked(addon->MinimumItemLevelCheckBox, hasDuty && preset.MinimumIL);
            SetChecked(addon->SilenceEchoCheckbox, hasDuty && preset.SilenceEcho);
            SetChecked(addon->RemoveRoleRestrictionsCheckBox, preset.RemoveRoleRestrictions);

            // 4. Avg Item Level
            if (addon->AvgItemLevelCheckbox != null)
            {
                addon->AvgItemLevelCheckbox->SetChecked(preset.AvgItemLvEnabled);
                if (preset.AvgItemLvEnabled && addon->AvgItemLevelNumericInput != null)
                {
                    addon->AvgItemLevelNumericInput->SetValue(preset.AvgItemLv);
                    addon->AvgItemLevelNumericInput->Value = preset.AvgItemLv;
                    addon->AvgItemLevelNumericInput->UpdateTextNode();
                }
            }

            // 5. Languages
            AtkComponentCheckBox** pLanguages = (AtkComponentCheckBox**)((byte*)addon + OffsetLanguageCheckboxes);
            if (pLanguages != null)
            {
                SetChecked(pLanguages[0], preset.LangJapanese);
                SetChecked(pLanguages[1], preset.LangEnglish);
                SetChecked(pLanguages[2], preset.LangGerman);
                SetChecked(pLanguages[3], preset.LangFrench);
            }

            pluginLog.Information("Sync complete. Delaying to allow UI changes to stabilize...");
            currentStep = AutomationStep.DelayingAfterSync;
            delayExpirationTime = Environment.TickCount64 + 500;
        }

        private unsafe void StepSubmittingAddon()
        {
            var addon = GetVisibleConditionAddon();
            if (addon == null) return;

            if (addon->RecruitMembersButton != null && addon->RecruitMembersButton->IsEnabled)
            {
                // Re-assert the duty id one last time, on the same frame as the click, so
                // it is guaranteed correct when the game reads it on submit.
                WriteDutyIdToMemory(ActivePreset!);
                pluginLog.Information("Clicking PF Recruit button...");
                AutomationStatus = "Submitting Party Finder listing...";
                AtkHelpers.ClickButton(&addon->AtkUnitBase, addon->RecruitMembersButton);

                // Marks the only moment OwnListingId may be believed on its own - see IsRecruiting.
                MarkListingSubmitted();

                // The game may raise a "cannot carry out the selected objective with this party
                // composition" confirmation (e.g. a crafter/gatherer is in the party). Watch for it
                // for a short window and auto-confirm so the listing still posts.
                confirmAttempts = 0;
                currentStep = AutomationStep.ConfirmingComposition;
                delayExpirationTime = Environment.TickCount64 + 150;
            }
            else
            {
                submitRetryCount++;
                if (submitRetryCount > MaxSubmitAttempts)
                {
                    pluginLog.Warning($"RecruitMembersButton is not enabled or null after {MaxSubmitAttempts} frames! Aborting.");
                    FinishAutomation("Recruitment Failed: Button not enabled");
                }
            }
        }

        /// <summary>After clicking Recruit, briefly watches for the party-composition confirmation
        /// dialog and clicks Yes if it appears; otherwise finishes once the short window elapses.</summary>
        private unsafe void StepConfirmingComposition()
        {
            if (TryConfirmCompositionDialog())
            {
                FinishAutomation("Recruitment Listing Created!");
                return;
            }

            // Wait briefly for the dialog to appear; if it never does, the listing posted cleanly.
            confirmAttempts++;
            if (confirmAttempts >= 12) // ~12 * 50ms ≈ 0.6s after the Recruit click
            {
                FinishAutomation("Recruitment Listing Created!");
                return;
            }
            delayExpirationTime = Environment.TickCount64 + 50;
        }

        /// <summary>
        /// If the game's "You cannot carry out the selected objective with this party composition.
        /// Proceed anyway?" dialog is up, clicks Yes and returns true. Safe to call every frame;
        /// returns false when the dialog isn't present or its Yes button isn't ready yet. Shared by
        /// the apply flow, the Auto Refresher, and the locked-slot adjuster.
        /// </summary>
        private unsafe bool TryConfirmCompositionDialog()
        {
            var addonPtr = (nint)gameGui.GetAddonByName("SelectYesno");
            if (addonPtr == IntPtr.Zero) return false;
            var addon = (AtkUnitBase*)addonPtr;
            if (!addon->IsVisible) return false;

            var yesno = (AddonSelectYesno*)addonPtr;

            // The prompt is identical every time; match a distinctive part so we never confirm an
            // unrelated yes/no dialog. If the text can't be read, still confirm - this only runs in
            // the brief window right after we click Recruit.
            string prompt = yesno->PromptText != null ? yesno->PromptText->NodeText.ToString() : string.Empty;
            bool isCompositionWarning = string.IsNullOrEmpty(prompt)
                || prompt.Contains("party composition", StringComparison.OrdinalIgnoreCase)
                || prompt.Contains("cannot carry out", StringComparison.OrdinalIgnoreCase);
            if (!isCompositionWarning) return false;

            if (yesno->YesButton == null || !AtkHelpers.ClickAddonButton(addon, yesno->YesButton))
                return false;

            pluginLog.Information($"[PF Analysis] Auto-confirmed party-composition warning: \"{prompt}\"");
            return true;
        }

        private void FinishAutomation(string status)
        {
            currentStep = AutomationStep.Done;
            AutomationStatus = status;
            framework.Update -= OnFrameworkUpdate;
            waitingForAddon = false;
        }

        /// <summary>The Recruitment Criteria addon, or null when it is not open and visible.</summary>
        private unsafe AddonLookingForGroupCondition* GetVisibleConditionAddon()
        {
            var addonPtr = (nint)gameGui.GetAddonByName("LookingForGroupCondition");
            if (addonPtr == IntPtr.Zero) return null;
            var addon = (AddonLookingForGroupCondition*)addonPtr;
            return addon->AtkUnitBase.IsVisible ? addon : null;
        }

        /// <summary>
        /// Whether one of the game's own Party Finder sub-windows is up: Recruitment Criteria, or a
        /// listing's details.
        ///
        /// Both open ON TOP of the Party Finder list, and both are somewhere you have gone to do a
        /// specific thing - set up a listing, or read one. The plugin's own way in belongs to the
        /// list underneath, and offering it while either of these is open puts a second thing to
        /// press beside a window that already asked you a question.
        /// </summary>
        public unsafe bool IsPartyFinderSubWindowOpen()
            => GetVisibleConditionAddon() != null || GetVisibleAddon("LookingForGroupDetail") != null;

        /// <summary>A named addon, or null when it is not open and visible.</summary>
        private unsafe AtkUnitBase* GetVisibleAddon(string name)
        {
            var addonPtr = (nint)gameGui.GetAddonByName(name);
            if (addonPtr == IntPtr.Zero) return null;
            var addon = (AtkUnitBase*)addonPtr;
            return addon->IsVisible ? addon : null;
        }

        // ══════════════════════════════════════════════════════════
        //  MEMORY WRITES
        // ══════════════════════════════════════════════════════════

        /// <summary>
        /// Forces the Party Finder's search-area tab to Data Centre (0; the others are 1 = World,
        /// 2 = Private). Recruitment is set up from this tab, and the window remembers whichever
        /// one was last used, so anyone who left it on World or Private would otherwise get a
        /// half-applied preset. Safe to call repeatedly - it only writes when the tab differs.
        /// </summary>
        private unsafe void EnsureDataCentreTab(AgentLookingForGroup* agent)
        {
            if (agent == null || agent->SearchAreaTab == SearchAreaTabDataCentre)
                return;

            pluginLog.Information($"Party Finder was on search-area tab {agent->SearchAreaTab}; switching to Data Centre.");
            agent->SearchAreaTab = SearchAreaTabDataCentre;
        }

        private unsafe void WriteSettingsToMemory(PfPresetData preset)
        {
            // Note: the duty id is intentionally NOT written here. The category is set via
            // memory (which works reliably), but the specific duty is selected through the
            // native dropdown so the game commits it properly. Writing the duty id to memory
            // only competes with the game's committed dropdown state and gets reset to 0.
            WriteDutyCategoryToMemory(preset);
            WriteSlotFlagsToMemory(preset);
            WriteGeneralSettingsToMemory(preset);
        }

        private unsafe void WriteDutyCategoryToMemory(PfPresetData preset)
        {
            var agent = AgentLookingForGroup.Instance();
            if (agent == null) return;

            agent->StoredRecruitmentInfo.SelectedCategory = preset.DutyCategoryId == 0
                ? AgentLookingForGroup.DutyCategory.None
                : (AgentLookingForGroup.DutyCategory)(1 << preset.DutyCategoryId);
        }

        private unsafe void WriteDutyIdToMemory(PfPresetData preset)
        {
            var agent = AgentLookingForGroup.Instance();
            if (agent == null) return;

            var recruitment = &agent->StoredRecruitmentInfo;

            ushort dutyId = 0;
            byte specificFlag = 0;
            if (preset.DutyCategoryId > 0)
            {
                var duty = ResolveDuty(preset);
                if (duty != null)
                {
                    // The number the field wants, and the byte that says which sheet it is a row
                    // of. Both come from the same place so they cannot disagree.
                    dutyId = DutyDataHelper.GameDutyId(duty);
                    specificFlag = DutyDataHelper.SpecificDutyFlag(duty, dutyId);
                    // The entry's own row id is in here because the name alone cannot say which
                    // entry answered. "All Levels" and a map that resolved to the wrong thing print
                    // the same duty id - zero - and only the row says whether the resolve or the
                    // number is at fault.
                    pluginLog.Information(dutyId != 0
                        ? $"Setting duty ID {dutyId} for '{duty.Name}' (row {duty.RowId}, specific-duty byte {specificFlag})"
                        : $"'{duty.Name}' (row {duty.RowId}) resolves to duty id 0 - the whole category.");

                    // NAME THE ONE THING THAT WOULD FIX IT. A deep dungeon reaching zero is not the
                    // ordinary "this preset asks for the whole category" - it is a number nobody has
                    // read off the client yet, and the log line above reads identically in both
                    // cases. See DutyDataHelper.DeepDungeonDutyId.
                    if (dutyId == 0
                        && (DutyDataHelper.IsDeepDungeonRowId(duty.RowId) || DutyDataHelper.IsTreasureMapRowId(duty.RowId))
                        && !DutyDataHelper.IsCategoryWideEntry(duty.RowId))
                        pluginLog.Warning($"No measured duty id for '{duty.Name}'. Select it in the game's own Recruitment Criteria window and run \"/pfpdebug criteria\" to read it back.");
                }
                else
                {
                    pluginLog.Warning("No duty could be determined. SelectedDutyId will remain 0 (All duties).");
                }
            }
            recruitment->SelectedDutyId = dutyId;

            // Which numbering the id above is in - see DutyDataHelper.SpecificDutyFlag. Zero when
            // there is no duty at all, which is the same thing the game writes for "the whole
            // category".
            *((byte*)recruitment + OffsetSpecificDutyFlag) = specificFlag;
        }

        /// <summary>
        /// Resolves the preset's duty. The stored ContentFinderCondition row id is authoritative and
        /// is language- and rename-proof; the display name is only consulted for presets saved before
        /// row ids existed (or for the synthetic high-end entries, which have no stable id).
        ///
        /// Returns null when the duty genuinely can't be identified. The caller then leaves the
        /// listing on "All duties" rather than guessing - posting a *wrong* duty is far worse than
        /// posting an unset one.
        /// </summary>
        private DutyEntry? ResolveDuty(PfPresetData preset)
        {
            // The resolution itself lives on the helper, because the preset list asks the same
            // question every frame to work out what is locked and the two must not drift apart.
            // What is added here is the noise: this call is about to post a listing, so a duty that
            // could not be pinned down is worth a line in the log.
            bool hadUsableId = preset.DutyRowId != 0
                && !DutyDataHelper.IsSyntheticRowId(preset.DutyRowId)
                && dutyDataHelper.GetDutyEntry(preset.DutyRowId) != null;

            if (preset.DutyRowId != 0 && !DutyDataHelper.IsSyntheticRowId(preset.DutyRowId) && !hadUsableId)
                pluginLog.Warning($"Duty row id {preset.DutyRowId} ('{preset.DutyName}') is no longer in the game data; falling back to a name lookup.");

            var duty = dutyDataHelper.ResolvePresetDuty(preset);
            if (duty == null)
                pluginLog.Warning($"Duty '{preset.DutyName}' not found in category '{preset.DutyCategoryName}'. Leaving the listing's duty unset.");

            return duty;
        }

        private unsafe void WriteGeneralSettingsToMemory(PfPresetData preset)
        {
            var agent = AgentLookingForGroup.Instance();
            if (agent == null) return;

            var recruitment = &agent->StoredRecruitmentInfo;

            // Objective - only meaningful when a duty category is selected
            recruitment->Objective = preset.DutyCategoryId > 0
                ? (AgentLookingForGroup.Objective)(1 << Math.Clamp(preset.ObjectiveId, 0, 3))
                : AgentLookingForGroup.Objective.None;
            recruitment->BeginnerFriendly = 0;

            // Completion Status
            AgentLookingForGroup.CompletionStatus compStatus = AgentLookingForGroup.CompletionStatus.None;
            if (preset.CompletionStatusEnabled)
            {
                compStatus = Math.Clamp(preset.CompletionStatusType, 0, 2) switch
                {
                    0 => AgentLookingForGroup.CompletionStatus.DutyComplete,
                    1 => AgentLookingForGroup.CompletionStatus.DutyCompleteWeeklyUnclaimed,
                    2 => AgentLookingForGroup.CompletionStatus.DutyIncomplete,
                    _ => AgentLookingForGroup.CompletionStatus.None,
                };
            }
            recruitment->CompletionStatus = compStatus;

            // Duty Finder Settings (Unrestricted, Min IL, Silence Echo)
            AgentLookingForGroup.DutyFinderSetting dfSettings = AgentLookingForGroup.DutyFinderSetting.None;
            if (preset.DutyCategoryId > 0)
            {
                if (preset.UnrestrictedParty) dfSettings |= AgentLookingForGroup.DutyFinderSetting.UnrestrictedParty;
                if (preset.MinimumIL) dfSettings |= AgentLookingForGroup.DutyFinderSetting.MinimumIL;
                if (preset.SilenceEcho) dfSettings |= AgentLookingForGroup.DutyFinderSetting.SilenceEcho;
            }
            recruitment->DutyFinderSettingFlags = dfSettings;

            // Avg Item Level (set on agent directly)
            agent->AvgItemLv = (ushort)Math.Clamp(preset.AvgItemLv, 1, 9999);
            agent->AvgItemLvEnabled = (byte)(preset.AvgItemLvEnabled ? 1 : 0);

            // Loot rules
            recruitment->LootRule = (AgentLookingForGroup.LootRule)Math.Clamp(preset.LootRules, 0, 2);

            // Password (10000 = no password)
            ushort pwd = 10000;
            if (preset.FormPrivateParty)
                pwd = ushort.TryParse(preset.PrivatePartyPassword, out ushort val) ? Math.Clamp(val, (ushort)0, (ushort)9999) : (ushort)0;
            recruitment->Password = pwd;

            // Languages
            AgentLookingForGroup.Language lang = 0;
            if (preset.LangJapanese) lang |= AgentLookingForGroup.Language.Japanese;
            if (preset.LangEnglish) lang |= AgentLookingForGroup.Language.English;
            if (preset.LangGerman) lang |= AgentLookingForGroup.Language.German;
            if (preset.LangFrench) lang |= AgentLookingForGroup.Language.French;
            recruitment->LanguageFlags = lang;

            // Party settings (Normal group type is 1 group of 8)
            // Forced for the categories that cannot cross a world - see
            // DutyComposition.RequiresHomeWorld. Applied here as well as in the editor so a preset
            // saved before the rule existed still posts correctly. The byte is inverted: 0 means
            // limited.
            bool homeWorldOnly = preset.LimitRecruitingToWorld
                || DutyComposition.RequiresHomeWorld(preset.DutyCategoryId);

            recruitment->LimitRecruitingToWorld = (byte)(homeWorldOnly ? 0 : 1);
            recruitment->OnePlayerPerJob = (byte)(preset.OnePlayerPerJob ? 1 : 0);

            // The game's field is BeginnerFriendly; the window calls it "Beginners/first-timers
            // welcome" and draws it as the sprout. Written here as well as ticked on the addon,
            // like every other flag: the checkbox is what the player sees and this is what the
            // Recruit button actually reads.
            recruitment->BeginnerFriendly = (byte)(preset.BeginnersWelcome ? 1 : 0);
            // As many seats as the preset recruits for. A dungeon preset carries four and a raid
            // preset eight; writing a flat 8 advertised four phantom openings on every light-party
            // listing, which is the same bug as padding the slot list with Omit.
            recruitment->NumberOfSlotsInMainParty = (byte)Math.Clamp(preset.Slots.Count, 1, 8);
            recruitment->NumberOfGroups = 1;

            // Comment (192-byte fixed buffer, holding SeString rather than plain text - so it is
            // written as bytes, which is the only way an auto-translate phrase survives the trip).
            AtkHelpers.SetFixedBytes((byte*)recruitment + OffsetComment,
                preset.ResolveCommentBytes(MaxCommentLength), MaxCommentLength + 1);
        }

        private unsafe void WriteSlotFlagsToMemory(PfPresetData preset)
        {
            var agent = AgentLookingForGroup.Instance();
            if (agent == null) return;

            ulong* pSlotFlags = (ulong*)((byte*)&agent->StoredRecruitmentInfo + OffsetSlotFlags);

            // UsesAutoAdjust, not the raw flag: presets saved before the option was restricted to
            // trials/raids/high-end still carry it on dungeons, and honouring it there would throw
            // away the very slots they were written with.
            if (preset.UsesAutoAdjust)
            {
                var autoSlots = GetAutoAdjustedSlots(preset);
                for (int i = 0; i < 8; i++)
                    pSlotFlags[i] = i < autoSlots.Count ? GetAutoSlotGameMask(autoSlots[i]) : 0;

                if (preset.AllowDoubleCaster)
                    ApplyDoubleCasterSlot(pSlotFlags, autoSlots);

                RememberIntendedSeats(pSlotFlags);
                return;
            }

            // Slot 1 is locked to the player's current class/job (when not auto-adjusting).
            pSlotFlags[0] = GetLockedJobGameMask(GetLocalPlayerJobId());

            // OMITTED SLOTS ARE MOVED TO THE END, NOT LEFT WHERE THEY WERE WRITTEN.
            //
            // The game keeps its eight slots as a run: the ones being recruited for come first and
            // the closed ones come last, and it will shuffle a listing into that shape itself. So
            // omitting slots 3 and 7 of eight does not produce two holes - it produces six seats
            // followed by two closed ones, with everything below a hole sliding up into it.
            //
            // This used to write each slot where the preset put it, holes included, which left the
            // plugin's idea of the listing disagreeing with the game's the moment the game tidied
            // it. Everything downstream then read the wrong seat: the locked-slot adjuster in
            // particular saw a zero in the middle, took it for a seat somebody had just vacated,
            // and recruited for a slot the user had deliberately closed.
            //
            // Doing the same move here first means what we write is already what the game will
            // settle on. The preset itself is untouched - the editor still shows the slots where
            // they were put, because that is where the user put them.
            var open = new List<ulong>();
            for (int i = 1; i < preset.Slots.Count && i < 8; i++)
            {
                var slot = preset.Slots[i];

                // Skipped rather than written as zero. The seat it would have occupied belongs to
                // whichever slot comes next, and the zeros are laid down together at the end.
                if (slot.Role == RoleType.Omit)
                    continue;

                open.Add(slot.AcceptedJobFlags != 0
                    ? JobMasks.ToGameMask(slot.AcceptedJobFlags)
                    : JobMasks.ToGameMask(JobMasks.GetRoleMask(slot.Role)));
            }

            // PARTY MEMBERS' SEATS FIRST, CHOSEN BY JOB.
            //
            // A listing posted with people already in the party seats them BY POSITION: the first
            // other member takes seat 2, the next seat 3, and each seat is then locked to whoever
            // sits in it. Written in the preset's own order, a Black Mage already in the party took
            // the pure-healer seat - the listing lost a healer and gained a fifth DPS, and every
            // refresh after kept it that way. So each member, in the order the game seats them, is
            // given the seat that takes their job, and those go first; the rest follow; omitted
            // seats stay closed at the end. A member no seat takes gets the next free one, which
            // is what the game would have done anyway.
            int next = 1;
            foreach (var member in GetOtherPartyMembers())
            {
                if (open.Count == 0 || next >= 8)
                    break;

                int bit = JobMasks.GetGameJobBitIndex(member.JobId);
                int seat = bit > 0 ? open.FindIndex(m => (m & (1UL << bit)) != 0) : -1;
                if (seat < 0)
                    seat = 0;

                pSlotFlags[next++] = open[seat];
                open.RemoveAt(seat);
            }

            foreach (ulong mask in open)
            {
                if (next >= 8)
                    break;
                pSlotFlags[next++] = mask;
            }

            // The tail: every seat past the last real one, whether it was omitted or was never in
            // this preset to begin with. Both are closed, and the game reads them the same way.
            for (int i = next; i < 8; i++)
                pSlotFlags[i] = 0;

            RememberIntendedSeats(pSlotFlags);
        }

        /// <summary>
        /// The seats as this plugin last posted them: what each seat was MEANT to take, before
        /// anybody sat in it, zero for an omitted one. The locked-slot adjuster puts a vacated seat
        /// back to this, rather than guessing its role from whoever happened to be sitting in it.
        /// </summary>
        private ulong[]? intendedSeats;

        /// <summary>Set when this plugin has just written the seats, so the post that follows is
        /// known to be ours.</summary>
        private bool intendedWritePending;

        private unsafe void RememberIntendedSeats(ulong* pSlotFlags)
        {
            var seats = new ulong[8];
            for (int i = 0; i < 8; i++)
                seats[i] = pSlotFlags[i];
            intendedSeats = seats;
            intendedWritePending = true;
        }

        /// <summary>Game mask for one auto-adjusted slot: the locked job when known, else the
        /// sought role's mask.</summary>
        /// <summary>
        /// Widens the last melee slot so it accepts casters too - the "fake melee" seat.
        ///
        /// The last one rather than the first: parties fill top-down, so the seat most likely to
        /// still be open is the one furthest down, and widening a seat someone already occupies
        /// achieves nothing. Does nothing when the composition has no melee slot to give up.
        /// </summary>
        private static unsafe void ApplyDoubleCasterSlot(
            ulong* pSlotFlags, List<(RoleType Role, uint? JobId, string Tooltip, JobCategory? Category)> autoSlots)
        {
            int target = -1;
            for (int i = 0; i < autoSlots.Count && i < 8; i++)
            {
                // Only an unlocked melee slot can be traded away; one pinned to a specific job is
                // there because someone is already standing in it.
                if (autoSlots[i].Role == RoleType.MeleeDPS && !autoSlots[i].JobId.HasValue)
                    target = i;
            }

            if (target < 0)
                return;

            ulong melee = JobMasks.GetRoleMask(RoleType.MeleeDPS);
            ulong caster = JobMasks.GetRoleMask(RoleType.MagicRangedDPS);
            pSlotFlags[target] = JobMasks.ToGameMask(melee | caster);
        }

        private static ulong GetAutoSlotGameMask((RoleType Role, uint? JobId, string Tooltip, JobCategory? Category) slot)
        {
            if (slot.JobId.HasValue)
                return GetLockedJobGameMask(slot.JobId.Value);

            // The sub-category when the slot has one, because it is strictly more specific than the
            // role and the composition picked it deliberately. Only the healer seats actually
            // differ - every other category maps one-to-one onto its role - but that is the pair
            // that matters, and asking for a pure healer and a barrier healer by name is what makes
            // the listing say so.
            if (slot.Category.HasValue)
                return JobMasks.ToGameMask(JobMasks.GetCategoryMask(slot.Category.Value));

            return JobMasks.ToGameMask(JobMasks.GetRoleMask(slot.Role));
        }

        /// <summary>Game mask locking a slot to a single job, falling back to "any job" when the
        /// job is unknown.</summary>
        private static ulong GetLockedJobGameMask(uint jobId)
        {
            int gameBit = JobMasks.GetGameJobBitIndex(jobId);
            if (gameBit != -1)
                return 1UL << gameBit;
            return JobMasks.ToGameMask(JobMasks.AllJobsMask);
        }

        private uint GetLocalPlayerJobId()
        {
            return playerState.IsLoaded && playerState.ClassJob.RowId > 0 ? playerState.ClassJob.RowId : 0;
        }

        /// <summary>
        /// What the local player is on right now, and at what level. Zero job when the character
        /// isn't loaded yet.
        ///
        /// Read off the game rather than looked up. This is the one character the client can always
        /// answer for, so asking Tomestone about it would be spending a request to get a staler
        /// version of a fact already in memory - and the profile card's own line sat empty for the
        /// whole of the wait.
        ///
        /// Level, not EffectiveLevel: inside synced content the interesting figure is what the
        /// character actually is, not what the duty has temporarily made them.
        /// </summary>
        public (uint JobId, int Level) GetLocalJobAndLevel()
        {
            if (!playerState.IsLoaded)
                return (0, 0);

            return (GetLocalPlayerJobId(), playerState.Level);
        }

        /// <summary>
        /// The local player as a party member, or null when they aren't loaded yet.
        ///
        /// The party reads deliberately exclude the local player - a list of people to rate should
        /// not offer you yourself. A progression list is the opposite case: "how far is this party"
        /// is a question about the whole party, and leaving yourself out of the answer makes the
        /// list disagree with the 4-of-8 count sitting above it.
        /// </summary>
        public PartyMemberInfo? GetLocalPartyMember()
        {
            if (!clientState.IsLoggedIn)
                return null;

            var self = objectTable.LocalPlayer;
            if (self == null)
                return null;

            string name = self.Name.TextValue;
            if (string.IsNullOrWhiteSpace(name))
                return null;

            return new PartyMemberInfo(
                playerState.ContentId,
                GetLocalPlayerJobId(),
                name,
                self.HomeWorld.RowId,
                string.Empty,
                0,
                false);
        }

        // ══════════════════════════════════════════════════════════
        //  AUTO-ADJUSTED SLOTS
        // ══════════════════════════════════════════════════════════

        /// <summary>
        /// Computes what the game's "Seek Job Distributions" option would do: the local player and
        /// current party members lock their slots, and remaining slots are filled from a standard
        /// 2T/2H/4D composition. Cached briefly to avoid per-frame native reads.
        /// </summary>
        public unsafe List<(RoleType Role, uint? JobId, string Tooltip, JobCategory? Category)> GetAutoAdjustedSlots()
            => GetAutoAdjustedSlots(null);

        /// <summary>
        /// The auto-adjusted seats, honouring a preset's omitted seats.
        ///
        /// OMITTED MEANS OMITTED, AUTO-ADJUST OR NOT. The standard layout used to fill all eight
        /// seats whatever the preset closed, so a preset omitting its second tank seat still sought
        /// two tanks the moment auto-adjust was on. Each omitted seat now takes the standard
        /// layout's seat at the same position out of the search (the preset editor lays seats out
        /// in that same order, so position two is the second tank), and the listing has that many
        /// fewer seats. Only coordination ever opens an omitted seat.
        /// </summary>
        public unsafe List<(RoleType Role, uint? JobId, string Tooltip, JobCategory? Category)> GetAutoAdjustedSlots(PfPresetData? preset)
        {
            int omittedCount = preset?.Slots.Skip(1).Count(s => s.Role == RoleType.Omit) ?? 0;
            if (omittedCount == 0 && cachedAutoAdjustedSlots != null &&
                DateTime.Now - lastAutoAdjustUpdate < AutoAdjustCacheDuration)
            {
                return cachedAutoAdjustedSlots;
            }

            var result = new List<(RoleType Role, uint? JobId, string Tooltip, JobCategory? Category)>();

            // Slot 1 (index 0) is the local player.
            uint localJobId = GetLocalPlayerJobId();
            string localJobName = JobData.FindById(localJobId)?.Name ?? "Unknown";
            // No category: the slot is pinned to a job that is already standing in it, so there is
            // nothing being sought and nothing to broaden.
            result.Add((RoleType.Free, localJobId > 0 ? localJobId : null,
                $"Slot 1: You ({localJobName})\nThis slot is locked to your current class/job.", null));

            // Gather other party members (excluding the local player).
            var otherPartyMembers = GetOtherPartyMembers();

            int partySize = Math.Min(1 + otherPartyMembers.Count, 8);

            // Slots for other party members.
            for (int i = 1; i < partySize; i++)
            {
                var member = otherPartyMembers[i - 1];
                string jobName = JobData.FindById(member.JobId)?.Name ?? "Unknown";
                result.Add((RoleType.Free, member.JobId,
                    $"Slot {i + 1}: {member.Name} ({jobName})\nThis slot is locked to this party member's job.", null));
            }

            // Standard composition to fill the remaining seats: 2 tanks, pure + barrier healer,
            // 2 melee, 1 phys ranged, 1 magic ranged. Each present member consumes their category.
            var remainingCategories = new List<JobCategory>
            {
                JobCategory.Tank,
                JobCategory.Tank,
                JobCategory.PureHealer,
                JobCategory.BarrierHealer,
                JobCategory.MeleeDPS,
                JobCategory.MeleeDPS,
                JobCategory.PhysRangedDPS,
                JobCategory.MagicRangedDPS,
            };

            // The seats the preset closed, by their place in the standard layout.
            var template = remainingCategories.ToList();
            int seats = 8;
            if (preset != null)
            {
                for (int i = 1; i < preset.Slots.Count && i < template.Count; i++)
                {
                    if (preset.Slots[i].Role == RoleType.Omit)
                    {
                        remainingCategories.Remove(template[i]);
                        seats--;
                    }
                }
            }

            var localCategory = JobData.FindById(localJobId)?.Category;
            remainingCategories.Remove(localCategory ?? JobCategory.MeleeDPS);

            for (int i = 1; i < partySize; i++)
            {
                var memberCategory = JobData.FindById(otherPartyMembers[i - 1].JobId)?.Category;
                if (memberCategory.HasValue)
                    remainingCategories.Remove(memberCategory.Value);
            }

            // Fill the remaining empty slots (from partySize up to the seats the listing has).
            for (int i = partySize; i < seats; i++)
            {
                int catIdx = i - partySize;
                JobCategory category = catIdx < remainingCategories.Count ? remainingCategories[catIdx] : JobCategory.MeleeDPS;
                RoleType role = JobData.GetRoleForCategory(category);

                // The category travels with the slot, and that is the whole of this fix.
                //
                // It used to be collapsed to a RoleType here and the mask rebuilt from that later,
                // which is lossy in exactly one place: PureHealer and BarrierHealer are both
                // RoleType.Healer. The composition above asks for one of each - it always did -
                // and the conversion threw that away, so a party seeking two healers advertised
                // both seats as "any healer" and cheerfully filled with two of the same kind.
                result.Add((role, null,
                    $"Slot {i + 1}: Auto-Adjusted ({DisplayNames.GetCategoryNameWithJobs(category)})\nThis slot will be automatically filled.",
                    category));
            }

            if (omittedCount == 0)
            {
                cachedAutoAdjustedSlots = result;
                lastAutoAdjustUpdate = DateTime.Now;
            }
            return result;
        }

        // ══════════════════════════════════════════════════════════
        //  DUTY DROPDOWN MATCHING
        // ══════════════════════════════════════════════════════════

        private unsafe int FindDropDownListIndex(AtkComponentDropDownList* dropdown, string targetLabel)
        {
            if (dropdown == null || dropdown->List == null) return -1;

            var list = dropdown->List;
            int count = list->GetItemCount();
            string normalizedTarget = NormalizeDutyName(targetLabel);

            for (int i = 0; i < count; i++)
            {
                string label = AtkHelpers.GetDropDownItemLabel(list, i);
                if (string.IsNullOrEmpty(label)) continue;

                if (NormalizeDutyName(label).Equals(normalizedTarget, StringComparison.OrdinalIgnoreCase))
                    return i;
            }
            return -1;
        }

        /// <summary>Normalizes duty names so the plugin's cached names match the dropdown's
        /// labels regardless of spacing around the difficulty suffix.</summary>
        /// <summary>
        /// Every label in a dropdown, quoted, for a log line. Empty labels are kept and shown as
        /// such: a list of the right length full of blanks is a populated list that has not been
        /// filled in yet, and that reads very differently from a list of the wrong things.
        /// </summary>
        private static unsafe string DescribeDropDown(AtkComponentDropDownList* dropdown)
        {
            if (dropdown == null || dropdown->List == null)
                return "(no list)";

            int count = dropdown->List->GetItemCount();
            if (count == 0)
                return "(empty)";

            var parts = new List<string>(count);
            for (int i = 0; i < count; i++)
                parts.Add($"[{i}] '{AtkHelpers.GetDropDownItemLabel(dropdown->List, i)}'");

            return string.Join(", ", parts);
        }

        private static string NormalizeDutyName(string name)
        {
            if (string.IsNullOrEmpty(name))
                return name;

            return name
                .Replace("  ", " ")
                .Replace(" (Ultimate)", "(Ultimate)")
                .Replace(" (Extreme)", "(Extreme)")
                .Replace(" (Savage)", "(Savage)")
                .Trim();
        }
        /// <summary>Null-tolerant SetChecked for optional addon checkboxes.</summary>
        private static unsafe void SetChecked(AtkComponentCheckBox* checkbox, bool value)
        {
            if (checkbox != null)
                checkbox->SetChecked(value);
        }
    }
}
