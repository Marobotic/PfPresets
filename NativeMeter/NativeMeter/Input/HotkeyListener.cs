using System;
using Dalamud.Game.ClientState.Keys;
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
    private long heldAskedAt; // when the settings page last asked for a new hotkey; none fires while it does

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

        if (rising && !IsTextInputActive() && Environment.TickCount64 - heldAskedAt > 250) Pressed?.Invoke();
    }

    /// <summary>
    /// The keys being pressed now, for picking a new hotkey: null until one that isn't a modifier is down.
    /// </summary>
    public Hotkey? Held() {
        heldAskedAt = Environment.TickCount64;
        foreach (var key in keyState.GetValidVirtualKeys()) {
            if (!keyState[key] || Hotkey.IsModifier(key)) continue;
            return new Hotkey(key, keyState[VirtualKey.CONTROL], keyState[VirtualKey.SHIFT], keyState[VirtualKey.MENU]);
        }
        return null;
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
