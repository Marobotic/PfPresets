// Writes NativeMeter.Callouts/triggers: engine.js (runner + everything the sets share) and one file per trigger set,
// and NativeMeter.Callouts/triggers.json, which says what is in them. triggers/names.json lists every trigger that can show
// text, and triggers/texts.json what they say and what a duty lets its player choose, for the settings page. Run by
// build.sh; see README.md.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const work = path.resolve('.work'), cactbot = path.join(work, 'cactbot'), data = path.join(cactbot, 'ui/raidboss/data');
const out = path.resolve('../../NativeMeter.Callouts/triggers'), manifest = path.resolve('../../NativeMeter.Callouts/triggers.json');
const esbuild = createRequire(path.join(work, 'x.js'))('esbuild');
const slash = (p) => p.replaceAll('\\', '/');
const commit = execFileSync('git', ['-C', cactbot, 'rev-parse', '--short', 'HEAD']).toString().trim();
const banner = `/* Contains cactbot (https://github.com/OverlayPlugin/cactbot), Apache License 2.0. Built from commit ${commit}. */\n`;
const common = {
  bundle: true, write: false, format: 'iife', target: 'es2020', charset: 'utf8', minifyWhitespace: true, minifySyntax: true,
  logLevel: 'error', absWorkingDir: work, nodePaths: [path.join(work, 'node_modules')],
};

// Same order as cactbot's own list of files (webpack/loaders/manifest-loader.ts).
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((f) => f.isDirectory() ? walk(path.join(dir, f.name)) : path.join(dir, f.name));
const names = walk(data).filter((f) => f.endsWith('.ts')).map((f) => slash(path.relative(data, f)));

// What the sets import from resources/ is built once, into the engine.
const shared = [...new Set(names.flatMap((n) =>
  [...fs.readFileSync(path.join(data, n), 'utf8').matchAll(/^import (?!type\b).*?from '([^']*resources\/[^']+)'/gms)]
    .map((m) => slash(path.relative(cactbot, path.resolve(data, path.dirname(n), m[1]))))))].sort();
fs.mkdirSync(path.join(work, 'engine'), { recursive: true });
fs.copyFileSync('entry.ts', path.join(work, 'engine/entry.ts'));
fs.writeFileSync(path.join(work, 'engine/shared.ts'),
  shared.map((s, i) => `import * as m${i} from '../cactbot/${s}';\n`).join('')
    + `export default { ${shared.map((s, i) => `'${s}': m${i}`).join(', ')} };\n`);

// Half a runner of zone names, there only for the player's own trigger files.
const noZoneInfo = { name: 'no-zone-info', setup: (b) => b.onLoad({ filter: /resources[\\/]zone_info\.ts$/ }, () => ({ contents: 'export default {};' })) };
const engine = (await esbuild.build({ ...common, plugins: [noZoneInfo], entryPoints: [path.join(work, 'engine/entry.ts')] })).outputFiles[0].text;
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'engine.js'), banner + fs.readFileSync('prelude.js', 'utf8') + engine);

// The build reads the sets the way the plugin does.
const box = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(out, 'engine.js'), 'utf8'), box);

const fromEngine = {
  name: 'from-engine',
  setup(b) {
    b.onResolve({ filter: /resources\// }, (a) => ({ path: slash(path.relative(cactbot, path.resolve(a.resolveDir, a.path))), namespace: 'engine' }));
    b.onLoad({ filter: /.*/, namespace: 'engine' }, (a) => {
      if (!shared.includes(a.path)) throw new Error(`${a.path} is not in the engine`);
      const { default: _, ...named } = box.__shared[a.path];
      return { contents: `const m = __shared[${JSON.stringify(a.path)}]; export default m.default; export const { ${Object.keys(named).join(', ')} } = m;` };
    });
  },
};
const build = async (name, timelineFile) => {
  const at = path.posix.dirname(name);
  // Without timeline triggers a timeline would only draw bars, so it stays out. Comments go too.
  const timeline = timelineFile && fs.readFileSync(path.join(data, at, timelineFile), 'utf8')
    .split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).join('\n');
  const contents = `import set from './${path.posix.basename(name)}';\n`
    + (timeline ? `__add(${JSON.stringify(`${at}/${timelineFile}`)}, ${JSON.stringify(timeline)});\n` : timelineFile === null ? 'delete set.timelineFile; delete set.timeline;\n' : '')
    + `__add(${JSON.stringify(name)}, set);`;
  return (await esbuild.build({ ...common, plugins: [fromEngine], stdin: { contents, resolveDir: path.join(data, at), loader: 'ts' } })).outputFiles[0].text;
};

const { ZoneId, ZoneInfo, ContentType, logDefinitions, regexes } = await (async () => {
  const code = (await esbuild.build({ ...common, format: 'cjs', stdin: { resolveDir: cactbot, loader: 'ts', contents: `
    export { default as ZoneId } from './resources/zone_id'; export { default as ZoneInfo } from './resources/zone_info';
    export { default as ContentType } from './resources/content_type'; export { default as logDefinitions } from './resources/netlog_defs';
    export { regexes } from './ui/raidboss/timeline_parser';` } })).outputFiles[0].text;
  const m = { exports: {} };
  new Function('module', 'exports', 'window', code)(m, m.exports, { location: { search: '' } });
  return m.exports;
})();
const codes = (type) => type === 'Ability' ? [21, 22] : [Number(logDefinitions[type].type)];
const expansions = ['A Realm Reborn', 'Heavensward', 'Stormblood', 'Shadowbringers', 'Endwalker', 'Dawntrail'];
const contentName = Object.fromEntries(Object.entries(ContentType).map(([k, v]) => [v, k]));
const zoneKey = Object.fromEntries(Object.entries(ZoneId).map(([k, v]) => [v, k]));

// cactbot's ContentType, split further by the difficulty in its zone names; hard fights without one in the name
// ("The Minstrel's Ballad: ...") have it in cactbot's file name.
const category = (file, zone) => {
  const type = contentName[ZoneInfo[zone]?.contentType], name = ZoneInfo[zone]?.name.en ?? '';
  if (zone === null) return 'General';
  if (type === 'UltimateRaids') return 'Ultimate';
  if (type === 'ChaoticAllianceRaid') return 'Alliance';
  if (type === 'Raids') return /\(Savage\)/.test(name) ? 'Savage' : file.includes('/alliance/') ? 'Alliance' : 'Raid';
  if (type === 'Trials') return /\((Extreme|Unreal)\)/.test(name) || /-(ex|un)\.ts$/.test(file) ? 'Extreme' : 'Trial';
  if (type === 'Dungeons') return 'Dungeon';
  if (type === 'VCDungeonFinder') return 'Criterion';
  if (type === 'DeepDungeons' || type === 'DeepDungeonExtras') return 'Deep Dungeon';
  if (type === 'Eureka' || type === 'SaveTheQueen' || type === 'OccultCrescent' || type === 'DisciplesOfTheLand' || file.includes('/hunts/')) return 'Field';
  return 'Other';
};

// What a trigger is about, known for certain only where its text is one of cactbot's ready-made ones.
const topics = {
  'tankbuster': ['tankBuster', 'tankBusterSwap', 'tankCleave', 'sharedTankBuster', 'miniBuster'],
  'aoe': ['aoe', 'bigAoe', 'bleedAoe', 'hpTo1Aoe'],
  'spread': ['spread'],
  'stack': ['stackMarker', 'getTogether', 'stackMarkerOn', 'stackInTower', 'stackMiddle', 'doritoStack', 'stackPartner', 'healerGroups'],
  'stack spread': ['spreadThenStack', 'stackThenSpread'],
  'knockback': ['knockback', 'knockbackOn'],
  'draw in': ['drawIn'],
  'look': ['lookTowards', 'lookAway', 'lookAwayFromTarget', 'lookAwayFromSource'],
  'interrupt': ['interrupt', 'interruptIfPossible'],
  'stun': ['stun', 'stunIfPossible'],
  'interrupt stun': ['stunOrInterruptIfPossible'],
  'adds': ['killAdds', 'killExtraAdd'],
  'towers': ['getTowers'],
};
const topicOf = Object.fromEntries(Object.entries(topics).flatMap(([topic, names]) => names.map((n) => [n, topic])));
const readyMade = new WeakMap(), responses = box.__shared['resources/responses'].Responses;
for (const [name, make] of Object.entries(responses)) {
  responses[name] = (...a) => {
    const response = make(...a);
    readyMade.set(response, name);
    return response;
  };
}
for (const n of Object.keys(topicOf)) if (!responses[n]) throw new Error(`cactbot has no response ${n} any more`);

// The words nearly all of a set's ids start with say which duty it is, which the row above them says already.
const shortNames = (ids) => {
  const words = ids.map((id) => id.split(' '));
  const prefix = [];
  while (ids.length > 2) {
    const next = new Map();
    for (const w of words) {
      if (w.length > prefix.length + 1 && prefix.every((p, i) => w[i] === p)) next.set(w[prefix.length], (next.get(w[prefix.length]) ?? 0) + 1);
    }
    const [word, count] = [...next].sort((a, b) => b[1] - a[1])[0] ?? [null, 0];
    if (count < ids.length * 0.8) break;
    prefix.push(word);
  }
  return words.map((w) => (w.length > prefix.length && prefix.every((p, i) => w[i] === p) ? w.slice(prefix.length) : w).join(' '));
};

// Every trigger that can put text on screen: not those that only collect what others need, or only make a sound.
const shown = (triggers) => {
  const found = new Map();
  for (const t of triggers) {
    const direct = ['info', 'alert', 'alarm'].filter((k) => t[`${k}Text`]);
    if (!t.id || direct.length === 0 && !t.response) continue;
    const made = t.response && readyMade.get(t.response);
    let kinds = t.response ? [] : direct;
    if (made) {
      const parts = typeof t.response === 'function' ? t.response({}, {}, {}) : t.response;
      kinds = ['info', 'alert', 'alarm'].filter((k) => parts[`${k}Text`] || direct.includes(k));
    }
    found.set(t.id, { id: t.id, ...(kinds.length === 1 ? { kind: kinds[0] } : {}), ...(topicOf[made] ? { topic: topicOf[made] } : {}) });
  }
  const short = shortNames([...found.keys()]);
  return [...found.values()].map(({ id, ...rest }, i) => ({ id, name: short[i], ...rest }));
};

// What a trigger can say, in English, by cactbot's names for its texts: "${player}" is filled in in the fight. As in cactbot's
// own config page: a response only says so while it is asked, by somebody of the right role, and may throw on made-up data.
const party = new Proxy({}, { get: (_, name) => name === 'partyNames' || name === 'partyIds' || name === 'details' ? [] : name === 'member' ? (n) => n ?? '???' : () => undefined });
const players = [['Tini Poutini', 'GNB', 'tank'], ['Potato Chippy', 'WHM', 'healer'], ['Tater Tot', 'BLM', 'dps'], ['Hash Brown', 'DRG', 'dps'], ['Aloo Gobi', 'BLU', 'dps']];
const matches = { 1: 'Tini Poutini', sourceId: '41234567', source: 'Enemy', id: '1234', ability: 'Ability', targetId: '1234567', target: 'Tini Poutini', flags: '', x: '100', y: '100', z: '0', heading: '0', npcId: '', effect: 'Effect', duration: '30', code: '00', line: '', name: 'Name' };
const textsOf = (t) => {
  const strings = { ...t.outputStrings };
  const output = new Proxy({}, {
    set: (_, name, value) => name === 'responseOutputStrings' ? (Object.assign(strings, value), true) : true,
    get: () => () => undefined,
  });
  if (typeof t.response === 'function') for (const [me, job, role] of players) {
    const no = () => false;
    const data = { me, job, role, party, lang: 'en', parserLang: 'en', displayLang: 'en', currentHP: 1000, options: {}, inCombat: true, triggerSetConfig: {},
      ShortName: (x) => x ?? '???', StopCombat: () => {}, ParseLocaleFloat: parseFloat, CanStun: no, CanSilence: no, CanSleep: no, CanCleanse: no, CanFeint: no, CanAddle: no };
    try {
      let response = t.response;
      while (typeof response === 'function') response = response(data, matches, output);
      if (response) break;
    } catch { /* made-up data */ }
  }
  return Object.fromEntries(Object.entries(strings).map(([name, s]) => [name, typeof s === 'string' ? s : s?.en]).filter(([, s]) => typeof s === 'string'));
};
const edits = (triggers) => Object.fromEntries(triggers.map((t) => {
  const texts = textsOf(t);
  if (Object.keys(texts).length === 0) odd.push(`no texts to edit: ${t.id}`);
  return [t.id, { texts, ...(typeof t.durationSeconds === 'number' ? { seconds: t.durationSeconds } : {}) }];
}));

// What a duty lets its player choose: which strategy it is done by, mostly.
const optionsOf = (config) => (config ?? []).map((c) => {
  if (!['select', 'checkbox', 'string'].includes(c.type)) throw new Error(`an option of a new kind: ${c.id}, ${c.type}`);
  return { id: c.id, name: c.name.en, type: c.type, default: typeof c.default === 'function' ? '' : c.default, ...(c.type === 'select' ? { choices: Object.entries(c.options.en) } : {}) };
});

const list = [], odd = [], named = [], said = [];
for (const name of names) {
  let set;
  const read = async (timelineFile) => {
    const code = await build(name, timelineFile);
    box.__add = (n, s) => { if (n === name) set = s; };
    vm.runInContext(code, box);
    return code;
  };
  let code = await read();
  const live = (t) => !t.disabled;
  const triggers = (set.triggers ?? []).filter(live), timed = (set.timelineTriggers ?? []).filter(live);
  if (triggers.length + timed.length === 0) { // only a timeline bar so far
    odd.push(`left out, no triggers: ${name}`);
    continue;
  }
  if (timed.length > 0 || typeof set.timeline !== 'undefined' && name.startsWith('00-misc')) code = await read(set.timelineFile);
  else if (set.timelineFile !== undefined || set.timeline !== undefined) code = await read(null);
  const types = new Set(triggers.flatMap((t) => codes(t.type)));
  if (timed.length > 0 && set.timelineFile) {
    for (const l of fs.readFileSync(path.join(data, path.posix.dirname(name), set.timelineFile), 'utf8').split('\n').map((l) => l.trim())) {
      const m = !l.startsWith('#') && regexes.syncNetRegex.exec(l);
      if (m) for (const c of codes(m.groups.netRegexType)) types.add(c);
    }
  }
  const zones = set.zoneId === null ? [] : [set.zoneId].flat(), first = set.zoneId === null ? null : zones[0];
  const info = ZoneInfo[first];
  if (first !== null && !info) odd.push(`${name}: no zone info for ${zones}`);
  const source = fs.readFileSync(path.join(data, name), 'utf8');
  const file = `${set.id.replace(/\W+/g, '')}.js`; // "Jeuno: The First Walk"
  list.push({
    id: set.id, file, zoneIds: zones,
    zoneLabel: set.zoneLabel?.en ?? (first === null ? 'Everywhere' : info?.name.en.replace(/<[^>]+>/g, '').replace(/ +/g, ' ') ?? zoneKey[first]),
    expansion: first === null ? 'Any' : expansions[info?.exVersion ?? Number(name.slice(0, 2)) - 2], category: category(name, first),
    triggers: triggers.length, timelineTriggers: timed.length, lineTypes: [...types].sort((a, b) => a - b),
    events: [
      ...(/data\.currentHP\b/.test(source) ? ['onPlayerChangedEvent'] : []),
      ...(/data\.party\b/.test(source) ? ['PartyChanged'] : []),
      ...(/data\.inCombat\b/.test(source) ? ['onInCombatChangedEvent'] : []),
      ...(/getCombatants|watchCombatant/.test(source) ? ['getCombatants'] : []),
    ],
    source: name,
  });
  fs.writeFileSync(path.join(out, file), code);
  const texts = shown([...triggers, ...timed]), ids = new Set(texts.map((t) => t.id));
  named.push([set.id, texts]);
  said.push([set.id, { options: optionsOf(set.config), triggers: edits([...triggers, ...timed].filter((t) => ids.has(t.id))) }]);
}
const twice = list.flatMap((s) => [s.id === s.file.slice(0, -3) ? null : s.id, s.file.toLowerCase()]).filter((x) => x !== null).filter((id, i, a) => a.indexOf(id) !== i);
if (twice.length > 0) throw new Error(`set id used twice: ${twice}`);
fs.writeFileSync(manifest, `[\n${list.map((s) => JSON.stringify(s)).join(',\n')}\n]\n`);
// In the zip beside the sets: the plugin reads it only when the settings page opens a duty or searches.
fs.writeFileSync(path.join(out, 'names.json'), `{\n${named.map(([id, t]) => `${JSON.stringify(id)}:${JSON.stringify(t)}`).join(',\n')}\n}\n`);
fs.writeFileSync(path.join(out, 'texts.json'), `{\n${said.map(([id, t]) => `${JSON.stringify(id)}:${JSON.stringify(t)}`).join(',\n')}\n}\n`);
console.log(`${said.reduce((n, [, s]) => n + Object.values(s.triggers).filter((t) => Object.keys(t.texts).length > 0).length, 0)} triggers with texts to edit, ${said.reduce((n, [, s]) => n + s.options.length, 0)} options in ${said.filter(([, s]) => s.options.length > 0).length} sets`);
const all = named.flatMap(([, t]) => t);
console.log(`${all.length} triggers that show text, ${all.filter((t) => t.kind).length} with one kind, ${all.filter((t) => t.topic).length} with a topic`);
const size = (f) => fs.statSync(path.join(out, f)).size;
console.log(`${list.length} sets, ${list.reduce((n, s) => n + s.triggers, 0)} triggers, ${list.reduce((n, s) => n + s.timelineTriggers, 0)} timeline triggers;`
  + ` engine ${size('engine.js')}, sets ${list.reduce((n, s) => n + size(s.file), 0)} bytes`);
if (odd.length > 0) console.log(odd.join('\n'));
