import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { PartnershipForm } from '@/components/forms/PartnershipForm'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { pageMetadata } from '@/lib/seo'

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const t = await getTranslations({ locale, namespace: 'pro' })
  return pageMetadata({
    locale,
    path: '/espace-pro/partenariat',
    title: t('partnershipTitle'),
    description: t('partnershipText'),
  })
}

export default async function PartnershipPage({ params }: LocaleParams) {
  await resolveLocale(params)
  const t = await getTranslations('pro')

  return (
    <>
      <PageHeader title={t('partnershipTitle')} intro={t('partnershipText')} />
      <Container className="max-w-3xl py-10">
        <PartnershipForm />
      </Container>
    </>
  )
}
