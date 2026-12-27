// Made-up fights for every trigger set, for the many no real log exists for: each trigger's line several times, with
// changing actors and places, and the timeline's own lines at their times. They make no sense as fights, but cactbot
// (ref.js) and the plugin (replay) have to make the same of them.
// usage: synth.mjs <pieces>     writes .work/run/synth<n>.ev
import fs from 'node:fs';
import vm from 'node:vm';

const dir = '../../NativeMeter.Callouts/', pieces = Number(process.argv[2] ?? 4);
const list = JSON.parse(fs.readFileSync(`${dir}triggers.json`, 'utf8'));
const box = vm.createContext({});
vm.runInContext(fs.readFileSync(`${dir}triggers/engine.js`, 'utf8'), box);
const defs = box.CALLOUTS.definitions;
let seed = 7;
const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n, pick = (a) => a[rnd(a.length)];
const party = ['Test Player', 'Alpha Tank', 'Bravo Tank', 'Charlie Heal', 'Delta Heal', 'Echo Melee', 'Foxtrot Range', 'Golf Caster']
  .map((name, i) => ({ id: `1000000${i + 1}`, name, worldId: 75, job: [28, 19, 21, 24, 33, 20, 23, 25][i], inParty: true }));
const enemies = ['40000001', '40000002', '40000003', '40000004'];
const wants = (v) => (Array.isArray(v) ? v : [v]).map(String);

// A value for one field: one the trigger asks for, or something of the right kind.
const value = (field, asked) => {
  const hex = (n) => rnd(n).toString(16).toUpperCase();
  const guess = () => {
    if (/^(sourceId|id|npcId|instance)$/.test(field) && !/^ability/.test(field)) return pick(enemies);
    if (/Id$/.test(field)) return pick([...party.map((p) => p.id), ...enemies]);
    if (/^(target|name)$/.test(field)) return pick(party).name;
    if (/^(x|targetX|y|targetY)$/.test(field)) return (80 + rnd(4001) / 100).toFixed(4);
    if (/^(z|targetZ)$/.test(field)) return '0.0000';
    if (/eading$/.test(field)) return ((rnd(6283) - 3141) / 1000).toFixed(4);
    if (/^(duration|castTime)$/.test(field)) return (3 + rnd(60)).toFixed(2);
    if (/^count$/.test(field)) return `0${rnd(5)}`;
    if (/[Hh]p$/.test(field)) return String(1 + rnd(100000));
    return hex(0x10000).padStart(4, '0');
  };
  if (asked === undefined) return guess();
  const v = pick(wants(asked));
  if (/^[\w '.:-]*$/.test(v)) return v;
  let re;
  try { re = new RegExp(`^(?:${v})$`, 'i'); } catch { return undefined; }
  for (let i = 0; i < 200; i++) {
    const x = pick([guess, () => hex(0x100).padStart(2, '0'), () => hex(0x10000), () => pick(enemies), () => pick(party).id, () => pick(party).name, () => String(rnd(10)), () => hex(0x7fffffff).padStart(8, '0'),
      () => v.replace(/\\(.)/g, '$1').replace(/\(\?:|\(|\)|\^|\$/g, '').split('|')[0].replace(/\.[*+]\??/g, 'x').replace(/\{\d+\}|\?/g, '')])();
    if (re.test(x)) return x;
  }
  return undefined;
};
const line = (type, asked, at) => {
  const d = defs[type], f = [];
  for (const [name, i] of Object.entries(d.fields)) {
    f[i] = name === 'type' ? (type === 'Ability' ? pick(['21', '22']) : d.type) : name === 'timestamp' ? new Date(at).toISOString().replace('Z', '0000+00:00')
      : value(name, asked?.[name]);
    if (f[i] === undefined) return null;
  }
  for (const [id, name] of [['targetId', 'target'], ['sourceId', 'source'], ['id', 'name']]) { // the name belongs to the id
    if (d.fields[id] === undefined || d.fields[name] === undefined || asked?.[name] !== undefined) continue;
    f[d.fields[name]] = party.find((p) => p.id === f[d.fields[id]])?.name ?? 'Somebody';
  }
  if (d.repeatingFields) {
    for (const p of [...(asked?.[d.repeatingFields.label] ?? [{ key: 'PosX', value: '101.5' }])].sort((a, b) => a.key < b.key ? -1 : 1)) f.push(p.key, value(p.key, p.value) ?? '1');
    f.push('');
  }
  return `${Array.from(f, (x) => x ?? '').join('|')}|0123456789abcdef`;
};

const parts = Array.from({ length: pieces }, () => []);
const unmade = {};
let made = 0, at0 = 1_800_000_000_000;
list.forEach((s, n) => {
  let set, timeline = '';
  box.__add = (name, x) => { if (typeof x === 'string') timeline = x; else set = x; };
  vm.runInContext(fs.readFileSync(`${dir}triggers/${s.file}`, 'utf8'), box);
  const out = [];
  let end = at0 + 60_000;
  const say = (at, kind, what) => out.push([at, kind, what]);
  say(at0, 'zone', s.zoneIds[0] ?? 1);
  say(at0, 'party', JSON.stringify(party));
  for (const p of party) say(at0, 'line', line('AddedCombatant', { id: p.id, name: p.name, job: p.job.toString(16) }, at0));
  for (const e of enemies) say(at0, 'line', line('AddedCombatant', { id: e, name: 'Somebody' }, at0));
  say(at0, 'player', `${party[0].job}|1000`);
  say(at0 + 1000, 'combat', '1');
  for (const m of timeline.matchAll(/^([\d.]+) "[^"]*".*? (\w+) (\{.*\})/gm)) {
    const at = at0 + 1000 + Math.round(m[1] * 1000);
    let asked;
    try { asked = vm.runInContext(`(${m[3]})`, box); } catch { continue; }
    const l = at < at0 + 1_500_000 && defs[m[2]] && line(m[2], asked, at);
    if (l) { say(at, 'line', l); end = Math.max(end, at); }
  }
  for (let round = 0; round < 4; round++) {
    for (const t of set.triggers ?? []) {
      const at = at0 + 2000 + rnd(end - at0), l = line(t.type, t.netRegex, at);
      if (l) { made++; say(at, 'line', l); } else if (round === 0) unmade[t.type] = (unmade[t.type] ?? 0) + 1;
    }
  }
  say(end + 40_000, 'line', line('ActorControl', { command: '4000000F' }, end));
  say(end + 40_000, 'combat', '0');
  at0 = end + 100_000;
  out.sort((a, b) => a[0] - b[0]);
  parts[n % pieces].push(...out.map((x) => x.join('\t')));
});
parts.forEach((p, i) => fs.writeFileSync(`.work/run/synth${i}.ev`, p.join('\n')));
console.log(`${list.length} sets, ${made} lines made for triggers; none for ${JSON.stringify(unmade)}`);
