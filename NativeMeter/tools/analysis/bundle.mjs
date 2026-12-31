// Packs xivanalysis's own analysis for Node, without its pages: whatever only draws is replaced by something that does nothing.
import {readFileSync, existsSync, readdirSync} from 'node:fs'
import {join, extname, dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'

export const here = dirname(fileURLToPath(import.meta.url))
export const work = join(here, '.work')
export const source = join(process.env.XIVA ?? 'C:/build/pfa5/analysis/xivanalysis', 'src')
const {build} = createRequire(join(work, 'x.js'))('esbuild')

const REAL = new Set(['lodash', 'toposort'])
const DRAWS = /^(components|akkd|store|theme|env$|errors$)/

const walk = dir => readdirSync(dir, {withFileTypes: true}).flatMap(e =>
	e.isDirectory() ? (e.name === '__tests__' ? [] : walk(join(dir, e.name))) : /\.tsx?$/.test(e.name) && !e.name.endsWith('.d.ts') ? [join(dir, e.name)] : [])

/** Everything anybody imports from a module by name, so that the empty one has it too. */
function names() {
	const found = new Map()
	for (const file of ['parser', 'data', 'utilities', 'reportSources', 'components'].flatMap(d => walk(join(source, d)))) {
		const text = readFileSync(file, 'utf8')
		for (const [, all, from] of text.matchAll(/import\s+(?:\w+\s*,\s*)?\*\s*as\s+(\w+)\s+from\s*['"]([^'"]+)['"]/g)) {
			const set = found.get(from) ?? found.set(from, new Set()).get(from)
			for (const [, n] of text.matchAll(new RegExp(`\\b${all}\\.(\\w+)`, 'g'))) set.add(n)
		}
		for (const [, list, from] of text.matchAll(/import\s+(?:type\s+)?(?:\w+\s*,\s*)?\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g)) {
			const set = found.get(from) ?? found.set(from, new Set()).get(from)
			for (const n of list.split(',')) if (n.trim()) set.add(n.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0])
		}
	}
	return found
}

export async function bundle(entry, outfile) {
	const imported = names()
	const xiva = {name: 'xiva', setup(b) {
		b.onResolve({filter: /.*/}, a => {
			if (a.kind === 'entry-point' || a.path.startsWith('.') && !/\.(png|jpg|css|svg)$/.test(a.path)) return
			if (a.path.startsWith('node:')) return {path: a.path, external: true}
			if (REAL.has(a.path)) return {path: createRequire(join(work, 'x.js')).resolve(a.path)}
			if (!DRAWS.test(a.path)) for (const end of ['.ts', '.tsx', '/index.ts', '/index.tsx']) if (existsSync(join(source, a.path + end))) return {path: join(source, a.path + end)}
			return {path: a.path, namespace: 'nothing'}
		})
		b.onLoad({filter: /.*/, namespace: 'nothing'}, a => ({loader: 'js', contents:
			`const n = globalThis.__nothing; export default n\n` + [...imported.get(a.path) ?? []].filter(x => x !== 'default').map(x => `export const ${x} = n`).join('\n')}))
		b.onLoad({filter: /\.tsx?$/}, a => {
			let text = readFileSync(a.path, 'utf8')
			// What config/babel-plugin-xiva-dependency does in their build.
			text = text.replace(/@dependency\s+((?:(?:private|protected|public|readonly|override)\s+)*)(\w+)!?\s*:\s*([\w.]+)/g, '@dependency @dependency.type($3) $1$2: any = (this as any).$2')
			// The game's icon numbers instead of addresses of pictures.
			if (a.path.replaceAll('\\', '/').endsWith('data/icon.ts')) text = 'export function iconUrl(icon: number): any { return icon }'
			return {contents: text, loader: extname(a.path).slice(1)}
		})
	}}
	await build({
		entryPoints: [entry], outfile, bundle: true, platform: 'node', format: 'cjs', logLevel: 'error', target: 'node22',
		jsx: 'transform', jsxFactory: '__h', jsxFragment: '__h', tsconfigRaw: {compilerOptions: {useDefineForClassFields: true}},
		define: {'process.env.NODE_ENV': '"production"'}, plugins: [xiva],
		banner: {js: `Symbol.metadata ??= Symbol.for('Symbol.metadata'); globalThis.__h = () => null;
globalThis.__nothing = new Proxy(function () {}, {get: (t, k) => k === 'prototype' ? t.prototype : k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : globalThis.__nothing, apply: () => globalThis.__nothing, construct: () => ({})});
globalThis.WheelEvent = globalThis.window = globalThis.document = globalThis.__nothing;`},
	})
}
