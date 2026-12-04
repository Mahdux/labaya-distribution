import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { PageHeader } from '@/components/ui/PageHeader'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { pageMetadata } from '@/lib/seo'

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const t = await getTranslations({ locale, namespace: 'about' })
  return pageMetadata({ locale, path: '/a-propos', title: t('title'), description: t('intro') })
}

// Contenu provisoire : à rendre éditable depuis le back-office (collection Pages) à l'étape design.
export default async function AboutPage({ params }: LocaleParams) {
  await resolveLocale(params)
  const t = await getTranslations('about')

  return <PageHeader title={t('title')} intro={t('intro')} />
}
