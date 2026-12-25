# Dancing Mad callouts

`NativeMeter.Callouts/dmu-engine.js` is cactbot's own trigger runner (`popup-text.ts`) and trigger file
(`dancing_mad.ts`), bundled with `prelude.js` (clock and timers) and `entry.ts` (drawing replaced by a queue).
The plugin runs it in Jint and feeds it game events written as network-log lines (`EventLines`, `CalloutCapture`).

- Update after a cactbot change: `tools/callouts/build.sh`, then rebuild the plugin and run the tests.
- Check against a real log: cut the zone-1363 part of a `Network_*.log`, then
  `node events.js cut.log run.ev` and `node ref.js run.ev settings-example.json out.ref "Player Name"`.
  `ref.js` is cactbot's untouched code path on Node; the plugin engine must give the same lines.
- Settings live in `pluginConfigs/NativeMeter/callouts.json`; `cactbot` there has cactbot's own option names.
- Only `dancing_mad.ts` is loaded: no other fights, and not cactbot's general triggers (Provoke, Shirk, invulns, ready check).
- Position packet: `CalloutCapture.SetPositionIndex`. If a patch moves it, the plugin notices and reads the object table.
