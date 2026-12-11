// Copie le « worker » de MapLibre (carte de la page Contact) dans public/vendor :
// Next ne sait pas l'empaqueter, la carte le charge depuis cette adresse.
import { copyFileSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'

const require = createRequire(import.meta.url)
const dist = path.dirname(require.resolve('maplibre-gl/package.json'))
mkdirSync('public/vendor', { recursive: true })
copyFileSync(path.join(dist, 'dist/maplibre-gl-worker.mjs'), 'public/vendor/maplibre-gl-worker.mjs')
