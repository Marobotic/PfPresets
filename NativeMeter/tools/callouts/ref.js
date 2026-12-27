// usage: ref.js build                         bundles ref.ts (once, after build.sh)
//        ref.js <events> <settings.json> <out> <player> [live]     live: see ref.ts
const fs = require('fs'), path = require('path'), vm = require('vm');
const work = path.join(__dirname, '.work'), bundle = path.join(work, 'ref.js');
if (process.argv[2] === 'build') {
  const data = path.join(work, 'cactbot/ui/raidboss/data');
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) => f.isDirectory() ? walk(path.join(d, f.name)) : path.join(d, f.name));
  const all = walk(data).map((f) => path.relative(data, f).replaceAll('\\', '/')).filter((f) => !/_manifest\.txt$|readme\.\w*$/i.test(f));
  fs.copyFileSync(path.join(__dirname, 'ref.ts'), path.join(work, 'engine/ref.ts'));
  fs.writeFileSync(path.join(work, 'engine/all-files.ts'), all.map((f, i) => `import f${i} from '../cactbot/ui/raidboss/data/${f}';\n`).join('') + `export default { ${all.map((f, i) => `'${f}': f${i}`).join(', ')} };`);
  require(path.join(work, 'node_modules/esbuild')).buildSync({ entryPoints: [path.join(work, 'engine/ref.ts')], bundle: true, format: 'iife', target: 'es2022', charset: 'utf8', outfile: bundle, logLevel: 'error', nodePaths: [path.join(work, 'node_modules')] });
  return;
}
const [, , events, settings, output, me, live] = process.argv;
const ctx = vm.createContext({ structuredClone });
vm.runInContext(fs.readFileSync(path.join(__dirname, 'prelude.js'), 'utf8') + fs.readFileSync(bundle, 'utf8'), ctx);
const lines = fs.readFileSync(events, 'utf8').split('\n'), logLines = lines.filter((l) => l.includes('\tline\t')).map((l) => l.slice(l.indexOf('\tline\t') + 6)), R = ctx.REF, res = [];
R.init(JSON.parse(fs.readFileSync(settings, 'utf8')), () => logLines, live === 'live');
process.on('unhandledRejection', () => {}); // a browser only logs these
let at = 0;
ctx.__sent = 0;
const settle = async () => { for (let i = 0; i < 12; i++) await null; for (const q of R.take()) res.push([at, ...q].join('\t')); };
(async () => {
  for (const l of lines) {
    const a = l.indexOf('\t'), b = l.indexOf('\t', a + 1), t = +l.slice(0, a), kind = l.slice(a + 1, b), p = l.slice(b + 1);
    for (;;) { const d = ctx.__nextDue(); if (d < 0 || d > t) break; at = Math.trunc(d); ctx.__at(d); ctx.__tick(d); await settle(); }
    ctx.__setNow(t); ctx.__at(t); at = t;
    if (kind === 'zone') R.send({ type: 'ChangeZone', zoneID: +p, zoneName: `zone ${p}` });
    else if (kind === 'party') R.send({ type: 'PartyChanged', party: JSON.parse(p) });
    else if (kind === 'player') R.send({ type: 'onPlayerChangedEvent', detail: { name: me, job: R.job(+p.split('|')[0]), currentHP: +p.split('|')[1] } });
    else if (kind === 'combat') R.send({ type: 'onInCombatChangedEvent', detail: { inACTCombat: p === '1', inGameCombat: p === '1' } });
    else ctx.__sent++, R.send({ type: 'LogLine', line: p.split('|'), rawLine: p });
    await settle();
  }
  fs.writeFileSync(output, res.join('\n'));
  const said = [...new Set(vm.runInContext('__log', ctx))];
  console.log(`${res.length} callouts, ${new Set(res.map((x) => x.split('\t')[3])).size} triggers, ${R.combatantCalls()} combatant lookups; said: ${said.slice(0, 4).join(' ; ').slice(0, 500) || 'nothing'}`);
})();
