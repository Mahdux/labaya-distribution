import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { Link } from '@/i18n/navigation'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { pageMetadata } from '@/lib/seo'

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const t = await getTranslations({ locale, namespace: 'pro' })
  return pageMetadata({ locale, path: '/espace-pro', title: t('title'), description: t('intro') })
}

export default async function ProPage({ params }: LocaleParams) {
  await resolveLocale(params)
  const t = await getTranslations('pro')

  const cards = [
    { href: '/espace-pro/devis', title: t('quoteTitle'), text: t('quoteText') },
    { href: '/espace-pro/partenariat', title: t('partnershipTitle'), text: t('partnershipText') },
  ]

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} />
      <Container className="grid gap-6 py-10 md:grid-cols-2">
        {cards.map((card) => (
          <section key={card.href} className="rounded-lg border border-black/10 p-6">
            <h2 className="text-xl font-bold text-brand">{card.title}</h2>
            <p className="mt-2 text-ink/80">{card.text}</p>
            <Link
              href={card.href}
              className="btn mt-6 inline-block rounded bg-brand px-5 py-2 font-semibold text-white hover:bg-brand-700"
            >
              {t('start')}
            </Link>
          </section>
        ))}
      </Container>
    </>
  )
}
