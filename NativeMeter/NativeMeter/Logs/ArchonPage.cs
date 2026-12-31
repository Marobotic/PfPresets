using System;
using System.Collections.Generic;
using System.Linq;

namespace NativeMeter.Logs;

/// <summary>What the Archon App shows, told by the buttons on its page.</summary>
public enum ArchonPage {
    /// <summary>Nothing that is known: it is still loading, or has changed.</summary>
    Unknown,
    /// <summary>A new one asks for the player's game first, then for a language. Neither is worth a question here.</summary>
    PickGame, PickLanguage,
    /// <summary>It is set to another game.</summary>
    OtherGame,
    /// <summary>FFLogs' login.</summary>
    Login,
    /// <summary>Somebody is logged in: here it takes logs.</summary>
    Ready,
}

/// <summary>Goes by 9.7.55, with every page looked at on Windows 11 (2026-12-31).</summary>
public static class ArchonPages {
    public const string Game = "Final Fantasy XIV", Next = "Next", Save = "Save", LogIn = "Log In";

    /// <param name="buttons">Every button on the page, and whether it can be pressed.</param>
    public static ArchonPage Of(IReadOnlyList<(string Name, bool On)> buttons) {
        bool Has(string name) => buttons.Any(b => b.Name == name);
        if (Has("Upload a Log") || Has("Live Log")) return ArchonPage.Ready;
        var game = buttons.FirstOrDefault(b => b.Name.StartsWith(Game, StringComparison.Ordinal));
        if (Has(Next)) return game.Name is null ? ArchonPage.Unknown : ArchonPage.PickGame;
        if (Has(Save) && Has("Back")) return ArchonPage.PickLanguage;
        // At the side are its games, and the one that is chosen can't be pressed.
        if (game is { Name: not null, On: true }) return ArchonPage.OtherGame;
        return Has(LogIn) ? ArchonPage.Login : ArchonPage.Unknown;
    }
}
