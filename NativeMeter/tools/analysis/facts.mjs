// Writes what xivanalysis knows of every action and status into the tests' fixture. usage: node facts.mjs
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {bundle, here, work} from './bundle.mjs'

await bundle(join(here, 'facts.ts'), join(work, 'facts.js'))
writeFileSync(join(here, '../../NativeMeter.Rdps.Tests/Fixtures/xiva-facts.json'), execFileSync(process.execPath, [join(work, 'facts.js')], {maxBuffer: 1 << 26}))
