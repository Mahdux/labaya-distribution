import 'server-only'

import { hasLocale } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { routing, type Locale } from './routing'

export type LocaleParams = { params: Promise<{ locale: string }> }
export type LocaleSlugParams = { params: Promise<{ locale: string; slug: string }> }

/**
 * À appeler en tête de chaque page/layout : valide la langue de l'URL (404 sinon)
 * et l'enregistre pour permettre le rendu statique avec next-intl.
 */
export async function resolveLocale(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  return locale
}
