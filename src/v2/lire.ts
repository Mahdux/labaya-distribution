import 'server-only'

import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import { cache } from 'react'

import { asMedia, mediaUrl } from '@/lib/media'
import type { Brand, Category, Product, Recipe, Region, SiteSetting, Store } from '@/payload-types'

import {
  lignes,
  type Catalogue,
  type Famille,
  type Fiche,
  type Magasins,
  type Recette,
  type Reglages,
} from './catalogue'
import { ecrire, lirePage, typographieArabe, type Contenu, type Photo } from './champs'
import type { Langue } from './langue'
import { catalogueArabe, catalogueOrigine } from './origine/catalogue'
import { lieuxArabes, stores, villesProches, zones } from './origine/magasins'
import { pages } from './pages'
import { photoDeMedia } from './photo'
import { motsArabes } from './recherche'
import { enMinutes, enPersonnes, UI } from './ui'

/*
 * Lecture des contenus du site V2. Les pages sont en cache (ISR) et refaites dès qu'un contenu est
 * enregistré dans le back-office (src/hooks/revalidateSite.ts).
 * `overrideAccess: false` : seul le contenu publié est lu.
 *
 * En arabe, Payload donne le texte français quand la traduction n'est pas saisie. Si ce français est
 * celui d'origine, sa traduction d'origine s'affiche ; sinon, le texte français de l'équipe reste.
 */
const db = () => getPayload({ config })
const lecture = (langue: Langue) => ({ locale: langue, overrideAccess: false, draft: false }) as const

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
  <K extends keyof Pages>(cle: K, langue: Langue): Promise<Contenu<Pages[K]>> => {
    const outils = { photo: photoDeMedia, texte: ecrire(langue) }
    return ouOrigine(
      pages[cle].label,
      async () => {
        const doc = await (await db()).findGlobal({ slug: pages[cle].slug as 'page-accueil', depth: 1, ...lecture(langue) })
        return lirePage(pages[cle] as never, doc as never, outils) as Contenu<Pages[K]>
      },
      () => lirePage(pages[cle] as never, null, outils) as Contenu<Pages[K]>,
    )
  },
)

/** Texte français d'origine → sa traduction, pour un produit ou une recette. */
function dictionnaire(fr: unknown, ar: unknown, out: Record<string, string> = {}) {
  if (typeof fr === 'string' && typeof ar === 'string') out[fr] ??= ar
  else if (fr && ar && typeof fr === 'object')
    for (const [cle, valeur] of Object.entries(fr)) dictionnaire(valeur, (ar as Record<string, unknown>)[cle], out)
  return out
}
type Traduire = (t: string | null | undefined) => string
const traducteur = (langue: Langue, liste: 'fiches' | 'recettes', slug: string | null | undefined): Traduire => {
  const memeSlug = (x: { slug: string }) => x.slug === slug
  const mots =
    langue === 'fr' ? {} : dictionnaire(catalogueOrigine[liste].find(memeSlug), catalogueArabe[liste].find(memeSlug))
  return (t) => {
    const texte = t?.trim() ?? ''
    return langue === 'fr' ? texte : typographieArabe(mots[texte] ?? texte)
  }
}
const traduirePhoto = <P extends Photo | null>(p: P, t: Traduire): P => (p ? { ...p, alt: t(p.alt) } : p)

/** Les grammes s'écrivent « غ » en arabe ; kJ et kcal restent tels quels. */
const valeurNutrition = (v: string, langue: Langue) => (langue === 'ar' ? v.replace(/(\d) ?g$/, '$1\u00a0غ') : v)

const objet = <T extends object>(v: unknown): T | null => (v && typeof v === 'object' ? (v as T) : null)

/** « Mélanges et autres » n'a pas son propre rayon sur la V2 : ces produits sont rangés avec les légumes. */
const famille = (p: Product): Famille => {
  const type = objet<Category>(p.category)?.type
  return type === 'fruits' || type === 'frites' ? type : 'legumes'
}

function fiche(p: Product, langue: Langue): Fiche | null {
  const t = traducteur(langue, 'fiches', p.slug)
  const photo = traduirePhoto(photoDeMedia(p.image), t)
  if (!photo || !p.slug) return null
  const conseils = (p.conseils ?? []).map((c) => ({ icone: c.icone ?? 'pot', titre: t(c.titre), texte: t(c.texte) }))
  const idee = lignes(p.ideeIngredients)
  return {
    slug: p.slug,
    dbId: p.id,
    name: t(p.name),
    brand: objet<Brand>(p.brand)?.name ?? '',
    family: famille(p),
    format: t(p.format),
    the: t(p.article) || t(p.name).toLowerCase(),
    frozen: t(p.accord),
    lead: t(p.shortDescription),
    description: t(p.meta?.description) || undefined,
    ingredient: t(p.ingredients),
    prep: t(p.preparation),
    origine: t(p.origin) || UI[langue].commun.voirSachet,
    conservation: (t(p.storage) || UI[langue].commun.froid).replace(/^-(?=\d)/, '−'),
    nutrition: (p.nutrition ?? []).map((n) => ({ label: t(n.nutrient), value: valeurNutrition(n.value ?? '', langue), detail: Boolean(n.detail) })),
    photo,
    sachet: traduirePhoto(photoDeMedia(p.homeImage), t) ?? undefined,
    galerie: (p.gallery ?? []).flatMap((g) => photoDeMedia(g.image) ?? []),
    conseils: conseils.length ? conseils : undefined,
    idee:
      p.ideeTitre && idee.length
        ? { title: t(p.ideeTitre), time: t(p.ideeTemps), portions: t(p.ideePortions), ingredients: idee.map(t), steps: lignes(p.ideeEtapes).map(t) }
        : undefined,
    pdf: asMedia(p.datasheet) ? (mediaUrl(p.datasheet) ?? undefined) : undefined,
  }
}

function recette(r: Recipe, fiches: Fiche[], langue: Langue): Recette | null {
  const t = traducteur(langue, 'recettes', r.slug)
  const image = traduirePhoto(photoDeMedia(r.image), t)
  if (!image || !r.slug) return null
  // Produits publiés seulement : la fiche d'un brouillon n'existe pas sur le site.
  const produits = (r.relatedProducts ?? []).flatMap((p) => fiches.find((f) => f.slug === objet<Product>(p)?.slug) ?? [])
  const title = t(r.title)
  const accent = t(r.accent)
  const minutes = (r.prepTime ?? 0) + (r.cookTime ?? 0)
  return {
    slug: r.slug,
    title,
    accent: title.endsWith(accent) ? accent : '',
    image: { ...image, alt: image.alt || title },
    minutes,
    time: enMinutes(minutes, langue),
    portions: enPersonnes(r.servings ?? 1, langue),
    difficulte: UI[langue].difficultes[r.difficulty ?? 'easy'],
    ingredients: (r.ingredients ?? []).map((i) => t([i.quantity?.trim(), i.item].filter(Boolean).join(' '))),
    steps: (r.steps ?? []).map((s) => t(s.text)),
    category: produits[0]?.family ?? 'legumes',
    produits: produits.map((f) => f.slug),
    description: t(r.meta?.description) || undefined,
  }
}

/** Produits et recettes publiés, dans l'ordre choisi dans le back-office. */
export const getCatalogue = cache((langue: Langue): Promise<Catalogue> => {
  const origine = langue === 'fr' ? catalogueOrigine : catalogueArabe
  return ouOrigine(
    'Catalogue',
    async () => {
      const p = await db()
      const options = { depth: 1, limit: 0, pagination: false, ...lecture(langue) } as const
      const [produits, recettes] = await Promise.all([
        p.find({ collection: 'products', sort: ['ordre', 'name'], joins: false, ...options }),
        p.find({ collection: 'recipes', sort: ['ordre', 'title'], ...options }),
      ])
      // Base neuve, pas encore remplie (`pnpm contenu:v2`).
      if (!produits.docs.length) return origine
      const fiches = produits.docs.flatMap((d) => fiche(d, langue) ?? [])
      return { fiches, recettes: recettes.docs.flatMap((d) => recette(d, fiches, langue) ?? []) }
    },
    () => origine,
  )
})

const magasinsOrigine = (t: Traduire): Magasins => ({
  zones: zones.map(t),
  magasins: stores.map((s) => ({
    ...s,
    name: t(s.name),
    zone: t(s.zone),
    city: t(s.city),
    district: t(s.district),
    address: t(s.address),
    products: [...s.products],
  })),
  villesProches: villesProches.map((v) => ({ ville: t(v.ville), zone: t(v.zone) })),
})

const lireMagasins = cache((langue: Langue): Promise<Magasins> => {
  const t: Traduire = (nom) => {
    const texte = nom?.trim() ?? ''
    return (langue === 'ar' && lieuxArabes[texte]) || texte
  }
  return ouOrigine(
    'Points de vente',
    async () => {
      const p = await db()
      const [regions, magasins] = await Promise.all([
        p.find({ collection: 'regions', sort: ['ordre', 'id'], depth: 0, limit: 0, pagination: false, ...lecture(langue) }),
        p.find({ collection: 'stores', where: { visible: { equals: true } }, sort: ['ordre', 'id'], depth: 1, limit: 0, pagination: false, ...lecture(langue) }),
      ])
      // Aucune région : la liste n'a jamais été remplie. Une liste de magasins vidée, elle, reste vide.
      if (!regions.docs.length) return magasinsOrigine(t)
      return {
        zones: regions.docs.map((r: Region) => t(r.nom)),
        magasins: magasins.docs.map((m: Store) => ({
          id: String(m.id),
          name: t(m.nom),
          zone: t(objet<Region>(m.region)?.nom),
          city: t(m.ville),
          district: t(m.quartier),
          address: t(m.adresse),
          products: m.produits ?? [],
        })),
        villesProches: regions.docs.flatMap((r: Region) => lignes(r.villesProches).map((ville) => ({ ville: t(ville), zone: t(r.nom) }))),
      }
    },
    () => magasinsOrigine(t),
  )
})

/** Points de vente. En arabe, chacun garde aussi son nom français, pour la recherche. */
export async function getMagasins(langue: Langue): Promise<Magasins> {
  const liste = await lireMagasins(langue)
  if (langue === 'fr') return liste
  const fr = await lireMagasins('fr')
  const memesVilles = fr.villesProches.length === liste.villesProches.length
  return {
    ...liste,
    magasins: liste.magasins.map((m) => {
      const f = fr.magasins.find((x) => x.id === m.id)
      return f ? { ...m, alias: [f.name, f.city, f.district, f.zone, motsArabes(f.name)].join(' ') } : m
    }),
    villesProches: liste.villesProches.map((v, i) => (memesVilles ? { ...v, alias: fr.villesProches[i].ville } : v)),
  }
}

/** « Samedi : 8 h – 13 h » → jour et heures. */
const lireHoraires = (texte?: string | null) =>
  lignes(texte).map((l): [string, string] => {
    const i = l.indexOf(':')
    return i < 0 ? [l, ''] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]
  })

/*
 * COORDONNÉES D'EXEMPLE (maquette) : affichées tant que « Réglages du site » n'est pas rempli.
 * L'adresse e-mail, elle, est la vraie.
 */
const exemple = (langue: Langue): Reglages => ({
  email: 'contact@labaya.tn',
  phone: '+216 71 000 000',
  whatsapp: '+216 20 000 000',
  exemple: true,
  adresse: UI[langue].reglages.adresse,
  horaires: lireHoraires(UI[langue].reglages.horaires),
  lat: 36.7531,
  lon: 10.2189,
  nom: UI[langue].reglages.nom,
})

const lienExterne = (v?: string | null) => (v && /^https?:\/\//.test(v.trim()) ? v.trim() : undefined)

export const getReglages = cache((langue: Langue): Promise<Reglages> => {
  const defaut = exemple(langue)
  return ouOrigine(
    'Réglages du site',
    async () => {
      const s: SiteSetting = await (await db()).findGlobal({ slug: 'site-settings', depth: 0, ...lecture(langue) })
      const horaires = lireHoraires(s.openingHours)
      const carte = s.map?.latitude != null && s.map.longitude != null
      return {
        email: s.email || defaut.email,
        phone: s.phone || defaut.phone,
        whatsapp: s.social?.whatsapp || defaut.whatsapp,
        exemple: !(s.phone && s.address),
        adresse: lignes(s.address).join(UI[langue].seo.virgule) || defaut.adresse,
        horaires: horaires.length ? horaires : defaut.horaires,
        lat: carte ? s.map!.latitude! : defaut.lat,
        lon: carte ? s.map!.longitude! : defaut.lon,
        nom: ecrire(langue)(s.map?.label || defaut.nom),
        facebook: lienExterne(s.social?.facebook),
        instagram: lienExterne(s.social?.instagram),
        tiktok: lienExterne(s.social?.tiktok),
      }
    },
    () => defaut,
  )
})
