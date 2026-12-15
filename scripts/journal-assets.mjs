import { fileURLToPath } from 'node:url'
import { cpSync, copyFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const dist = dirname(fileURLToPath(import.meta.resolve('@chenglou/pretext')))
const target = 'public/journal-pretext'
cpSync(dist, target, { recursive: true, filter: path => !path.endsWith('.ts') && !path.endsWith('.map') })
copyFileSync(join(dist, '../LICENSE'), join(target, 'LICENSE'))
