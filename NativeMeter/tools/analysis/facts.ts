import {ACTIONS} from 'data/ACTIONS'
import {STATUSES} from 'data/STATUSES'
import {Attribute} from 'event'
import {UNABLE_TO_ACT_STATUS_IDS} from 'generated/unableToActStatusIds'

const seen = new Set<number>()
const lines: string[] = []
for (const a of Object.values(ACTIONS) as any[]) {
	if (!a.id || seen.has(a.id)) continue
	seen.add(a.id)
	// id, name, icon, on the GCD, cast, GCD's recast, own recast, charges, attribute (1 skill speed, 2 spell speed), auto-attack
	lines.push(JSON.stringify([a.id, a.name, Number(a.icon) || 0, a.onGcd ? 1 : 0, a.castTime ?? 0, a.onGcd ? a.gcdRecast ?? a.cooldown ?? 0 : 0, a.cooldown ?? 0, a.charges ?? 1,
		a.speedAttribute === Attribute.SKILL_SPEED ? 1 : a.speedAttribute === Attribute.SPELL_SPEED ? 2 : 0, a.autoAttack ? 1 : 0]))
}
const statuses = new Map<number, any>()
for (const s of Object.values(STATUSES) as any[]) for (const id of [s.id].flat()) if (id && !statuses.has(id - 1000000)) statuses.set(id - 1000000, [id - 1000000, s.name, Number(s.icon) || 0, s.duration ?? 0])
process.stdout.write(`{"actions":[\n${lines.join(',\n')}\n],\n"statuses":[\n${[...statuses.values()].map(s => JSON.stringify(s)).join(',\n')}\n],\n"unableToAct":${JSON.stringify(UNABLE_TO_ACT_STATUS_IDS)}}\n`)
