import 'server-only'

import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import { cache } from 'react'

import { asMedia, mediaUrl } from '@/lib/media'
import type { Brand, Category, Product, Recipe, Region, SiteSetting, Store } from '@/payload-types'

import {
  CATEGORIE,
  enMinutes,
  enPersonnes,
  lignes,
  type Catalogue,
  type Famille,
  type Fiche,
  type Magasins,
  type Recette,
  type Reglages,
} from './catalogue'
import { lirePage, type Contenu } from './champs'
import { catalogueOrigine } from './origine/catalogue'
import { stores, villesProches, zones } from './origine/magasins'
import { pages } from './pages'
import { photoDeMedia } from './photo'

/*
 * Lecture des contenus du site V2. Les pages sont en cache (ISR) et refaites dès qu'un contenu est
 * enregistré dans le back-office (src/hooks/revalidateSite.ts).
 * `overrideAccess: false` : seul le contenu publié est lu.
 */
const db = () => getPayload({ config })
const lecture = { locale: 'fr', overrideAccess: false, draft: false } as const

/** Une page construite sans base est refaite une minute plus tard, puis à chaque visite tant que rien ne répond. */
const bientot = unstable_cache(async () => true, ['v2-sans-base'], { revalidate: 60 })

/**
 * Base indisponible :
 * - pendant la construction du site (l'image Docker n'a pas de base) et en développement, le contenu
 *   d'origine est affiché ;
 * - en ligne, l'erreur remonte : Next.js garde la dernière bonne version de la page, sans remplacer
 *   les textes de l'équipe par ceux d'origine.
 */
async function ouOrigine<T>(quoi: string, lire: () => Promise<T>, origine: () => T): Promise<T> {
  try {
    return await lire()
  } catch (error) {
    const construction = process.env.NEXT_PHASE === 'phase-production-build'
    if (process.env.NODE_ENV === 'production' && !construction) throw error
    const cause = error instanceof Error ? ((error.cause as Error | undefined)?.message ?? error.message) : String(error)
    console.warn(`[v2] ${quoi} : base indisponible, contenu d'origine affiché (${cause.split('\n')[0].slice(0, 160)})`)
    if (construction) await bientot()
    return origine()
  }
}

type Pages = typeof pages
export const getPage = cache(
  <K extends keyof Pages>(cle: K): Promise<Contenu<Pages[K]>> =>
    ouOrigine(
      pages[cle].label,
      async () => {
        const doc = await (await db()).findGlobal({ slug: pages[cle].slug as 'page-accueil', depth: 1, ...lecture })
        return lirePage(pages[cle] as never, doc as never, { photo: photoDeMedia }) as Contenu<Pages[K]>
      },
      () => lirePage(pages[cle] as never, null, { photo: photoDeMedia }) as Contenu<Pages[K]>,
    ),
)

const objet = <T extends object>(v: unknown): T | null => (v && typeof v === 'object' ? (v as T) : null)

/** « Mélanges et autres » n'a pas son propre rayon sur la V2 : ces produits sont rangés avec les légumes. */
const famille = (p: Product): Famille => {
  const type = objet<Category>(p.category)?.type
  return type === 'fruits' || type === 'frites' ? type : 'legumes'
}

function fiche(p: Product): Fiche | null {
  const photo = photoDeMedia(p.image)
  if (!photo || !p.slug) return null
  const conseils = (p.conseils ?? []).map((c) => ({ icone: c.icone ?? 'pot', titre: c.titre ?? '', texte: c.texte ?? '' }))
  const idee = lignes(p.ideeIngredients)
  return {
    slug: p.slug,
    dbId: p.id,
    name: p.name,
    brand: objet<Brand>(p.brand)?.name ?? '',
    family: famille(p),
    format: p.format ?? '',
    the: p.article?.trim() || p.name.toLowerCase(),
    frozen: p.accord?.trim() ?? '',
    lead: p.shortDescription,
    description: p.meta?.description?.trim() || undefined,
    ingredient: p.ingredients ?? '',
    prep: p.preparation ?? '',
    origine: p.origin?.trim() || 'Voir le sachet',
    conservation: (p.storage?.trim() || '−18 °C').replace(/^-(?=\d)/, '−'),
    nutrition: (p.nutrition ?? []).map((n) => ({ label: n.nutrient ?? '', value: n.value ?? '', detail: Boolean(n.detail) })),
    photo,
    sachet: photoDeMedia(p.homeImage) ?? undefined,
    galerie: (p.gallery ?? []).flatMap((g) => photoDeMedia(g.image) ?? []),
    conseils: conseils.length ? conseils : undefined,
    idee:
      p.ideeTitre && idee.length
        ? { title: p.ideeTitre, time: p.ideeTemps ?? '', portions: p.ideePortions ?? '', ingredients: idee, steps: lignes(p.ideeEtapes) }
        : undefined,
    pdf: asMedia(p.datasheet) ? (mediaUrl(p.datasheet) ?? undefined) : undefined,
  }
}

const DIFFICULTE = { easy: 'Facile', medium: 'Moyenne', hard: 'Avancée' }

function recette(r: Recipe, fiches: Fiche[]): Recette | null {
  const image = photoDeMedia(r.image)
  if (!image || !r.slug) return null
  // Produits publiés seulement : la fiche d'un brouillon n'existe pas sur le site.
  const produits = (r.relatedProducts ?? []).flatMap((p) => fiches.find((f) => f.slug === objet<Product>(p)?.slug) ?? [])
  const minutes = (r.prepTime ?? 0) + (r.cookTime ?? 0)
  return {
    slug: r.slug,
    title: r.title,
    accent: r.accent && r.title.endsWith(r.accent) ? r.accent : '',
    image: { ...image, alt: image.alt || r.title },
    minutes,
    time: enMinutes(minutes),
    portions: enPersonnes(r.servings ?? 1),
    difficulte: DIFFICULTE[r.difficulty ?? 'easy'],
    ingredients: (r.ingredients ?? []).map((i) => [i.quantity?.trim(), i.item].filter(Boolean).join(' ')),
    steps: (r.steps ?? []).map((s) => s.text),
    category: CATEGORIE[produits[0]?.family ?? 'legumes'],
    produits: produits.map((f) => f.slug),
    description: r.meta?.description?.trim() || undefined,
  }
}

/** Produits et recettes publiés, dans l'ordre choisi dans le back-office. */
export const getCatalogue = cache(
  (): Promise<Catalogue> =>
    ouOrigine(
      'Catalogue',
      async () => {
        const p = await db()
        const options = { depth: 1, limit: 0, pagination: false, ...lecture } as const
        const [produits, recettes] = await Promise.all([
          p.find({ collection: 'products', sort: ['ordre', 'name'], joins: false, ...options }),
          p.find({ collection: 'recipes', sort: ['ordre', 'title'], ...options }),
        ])
        // Base neuve, pas encore remplie (`pnpm contenu:v2`).
        if (!produits.docs.length) return catalogueOrigine
        const fiches = produits.docs.flatMap((d) => fiche(d) ?? [])
        return { fiches, recettes: recettes.docs.flatMap((d) => recette(d, fiches) ?? []) }
      },
      () => catalogueOrigine,
    ),
)

const magasinsOrigine = (): Magasins => ({
  zones: [...zones],
  magasins: stores.map((s) => ({ ...s, products: [...s.products] })),
  villesProches: [...villesProches],
})

export const getMagasins = cache(
  (): Promise<Magasins> =>
    ouOrigine(
      'Points de vente',
      async () => {
        const p = await db()
        const [regions, magasins] = await Promise.all([
          p.find({ collection: 'regions', sort: ['ordre', 'nom'], depth: 0, limit: 0, pagination: false, ...lecture }),
          p.find({ collection: 'stores', where: { visible: { equals: true } }, sort: ['ordre', 'nom'], depth: 1, limit: 0, pagination: false, ...lecture }),
        ])
        // Aucune région : la liste n'a jamais été remplie. Une liste de magasins vidée, elle, reste vide.
        if (!regions.docs.length) return magasinsOrigine()
        return {
          zones: regions.docs.map((r: Region) => r.nom),
          magasins: magasins.docs.map((m: Store) => ({
            id: String(m.id),
            name: m.nom,
            zone: objet<Region>(m.region)?.nom ?? '',
            city: m.ville,
            district: m.quartier ?? '',
            address: m.adresse ?? '',
            products: (m.produits ?? []).map((x) => CATEGORIE[x]),
          })),
          villesProches: regions.docs.flatMap((r: Region) => lignes(r.villesProches).map((ville) => ({ ville, zone: r.nom }))),
        }
      },
      magasinsOrigine,
    ),
)

/*
 * COORDONNÉES D'EXEMPLE (maquette) : affichées tant que « Réglages du site » n'est pas rempli.
 * L'adresse e-mail, elle, est la vraie.
 */
const exemple: Reglages = {
  email: 'contact@labaya.tn',
  phone: '+216 71 000 000',
  whatsapp: '+216 20 000 000',
  exemple: true,
  adresse: 'Zone industrielle, Ben Arous, Tunisie',
  horaires: [
    ['Lundi – vendredi', '8 h – 17 h'],
    ['Samedi', '8 h – 13 h'],
  ],
  lat: 36.7531,
  lon: 10.2189,
  nom: 'LaBaya Distribution',
}

const lienExterne = (v?: string | null) => (v && /^https?:\/\//.test(v.trim()) ? v.trim() : undefined)

export const getReglages = cache(
  (): Promise<Reglages> =>
    ouOrigine(
      'Réglages du site',
      async () => {
        const s: SiteSetting = await (await db()).findGlobal({ slug: 'site-settings', depth: 0, ...lecture })
        const horaires = lignes(s.openingHours).map((l): [string, string] => {
          const i = l.indexOf(':')
          return i < 0 ? [l, ''] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]
        })
        const carte = s.map?.latitude != null && s.map.longitude != null
        return {
          email: s.email || exemple.email,
          phone: s.phone || exemple.phone,
          whatsapp: s.social?.whatsapp || exemple.whatsapp,
          exemple: !(s.phone && s.address),
          adresse: lignes(s.address).join(', ') || exemple.adresse,
          horaires: horaires.length ? horaires : exemple.horaires,
          lat: carte ? s.map!.latitude! : exemple.lat,
          lon: carte ? s.map!.longitude! : exemple.lon,
          nom: s.map?.label || exemple.nom,
          facebook: lienExterne(s.social?.facebook),
          instagram: lienExterne(s.social?.instagram),
          tiktok: lienExterne(s.social?.tiktok),
        }
      },
      () => exemple,
    ),
)
