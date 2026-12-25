using System;
using Dalamud.Game.Gui.Dtr;
using Dalamud.Game.Text.SeStringHandling;
using Dalamud.Plugin.Services;
using NativeMeter.Data;

namespace NativeMeter;

/// <summary>
/// Server info bar entry ("Battle Record"). Shows the party's rDPS while the source says so (live
/// fight, then the last fight until the next pull or a zone change) and the label
/// otherwise. The party-list numbers use the same rule. Clicking it calls <c>onClick</c> (the window
/// toggle). Create and dispose on the framework thread.
/// </summary>
public sealed class BattleRecordDtr : IDisposable {
    /// <summary>
    /// The name in Dalamud's info bar list. Not the old plugin's: a name can be taken only once, and an old plugin
    /// that found it taken would stop halfway through loading and never be cleaned up.
    /// </summary>
    private const string EntryTitle = "PF Analysis: Battle Record";
    private const string Label = "Battle Record";

    private readonly IFramework framework;
    private readonly IDtrBarEntry entry;
    private readonly Func<(MeterSnapshot Snapshot, bool Show)> source;

    private string shownText = string.Empty;

    /// <param name="source">Live/latest snapshot and whether to show it. Read on the framework thread.</param>
    public BattleRecordDtr(IDtrBar dtrBar, IFramework framework, Func<(MeterSnapshot Snapshot, bool Show)> source, Action onClick) {
        this.framework = framework;
        this.source = source;

        entry = dtrBar.Get(EntryTitle);
        entry.Tooltip = new SeStringBuilder().AddText("Battle Record: party rDPS\nClick to open or close.").Build();
        entry.OnClick = _ => onClick();
        SetText(Label);
        entry.Shown = true;

        framework.Update += OnUpdate;
    }

    public void Dispose() {
        framework.Update -= OnUpdate;
        entry.Remove();
    }

    private void OnUpdate(IFramework _) {
        try {
            var (snapshot, show) = source();
            SetText(show && snapshot.Players.Count > 0 ? $"{(snapshot.IsPvP ? "DPS" : "rDPS")} {MeterSnapshot.Short(snapshot.PartyRDps)}" : Label);
        } catch (Exception) {
            // Keep the last text; never throw from the framework update.
        }
    }

    private void SetText(string text) {
        if (text == shownText) return; // Only touch the entry when the text changes.
        shownText = text;
        entry.Text = text;
    }
}
