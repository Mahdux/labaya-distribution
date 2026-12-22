import type { MetadataRoute } from 'next'

import { routing } from '@/i18n/routing'
import { getSitemapEntries } from '@/lib/data'
import { V1_DEBRANCHEE } from '@/v2/adresses'

import { sitemapV2 } from './(labaya-v2)/_ui/shared/seo'

// Généré à la demande (la base n'existe pas pendant le build Docker), puis mis en cache par Cloudflare.
export const dynamic = 'force-dynamic'

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

const STATIC_PATHS = ['', '/produits', '/recettes', '/espace-pro', '/espace-pro/devis', '/espace-pro/partenariat', '/a-propos', '/contact']

/** Une entrée par page, avec ses variantes FR/AR (hreflang). */
const entry = (path: string, lastModified?: string): MetadataRoute.Sitemap[number] => ({
  url: `${SITE}/${routing.defaultLocale}${path}`,
  lastModified: lastModified ? new Date(lastModified) : undefined,
  alternates: {
    languages: Object.fromEntries(routing.locales.map((l) => [l, `${SITE}/${l}${path}`])),
  },
})

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // La V1 redirige vers la V2 : ses adresses ne doivent plus être proposées à Google.
  if (V1_DEBRANCHEE) return sitemapV2()

  const { products, recipes, categories } = await getSitemapEntries()

  return [
    ...STATIC_PATHS.map((p) => entry(p)),
    ...categories.map((c) => entry(`/categories/${c.slug}`, c.updatedAt)),
    ...products.map((p) => entry(`/produits/${p.slug}`, p.updatedAt)),
    ...recipes.map((r) => entry(`/recettes/${r.slug}`, r.updatedAt)),
    ...(await sitemapV2()),
  ]
}
