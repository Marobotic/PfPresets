// Writes NativeMeter.Callouts/triggers: engine.js (runner + everything the sets share) and one file per trigger set,
// and NativeMeter.Callouts/triggers.json, which says what is in them. Run by build.sh; see README.md.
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

const list = [], odd = [];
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
}
const twice = list.flatMap((s) => [s.id === s.file.slice(0, -3) ? null : s.id, s.file.toLowerCase()]).filter((x) => x !== null).filter((id, i, a) => a.indexOf(id) !== i);
if (twice.length > 0) throw new Error(`set id used twice: ${twice}`);
fs.writeFileSync(manifest, `[\n${list.map((s) => JSON.stringify(s)).join(',\n')}\n]\n`);
const size = (f) => fs.statSync(path.join(out, f)).size;
console.log(`${list.length} sets, ${list.reduce((n, s) => n + s.triggers, 0)} triggers, ${list.reduce((n, s) => n + s.timelineTriggers, 0)} timeline triggers;`
  + ` engine ${size('engine.js')}, sets ${list.reduce((n, s) => n + size(s.file), 0)} bytes`);
if (odd.length > 0) console.log(odd.join('\n'));
