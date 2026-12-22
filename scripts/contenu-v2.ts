/**
 * Remplit le back-office avec les contenus d'origine du site V2 : pages, produits, recettes, points
 * de vente et photos. À lancer une fois, après `pnpm db:sync`, avec une sauvegarde de la base.
 *
 * Rien de ce que l'équipe a saisi n'est remplacé : seuls les champs vides sont complétés, et les
 * produits, recettes et photos déjà présents ne sont pas créés une deuxième fois. Le script peut
 * donc être relancé sans risque. Seule exception : un produit de la V1 (« fraises ») prend l'adresse
 * de sa page V2 (« fraises-surgelees »), sinon ses liens ne mèneraient nulle part.
 */
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { getPayload, type CollectionSlug } from 'payload'

import config from '../src/payload.config'
import type { Product } from '../src/payload-types'
import { adresses } from '../src/v2/adresses'
import type { Famille, Fiche, Recette } from '../src/v2/catalogue'
import { completerPage, type Photo, type Semeur } from '../src/v2/champs'
import { catalogueOrigine } from '../src/v2/origine/catalogue'
import { stores, villesProches, zones } from '../src/v2/origine/magasins'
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

const produitsConnus = await tous('products', true)
for (const [i, f] of catalogueOrigine.fiches.entries()) {
  const data = await produit(f, (i + 1) * 10)
  const connu = produitsConnus.find((p) => p.slug === f.slug) ?? produitsConnus.find((p) => p.slug === ancienSlug[f.slug])
  if (connu) {
    if (await completer('products', connu, data, { slug: f.slug })) compte.completes++
    if (connu._status === 'draft') bilan.push(`À vérifier : « ${f.name} » est en brouillon, il n'est pas affiché sur le site.`)
    ids.products.set(f.slug, connu.id)
    continue
  }
  const doc = await payload.create({ collection: 'products', data: { ...data, slug: f.slug, _status: 'published' }, ...ecriture })
  ids.products.set(f.slug, doc.id)
  compte.produits++
}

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
bilan.push(`Catalogue : ${compte.produits} produit(s) et ${compte.recettes} recette(s) ajoutés, ${compte.completes} complété(s).`)

/* ---------- Points de vente : seulement si la liste n'a jamais été remplie ---------- */
if (!(await tous('regions')).length) {
  const regions = new Map<string, number>()
  for (const [i, nom] of zones.entries()) {
    const villes = villesProches.filter((v) => v.zone === nom).map((v) => v.ville)
    const doc = await payload.create({ collection: 'regions', data: { nom, villesProches: villes.join('\n'), ordre: (i + 1) * 10 }, ...ecriture })
    regions.set(nom, doc.id)
  }
  const RAYON = { Légumes: 'legumes', Fruits: 'fruits', Frites: 'frites' } as const
  for (const [i, s] of stores.entries())
    await payload.create({
      collection: 'stores',
      data: {
        nom: s.name,
        ville: s.city,
        quartier: s.district,
        adresse: s.address,
        produits: s.products.map((p) => RAYON[p]),
        region: regions.get(s.zone)!,
        visible: true,
        ordre: (i + 1) * 10,
      },
      ...ecriture,
    })
  bilan.push(`Points de vente : ${stores.length} magasins d'exemple ajoutés, à remplacer par les vrais.`)
}

/* ---------- Pages ---------- */
const semeur: Semeur = { photo, lien: async (collection, slug) => ids[collection].get(slug) ?? null }
for (const page of Object.values(pages)) {
  const slug = page.slug as 'page-accueil'
  const doc = await payload.findGlobal({ slug, locale: 'fr', fallbackLocale: false, depth: 0, overrideAccess: true })
  const complet = await completerPage(page, doc as unknown as Record<string, unknown>, semeur)
  if (complet) await payload.updateGlobal({ slug, data: complet.data, ...ecriture })
  bilan.push(`Page « ${page.label} » : ${complet ? `${complet.ajouts} champ(s) rempli(s)` : 'déjà remplie'}.`)
}
bilan.push(`Médias : ${photosAjoutees} photo(s) ajoutée(s).`)

console.log(`\n${bilan.join('\n')}\n`)
process.exit(0)
