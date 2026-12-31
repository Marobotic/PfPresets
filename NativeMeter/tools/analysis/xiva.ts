// xivanalysis's own parser over pulls of a saved log. in: node xiva.js <log> <pulls.jsonl>  out: one line of JSON a pull
import {readFileSync} from 'node:fs'
import {GameEdition} from 'data/EDITIONS'
import {JOBS} from 'data/JOBS'
import {Attribute, Event, SourceModifier, TargetModifier} from 'event'
import {AVAILABLE_MODULES} from 'parser/AVAILABLE_MODULES'
import {Parser} from 'parser/core/Parser'
import {Team} from 'report'
import {DeduplicateStatusApplicationStep} from 'reportSources/legacyFflogs/eventAdapter/deduplicateStatus'
import {InterruptsAdapterStep} from 'reportSources/legacyFflogs/eventAdapter/interrupts'
import {PrepullStatusAdapterStep} from 'reportSources/legacyFflogs/eventAdapter/prepullStatus'
import {SortStatusAdapterStep} from 'reportSources/legacyFflogs/eventAdapter/sortStatus'
import {SpeedStatsAdapterStep} from 'reportSources/legacyFflogs/eventAdapter/speedStat'

const JOB_IDS: Record<number, string> = {19: 'PALADIN', 20: 'MONK', 21: 'WARRIOR', 22: 'DRAGOON', 23: 'BARD', 24: 'WHITE_MAGE', 25: 'BLACK_MAGE', 27: 'SUMMONER', 28: 'SCHOLAR',
	30: 'NINJA', 31: 'MACHINIST', 32: 'DARK_KNIGHT', 33: 'ASTROLOGIAN', 34: 'SAMURAI', 35: 'RED_MAGE', 36: 'BLUE_MAGE', 37: 'GUNBREAKER', 38: 'DANCER', 39: 'REAPER', 40: 'SAGE', 41: 'VIPER', 42: 'PICTOMANCER', 43: 'BEASTMASTER'}
const USED = new Set(['01', '03', '20', '21', '22', '25', '26', '30', '34'])
const BEFORE = 10_000, STATUS = 1_000_000

const log = readFileSync(process.argv[2], 'utf8').split('\n').filter(l => USED.has(l.slice(0, 2)) && l[2] === '|').map(l => {
	const f = l.split('|')
	return {type: +f[0], at: Date.parse(f[1]), f}
})
const pulls = readFileSync(process.argv[3], 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l))
// With "guess" the speed is xivanalysis's guess, as it is for everybody but the log's own player on FFLogs.
const guess = process.argv[4] === 'guess'
// With "same" it is ours, whatever we took it for: then all the rest is compared.
const same = process.argv[4] === 'same'
const statFor = (left: number) => 420 + Math.ceil((1000 - left) * 2780 / 130)

async function main() {
for (const p of pulls) {
	const lines = log.filter(l => l.at >= p.start - BEFORE && l.at <= p.end).sort((a, b) => a.at - b.at)
	const actors = new Map<string, any>()
	// Who belongs to whom is said when they appear, which may be long before the pull.
	const owners = new Map<string, string>(), jobs = new Map<string, string>()
	for (const l of log) if (l.type === 3 && l.at <= p.end) (owners.set(l.f[2], l.f[6]), jobs.set(l.f[2], l.f[4]))
	const isPlayer = (id: string) => id[0] === '1'
	const actor = (id: string, name: string): any => {
		let a = actors.get(id)
		if (a) return a
		const owner = owners.get(id)
		a = {id, kind: name, name, playerControlled: isPlayer(id), job: id === p.me ? JOB_IDS[p.job] ?? 'UNKNOWN' : 'UNKNOWN',
			team: isPlayer(id) ? Team.FRIEND : owner && isPlayer(owner) || parseInt(jobs.get(id) ?? '0', 16) > 0 ? Team.FRIEND : id[0] === '4' ? Team.FOE : Team.UNKNOWN}
		actors.set(id, a)
		if (owner && +`0x${owner}` && owner !== id) a.owner = actor(owner, owner)
		if (a.team === Team.UNKNOWN) a.kind = 'unknown'
		return a
	}
	actor(p.me, 'me')
	const report: any = {timestamp: p.start, edition: GameEdition.GLOBAL, name: '', pulls: [], meta: {source: 'legacyFflogs'}}
	const pull: any = {id: '1', timestamp: p.start, duration: p.end - p.start, progress: p.won ? 100 : 50, encounter: {name: '', duty: {id: p.territory, name: ''}}, actors: []}

	const raw: Event[][] = []
	const sequences = new Map<string, any[]>()
	for (const {type, at: timestamp, f} of lines) {
		switch (type) {
		case 20:
			actor(f[2], f[3]); actor(f[6], f[7])
			raw.push([{type: 'prepare', timestamp, source: f[2], target: f[6], action: parseInt(f[4], 16)}])
			break
		case 21: case 22: {
			actor(f[2], f[3]); actor(f[6], f[7])
			let action = parseInt(f[4], 16)
			if (action >= 0x2000000) action = (action - 0x2000000) % 1_000_000 + 1_000_000 // an item, as in their data
			const key = f[2] + f[44]
			let all = sequences.get(key)
			if (!all) {
				all = [{type: 'action', timestamp, source: f[2], target: f[6], action}]
				sequences.set(key, all)
				raw.push(all)
			}
			for (let i = 8; i < 24; i += 2) {
				const kind = parseInt(f[i].slice(-2), 16)
				if (![1, 3, 4, 5, 6].includes(kind)) continue
				const what = kind === 4 ? 'heal' : 'damage'
				let event = all.find(e => e.type === what)
				if (!event) all.push(event = {type: what, timestamp, source: f[2], cause: {type: 'action', action}, sequence: parseInt(f[44], 16), targets: []})
				event.targets.push({target: f[6], amount: kind === 1 ? 0 : 1, overkill: 0, overheal: 0, bonusPercent: 0,
					sourceModifier: kind === 1 ? SourceModifier.MISS : SourceModifier.NORMAL, targetModifier: TargetModifier.NORMAL})
				break
			}
			break
		}
		case 25:
			actor(f[2], f[3])
			raw.push([{type: 'actorUpdate', timestamp, actor: f[2], hp: {current: 0}} as any])
			break
		case 26: case 30: {
			actor(f[5], f[6]); actor(f[7], f[8])
			const data = parseInt(f[9], 16)
			raw.push([{type: type === 26 ? 'statusApply' : 'statusRemove', timestamp, source: f[5], target: f[7], status: parseInt(f[2], 16) + STATUS, ...type === 26 && data ? {data} : {}} as any])
			break
		}
		case 34:
			actor(f[2], f[3])
			raw.push([{type: 'actorUpdate', timestamp, actor: f[2], targetable: f[6] === '01'} as any])
			break
		}
	}
	pull.actors = [...actors.values()]

	const attributes = [{attribute: Attribute.SKILL_SPEED, value: same ? statFor(p.speeds[0]) : p.skillSpeed, estimated: false}, {attribute: Attribute.SPELL_SPEED, value: same ? statFor(p.speeds[1]) : p.spellSpeed, estimated: false}]
	const options = {report, pull}
	const knows = same || !guess && p.skillSpeed > 0
	const steps: any[] = [new InterruptsAdapterStep(options), new DeduplicateStatusApplicationStep(options), new SortStatusAdapterStep(options), new PrepullStatusAdapterStep(options),
		...knows ? [] : [new SpeedStatsAdapterStep(options)]]
	const first = lines[0]?.at ?? p.start
	let events: Event[] = raw.flatMap(r => steps.reduce((e, s) => s.adapt({type: 'none'}, e), r))
	events = steps.reduce((e, s) => s.postprocess(e, first), events)
	if (knows) events.unshift({type: 'actorUpdate', timestamp: first - 400, actor: p.me, attributes} as any)

	const own = (AVAILABLE_MODULES.JOBS as any)[JOB_IDS[p.job]] // none for a class without its job
	if (!own) {
		console.log(JSON.stringify({uptime: null, downtime: [], broken: []}))
		continue
	}
	const meta = AVAILABLE_MODULES.CORE.merge(own)
	await meta.getModules() // says what is wrong with them; the parser would not
	const parser = new Parser({meta, report, pull, actor: actors.get(p.me)})
	await parser.configure()
	parser.parseEvents({events})
	const c = parser.container as any, broken = ['abc', 'downtime', 'castTime', 'weaving', 'interrupts'].filter(m => (parser as any)._moduleErrors[m]).map(m => `${m}: ${(parser as any)._moduleErrors[m].message}`)
	console.log(JSON.stringify({
		uptime: c.abc.gcdUptimeEvents.length ? c.abc.getUptimePercent() : null, gcd: c.gcd.getDuration(), counted: c.abc.gcdsCounted, casting: c.abc.gcdUptime,
		downtime: c.downtime.getDowntimeWindows().map((w: any) => [w.start - p.start, w.end - p.start]),
		gaps: c.abc.gcdDowntimeWindows.history.map((w: any) => (w.start - p.start) / 1000), weaves: c.weaving.badWeaves.map((w: any) => (w.leadingGcdEvent.timestamp - p.start) / 1000), dropped: c.interrupts.droppedCasts.map((d: any) => (d.event.timestamp - p.start) / 1000), broken,
	}))
}
}
main()
