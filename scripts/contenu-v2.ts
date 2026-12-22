/**
 * Remplit le back-office avec les contenus d'origine du site V2 : pages, produits et recettes (en
 * français et en arabe), points de vente et photos. À lancer une fois, après `pnpm db:sync`, avec une sauvegarde de la base.
 *
 * Rien de ce que l'équipe a saisi n'est remplacé : seuls les champs vides sont complétés, et les
 * produits, recettes et photos déjà présents ne sont pas créés une deuxième fois. Le script peut
 * donc être relancé sans risque. Deux exceptions : un produit de la V1 (« fraises ») prend l'adresse
 * de sa page V2 (« fraises-surgelees »), sinon ses liens ne mèneraient nulle part ; et trois poids
 * d'abord saisis à 400 g sont remplacés par ceux des sachets (POIDS_CORRIGES).
 *
 * Un texte arabe n'est ajouté qu'à côté du texte français qu'il traduit : si l'équipe a réécrit le
 * français, le champ arabe reste vide et le bilan le signale.
 */
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { getPayload, type CollectionSlug } from 'payload'

import config from '../src/payload.config'
import type { Product } from '../src/payload-types'
import { adresses } from '../src/v2/adresses'
import type { Famille, Fiche, Recette } from '../src/v2/catalogue'
import { completerPage, type Photo, type Semeur } from '../src/v2/champs'
import { categoriesArabe, conservationArabe, nutritionArabe, produitsArabe, recettesArabe } from '../src/v2/origine/arabe'
import { textesArabes } from '../src/v2/origine/arabe-textes'
import { catalogueOrigine } from '../src/v2/origine/catalogue'
import { lieuxArabes, stores, villesProches, zones } from '../src/v2/origine/magasins'
import { pages } from '../src/v2/pages'

const payload = await getPayload({ config })
// Le site n'est pas à prévenir : les contenus ajoutés sont ceux qu'il affiche déjà.
const ecriture = { locale: 'fr', overrideAccess: true, context: { disableRevalidate: true } } as const
const lecture = { locale: 'fr', fallbackLocale: false, overrideAccess: true, depth: 0, pagination: false } as const
const bilan: string[] = []

type Icone = NonNullable<NonNullable<Product['conseils']>[number]['icone']>
type Doc = Record<string, unknown> & { id: number }
const tous = async (collection: CollectionSlug, draft = false) =>
  (await payload.find({ collection, draft, limit: 0, ...lecture })).docs as unknown as Doc[]
const vide = (v: unknown) => v == null || v === '' || (Array.isArray(v) && !v.length)

/* ---------- Photos ---------- */
const TYPES: Record<string, string> = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml' }
const photos = new Map<string, number>()
for (const m of await tous('media')) {
  const src = (m.origine as Photo | null)?.src
  if (src) photos.set(src, m.id)
}
let photosAjoutees = 0

async function photo({ alt, ...origine }: Photo): Promise<number> {
  const connue = photos.get(origine.src)
  if (connue) return connue
  const data = await readFile(path.join(process.cwd(), 'public', origine.src))
  // « recettes/brocolis.webp » et « sachets/brocolis.webp » restent faciles à distinguer dans Médias.
  const name = origine.src.split('/').slice(-2).join('-').replace(/^assets-/, '')
  const doc = await payload.create({
    collection: 'media',
    data: { alt: alt || 'LaBaya Distribution', origine },
    file: { data, name, size: data.length, mimetype: TYPES[path.extname(name)] },
    ...ecriture,
  })
  photos.set(origine.src, doc.id)
  photosAjoutees++
  return doc.id
}

/** Complète les champs vides d'un document existant. `force` : valeurs remplacées quoi qu'il arrive. */
async function completer(collection: 'products' | 'recipes', doc: Doc, data: Record<string, unknown>, force: Record<string, unknown> = {}) {
  const manque = Object.fromEntries(Object.entries(data).filter(([k, v]) => !vide(v) && vide(doc[k])))
  // Le groupe SEO n'est jamais vide en base : on regarde sa description.
  const seo = data.meta as { description?: string } | undefined
  if (seo?.description && vide((doc.meta as typeof seo)?.description)) manque.meta = { ...(doc.meta as object), ...seo }
  const change = Object.fromEntries(Object.entries(force).filter(([k, v]) => doc[k] !== v))
  if (!Object.keys(manque).length && !Object.keys(change).length) return false
  const brouillon = doc._status === 'draft'
  await payload.update({ collection, id: doc.id, data: { ...manque, ...change }, draft: brouillon, ...ecriture })
  return true
}

/* ---------- Arabe ---------- */
/** Un texte français d'origine et sa traduction, une liste (une entrée par ligne) ou un groupe de champs. */
type Texte = { fr?: string; ar?: string; /** Ancienne traduction, à remplacer. */ avant?: string }
type Traduction = { [champ: string]: Texte | Traduction[] | { groupe: Traduction } }
const t = (fr?: string, ar?: string): Texte => ({ fr, ar })

/** Valeurs arabes à écrire, ou null s'il n'y a rien à ajouter. `ecarts` : français réécrit par l'équipe. */
function traduire(traduction: Traduction, fr: Record<string, unknown>, ar: Record<string, unknown>, ecarts: string[]) {
  const ajout: Record<string, unknown> = {}
  for (const [champ, texte] of Object.entries(traduction)) {
    if (Array.isArray(texte)) {
      const lignesFr = (fr[champ] ?? []) as Doc[]
      const lignes = ((ar[champ] ?? []) as Doc[]).map((ligne, i) => ({
        ligne,
        plus: texte[i] && lignesFr[i] ? traduire(texte[i], lignesFr[i], ligne, ecarts) : null,
      }))
      if (lignes.some((l) => l.plus)) ajout[champ] = lignes.map((l) => ({ ...l.ligne, ...l.plus }))
    } else if ('groupe' in texte) {
      const groupeAr = (ar[champ] ?? {}) as Record<string, unknown>
      const plus = traduire(texte.groupe, (fr[champ] ?? {}) as Record<string, unknown>, groupeAr, ecarts)
      if (plus) ajout[champ] = { ...groupeAr, ...plus }
    } else if (texte.ar && (vide(ar[champ]) || (texte.avant && ar[champ] === texte.avant))) {
      if (fr[champ] === texte.fr) ajout[champ] = texte.ar
      else if (!vide(fr[champ])) ecarts.push(champ)
    }
  }
  return Object.keys(ajout).length ? ajout : null
}

let fichesArabes = 0
async function ajouterArabe(
  collection: 'products' | 'recipes' | 'categories' | 'media' | 'regions' | 'stores',
  id: number,
  nom: string,
  traduction: Traduction,
) {
  const brouillon = collection === 'products' || collection === 'recipes'
  const lire = async (locale: 'fr' | 'ar') =>
    (await payload.findByID({ collection, id, draft: brouillon, ...lecture, locale })) as unknown as Doc
  const fr = await lire('fr')
  const ecarts: string[] = []
  const data = traduire(traduction, fr, await lire('ar'), ecarts)
  if (ecarts.length) bilan.push(`À traduire en arabe : « ${nom} », texte français modifié (${[...new Set(ecarts)].join(', ')}).`)
  if (!data) return
  try {
    await payload.update({ collection, id, data, draft: brouillon && fr._status === 'draft', ...ecriture, locale: 'ar' })
    fichesArabes++
  } catch (e) {
    bilan.push(`Arabe non ajouté : « ${nom} » (${e instanceof Error ? e.message : e}).`)
  }
}
const colonne = (champ: string, fr: string[], ar: string[]): Traduction[] => fr.map((f, i) => ({ [champ]: t(f, ar[i]) }))

/* ---------- Catalogue ---------- */
const NOM: Record<Famille, string> = { legumes: 'Légumes', fruits: 'Fruits', frites: 'Frites' }
const categories = {} as Record<Famille, number>
const categoriesConnues = await tous('categories')
for (const type of ['legumes', 'fruits', 'frites'] as const)
  categories[type] =
    categoriesConnues.find((c) => c.type === type)?.id ??
    (await payload.create({ collection: 'categories', data: { name: NOM[type], type, slug: NOM[type].toLowerCase().replace('é', 'e') }, ...ecriture })).id

const marques = new Map((await tous('brands')).map((b) => [String(b.name).toLowerCase(), b.id]))
async function marque(name: string) {
  const id = marques.get(name.toLowerCase()) ?? (await payload.create({ collection: 'brands', data: { name }, ...ecriture })).id
  marques.set(name.toLowerCase(), id)
  return id
}

const produit = async (f: Fiche, ordre: number) => ({
  name: f.name,
  category: categories[f.family],
  brand: await marque(f.brand),
  ordre,
  shortDescription: f.lead,
  format: f.format,
  preparation: f.prep,
  article: f.the,
  accord: f.frozen,
  image: await photo(f.photo),
  homeImage: f.sachet ? await photo(f.sachet) : undefined,
  storage: f.conservation,
  ingredients: f.ingredient,
  nutrition: f.nutrition.map((n) => ({ nutrient: n.label, value: n.value, detail: n.detail })),
  conseils: f.conseils?.map((c) => ({ ...c, icone: c.icone as Icone })),
  ideeTitre: f.idee?.title,
  ideeTemps: f.idee?.time,
  ideePortions: f.idee?.portions,
  ideeIngredients: f.idee?.ingredients.join('\n'),
  ideeEtapes: f.idee?.steps.join('\n'),
  meta: f.description ? { description: f.description } : undefined,
})

const ids = { products: new Map<string, number>(), recipes: new Map<string, number>() }
const ancienSlug = Object.fromEntries(Object.entries(adresses).map(([ancien, slug]) => [slug, ancien]))
const compte = { produits: 0, recettes: 0, completes: 0 }

/** Produits d'abord saisis à 400 g : leur sachet indique 1 kg, 2,5 kg et 300 g. */
const POIDS_CORRIGES = new Set(['artichauts-surgeles', 'petits-pois-surgeles', 'myrtilles-surgelees'])
const ANCIEN_POIDS = { fr: '400 g', ar: '400 غ' }

const produitsConnus = await tous('products', true)
for (const [i, f] of catalogueOrigine.fiches.entries()) {
  const data = await produit(f, (i + 1) * 10)
  const connu = produitsConnus.find((p) => p.slug === f.slug) ?? produitsConnus.find((p) => p.slug === ancienSlug[f.slug])
  if (connu) {
    const poids = POIDS_CORRIGES.has(f.slug) && connu.format === ANCIEN_POIDS.fr ? { format: f.format } : {}
    if (await completer('products', connu, data, { slug: f.slug, ...poids })) compte.completes++
    if (connu._status === 'draft') bilan.push(`À vérifier : « ${f.name} » est en brouillon, il n'est pas affiché sur le site.`)
    ids.products.set(f.slug, connu.id)
    continue
  }
  const doc = await payload.create({ collection: 'products', data: { ...data, slug: f.slug, _status: 'published' }, ...ecriture })
  ids.products.set(f.slug, doc.id)
  compte.produits++
}

const cle = (slug: string) => ancienSlug[slug] ?? slug
for (const f of catalogueOrigine.fiches) {
  const a = produitsArabe[cle(f.slug)]
  const id = ids.products.get(f.slug)!
  await ajouterArabe('products', id, f.name, {
    name: { ...t(f.name, a.name), avant: a.avant?.name },
    shortDescription: { ...t(f.lead, a.lead), avant: a.avant?.lead },
    format: { ...t(f.format, a.format), avant: POIDS_CORRIGES.has(f.slug) ? ANCIEN_POIDS.ar : undefined },
    preparation: t(f.prep, a.prep),
    article: { ...t(f.the, a.the), avant: a.avant?.the },
    accord: { ...t(f.frozen, a.frozen), avant: a.avant?.frozen },
    storage: t(f.conservation, conservationArabe),
    ingredients: t(f.ingredient, a.ingredient),
    nutrition: f.nutrition.map((n) => ({ nutrient: t(n.label, nutritionArabe[n.label]) })),
    ...(f.conseils && a.conseils
      ? { conseils: f.conseils.map((c, i) => ({ titre: t(c.titre, a.conseils![i].titre), texte: t(c.texte, a.conseils![i].texte) })) }
      : {}),
    meta: { groupe: { description: { ...t(f.description, a.description), avant: a.avant?.description } } },
    ideeTitre: t(f.idee?.title, a.idee?.title),
    ideeTemps: t(f.idee?.time, a.idee?.time),
    ideePortions: t(f.idee?.portions, a.idee?.portions),
    ideeIngredients: t(f.idee?.ingredients.join('\n'), a.idee?.ingredients.join('\n')),
    ideeEtapes: t(f.idee?.steps.join('\n'), a.idee?.steps.join('\n')),
  })
  await ajouterArabe('media', await photo(f.photo), `photo ${f.name}`, { alt: t(f.photo.alt, a.alt) })
  if (f.sachet) await ajouterArabe('media', await photo(f.sachet), `sachet ${f.name}`, { alt: t(f.sachet.alt, `كيس ${a.name} ${f.brand}`) })
}
for (const type of ['legumes', 'fruits', 'frites'] as const)
  await ajouterArabe('categories', categories[type], NOM[type], { name: t(NOM[type], categoriesArabe[type]) })

const recette = async (r: Recette, ordre: number) => ({
  title: r.title,
  accent: r.accent,
  ordre,
  difficulty: 'easy' as const,
  image: await photo(r.image),
  prepTime: r.minutes,
  cookTime: 0,
  servings: parseInt(r.portions, 10),
  ingredients: r.ingredients.map((item) => ({ item })),
  steps: r.steps.map((text) => ({ text })),
  relatedProducts: r.produits.flatMap((slug) => ids.products.get(slug) ?? []),
})
const recettesConnues = await tous('recipes', true)
for (const [i, r] of catalogueOrigine.recettes.entries()) {
  const data = await recette(r, (i + 1) * 10)
  const connue = recettesConnues.find((x) => x.slug === r.slug)
  if (connue) {
    if (await completer('recipes', connue, data)) compte.completes++
    ids.recipes.set(r.slug, connue.id)
    continue
  }
  const doc = await payload.create({ collection: 'recipes', data: { ...data, slug: r.slug, _status: 'published' }, ...ecriture })
  ids.recipes.set(r.slug, doc.id)
  compte.recettes++
}
for (const r of catalogueOrigine.recettes) {
  const a = recettesArabe[r.slug]
  await ajouterArabe('recipes', ids.recipes.get(r.slug)!, r.title, {
    title: t(r.title, a.title),
    accent: t(r.accent, a.accent),
    ingredients: colonne('item', r.ingredients, a.ingredients),
    steps: colonne('text', r.steps, a.steps),
  })
  await ajouterArabe('media', await photo(r.image), `photo ${r.title}`, { alt: t(r.image.alt, a.title) })
}
bilan.push(`Arabe : ${fichesArabes} fiche(s) complétée(s) (produits, recettes, familles, photos).`)
bilan.push(`Catalogue : ${compte.produits} produit(s) et ${compte.recettes} recette(s) ajoutés, ${compte.completes} complété(s).`)

/* ---------- Points de vente : seulement si la liste n'a jamais été remplie ---------- */
if (!(await tous('regions')).length) {
  const regions = new Map<string, number>()
  for (const [i, nom] of zones.entries()) {
    const villes = villesProches.filter((v) => v.zone === nom).map((v) => v.ville)
    const doc = await payload.create({ collection: 'regions', data: { nom, villesProches: villes.join('\n'), ordre: (i + 1) * 10 }, ...ecriture })
    regions.set(nom, doc.id)
  }
  for (const [i, s] of stores.entries())
    await payload.create({
      collection: 'stores',
      data: {
        nom: s.name,
        ville: s.city,
        quartier: s.district,
        adresse: s.address,
        produits: [...s.products],
        region: regions.get(s.zone)!,
        visible: true,
        ordre: (i + 1) * 10,
      },
      ...ecriture,
    })
  bilan.push(`Points de vente : ${stores.length} magasins d'exemple ajoutés, à remplacer par les vrais.`)
}

const lieu = (nom: unknown) => t(String(nom ?? ''), lieuxArabes[String(nom ?? '')])
for (const r of await tous('regions')) {
  const villes = String(r.villesProches ?? '')
  const arabe = villes.split('\n').map((v) => lieuxArabes[v.trim()])
  await ajouterArabe('regions', r.id, String(r.nom), {
    nom: lieu(r.nom),
    villesProches: t(villes, arabe.every(Boolean) ? arabe.join('\n') : undefined),
  })
}
for (const m of await tous('stores'))
  await ajouterArabe('stores', m.id, String(m.nom), {
    nom: lieu(m.nom),
    ville: lieu(m.ville),
    quartier: lieu(m.quartier),
    adresse: lieu(m.adresse),
  })

/* ---------- Pages ---------- */
/** Traduction de chaque texte d'origine trouvé dans une page, quelle que soit sa place. */
const traductionDe = (doc: Record<string, unknown>): Traduction =>
  Object.fromEntries(
    Object.entries(doc).flatMap(([champ, v]): Array<[string, Traduction[string]]> => {
      if (typeof v === 'string') return textesArabes[v] ? [[champ, t(v, textesArabes[v])]] : []
      if (Array.isArray(v)) return [[champ, v.map((ligne) => traductionDe(ligne as Doc))]]
      return v && typeof v === 'object' ? [[champ, { groupe: traductionDe(v as Doc) }]] : []
    }),
  )

const semeur: Semeur = { photo, lien: async (collection, slug) => ids[collection].get(slug) ?? null }
for (const page of Object.values(pages)) {
  const slug = page.slug as 'page-accueil'
  const lire = async (locale: 'fr' | 'ar') =>
    (await payload.findGlobal({ slug, depth: 0, overrideAccess: true, fallbackLocale: false, locale })) as unknown as Doc
  const doc = await lire('fr')
  const complet = await completerPage(page, doc, semeur)
  if (complet) await payload.updateGlobal({ slug, data: complet.data, ...ecriture })
  bilan.push(`Page « ${page.label} » : ${complet ? `${complet.ajouts} champ(s) rempli(s)` : 'déjà remplie'}.`)

  const fr = await lire('fr')
  const arabe = traduire(traductionDe(fr), fr, await lire('ar'), [])
  if (!arabe) continue
  await payload.updateGlobal({ slug, data: arabe, ...ecriture, locale: 'ar' })
  bilan.push(`Page « ${page.label} » : textes arabes ajoutés.`)
}
for (const m of await tous('media')) {
  const alt = String(m.alt ?? '')
  if (textesArabes[alt]) await ajouterArabe('media', m.id, `photo ${alt}`, { alt: t(alt, textesArabes[alt]) })
}
bilan.push(`Médias : ${photosAjoutees} photo(s) ajoutée(s).`)

console.log(`\n${bilan.join('\n')}\n`)
process.exit(0)
