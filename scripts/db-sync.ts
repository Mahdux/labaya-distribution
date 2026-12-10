/**
 * Met la base de développement au niveau du code, une seule fois, avant `next dev`.
 *
 * Sans cela, `next dev` démarre Payload dans plusieurs modules à la fois (pages, back-office, API) :
 * chacun tente la même mise à jour du schéma SQLite en parallèle et elles se marchent dessus
 * (« index already exists », « database is locked », copie de table interrompue). Une fois la base
 * à jour ici, ces démarrages n'ont plus rien à modifier.
 *
 * La mise à jour est faite ici plutôt que par Payload : quand drizzle-kit reconstruit une table
 * SQLite, son plan recrée parfois deux fois le même index, et la deuxième création échoue
 * (« index … already exists »). On applique donc le même plan, sans doublons et avec
 * `IF NOT EXISTS` sur les index. Lancé avec PAYLOAD_MIGRATING=true pour que Payload ne pousse pas
 * le schéma lui-même pendant son démarrage.
 */
import { getPayload } from 'payload'
import { sql } from '@payloadcms/db-sqlite'

import config from '../src/payload.config'

const payload = await getPayload({ config })
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- API interne de l'adaptateur
const db = payload.db as any
const { pushSchema } = db.requireDrizzleKit()
const { statementsToExecute, hasDataLoss, warnings } = await pushSchema(
  db.schema,
  db.drizzle,
  undefined,
  db.tablesFilter,
  undefined,
)

if (hasDataLoss) {
  console.error(
    `Mise à jour de la base arrêtée : elle effacerait des données.\n\n${warnings.join('\n')}\n\n` +
      'Rien n’a été modifié. Faites une sauvegarde de data/, puis lancez « pnpm payload migrate:create » ' +
      'ou supprimez la base de développement si son contenu ne compte pas.',
  )
  process.exit(1)
}

const seen = new Set<string>()
const statements: string[] = []
for (const raw of statementsToExecute as string[]) {
  const statement = raw.replace(/^CREATE (UNIQUE )?INDEX (?!IF NOT EXISTS)/, 'CREATE $1INDEX IF NOT EXISTS ')
  if (seen.has(statement)) continue
  seen.add(statement)
  statements.push(statement)
}

for (const statement of statements) {
  await db.drizzle.run(sql.raw(statement))
}

if (statements.length) {
  const devRow = await db.drizzle.run(sql.raw(`SELECT 1 FROM payload_migrations WHERE batch = -1`))
  if (devRow.rows.length) {
    await db.drizzle.run(
      sql.raw(`UPDATE payload_migrations SET updated_at = CURRENT_TIMESTAMP WHERE batch = -1`),
    )
  } else {
    await db.drizzle.insert(db.tables.payload_migrations).values({ name: 'dev', batch: -1 })
  }
}

console.log(
  statements.length
    ? `Base de données mise à jour (${statements.length} instruction(s)).`
    : 'Base de données à jour.',
)
process.exit(0)
