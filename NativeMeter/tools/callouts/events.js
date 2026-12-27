// log -> replay events: "<ms>\t<kind>\t<payload>". usage: events.js log out   (prints the name of the player who logged it)
// Everything but "line" is what OverlayPlugin sends beside the log, worked out from the log.
const fs = require('fs');
const [, , inp, out] = process.argv;
const names = {}, o = [];
let t = 0, party = [], last = '', combat = '0', me = '', myId = '', job = 0, hp = 1, said = '', n = 0;
const own = { 37: 5, 38: 5, 39: 4 }; // where these lines have an actor's HP
const sendParty = (t) => {
  const l = party.map((id) => ({ id, name: (names[id] || {}).name || '', worldId: (names[id] || {}).world || 0, job: (names[id] || {}).job || 0, inParty: true }));
  const j = JSON.stringify(l);
  if (j !== last && l.length && l.every((p) => p.name)) { last = j; o.push(`${t}\tparty\t${j}`); }
};
const sendPlayer = (t) => { const p = `${job}|${hp}`; if (job && p !== said) { said = p; o.push(`${t}\tplayer\t${p}`); } };
for (const raw of fs.readFileSync(inp, 'utf8').split('\n')) {
  const L = raw.replace(/\r$/, ''), f = L.split('|'), stamp = Date.parse(f[1]);
  if (isNaN(stamp)) continue;
  t = Math.max(t, stamp); // OverlayPlugin's lines are stamped by another clock; they still arrive in the order of the file
  if (f[0] === '01') { o.push(`${t}\tzone\t${parseInt(f[2], 16)}`); continue; }
  if (f[0] === '02') { myId = f[2]; me = f[3]; }
  if (f[0] === '03' && f[2].startsWith('10')) {
    names[f[2]] = { name: f[3], job: parseInt(f[4], 16), world: parseInt(f[7], 16) };
    sendParty(t);
    if (f[2] === myId) { job = parseInt(f[4], 16); hp = +f[11] || hp; sendPlayer(t); }
  }
  if (f[0] === '11') { party = f.slice(3, 3 + +f[2]).filter((x) => x.length === 8); sendParty(t); }
  if (f[0] === '12') { job = +f[2]; sendPlayer(t); }
  if (own[f[0]] && f[2] === myId && f[own[f[0]]] !== '') { hp = +f[own[f[0]]]; sendPlayer(t); }
  if (f[0] === '260' && f[3] !== combat) { combat = f[3]; o.push(`${t}\tcombat\t${combat}`); }
  o.push(`${t}\tline\t${L}`);
  n++;
}
fs.writeFileSync(out, o.join('\n'));
fs.writeFileSync(`${out}.me`, me);
console.log(`${out}: ${n} lines, logged by job ${job}`);
