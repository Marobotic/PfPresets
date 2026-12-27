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

// Which ids the triggers listen for, per line type, so the plugin can skip everything else.
// null = take every line of that type.
const wants = () => {
  const out: { [code: string]: string[] | null } = {};
  for (const [code, list] of r.byType) {
    let ids: string[] | null = [];
    for (const t of list) {
      const p = (t as { netRegex?: { [k: string]: unknown } }).netRegex ?? {};
      const pair = p.pair as { key: string; value: string | string[] }[] | undefined;
      const v = code === '26' || code === '30'
        ? p.effectId
        : code === '273'
        ? p.category
        : code === '261'
        ? pair?.find((x) => x.key === 'BNpcID')?.value
        : code === '271' || code === '272' || code === '03'
        ? undefined
        : p.id;
      const vals = (Array.isArray(v) ? v : [v]) as unknown[];
      if (!vals.every((x) => typeof x === 'string' && /^[0-9A-Fa-f]+$/.test(x))) {
        ids = null;
        break;
      }
      ids.push(...vals as string[]);
    }
    out[code] = ids === null ? null : [...new Set(ids)];
  }
  return JSON.stringify(out);
};

// The config page saves these as typed, so a number may come as text.
const seconds = (v: number | string | undefined) => {
  const n = parseFloat(String(v));
  return isNaN(n) ? undefined : n;
};
const positive = (v: number | string | undefined) => {
  const n = seconds(v);
  return n !== undefined && n > 0 ? n : undefined;
};

let r: Runner;
let timeline: TimelineController;
const files: RaidbossFileData = {};
g.__shared = shared;
g.__add = (name: string, file: RaidbossFileData[string]) => files[name] = file;
g.CALLOUTS = {
  init(savedJson: string) {
    const saved = JSON.parse(savedJson) as Saved;
    const auto: RaidbossOptions['PerTriggerAutoConfig'] = {};
    for (const [id, t] of Object.entries(saved.triggers ?? {})) {
      if (typeof t !== 'object' || t === null)
        continue;
      const duration = positive(t.Duration), before = positive(t.BeforeSeconds), delay = seconds(t.DelayAdjust);
      auto[id] = {
        ...(t.OutputStrings ? { OutputStrings: t.OutputStrings } : {}),
        ...(duration !== undefined ? { Duration: duration } : {}),
        ...(before !== undefined ? { BeforeSeconds: before } : {}),
        ...(delay !== undefined ? { DelayAdjust: delay } : {}),
        ...(t.Output === 'disabled' ? { TextAlertsEnabled: false } : {}),
      };
    }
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
  wants,
  definitions: logDefinitions, // for synth.mjs
  info: () => JSON.stringify(r.info()),
};
