// Callouts for NativeMeter: cactbot's own trigger runner and timeline (Apache-2.0), with the drawing
// replaced by a queue the plugin reads. The trigger sets are pieces of their own (build.mjs), handed in with __add.
import logDefinitions from '../cactbot/resources/netlog_defs';
import Util from '../cactbot/resources/util';
import { RaidbossFileData } from '../cactbot/types/trigger';
import { PopupText, PopupTextGenerator, ProcessedTrigger, Text, TextText } from '../cactbot/ui/raidboss/popup-text';
import defaultOptions, { RaidbossOptions } from '../cactbot/ui/raidboss/raidboss_options';
import { TimelineController, TimelineLoader, TimelineUI } from '../cactbot/ui/raidboss/timeline';
import shared from './shared';

type Saved = {
  TriggerSetConfig?: RaidbossOptions['TriggerSetConfig'];
  triggerSets?: { [id: string]: { Output?: string } };
  triggers?: {
    [id: string]: {
      Output?: string;
      Duration?: number | string;
      BeforeSeconds?: number | string;
      DelayAdjust?: number | string;
      OutputStrings?: { [k: string]: string };
    };
  };
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const g = globalThis as any;

const queue: { id: string; type: Text; text: string; ms: number }[] = [];

// Copy of the unexported helper in popup-text.ts.
const triggerUpperCase = (s: string): string => s.replace(/[^\u03b1\u03b2\u03b3\u03b4]/g, (x) => x.toUpperCase());

// A trigger that throws. cactbot prints it, and for the part of a trigger that comes after a wait not even that; here it
// goes to the plugin's log, at most once a minute for each trigger.
const lastFailed: { [id: string]: number } = {};
const failed = (trigger: ProcessedTrigger, e: unknown) => {
  if (e === null || typeof e !== 'object')
    return; // a fight that ended lets go of what was waiting: no error
  const id = trigger.id ?? 'without a name', now = Date.now();
  if (now - (lastFailed[id] ?? -Infinity) < 60000)
    return;
  lastFailed[id] = now;
  const text = `${String(e)}\n${(e as Error).stack ?? ''}`;
  console.error(`Error in trigger: ${id}: ${text}`);
  g.__failed?.(id, text);
};
const watched = (trigger: ProcessedTrigger, wait: Promise<void> | undefined) =>
  wait && { then: (go: () => void) => wait.then(go).catch((e) => failed(trigger, e)) } as unknown as Promise<void>;

class Runner extends PopupText {
  byType = new Map<string, ProcessedTrigger[]>();
  override HookOverlays(): void {/* the plugin calls in directly */}
  override AddDebugInstructions(): void {/* noop */}
  override ReloadTimelines(): void {
    super.ReloadTimelines();
    this.byType = new Map();
    for (const t of this.netTriggers) {
      const name = (t as { type?: keyof typeof logDefinitions }).type;
      if (name === undefined)
        continue;
      const codes = name === 'Ability' ? ['21', '22'] : [logDefinitions[name].type];
      for (const c of codes)
        this.byType.set(c, [...this.byType.get(c) ?? [], t]);
    }
  }
  Line(raw: string): void {
    // Same as OnNetLog, but only looks at the triggers for this kind of line.
    const code = raw.slice(0, raw.indexOf('|'));
    const all = this.netTriggers;
    this.netTriggers = this.byType.get(code) ?? [];
    const mine = this.netTriggers;
    try {
      this.OnNetLog({ type: 'LogLine', line: [], rawLine: raw });
    } finally {
      if (this.netTriggers === mine)
        this.netTriggers = all;
    }
  }
  override OnTriggerInternal(...args: Parameters<PopupText['OnTriggerInternal']>): void {
    try {
      super.OnTriggerInternal(...args);
    } catch (e) {
      failed(args[0], e);
    }
  }
  override _onTriggerInternalDelaySeconds(h: Parameters<PopupText['_onTriggerInternalDelaySeconds']>[0]) {
    return watched(h.trigger, super._onTriggerInternalDelaySeconds(h));
  }
  override _onTriggerInternalPromise(h: Parameters<PopupText['_onTriggerInternalPromise']>[0]) {
    return watched(h.trigger, super._onTriggerInternalPromise(h));
  }
  override _createTextFor(
    h: Parameters<PopupText['_createTextFor']>[0],
    text: string,
    type: Text,
    _key: TextText,
    seconds: number,
  ): void {
    if (off.has(h.trigger.id ?? ''))
      return;
    // {{CD}} is where cactbot puts a running countdown; there is none here.
    text = text.replaceAll('{{CD}}', '').trim();
    queue.push({
      id: h.trigger.id ?? '',
      type,
      text: type === 'info' ? text : triggerUpperCase(text),
      ms: Math.round(seconds * 1000) || 0, // a trigger without the numbers it hoped for makes this NaN
    });
  }
  setParty(list: { id: string; name: string; worldId: number; job: number; inParty: boolean }[]) {
    this.partyTracker.onPartyChanged({ type: 'PartyChanged', party: list });
  }
  setPlayer(name: string, job: number, currentHP: number) {
    const detail = { name, job: Util.jobEnumToJob(job), currentHP };
    this.OnPlayerChange({ detail } as unknown as Parameters<PopupText['OnPlayerChange']>[0]);
  }
  info() {
    return {
      me: this.me, job: this.job, role: this.role, zone: this.zoneId, triggers: this.netTriggers.length,
      sets: this.triggerSets.map((s) => s.id), config: this.triggerSetConfig,
    };
  }
}

// cactbot's timeline without its bars: only the timeline triggers come out of it (as in html_timeline_ui.ts).
class NoBars extends TimelineUI {
  private popupText?: PopupTextGenerator;
  override SetPopupTextInterface(p: PopupTextGenerator): void {
    this.popupText = p;
  }
  override OnShowInfoText(text: string, now: number): void {
    this.popupText?.Info(text, now);
  }
  override OnShowAlertText(text: string, now: number): void {
    this.popupText?.Alert(text, now);
  }
  override OnShowAlarmText(text: string, now: number): void {
    this.popupText?.Alarm(text, now);
  }
  override OnTrigger(...[trigger, matches, now]: Parameters<TimelineUI['OnTrigger']>): void {
    this.popupText?.Trigger(trigger, matches, now);
  }
}

// The config page saves these as typed, so a number may come as text.
const seconds = (v: number | string | undefined) => {
  const n = parseFloat(String(v));
  return isNaN(n) ? undefined : n;
};
const positive = (v: number | string | undefined) => {
  const n = seconds(v);
  return n !== undefined && n > 0 ? n : undefined;
};

// Triggers switched off one by one. Looked at when a text is about to show, so a switch counts at once, also for a trigger
// that is waiting; the trigger itself still runs, others may need what it collects.
const off = new Set<string>();
// And what the player has edited: their own texts and times. cactbot looks a trigger's up once, when it is loaded, and
// keeps the object; so everyone has one from the start, and an edit is written into it. It counts at once that way.
type Edited = RaidbossOptions['PerTriggerAutoConfig'][string];
const edited: { [id: string]: Edited } = {};
const editedOf = (id: string): Edited => edited[id] ??= { OutputStrings: {} };
const switches = (saved: Saved) => {
  off.clear();
  for (const e of Object.values(edited)) {
    const strings = e.OutputStrings ?? {};
    for (const key of Object.keys(strings))
      delete strings[key];
    for (const key of Object.keys(e))
      delete e[key as keyof Edited];
    e.OutputStrings = strings;
  }
  for (const [id, t] of Object.entries(saved.triggers ?? {})) {
    if (typeof t !== 'object' || t === null)
      continue;
    if (t.Output === 'disabled')
      off.add(id);
    const duration = positive(t.Duration), before = positive(t.BeforeSeconds), delay = seconds(t.DelayAdjust), e = editedOf(id);
    Object.assign(e.OutputStrings ?? {}, t.OutputStrings);
    if (duration !== undefined)
      e.Duration = duration;
    if (before !== undefined)
      e.BeforeSeconds = before;
    if (delay !== undefined)
      e.DelayAdjust = delay;
  }
};

let r: Runner;
let timeline: TimelineController;
const files: RaidbossFileData = {};
g.__shared = shared;
g.__add = (name: string, file: RaidbossFileData[string]) => files[name] = file;
g.CALLOUTS = {
  init(savedJson: string) {
    const saved = JSON.parse(savedJson) as Saved;
    const auto = new Proxy(edited, { get: (_, id) => editedOf(String(id)) }) as RaidbossOptions['PerTriggerAutoConfig'];
    switches(saved);
    const setAuto: RaidbossOptions['PerTriggerSetAutoConfig'] = {};
    for (const [id, s] of Object.entries(saved.triggerSets ?? {})) {
      if (s?.Output === 'disabled')
        setAuto[id] = { TextAlertsEnabled: false };
    }
    const options: RaidbossOptions = {
      ...defaultOptions,
      AudioAllowed: false,
      SoundAlertsEnabled: false,
      TriggerSetConfig: saved.TriggerSetConfig ?? {},
      PerTriggerAutoConfig: auto,
      PerTriggerSetAutoConfig: setAuto,
    };
    timeline = new TimelineController(options, new NoBars(), files);
    r = new Runner(options, new TimelineLoader(timeline), files);
    timeline.SetPopupTextInterface(new PopupTextGenerator(r));
  },
  switches: (savedJson: string) => switches(JSON.parse(savedJson) as Saved),
  zone: (id: number) => r.OnChangeZone({ type: 'ChangeZone', zoneID: id, zoneName: `zone ${id}` }),
  player: (name: string, job: number, hp: number) => r.setPlayer(name, job, hp),
  party: (json: string) => r.setParty(JSON.parse(json)),
  combat: (on: boolean) => r.SetInCombat(on),
  line: (raw: string, now: number) => {
    g.__setNow(now);
    r.Line(raw);
    timeline.OnNetLog({ type: 'LogLine', line: [], rawLine: raw });
  },
  take: () => queue.length === 0 ? '' : JSON.stringify(queue.splice(0)),
  definitions: logDefinitions, // for synth.mjs
  info: () => JSON.stringify(r.info()),
};
