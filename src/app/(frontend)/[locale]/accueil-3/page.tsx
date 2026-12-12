import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { HomeView } from '@/components/home/HomeView'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { pageMetadata } from '@/lib/seo'

export const revalidate = 3600

/** Troisième proposition d'accueil, à montrer au client : hors des moteurs de recherche. */
export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const t = await getTranslations({ locale, namespace: 'meta' })
  return {
    ...(await pageMetadata({ locale, path: '/accueil-3', title: t('defaultTitle'), description: t('defaultDescription') })),
    robots: { index: false, follow: false },
  }
}

export default function Home3Page({ params }: LocaleParams) {
  return <HomeView params={params} variant={3} />
}
