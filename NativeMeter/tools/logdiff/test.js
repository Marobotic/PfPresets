#!/usr/bin/env node
// node test.js [real.log]: a made-up log first, then a real one if there is one.
'use strict';
const assert = require('assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { mutate, numbered } = require('./mutate');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'logdiff-'));
// Copies of a real log hold names: they go even when a check fails.
process.on('exit', () => fs.rmSync(dir, { recursive: true, force: true }));
const file = name => path.join(dir, name);
const write = (name, lines) => { fs.writeFileSync(file(name), lines.join('\n') + '\n', 'latin1'); return file(name); };

function run(ref, ours, ...args) {
    const json = file('out.json');
    const done = spawnSync(process.execPath, [path.join(__dirname, 'logdiff.js'), ref, ours, '--json', json, ...args], { encoding: 'utf8', maxBuffer: 1 << 26 });
    assert.equal(done.status, 0, done.stderr);
    return { ...JSON.parse(fs.readFileSync(json, 'utf8')), text: done.stdout };
}

/** The counts of each type, without what the expectation does not speak about. */
const counts = result => Object.fromEntries(Object.entries(result.types).map(([type, r]) =>
    [type, Object.fromEntries(['ref', 'ours', 'identical', 'hash', 'time', 'different', 'missing', 'extra', 'fields'].map(k => [k, r[k]]))]));

function selfAndMutated(log, every) {
    const self = run(log, log);
    assert.equal(self.total.identical, self.total.ref);
    assert.equal(self.total.ours, self.total.ref);
    assert.ok(self.total.ref > 0);
    assert.equal(self.files.reference.hashes.wrong, 0);

    const expected = mutate(log, file('mutated.log'), every);
    const result = run(log, file('mutated.log'));
    assert.equal(result.files.ours.hashes.right, result.files.ours.hashes.lines);
    assert.deepEqual(counts(result), expected);
    for (const r of Object.values(result.types)) if (r.time) assert.deepEqual([r.timeMedianMs, r.timeMaxMs], [7.001, 7.001]);
    for (const k of ['identical', 'hash', 'time', 'different', 'missing', 'extra']) assert.ok(result.total[k] > 0 || k === 'identical', `no ${k} tested`);
    return result.total;
}

// ---- a made-up log
const at = ms => new Date(Date.UTC(2026, 0, 1, 12) + ms).toISOString().replace('Z', '0000+00:00');
const rows = [
    ['249', at(-60000), 'Selected Language ID: English'],
    ['253', at(-60000), 'This is a test'],
    ['01', at(0), '1AF', 'Somewhere'],
    ['00', at(10), '0039', '', 'a line\nbreak and a | bar'],
];
for (let i = 0; i < 1500; i++) {
    const ms = 100 + i * 40, n = String(i);
    rows.push([
        ['21', at(ms), '10000001', 'Somebody Here', 'DF9', 'Stone', '40000002', 'A Boss', '3', n, '0'],
        ['22', at(ms), '10000002', 'Other Person', '64C9', 'Light', '10000001', 'Somebody Here', 'E', n, '0'],
        ['39', at(ms), '10000001', 'Somebody Here', n, '90000', '10000'],
        ['00', at(ms), '0839', '', `message ${n}`],
    ][i % 4]);
}
const lines = numbered(rows);
const ref = write('ref.log', lines);

selfAndMutated(ref, 3);

{
    // Two lines written the other way round are both there, not missing.
    const swapped = [...rows];
    const a = swapped.findIndex((r, i) => i > 100 && r[0] === '39');
    [swapped[a], swapped[a + 4]] = [swapped[a + 4], swapped[a]];
    const r = run(ref, write('swapped.log', numbered(swapped))).types['39'];
    assert.deepEqual([r.missing, r.extra, r.moved, r.hash, r.identical], [0, 0, 1, 2, r.ref - 2]);
}
{
    // An action written as 22 instead of 21 shows as field 0, not as one missing and one extra.
    const other = rows.map((r, i) => (i === 4 ? ['22', ...r.slice(1)] : r));
    const result = run(ref, write('as22.log', numbered(other)));
    assert.deepEqual(result.types['21'].fields, { 0: 1 });
    assert.equal(result.total.missing + result.total.extra, 0);
}
{
    // One broken hash, one line without CR, a half-written last line.
    const broken = [...lines];
    broken[10] = broken[10].replace(/.\r$/, c => (c[0] === '0' ? '1' : '0') + '\r');
    broken[20] = broken[20].slice(0, -1);
    fs.writeFileSync(file('broken.log'), broken.join('\n') + '\n21|2026-01-01T12:0', 'latin1');
    const result = run(ref, file('broken.log'), '--show', '2');
    const ours = result.files.ours;
    assert.deepEqual([ours.hashes.wrong, ours.hashes.firstWrong, ours.linesWithoutCr, ours.unfinished, ours.unreadable], [1, 12, 1, true, 0]); // file line 12: the chat line above takes two
    assert.equal(result.total.different, 1);
    assert.equal(result.total.hash, 1);
    assert.match(result.text, /differs in: line end/);
}
{
    // A number used up without a line is not every later line wrong.
    const result = run(ref, write('gap.log', lines.filter((_, i) => i !== 50)));
    assert.deepEqual([result.files.ours.hashes.wrong, result.files.ours.hashes.afterGap, result.total.missing], [0, 1, 1]);
}
{
    const all = run(ref, ref);
    assert.deepEqual(Object.keys(run(ref, ref, '--types', '21,39').types).sort(), ['21', '39']);
    const part = run(ref, ref, '--from', '12:00:10', '--to', at(20000));
    assert.ok(part.total.ref > 0 && part.total.ref < all.total.ref);
    assert.equal(part.total.ref, rows.filter(r => r[1] >= at(10000) && r[1] <= at(20000)).length);
    // Ours started later: only what both cover is compared.
    const late = run(ref, write('late.log', numbered([rows[1], ...rows.slice(500)])));
    assert.equal(late.total.missing, 0);
    assert.equal(late.total.ref, rows.length - 500);
}
{
    // The computer's clock is 17.5 s behind the server's: neither a header nor a 265 of ours says when ours began.
    const slow = at(20000 - 17500);
    const begun = rows.slice(4).findIndex(r => r[1] >= at(20000)) + 4;
    const result = run(ref, write('clock.log', numbered([['253', slow, 'This is a test'], ['251', slow, 'Found it'],
        rows[begun], ['256', slow, '265'], ['265', slow, '1AF', 'Somewhere'], ...rows.slice(begun + 1)])));
    assert.deepEqual([result.total.missing, result.total.extra, result.total.ref], [0, 0, rows.length - begun]);
    assert.equal(result.window.from, rows[begun][1]);
    assert.deepEqual(result.headers['251'], { ref: 0, ours: 1, same: 0 });
}
console.log('made-up log: ok');

// ---- a real log
const real = process.argv[2] ?? ['C:/build/pfa5/logs/20261219_049_1AF.log', 'C:/build/pfa5/dbg/log/mt.log'].find(f => fs.existsSync(f));
if (real) {
    const started = Date.now();
    const total = selfAndMutated(real);
    const seconds = (Date.now() - started) / 1000;
    assert.ok(seconds < 60, `${seconds} s`);
    console.log(`${path.basename(real)} (${(fs.statSync(real).size / 1e6).toFixed(1)} MB): ok, both runs in ${seconds.toFixed(1)} s`);
    console.log(JSON.stringify(total));
} else console.log('no real log here: only the made-up one was tested');
