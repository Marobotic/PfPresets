using System;
using Dalamud.Plugin.Services;
using FFXIVClientStructs.FFXIV.Client.UI;

namespace NativeMeter;

/// <summary>
/// Polls the game's key state once per frame (IFramework.Update) and fires <see cref="Pressed"/>
/// once per press of the bound combo: on the frame the combo goes from "not held" to "held".
/// Holding it does not repeat. Nothing fires while the game has a text input focused (chat,
/// search boxes, etc.), and a press that began during typing does not fire when typing ends.
/// </summary>
public sealed class HotkeyListener : IDisposable {
    private readonly IFramework framework;
    private readonly IKeyState keyState;
    private bool wasDown;

    public Hotkey? Binding { get; set; }

    public event Action? Pressed;

    public HotkeyListener(IFramework framework, IKeyState keyState, Hotkey? binding) {
        this.framework = framework;
        this.keyState = keyState;
        Binding = binding;
        framework.Update += OnUpdate;
    }

    public void Dispose() => framework.Update -= OnUpdate;

    private void OnUpdate(IFramework _) {
        if (Binding is not { } binding) {
            wasDown = false;
            return;
        }

        var down = IsDown(binding);
        var rising = down && !wasDown;
        wasDown = down;

        if (rising && !IsTextInputActive()) Pressed?.Invoke();
    }

    private bool IsDown(Hotkey hotkey)
        => keyState[hotkey.Key]
           && keyState[Dalamud.Game.ClientState.Keys.VirtualKey.CONTROL] == hotkey.Ctrl
           && keyState[Dalamud.Game.ClientState.Keys.VirtualKey.SHIFT] == hotkey.Shift
           && keyState[Dalamud.Game.ClientState.Keys.VirtualKey.MENU] == hotkey.Alt;

    /// <summary>True while any game text input (chat line, search field, name entry...) has focus.</summary>
    private static unsafe bool IsTextInputActive() {
        var uiModule = UIModule.Instance();
        if (uiModule is null) return false;
        var atkModule = uiModule->GetRaptureAtkModule();
        return atkModule is not null && atkModule->AtkModule.IsTextInputActive();
    }
}
