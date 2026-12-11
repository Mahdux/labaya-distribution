import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import { sortByFamily } from '@/lib/catalog'
import type { Locale } from '@/i18n/routing'
import type { HomePage as HomePageGlobal } from '@/payload-types'

/**
 * Accès aux données du site public.
 * - `overrideAccess: false` : on applique les règles d'accès publiques (contenu publié uniquement).
 * - `cache()` de React : une même requête n'est exécutée qu'une fois par rendu.
 */
const db = () => getPayload({ config })

const publicQuery = { overrideAccess: false, draft: false } as const

export const getSiteSettings = cache(async (locale: Locale) =>
  (await db()).findGlobal({ slug: 'site-settings', locale, depth: 1, ...publicQuery }),
)

/**
 * Les contenus de l'accueil saisis au back-office sont facultatifs : si la lecture échoue (par exemple une
 * base pas encore mise à jour après l'ajout de champs), l'accueil s'affiche avec ses contenus d'origine.
 */
async function readHome(locale: Locale, options: { depth: number; fallbackLocale?: false }): Promise<Partial<HomePageGlobal>> {
  try {
    return await (await db()).findGlobal({ slug: 'home-page', locale, ...options, ...publicQuery })
  } catch (error) {
    // Toute la chaîne des causes : la première ligne seule (la requête) ne dit pas pourquoi elle a échoué.
    const causes: string[] = []
    for (let e: unknown = error; e && causes.length < 4; e = (e as { cause?: unknown }).cause) {
      causes.push(e instanceof Error ? e.message.split('\n')[0].slice(0, 300) : String(e))
    }
    console.error(
      "[accueil] Lecture de « Page d'accueil » impossible : contenus d'origine affichés. " +
        'Base de données à réparer : arrêter le serveur, lancer « pnpm db:repair », puis « pnpm dev ».\n  → ' +
        causes.join('\n  → '),
    )
    return {}
  }
}

/** Contenus de l'accueil (carrousel The Nile) : produits et visuels chargés avec leurs images. */
export const getHomePage = cache((locale: Locale) => readHome(locale, { depth: 2 }))

/**
 * Textes et photos de l'accueil saisis dans le back-office (gammes, accès pro / particulier), sans repli
 * sur le français : un texte non traduit en arabe garde le texte d'origine du site, traduit.
 */
export const getHomeEditable = cache((locale: Locale) => readHome(locale, { depth: 1, fallbackLocale: false }))

export const getCategories = cache(async (locale: Locale) => {
  const res = await (await db()).find({
    collection: 'categories',
    locale,
    depth: 1,
    limit: 100,
    sort: 'order',
    ...publicQuery,
  })
  return sortByFamily(res.docs)
})

export const getCategoryBySlug = cache(async (slug: string, locale: Locale) => {
  const res = await (await db()).find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    locale,
    depth: 1,
    limit: 1,
    ...publicQuery,
  })
  return res.docs[0] ?? null
})

export const getProducts = cache(
  async (locale: Locale, opts: { categoryId?: number; featured?: boolean; limit?: number } = {}) => {
    const res = await (await db()).find({
      collection: 'products',
      where: {
        ...(opts.categoryId ? { category: { equals: opts.categoryId } } : {}),
        ...(opts.featured ? { featured: { equals: true } } : {}),
      },
      locale,
      depth: 1,
      limit: opts.limit ?? 200,
      sort: 'name',
      joins: false,
      ...publicQuery,
    })
    return res.docs
  },
)

export const getProductBySlug = cache(async (slug: string, locale: Locale) => {
  const res = await (await db()).find({
    collection: 'products',
    where: { slug: { equals: slug } },
    locale,
    depth: 1,
    limit: 1,
    joins: false, // les recettes liées sont chargées à part (avec leurs images)
    ...publicQuery,
  })
  return res.docs[0] ?? null
})

/** Autres produits publiés de la même catégorie (pour « Produits similaires »). */
export const getSimilarProducts = cache(
  async (categoryId: number, excludeId: number, locale: Locale, limit = 3) => {
    const res = await (await db()).find({
      collection: 'products',
      where: { and: [{ category: { equals: categoryId } }, { id: { not_equals: excludeId } }] },
      locale,
      depth: 1,
      limit,
      sort: 'name',
      joins: false,
      ...publicQuery,
    })
    return res.docs
  },
)

export const getRecipes = cache(
  async (locale: Locale, opts: { featured?: boolean; limit?: number } = {}) => {
    const res = await (await db()).find({
      collection: 'recipes',
      where: opts.featured ? { featured: { equals: true } } : {},
      locale,
      depth: 1,
      limit: opts.limit ?? 100,
      sort: '-createdAt',
      ...publicQuery,
    })
    return res.docs
  },
)

/** Recettes publiées qui utilisent un produit donné. */
export const getRecipesForProduct = cache(async (productId: number, locale: Locale, limit = 6) => {
  const res = await (await db()).find({
    collection: 'recipes',
    where: { relatedProducts: { contains: productId } },
    locale,
    depth: 1,
    limit,
    sort: '-createdAt',
    ...publicQuery,
  })
  return res.docs
})

export const getRecipeBySlug = cache(async (slug: string, locale: Locale) => {
  const res = await (await db()).find({
    collection: 'recipes',
    where: { slug: { equals: slug } },
    locale,
    depth: 2,
    limit: 1,
    ...publicQuery,
  })
  return res.docs[0] ?? null
})

/** Liste légère (id + nom) pour l'autocomplétion du formulaire de devis. */
export const getProductOptions = cache(async (locale: Locale) => {
  const res = await (await db()).find({
    collection: 'products',
    locale,
    depth: 0,
    limit: 500,
    sort: 'name',
    select: { name: true, slug: true },
    ...publicQuery,
  })
  return res.docs.map((p) => ({ id: p.id, name: p.name, slug: p.slug }))
})

/** Slugs et dates de mise à jour, pour le sitemap. */
export const getSitemapEntries = async () => {
  const payload = await db()
  const opts = { depth: 0, limit: 1000, select: { slug: true, updatedAt: true }, ...publicQuery } as const
  const [products, recipes, categories] = await Promise.all([
    payload.find({ collection: 'products', ...opts }),
    payload.find({ collection: 'recipes', ...opts }),
    payload.find({ collection: 'categories', ...opts }),
  ])
  return { products: products.docs, recipes: recipes.docs, categories: categories.docs }
}
