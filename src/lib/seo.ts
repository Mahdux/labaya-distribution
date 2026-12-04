import type { Metadata } from 'next'

import { routing, type Locale } from '@/i18n/routing'

import { absoluteUrl } from './media'

/**
 * Métadonnées d'une page : titre, description, URL canonique,
 * liens `hreflang` FR/AR et Open Graph.
 * `path` est le chemin SANS préfixe de langue, ex. `/produits/fraises`.
 */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  image,
}: {
  locale: Locale
  path: string
  title?: string
  description?: string
  image?: string | null
}): Metadata {
  const clean = path === '/' ? '' : path
  const languages = Object.fromEntries(routing.locales.map((l) => [l, `/${l}${clean}`]))
  const ogImage = absoluteUrl(image)

  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}${clean}`,
      languages: { ...languages, 'x-default': `/${routing.defaultLocale}${clean}` },
    },
    openGraph: {
      title,
      description,
      url: `/${locale}${clean}`,
      locale: locale === 'ar' ? 'ar_TN' : 'fr_TN',
      type: 'website',
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
  }
}

/** Sérialise un objet JSON-LD en échappant `<` pour éviter toute injection HTML. */
export const jsonLd = (data: Record<string, unknown>) => ({
  __html: JSON.stringify(data).replace(/</g, '\\u003c'),
})

/** Minutes → durée ISO 8601 (ex. 25 → PT25M), format attendu par Google pour les recettes. */
export const isoDuration = (minutes?: number | null) =>
  minutes != null && minutes > 0 ? `PT${minutes}M` : undefined
