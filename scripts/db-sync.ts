/**
 * Met la base de développement au niveau du code, une seule fois, avant `next dev`.
 *
 * Sans cela, `next dev` démarre Payload dans plusieurs modules à la fois (pages, back-office, API) :
 * chacun tente la même mise à jour du schéma SQLite en parallèle et elles se marchent dessus
 * (« index already exists », « database is locked », copie de table interrompue). Une fois la base
 * à jour ici, ces démarrages n'ont plus rien à modifier.
 */
import { getPayload } from 'payload'

import config from '../src/payload.config'

await getPayload({ config })
console.log('Base de données à jour.')
process.exit(0)
