// Dancing Mad callouts for NativeMeter: cactbot's own trigger runner and trigger file (Apache-2.0),
// with the drawing replaced by a queue the plugin reads.
import logDefinitions from '../cactbot/resources/netlog_defs';
import Util from '../cactbot/resources/util';
import dancingMad from '../cactbot/ui/raidboss/data/07-dt/ultimate/dancing_mad';
import { PopupText, ProcessedTrigger, Text, TextText } from '../cactbot/ui/raidboss/popup-text';
import defaultOptions, { RaidbossOptions } from '../cactbot/ui/raidboss/raidboss_options';
import { TimelineLoader } from '../cactbot/ui/raidboss/timeline';

type Saved = {
  TriggerSetConfig?: RaidbossOptions['TriggerSetConfig'];
  triggers?: { [id: string]: { Output?: string; Duration?: number; DelayAdjust?: number; OutputStrings?: { [k: string]: string } } };
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const g = globalThis as any;

const noTimeline = {
  IsReady: () => true,
  SetTimelines: () => {/* noop */},
  StopCombat: () => {/* noop */},
} as unknown as TimelineLoader;

const queue: { id: string; type: Text; text: string; ms: number }[] = [];

// Copy of the unexported helper in popup-text.ts.
const triggerUpperCase = (s: string): string => s.replace(/[^\u03b1\u03b2\u03b3\u03b4]/g, (x) => x.toUpperCase());

class Runner extends PopupText {
  byType = new Map<string, ProcessedTrigger[]>();
  fast = true;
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
    if (this.fast) {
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
      return;
    }
    this.OnNetLog({ type: 'LogLine', line: [], rawLine: raw });
  }
  override _createTextFor(
    h: Parameters<PopupText['_createTextFor']>[0],
    text: string,
    type: Text,
    _key: TextText,
    seconds: number,
  ): void {
    queue.push({
      id: h.trigger.id ?? '',
      type,
      text: type === 'info' ? text : triggerUpperCase(text),
      ms: Math.round(seconds * 1000),
    });
  }
  setParty(list: { id: string; name: string; worldId: number; job: number; inParty: boolean }[]) {
    this.partyTracker.onPartyChanged({ type: 'PartyChanged', party: list });
  }
  setPlayer(name: string, job: number) {
    const detail = { name, job: Util.jobEnumToJob(job), currentHP: 1 };
    this.OnPlayerChange({ detail } as unknown as Parameters<PopupText['OnPlayerChange']>[0]);
  }
  info() {
    return {
      me: this.me, job: this.job, role: this.role, zone: this.zoneId, triggers: this.netTriggers.length,
      config: this.triggerSetConfig,
    };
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

let r: Runner;
g.DMU = {
  init(savedJson: string, fast = true) {
    const saved = JSON.parse(savedJson) as Saved;
    const auto: RaidbossOptions['PerTriggerAutoConfig'] = {};
    for (const [id, t] of Object.entries(saved.triggers ?? {})) {
      auto[id] = {
        ...(t.OutputStrings ? { OutputStrings: t.OutputStrings } : {}),
        ...(typeof t.Duration === 'number' ? { Duration: t.Duration } : {}),
        ...(typeof t.DelayAdjust === 'number' ? { DelayAdjust: t.DelayAdjust } : {}),
        ...(t.Output === 'disabled' ? { TextAlertsEnabled: false } : {}),
      };
    }
    const options: RaidbossOptions = {
      ...defaultOptions,
      AudioAllowed: false,
      SoundAlertsEnabled: false,
      TriggerSetConfig: saved.TriggerSetConfig ?? {},
      PerTriggerAutoConfig: auto,
    };
    r = new Runner(options, noTimeline, { '07-dt/ultimate/dancing_mad.ts': dancingMad as never });
    r.fast = fast;
  },
  zone: (id: number) => r.OnChangeZone({ type: 'ChangeZone', zoneID: id, zoneName: `zone ${id}` }),
  player: (name: string, job: number) => r.setPlayer(name, job),
  party: (json: string) => r.setParty(JSON.parse(json)),
  combat: (on: boolean) => r.SetInCombat(on),
  line: (raw: string, now: number) => {
    g.__setNow(now);
    r.Line(raw);
  },
  take: () => queue.length === 0 ? '' : JSON.stringify(queue.splice(0)),
  wants,
  info: () => JSON.stringify(r.info()),
};
