#!/usr/bin/env node
// Compares two ACT network logs of one session, line type by line type. See README.md.
'use strict';
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

const USAGE = 'node logdiff.js <reference.log> <ours.log> [--from <time>] [--to <time>] [--types 21,22] [--show 20] [--json out.json]';
const HEADERS = ['249', '250', '251', '253', '256'];
const LINE_START = /^\d{2,3}\|\d{4}-\d\d-\d\dT/;
const WINDOW_MS = 5000; // two lines further apart than this are never the same event
const GAP_MAX = 100; // how far ahead to look for the number a hash was made with

// What two lines of a type must share to be the same event (field numbers as in cactbot's LogGuide: 0 is the type,
// 1 the time). `id` fields say which event it is, but a wrong value should show as a different field, not as a
// missing and an extra line, so they only decide between candidates.
const KEYS = {
    '00': [[2]], '01': [[2]], '02': [[2]], '03': [[2]], '04': [[2]],
    '11': [[]], '12': [[]],
    '20': [[2, 4], [6]],
    '21': [[2, 4], [44, 45, 6]], // source, action; sequence, target number, target
    '23': [[2, 4]],
    '24': [[2, 4], [17, 5, 6]],
    '25': [[2], [4]],
    '26': [[2, 7], [5]],
    '27': [[2, 6]],
    '28': [[2, 3]], '29': [[2, 3]],
    '30': [[2, 7], [5]],
    '31': [[2]],
    '33': [[2, 3]],
    '34': [[2, 4]],
    '35': [[2, 4], [8]],
    '36': [[], [2]],
    '37': [[2], [4]],
    '38': [[2]], '39': [[2]], '40': [[2]],
    '41': [[2, 3]],
    '42': [[2]], '43': [[2]],
    '257': [[2, 4], [3]], '258': [[2, 4]],
    '261': [[2, 3, 4]], // add/change/remove, actor, first property
    '262': [[4]],
    '263': [[2, 3]],
    '264': [[2, 3], [4]],
    '265': [[2]], '266': [[2, 4]], '267': [[2, 4]], '268': [[2]], '269': [[2]],
    '270': [[2]], '271': [[2]], '272': [[2]],
    '273': [[2, 3]], '274': [[2, 3]],
};

// 21 and 22 are one action written two ways, so they are matched together and the wrong choice shows as field 0.
const groupOf = type => (type === '22' ? '21' : type);

/** Lines are read as latin1, one character per byte, so "identical" means every byte. */
function readLog(file) {
    const log = { path: file, lines: [], unreadable: 0, unfinished: false, bom: false, noCr: 0 };
    const seconds = new Map();
    let number = 0; // physical line in the file
    const add = text => {
        number++;
        if (number === 1 && text.startsWith('\xEF\xBB\xBF')) { log.bom = true; text = text.slice(3); }
        const cr = text.endsWith('\r');
        if (cr) text = text.slice(0, -1);
        if (!LINE_START.test(text)) {
            // A chat line (00) may have a line break in it; anything else that is not a line is only counted.
            const last = log.lines[log.lines.length - 1];
            if (last && last.type === '00') { last.text += (last.cr ? '\r\n' : '\n') + text; last.cr = cr; }
            else log.unreadable++;
            return;
        }
        const bar = text.indexOf('|');
        const time = text.slice(bar + 1, text.indexOf('|', bar + 1));
        const ms = parseTime(time, seconds);
        if (Number.isNaN(ms)) log.unreadable++;
        else log.lines.push({ type: text.slice(0, bar), text, cr, at: number, ms });
    };

    const fd = fs.openSync(file, 'r');
    const buffer = Buffer.allocUnsafe(1 << 22);
    let carry = '', read;
    while ((read = fs.readSync(fd, buffer, 0, buffer.length, null)) > 0) {
        const parts = (carry + buffer.toString('latin1', 0, read)).split('\n');
        carry = parts.pop();
        parts.forEach(add);
    }
    fs.closeSync(fd);
    log.unfinished = carry !== ''; // still being written: the last line has no end yet, leave it out
    for (const line of log.lines) if (!line.cr) log.noCr++;
    return log;
}

/** Milliseconds with the fraction kept; Date.parse alone drops what is below a millisecond. */
function parseTime(text, cache) {
    const dot = text[19] === '.';
    let end = 19;
    if (dot) for (end = 20; end < text.length && text[end] >= '0' && text[end] <= '9';) end++;
    const whole = text.slice(0, 19) + text.slice(end);
    let ms = cache.get(whole);
    if (ms === undefined) cache.set(whole, ms = Date.parse(whole));
    return dot ? ms + Number('0' + text.slice(19, end)) * 1000 : ms;
}

/** The hash is the first 16 hex digits of SHA-256 over the line with its number where the hash goes. */
function lineHash(upToHash, number) {
    return crypto.createHash('sha256').update(upToHash + number, 'latin1').digest('hex').slice(0, 16);
}

function checkHashes(lines) {
    const result = { lines: lines.length, right: 0, afterGap: 0, wrong: 0, firstGap: null, firstWrong: null };
    let number = 0, previousFits = true;
    for (const line of lines) {
        number = line.type === '01' || line.type === '253' ? 1 : number + 1;
        const cut = line.text.lastIndexOf('|') + 1;
        const body = line.text.slice(0, cut), hash = line.text.slice(cut);
        if (lineHash(body, number) === hash) { result.right++; previousFits = true; continue; }
        // A writer can use up a number without writing its line. Look once, so a bad file stays quick to check.
        let found = 0;
        if (previousFits) for (let n = number + 1; n <= number + GAP_MAX && !found; n++) if (lineHash(body, n) === hash) found = n;
        if (found) { result.afterGap++; result.firstGap ??= line.at; number = found; }
        else { result.wrong++; result.firstWrong ??= line.at; previousFits = false; }
    }
    return result;
}

const fieldsOf = line => (line.fields ??= line.text.split('|'));
/** A field of a line, never its hash: a short line (261 Remove|id) has no field where a longer one has. */
const field = (line, n) => (n < fieldsOf(line).length - 1 ? fieldsOf(line)[n] : '');
const keyOf = (line, numbers) => numbers.map(n => field(line, n)).join('|');

/** How alike two lines are, to choose between candidates with the same key. */
function score(a, b, idFields) {
    const x = fieldsOf(a), y = fieldsOf(b);
    const total = Math.max(x.length, y.length) - 3; // not type, time or hash
    let same = 0;
    for (let i = 2; i < Math.min(x.length, y.length) - 1; i++) if (x[i] === y[i]) same++;
    const share = total > 0 ? same / total : 1;
    let s = 1 + 3 * share ** 4 + (share === 1 ? 10 : 0) + 2 * (1 - Math.abs(a.ms - b.ms) / WINDOW_MS);
    if (idFields.length) s += 10 * idFields.filter(n => field(a, n) === field(b, n)).length / idFields.length;
    // Lines that repeat word for word are told apart by their time first, and only then by their number.
    if (a.ms === b.ms) s += 1;
    if (a.text === b.text) s += 0.5;
    return s;
}

/** For each reference line, the lines of ours with its key and within the time window. */
function candidateFinder(ours, keyFields) {
    const buckets = new Map();
    ours.forEach((line, j) => {
        const key = keyOf(line, keyFields);
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key).push({ j, ms: line.ms });
    });
    for (const bucket of buckets.values()) bucket.sort((p, q) => p.ms - q.ms);
    return line => {
        const bucket = buckets.get(keyOf(line, keyFields)) ?? [];
        let low = 0, high = bucket.length;
        while (low < high) {
            const mid = (low + high) >> 1;
            if (bucket[mid].ms < line.ms - WINDOW_MS) low = mid + 1; else high = mid;
        }
        const found = [];
        for (; low < bucket.length && bucket[low].ms <= line.ms + WINDOW_MS; low++) found.push(bucket[low].j);
        return found;
    };
}

/**
 * Pairs the two files' lines of one type. First in order: the heaviest common subsequence, found as the heaviest
 * rising chain of candidate pairs (Fenwick tree over positions in ours). Then what is left over and is plainly the
 * same line at another place is paired as moved.
 */
function align(ref, ours, type) {
    const [keyFields, idFields = []] = KEYS[type] ?? [[]];
    const candidates = candidateFinder(ours, keyFields);
    const tree = new Array(ours.length + 1);
    let best = null;
    ref.forEach((line, i) => {
        // Highest position first, so that one reference line is never chained to itself.
        for (const j of candidates(line).sort((p, q) => q - p)) {
            let previous = null;
            for (let k = j; k > 0; k -= k & -k) if (tree[k] && (!previous || tree[k].total > previous.total)) previous = tree[k];
            const node = { i, j, previous, total: (previous?.total ?? 0) + score(line, ours[j], idFields) };
            for (let k = j + 1; k <= ours.length; k += k & -k) if (!tree[k] || tree[k].total < node.total) tree[k] = node;
            if (!best || node.total > best.total) best = node;
        }
    });

    const pairs = [], usedRef = new Set(), usedOurs = new Set();
    const pair = (i, j, moved) => { pairs.push({ a: ref[i], b: ours[j], moved }); usedRef.add(i); usedOurs.add(j); };
    for (let node = best; node; node = node.previous) pair(node.i, node.j, false);

    const left = [];
    ref.forEach((a, i) => {
        if (usedRef.has(i)) return;
        for (const j of candidates(a)) {
            if (usedOurs.has(j)) continue;
            const b = ours[j];
            const x = fieldsOf(a), y = fieldsOf(b);
            const equal = x.length === y.length && x.every((value, n) => n < 2 || n === x.length - 1 || value === y[n]);
            if (equal || (idFields.length && idFields.every(n => field(a, n) === field(b, n)))) left.push({ i, j, s: score(a, b, idFields) });
        }
    });
    for (const { i, j } of left.sort((p, q) => q.s - p.s)) if (!usedRef.has(i) && !usedOurs.has(j)) pair(i, j, true);

    pairs.sort((p, q) => p.a.at - q.a.at);
    return { pairs, missing: ref.filter((_, i) => !usedRef.has(i)), extra: ours.filter((_, j) => !usedOurs.has(j)) };
}

/** Which kind of pair this is, and for "different" which fields. */
function classify(a, b) {
    if (a.text === b.text && a.cr === b.cr) return { kind: 'identical' };
    const x = fieldsOf(a), y = fieldsOf(b);
    const fields = [];
    const length = Math.max(x.length, y.length);
    for (let n = 0; n < length; n++) {
        // The last field of each is its hash, which is judged on its own.
        const p = n === x.length - 1 ? undefined : x[n], q = n === y.length - 1 ? undefined : y[n];
        if (p !== q && !(n === length - 1 && x.length === y.length)) fields.push(n);
    }
    if (a.cr !== b.cr) fields.push('line end');
    if (fields.length === 0) return { kind: 'hash' };
    if (fields.length === 1 && fields[0] === 1) return { kind: 'time', fields };
    return { kind: 'different', fields };
}

const newRow = () => ({ ref: 0, ours: 0, identical: 0, hash: 0, time: 0, different: 0, missing: 0, extra: 0, moved: 0, fields: {}, gaps: [] });

/** A full time as the log writes it, or a clock time on the day of the compared window. */
function parseBound(text, startLine, start, end) {
    let ms;
    if (/^\d{1,2}:\d\d(:\d\d(\.\d+)?)?$/.test(text)) {
        const stamp = fieldsOf(startLine)[1];
        const [h, m, s = '0'] = text.split(':');
        ms = Date.parse(`${stamp.slice(0, 10)}T${h.padStart(2, '0')}:${m}:00${stamp.slice(-6)}`) + Number(s) * 1000;
        if (ms < start && ms + 86400000 <= end) ms += 86400000; // the session ran past midnight
    } else ms = parseTime(text, new Map());
    if (Number.isNaN(ms)) throw new Error(`not a time: ${text}`);
    return ms;
}

/** The part of the session both files cover. */
function commonWindow(ref, ours, from, to) {
    const span = log => {
        // By their place in the file, not by time: more lines than the headers (265) have the computer's clock, and
        // everything else the game server's, which can be many seconds away from it.
        const session = line => !HEADERS.includes(line.type);
        const first = log.lines.find(session), last = log.lines.findLast(session);
        if (!first) throw new Error(`no log lines in ${log.path}`);
        return { first, last };
    };
    const a = span(ref), b = span(ours);
    const startLine = a.first.ms > b.first.ms ? a.first : b.first;
    const endLine = a.last.ms < b.last.ms ? a.last : b.last;
    let start = startLine.ms, end = endLine.ms;
    if (from) start = Math.max(start, parseBound(from, startLine, startLine.ms, endLine.ms));
    if (to) end = Math.min(end, parseBound(to, startLine, startLine.ms, endLine.ms));
    if (start > end) throw new Error('the two files have no time in common (within --from and --to)');
    return { start, end, from: fieldsOf(startLine)[1], to: fieldsOf(endLine)[1] };
}

/** Header lines carry the time a file was started, so they are only compared by what they say. */
function compareHeaders(ref, ours) {
    const headers = {}, examples = [];
    const said = line => fieldsOf(line).slice(2, -1).join('|');
    for (const type of HEADERS) {
        const a = ref.lines.filter(l => l.type === type), b = ours.lines.filter(l => l.type === type);
        if (!a.length && !b.length) continue;
        const unmatched = [...b];
        let same = 0;
        for (const line of a) {
            const j = unmatched.findIndex(other => said(other) === said(line));
            if (j < 0) examples.push({ type, ref: line }); else { unmatched.splice(j, 1); same++; }
        }
        for (const line of unmatched) examples.push({ type, ours: line });
        headers[type] = { ref: a.length, ours: b.length, same };
    }
    return { headers, examples };
}

/** options: from, to, types (array of numbers), show. Returns the counts and, with show, example lines. */
function compare(refPath, oursPath, options = {}) {
    const logs = [readLog(refPath), readLog(oursPath)];
    const [ref, ours] = logs;
    const hashes = logs.map(log => checkHashes(log.lines));
    const window = commonWindow(ref, ours, options.from, options.to);
    const inside = line => line.ms >= window.start && line.ms <= window.end;
    const wanted = type => !options.types || options.types.includes(Number(type));

    // Lines just outside the window are still offered as partners, so that a few milliseconds at an edge are not
    // reported as a missing line.
    const groups = new Map();
    const outside = [0, 0];
    logs.forEach((log, side) => {
        for (const line of log.lines) {
            if (HEADERS.includes(line.type)) continue;
            if (!inside(line)) outside[side]++;
            if (line.ms < window.start - WINDOW_MS || line.ms > window.end + WINDOW_MS) continue;
            const group = groupOf(line.type);
            if (!groups.has(group)) groups.set(group, [[], []]);
            groups.get(group)[side].push(line);
        }
    });

    const types = {}, examples = [], shown = new Map();
    const row = type => (types[type] ??= newRow());
    const example = (type, kind, entry) => {
        if (!options.show) return;
        const count = shown.get(`${type} ${kind}`) ?? 0;
        if (count >= options.show) return;
        shown.set(`${type} ${kind}`, count + 1);
        examples.push({ type, kind, ...entry });
    };
    for (const [group, [a, b]] of groups) {
        const { pairs, missing, extra } = align(a, b, group);
        for (const { a: x, b: y, moved } of pairs) {
            if (!inside(x) && !inside(y)) continue;
            if (!wanted(x.type) && !wanted(y.type)) continue;
            const { kind, fields } = classify(x, y);
            if (wanted(x.type)) {
                const r = row(x.type);
                r.ref++;
                r[kind]++;
                if (moved) r.moved++;
                if (kind === 'time') r.gaps.push(Math.abs(y.ms - x.ms));
                if (kind === 'different') for (const n of fields) r.fields[n] = (r.fields[n] ?? 0) + 1;
                if (kind !== 'identical') example(x.type, kind, { ref: x, ours: y, fields });
            }
            if (wanted(y.type)) row(y.type).ours++;
        }
        for (const x of missing) if (inside(x) && wanted(x.type)) {
            const r = row(x.type);
            r.ref++;
            r.missing++;
            example(x.type, 'missing', { ref: x });
        }
        for (const y of extra) if (inside(y) && wanted(y.type)) {
            const r = row(y.type);
            r.ours++;
            r.extra++;
            example(y.type, 'extra', { ours: y });
        }
        // The split fields of a type are only needed while it is matched.
        for (const line of a) line.fields = undefined;
        for (const line of b) line.fields = undefined;
    }

    const total = newRow();
    delete total.fields;
    delete total.gaps;
    for (const r of Object.values(types)) {
        for (const name of Object.keys(total)) total[name] += r[name];
        const gaps = r.gaps.sort((p, q) => p - q);
        if (gaps.length) {
            const mid = gaps.length >> 1;
            r.timeMedianMs = round(gaps.length % 2 ? gaps[mid] : (gaps[mid - 1] + gaps[mid]) / 2);
            r.timeMaxMs = round(gaps[gaps.length - 1]);
        }
        delete r.gaps;
    }

    const { headers, examples: headerExamples } = compareHeaders(ref, ours);
    const files = logs.map((log, side) => ({
        path: log.path, hashes: hashes[side], outsideWindow: outside[side],
        unreadable: log.unreadable, unfinished: log.unfinished, byteOrderMark: log.bom, linesWithoutCr: log.noCr,
    }));
    return {
        files: { reference: files[0], ours: files[1] },
        window: { from: window.from, to: window.to, start: window.start, end: window.end },
        types, total, headers,
        examples, headerExamples,
    };
}

const round = ms => Math.round(ms * 1000) / 1000;

/** A share that only says 100 % when it is all of them. */
function percent(part, all) {
    if (!all) return '-';
    let value = (100 * part / all).toFixed(2);
    if (part < all && value === '100.00') value = '99.99';
    return `${value} %`;
}

const readable = text => Buffer.from(text, 'latin1').toString('utf8').replace(/\r/g, '\\r').replace(/\n/g, '\\n');

function marked(line, fields = []) {
    const parts = fieldsOf(line).map((value, n) => (fields.includes(n) ? `>>${value}<<` : value));
    return readable(parts.join('|'));
}

const KIND_NAMES = { identical: 'identical', hash: 'same but hash', time: 'same but time', different: 'different', missing: 'missing', extra: 'extra' };

function report(result, show) {
    const out = [];
    for (const [name, file] of Object.entries(result.files)) {
        const h = file.hashes;
        out.push(`${name.padEnd(10)} ${path.basename(file.path)}: ${h.lines} lines; hashes: ${h.right} right, ${h.wrong} wrong` +
            (h.wrong ? ` (first at line ${h.firstWrong})` : '') +
            (h.afterGap ? `, ${h.afterGap} right for a later number: numbers skipped (first at line ${h.firstGap})` : ''));
        const oddities = [
            file.byteOrderMark && 'starts with a byte order mark',
            file.linesWithoutCr && `${file.linesWithoutCr} lines end without CR`,
            file.unreadable && `${file.unreadable} rows are not log lines`,
            file.unfinished && 'the last line is unfinished and was left out',
        ].filter(Boolean);
        if (oddities.length) out.push(`${''.padEnd(10)} ${oddities.join('; ')}`);
    }
    const w = result.window;
    out.push(`compared   ${w.from} to ${w.to} (${((w.end - w.start) / 60000).toFixed(1)} min); lines outside: reference ${result.files.reference.outsideWindow}, ours ${result.files.ours.outsideWindow}`);
    out.push('');

    const columns = ['type', 'ref', 'ours', 'identical', 'same but hash', 'same but time', 'different', 'missing', 'extra'];
    const cells = (name, r) => [name, r.ref, r.ours, r.identical, r.hash, r.time, r.different, r.missing, r.extra];
    const types = Object.keys(result.types).sort((a, b) => a - b);
    const rows = [columns, ...types.map(t => cells(t, result.types[t])), cells('total', result.total)];
    const widths = columns.map((_, i) => Math.max(...rows.map(r => String(r[i]).length)));
    for (const r of rows) out.push(r.map((v, i) => String(v).padStart(widths[i])).join('  '));
    out.push('');

    for (const t of types) {
        const r = result.types[t];
        if (r.time) out.push(`${t} same but time: median ${r.timeMedianMs} ms, largest ${r.timeMaxMs} ms`);
        if (r.different) out.push(`${t} different: ${Object.entries(r.fields).sort((a, b) => b[1] - a[1]).map(([n, c]) => `field ${n} x${c}`).join(', ')}`);
        if (r.moved) out.push(`${t} out of order: ${r.moved} (matched to a line at another place, counted above)`);
    }

    const headers = Object.entries(result.headers).map(([t, h]) => `${t}: reference ${h.ref}, ours ${h.ours}, same text ${h.same}`);
    if (headers.length) out.push(`header lines (not counted)  ${headers.join('; ')}`);

    const t = result.total;
    out.push(`reference lines: ${percent(t.identical, t.ref)} identical, ${percent(t.hash, t.ref)} same but hash, ` +
        `${percent(t.ref - t.identical - t.hash, t.ref)} anything else; ${t.extra} extra lines in ours`);

    if (show) {
        for (const type of types) {
            for (const [kind, title] of Object.entries(KIND_NAMES)) {
                const found = result.examples.filter(e => e.type === type && e.kind === kind);
                if (!found.length) continue;
                out.push('', `== ${type} ${title}`);
                for (const e of found) {
                    if (e.ref) out.push(`  ref  (line ${e.ref.at})  ${marked(e.ref, e.fields)}`);
                    if (e.ours) out.push(`  ours (line ${e.ours.at})  ${marked(e.ours, e.fields)}`);
                    if (e.fields) out.push(`  differs in: ${e.fields.join(', ')}`);
                    out.push('');
                }
            }
        }
        for (const e of result.headerExamples.slice(0, show)) {
            const line = e.ref ?? e.ours;
            out.push(`header only in ${e.ref ? 'reference' : 'ours'} (line ${line.at})  ${marked(line)}`);
        }
    }
    return out.join('\n');
}

function main(argv) {
    const options = {}, files = [];
    for (let i = 0; i < argv.length; i++) {
        const name = argv[i];
        if (!name.startsWith('--')) { files.push(name); continue; }
        const value = argv[++i];
        if (!['--from', '--to', '--types', '--show', '--json'].includes(name) || value === undefined) throw new Error(`usage: ${USAGE}`);
        options[name.slice(2)] = value;
    }
    if (files.length !== 2) throw new Error(`usage: ${USAGE}`);
    if (options.types) options.types = options.types.split(',').map(Number);
    options.show = Number(options.show ?? 0);
    if (Number.isNaN(options.show) || options.types?.some(Number.isNaN)) throw new Error(`usage: ${USAGE}`);
    const result = compare(files[0], files[1], options);
    console.log(report(result, options.show));
    // Counts only: no line of either log, so no names.
    if (options.json) fs.writeFileSync(options.json, JSON.stringify({ ...result, examples: undefined, headerExamples: undefined }, null, 2));
}

module.exports = { lineHash, HEADERS };

if (require.main === module) {
    try { main(process.argv.slice(2)); }
    catch (error) { console.error(error.message); process.exit(2); }
}
