// Our casting uptime next to xivanalysis's, pull by pull. usage: node compare.mjs <folder of logs> <folder the tests wrote to (ANALYSIS_OUT)> [guess]
import {execFile} from 'node:child_process'
import {readdirSync, readFileSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {promisify} from 'node:util'
import {bundle, here, work} from './bundle.mjs'

const [, , logs, out, how = ''] = process.argv
await bundle(join(here, 'xiva.ts'), join(work, 'xiva.js'))
const files = readdirSync(out).filter(f => f.endsWith('.jsonl') && readFileSync(join(out, f), 'utf8').trim())
let worst = 0, sum = 0, pulls = 0
const one = async f => {
	const ours = readFileSync(join(out, f), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l))
	const {stdout} = await promisify(execFile)(process.execPath, [join(work, 'xiva.js'), join(logs, f.replace(/\.log.*$/, '.log')), join(out, f), how], {maxBuffer: 1 << 28})
	writeFileSync(join(work, f + '.xiva'), stdout)
	const theirs = stdout.split('\n').filter(l => l.startsWith('{')).map(l => JSON.parse(l))
	console.log([f, ...ours.map((o, i) => {
		const t = theirs[i], apart = o.uptime == null || t.uptime == null ? NaN : o.uptime - t.uptime
		if (o.level === 100 && !isNaN(apart)) (worst = Math.max(worst, Math.abs(apart)), sum += Math.abs(apart), pulls++)
		return `  #${i} job ${o.job} level ${o.level}: ours ${o.uptime?.toFixed(2)} theirs ${t.uptime?.toFixed(2)} apart ${apart.toFixed(2)} | active ${o.active.toFixed(1)} theirs ${((o.end - o.start) / 1000 - t.downtime.reduce((s, w) => s + w[1] - w[0], 0) / 1000).toFixed(1)} gcd ${t.gcd}${t.broken.length ? ' BROKEN ' + t.broken : ''}`
	})].join('\n'))
}
for (let i = 0; i < files.length; i += 6) await Promise.all(files.slice(i, i + 6).map(one))
console.log(`level 100: ${pulls} pulls, ${(sum / pulls).toFixed(3)} points apart on average, at most ${worst.toFixed(3)}`)
