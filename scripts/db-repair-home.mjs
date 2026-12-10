#!/usr/bin/env node
/**
 * Réparation de la base SQLite pour le global « Page d'accueil » (home_page).
 *
 * En développement, Payload met la base à jour au démarrage. Pour ajouter des colonnes liées
 * (photos), SQLite recopie la table home_page dans une nouvelle table ; si cette copie échoue,
 * la base reste à l'ancienne version et la page d'accueil / le back-office ne peuvent plus la lire.
 *
 * Ce script, à lancer serveur arrêté :
 *   1. sauvegarde le fichier de base à côté (….bak-AAAAMMJJ-HHMMSS) ;
 *   2. supprime les tables temporaires laissées par une mise à jour interrompue (__new_…) ;
 *   3. ajoute les colonnes manquantes de home_page et home_page_locales ;
 *   4. vide les liens vers des médias qui n'existent plus (ils bloquent la recopie) ;
 *   5. affiche un contrôle d'intégrité.
 * Il ne supprime aucun contenu saisi.
 *
 * Usage : pnpm db:repair [--quiet]   (lit DATABASE_URL dans l'environnement ou dans .env)
 * Lancé aussi automatiquement avant `pnpm dev` (voir « predev » dans package.json).
 */
import { copyFileSync, existsSync, readFileSync, rmSync } from 'node:fs'
import path from 'node:path'

const quiet = process.argv.includes('--quiet')
const log = (...args) => {
  if (!quiet) console.log(...args)
}
/** Avant `pnpm dev` (--quiet), un cas non réparable ici ne doit pas empêcher le serveur de démarrer. */
const stop = (message) => {
  if (quiet) process.exit(0)
  console.error(message)
  process.exit(1)
}

let DatabaseSync
try {
  ;({ DatabaseSync } = await import('node:sqlite'))
} catch {
  stop(`Ce script demande Node.js 22.13 ou plus récent (module node:sqlite). Version actuelle : ${process.version}`)
}

function databaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL
  const envFile = path.resolve('.env')
  if (existsSync(envFile)) {
    const line = readFileSync(envFile, 'utf8')
      .split(/\r?\n/)
      .find((l) => /^\s*DATABASE_URL\s*=/.test(l))
    if (line) return line.split('=').slice(1).join('=').trim().replace(/^['"]|['"]$/g, '')
  }
  return ''
}

const url = databaseUrl()
if (!url.startsWith('file:')) stop(`DATABASE_URL doit désigner un fichier SQLite (file:…). Valeur lue : "${url || '(vide)'}"`)
const file = path.resolve(url.slice('file:'.length).replace(/^\/\/(?=\/)/, ''))
// Pas encore de base (premier lancement) : Payload la créera.
if (!existsSync(file)) stop(`Base introuvable : ${file}`)

// Sauvegarde préalable ; elle n'est gardée que si une correction est appliquée.
const stamp = new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15)
const backup = `${file}.bak-${stamp}`
copyFileSync(file, backup)

const db = new DatabaseSync(file)
const tables = () => db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((r) => r.name)
const columns = (table) => db.prepare(`PRAGMA table_info("${table}")`).all().map((r) => r.name)
const q = (name) => `"${name.replace(/"/g, '""')}"`

const IMAGE_COLUMNS = [
  'ranges_crown_image_id',
  'ranges_crispy_image_id',
  'ranges_crispy_detail_image_id',
  'ranges_fruit_image_id',
  'ranges_veg_image_id',
  'doors_pro_image_id',
  'doors_home_image_id',
]
const TEXT_COLUMNS = ['crown', 'crispy', 'fruit', 'veg']
  .flatMap((k) => ['title', 'text', 'button'].map((f) => `ranges_${k}_${f}`))
  .concat(['pro', 'home'].flatMap((k) => ['title', 'text', 'cta', 'link'].map((f) => `doors_${k}_${f}`)))

let changes = 0
db.exec('PRAGMA foreign_keys = OFF')
db.exec('BEGIN')
try {
  // 2. Restes d'une mise à jour interrompue.
  for (const t of tables().filter((n) => n.startsWith('__new_'))) {
    db.exec(`DROP TABLE ${q(t)}`)
    log(`Table temporaire supprimée : ${t}`)
    changes++
  }

  if (!tables().includes('home_page')) {
    log("Pas de table home_page : rien d'autre à réparer (elle sera créée au démarrage).")
  } else {
    // 3. Colonnes manquantes.
    const have = new Set(columns('home_page'))
    for (const c of IMAGE_COLUMNS.filter((c) => !have.has(c))) {
      db.exec(`ALTER TABLE home_page ADD COLUMN ${q(c)} integer REFERENCES media(id) ON DELETE set null`)
      log(`Colonne ajoutée : home_page.${c}`)
      changes++
    }
    if (tables().includes('home_page_locales')) {
      const haveL = new Set(columns('home_page_locales'))
      for (const c of TEXT_COLUMNS.filter((c) => !haveL.has(c))) {
        db.exec(`ALTER TABLE home_page_locales ADD COLUMN ${q(c)} text`)
        log(`Colonne ajoutée : home_page_locales.${c}`)
        changes++
      }
    }

    // 4. Liens vers des médias supprimés.
    if (tables().includes('media')) {
      const cols = columns('home_page').filter((c) => c.endsWith('_image_id'))
      for (const c of cols) {
        const { n } = db
          .prepare(`SELECT count(*) AS n FROM home_page WHERE ${q(c)} IS NOT NULL AND ${q(c)} NOT IN (SELECT id FROM media)`)
          .get()
        if (n > 0) {
          db.exec(`UPDATE home_page SET ${q(c)} = NULL WHERE ${q(c)} IS NOT NULL AND ${q(c)} NOT IN (SELECT id FROM media)`)
          log(`Lien vers un média supprimé vidé : home_page.${c} (${n})`)
          changes++
        }
      }
      if (tables().includes('home_page_nile_carousel')) {
        const { n } = db
          .prepare('SELECT count(*) AS n FROM home_page_nile_carousel WHERE image_id IS NOT NULL AND image_id NOT IN (SELECT id FROM media)')
          .get()
        if (n > 0) {
          db.exec('UPDATE home_page_nile_carousel SET image_id = NULL WHERE image_id IS NOT NULL AND image_id NOT IN (SELECT id FROM media)')
          log(`Visuel de sachet supprimé vidé dans le carrousel (${n})`)
          changes++
        }
      }
    }
  }
  db.exec('COMMIT')
} catch (error) {
  db.exec('ROLLBACK')
  console.error('Réparation annulée, base inchangée :', error instanceof Error ? error.message : error)
  process.exit(1)
} finally {
  db.exec('PRAGMA foreign_keys = ON')
}

// 5. Contrôle d'intégrité (lecture seule).
const problems = db.prepare('PRAGMA foreign_key_check').all()
const integrity = db.prepare('PRAGMA integrity_check').get()
db.close()

if (changes) {
  console.log(`Base réparée : ${changes} correction(s). Sauvegarde : ${backup}`)
} else {
  rmSync(backup)
  log('Aucune correction nécessaire.')
}
log(`Intégrité : ${Object.values(integrity)[0]}`)
if (problems.length) {
  console.log('Liens orphelins restants (à signaler) :')
  for (const p of problems) console.log(`  table ${p.table}, ligne ${p.rowid}, vers ${p.parent}`)
}
