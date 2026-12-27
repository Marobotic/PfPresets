# Callouts

`NativeMeter.Callouts/triggers/` is cactbot, packed for the plugin: `engine.js` is its own trigger runner
(`popup-text.ts`) and timeline (`timeline.ts`) with what all sets share, plus `prelude.js` (clock and timers) and `entry.ts`
(drawing replaced by a queue). Every trigger set is a file of its own, with its timeline when it has timeline triggers.
`triggers.json` says for each set which zones it is for, how much is in it and which log lines it needs.
The build zips them into the DLL. The plugin runs them in Jint and loads only what is turned on for the current zone.

- Update after a cactbot change: `tools/callouts/build.sh`, then rebuild the plugin, run the tests and the two checks below.
- What goes in: whole lines of the log (`CalloutWorker` is an `ILogLineSink`), and zone, player, party and combat, which
  are not log lines. "getCombatants" is answered from the log (`Combatants.cs`).
- Which sets can run is decided by the lines the game capture writes (`EventLines.Types`); the settings page greys out the others.
- A trigger that throws goes to the plugin's log, at most once a minute for each (`failed` in `entry.ts`); the others carry on.
- Sets that only have a timeline bar are left out, and so are the sounds, the speech and the running countdown in a text.
- Settings live in `pluginConfigs/PfPresets/callouts.json`: `sets` is what is turned on, `cactbot` has cactbot's own option names.

## Checks

Both compare every callout (time, kind, duration, trigger, text) with cactbot's own code on Node (`ref.ts`, all its files).

    ./build.sh && node ref.js build
    dotnet build replay -c Release -o .work/replay
    ./check.sh - some.log other.log      # real logs: one stay in a duty each; - = no settings, or settings-example.json
    ./fuzz.sh                            # made-up fights for every set (synth.mjs)
    .work/replay/replay sets 0 1         # loads every set: errors, time, memory

`check.sh` compares twice when a fight looks up combatants. cactbot's log emulator answers from the whole log, future
included, so it can be wrong where the game would not be; the second run ("as in the game") only knows the log so far.

Dancing Mad still runs on single events (`EventLines`, `CalloutCapture`). Position packet: `CalloutCapture.SetPositionIndex`.
If a patch moves it, the plugin notices and reads the object table.
