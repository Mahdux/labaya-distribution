import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { QuoteForm } from '@/components/forms/QuoteForm'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { getProductOptions } from '@/lib/data'
import { pageMetadata } from '@/lib/seo'

// Lit `?produit=` : page toujours rendue à la demande (jamais mise en cache).
export const dynamic = 'force-dynamic'

type Props = LocaleParams & { searchParams: Promise<{ produit?: string | string[] }> }

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const t = await getTranslations({ locale, namespace: 'pro' })
  return pageMetadata({ locale, path: '/espace-pro/devis', title: t('quoteTitle'), description: t('quoteText') })
}

export default async function QuotePage({ params, searchParams }: Props) {
  const locale = await resolveLocale(params)
  const [t, products, { produit }] = await Promise.all([getTranslations('pro'), getProductOptions(locale), searchParams])

  // Pré-remplit le produit quand on arrive depuis une fiche produit (?produit=slug).
  const slug = Array.isArray(produit) ? produit[0] : produit
  const initialProduct = products.find((p) => p.slug === slug)?.name

  return (
    <>
      <PageHeader title={t('quoteTitle')} intro={t('quoteText')} />
      <Container className="max-w-3xl py-10">
        <QuoteForm products={products} initialProduct={initialProduct} />
      </Container>
    </>
  )
}
