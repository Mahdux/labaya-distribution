import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { HomeView } from '@/components/home/HomeView'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { pageMetadata } from '@/lib/seo'

export const revalidate = 3600

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const t = await getTranslations({ locale, namespace: 'meta' })
  return pageMetadata({ locale, path: '/', title: t('defaultTitle'), description: t('defaultDescription') })
}

export default function HomePage({ params }: LocaleParams) {
  return <HomeView params={params} variant={1} />
}
