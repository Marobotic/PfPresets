#!/usr/bin/env node
// Makes a second log out of one, with a known number of each kind of difference, to test logdiff.js against.
'use strict';
const fs = require('fs');
const { lineHash, HEADERS } = require('./logdiff');

const SHIFT_TICKS = 70010; // 7.001 ms in the time's seven decimals, so a shifted time is no other line's

/** Rows (fields without the hash) as a log: numbered from 1 at every zone and version line, hashed, CR LF. */
function numbered(rows) {
    let number = 0;
    return rows.map(fields => {
        number = fields[0] === '01' || fields[0] === '253' ? 1 : number + 1;
        const body = fields.join('|') + '|';
        return body + lineHash(body, number) + '\r';
    });
}

/**
 * Drops lines, changes a field, moves lines in time and writes lines twice. One kind at a time, in 2 s spells 8 s apart:
 * further apart than logdiff pairs lines, so a dropped line cannot be taken for one that was added.
 */
function mutate(inPath, outPath, every = 20) {
    const input = fs.readFileSync(inPath, 'latin1').split('\r\n').filter(line => line !== '');
    const rows = input.map(line => line.split('|').slice(0, -1));
    const times = rows.filter(r => !HEADERS.includes(r[0])).map(r => Date.parse(r[1])).filter(t => !Number.isNaN(t));
    const first = times[0], last = times.at(-1);

    // Of lines that repeat word for word nobody can say which one went missing, so those are left as they are.
    const said = new Map();
    const content = fields => fields.filter((_, n) => n !== 1).join('|'); // all but the time
    for (const fields of rows) said.set(content(fields), (said.get(content(fields)) ?? 0) + 1);

    const out = [], origin = [];
    rows.forEach((fields, i) => {
        const time = Date.parse(fields[1]);
        // The ends of the file stay as they are: they say which part of the session is compared.
        const free = !HEADERS.includes(fields[0]) && fields[0] !== '01' && time > first + 10000 && time < last - 10000 &&
            said.get(content(fields)) === 1;
        const since = time - first;
        let what = free && i % every === 0 && since % 8000 < 2000 ? ['drop', 'change', 'shift', 'twice'][Math.floor(since / 8000) % 4] : undefined;
        const row = [...fields];
        // A short line ends in a field that says which event it is (261 Remove|id), which is not a field gone wrong.
        if (what === 'change' && row.length <= 4) what = undefined;
        if (what === 'change') row[row.length - 1] += '#';
        if (what === 'shift') {
            const ticks = Number(row[1].slice(20, 27)) + SHIFT_TICKS;
            if (ticks < 1e7) row[1] = row[1].slice(0, 20) + String(ticks).padStart(7, '0') + row[1].slice(27);
            else what = undefined;
        }
        if (what !== 'drop') { out.push(row); origin.push({ i, what }); }
        if (what === 'twice') { out.push(row); origin.push({ i, what: 'extra' }); }
    });
    const written = numbered(out);
    fs.writeFileSync(outPath, written.join('\n') + '\n', 'latin1');

    const expected = {};
    const row = type => (expected[type] ??= { ref: 0, ours: 0, identical: 0, hash: 0, time: 0, different: 0, missing: 0, extra: 0, fields: {} });
    const kept = new Map();
    origin.forEach((o, n) => { if (o.what !== 'extra') kept.set(o.i, { n, what: o.what }); });
    rows.forEach((fields, i) => {
        const time = Date.parse(fields[1]);
        if (HEADERS.includes(fields[0]) || time < first || time > last) return; // logdiff compares from the first line to the last
        const r = row(fields[0]);
        r.ref++;
        const mine = kept.get(i);
        if (!mine) { r.missing++; return; }
        r.ours++;
        if (mine.what === 'change') {
            r.different++;
            r.fields[fields.length - 1] = (r.fields[fields.length - 1] ?? 0) + 1;
        } else if (mine.what === 'shift') r.time++;
        // Written twice, the copy that has the old number again is the identical one.
        else if (written[mine.n] === input[i] + '\r' || (mine.what === 'twice' && written[mine.n + 1] === input[i] + '\r')) r.identical++;
        else r.hash++;
    });
    for (const o of origin) if (o.what === 'extra') { const r = row(rows[o.i][0]); r.ours++; r.extra++; }
    return expected;
}

module.exports = { mutate, numbered };

if (require.main === module) {
    const [inPath, outPath] = process.argv.slice(2);
    if (!outPath) { console.error('node mutate.js <in.log> <out.log>   (prints the counts logdiff.js should find)'); process.exit(2); }
    console.log(JSON.stringify(mutate(inPath, outPath), null, 2));
}
