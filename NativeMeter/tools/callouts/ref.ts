// The reference for the check in README.md: cactbot as it is, with every file it ships, on Node. It gets its events the
// way OverlayPlugin sends them, and "getCombatants" is answered by cactbot's own log emulator. Only the drawing is caught.
import { addOverlayListener, dispatchOverlayEvent, setOverlayHandlerOverride } from '../cactbot/resources/overlay_plugin_api';
import Util from '../cactbot/resources/util';
import Combatant from '../cactbot/ui/raidboss/emulator/data/Combatant';
import CombatantState from '../cactbot/ui/raidboss/emulator/data/CombatantState';
import CombatantTracker from '../cactbot/ui/raidboss/emulator/data/CombatantTracker';
import LineEvent from '../cactbot/ui/raidboss/emulator/data/network_log_converter/LineEvent';
import LogRepository from '../cactbot/ui/raidboss/emulator/data/network_log_converter/LogRepository';
import ParseLine from '../cactbot/ui/raidboss/emulator/data/network_log_converter/ParseLine';
import RaidEmulatorOverlayApiHook from '../cactbot/ui/raidboss/emulator/overrides/RaidEmulatorOverlayApiHook';
import { PopupText, PopupTextGenerator } from '../cactbot/ui/raidboss/popup-text';
import defaultOptions from '../cactbot/ui/raidboss/raidboss_options';
import { TimelineController, TimelineLoader, TimelineUI } from '../cactbot/ui/raidboss/timeline';
import files from './all-files';

/* eslint-disable @typescript-eslint/no-explicit-any */
const g = globalThis as any;
const out: any[] = [];
let combatantCalls = 0;

class Caught extends PopupText {
  override _createTextFor(h: any, text: string, type: any, _key: any, seconds: number): void {
    const shown = type === 'info' ? text : text.replace(/[^αβγδ]/g, (x) => x.toUpperCase());
    out.push([type, Math.round(seconds * 1000) || 0, h.trigger.id ?? '', shown]);
  }
}
class Forward extends TimelineUI {
  p?: PopupTextGenerator;
  override SetPopupTextInterface(p: PopupTextGenerator): void { this.p = p; }
  override OnShowInfoText(t: string, n: number): void { this.p?.Info(t, n); }
  override OnShowAlertText(t: string, n: number): void { this.p?.Alert(t, n); }
  override OnShowAlarmText(t: string, n: number): void { this.p?.Alarm(t, n); }
  override OnTrigger(a: any, b: any, c: any): void { this.p?.Trigger(a, b, c); }
}

g.REF = {
  init(saved: any, lines: () => string[], live: boolean) {
    const options: any = { ...defaultOptions, AudioAllowed: false, TriggerSetConfig: saved.TriggerSetConfig ?? {}, PerTriggerAutoConfig: saved.triggers ?? {} };
    const track = (some: string[]) => {
      const repo = new LogRepository();
      return new CombatantTracker(some.map((l) => ParseLine.parse(repo, l)).filter((l): l is LineEvent => l !== undefined), 'en');
    };
    let known: CombatantTracker | undefined;
    const hook = new RaidEmulatorOverlayApiHook({
      on: () => {/* the clock is set below */},
      get currentEncounter() {
        ++combatantCalls;
        return { encounter: { combatantTracker: known ??= track(lines()) } };
      },
    } as any);
    g.__at = (t: number) => hook.currentLogTime = t;
    // The emulator has read the whole log: names from later in it, actors that have left, and nobody who isn't mentioned
    // again. The game's memory only knows the present, so this gives the same tracker the log as far as it has come.
    if (live) {
      // As it is, this drops an actor's newest state: it takes "same as the first state" for "unchanged", and the
      // tracker has written the newest one into the first.
      (Combatant.prototype as any).finalize = function(this: any) {
        let state = {};
        for (const at of Object.keys(this.tempStates).map(Number).sort((a, b) => a - b)) {
          state = { ...state, ...this.tempStates[at] };
          this.states[at] = new CombatantState(state, false);
          this.stateIndexes.push(at);
        }
        this.reverseStateIndexes = [...this.stateIndexes].reverse();
      };
      setOverlayHandlerOverride('getCombatants', (msg: any) => {
        const ids = msg.ids ?? [], names = msg.names ?? [], left = new Set<string>(), past = lines().slice(0, g.__sent);
        for (const f of past.map((l) => l.split('|', 4) as string[])) {
          if (f[0] === '04' || f[0] === '261' && f[2] === 'Remove')
            left.add(f[0] === '04' ? f[2]! : f[3]!);
          else if (f[0] === '03' || f[0] === '261')
            left.delete(f[0] === '03' ? f[2]! : f[3]!);
        }
        const all = Object.entries(track(past).combatants).filter(([id]) => !left.has(id))
          .map(([id, c]) => ({ id: parseInt(id, 16), c: c.getState(c.lastStateTimestamp).fullClone() }))
          .filter(({ id, c }) => ids.length + names.length === 0 || ids.includes(id) || names.includes(c.Name));
        return Promise.resolve({ combatants: all.map(({ c }) => c) }) as any;
      });
    }
    // As in raidboss.ts.
    const timeline = new TimelineController(options, new Forward(), files as any);
    const popup = new Caught(options, new TimelineLoader(timeline), files as any);
    timeline.SetPopupTextInterface(new PopupTextGenerator(popup));
    addOverlayListener('onLogEvent', (e) => timeline.OnLogEvent(e));
    addOverlayListener('LogLine', (e) => timeline.OnNetLog(e));
  },
  send: (e: any) => dispatchOverlayEvent(e),
  job: (n: number) => Util.jobEnumToJob(n),
  take: () => out.splice(0),
  combatantCalls: () => combatantCalls,
};
