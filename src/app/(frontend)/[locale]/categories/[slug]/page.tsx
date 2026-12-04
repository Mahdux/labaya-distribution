import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { CardGrid } from '@/components/catalog/CardGrid'
import { ProductCard } from '@/components/catalog/ProductCard'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { resolveLocale, type LocaleSlugParams } from '@/i18n/server'
import { getCategoryBySlug, getProducts } from '@/lib/data'
import { mediaUrl } from '@/lib/media'
import { pageMetadata } from '@/lib/seo'

export const revalidate = 3600

// Aucune page générée au build (pas de base pendant le build Docker) : chaque page est
// rendue à sa première visite puis mise en cache (ISR), et rafraîchie par les hooks Payload.
export function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: LocaleSlugParams): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const { slug } = await params
  const category = await getCategoryBySlug(slug, locale)
  if (!category) return {}
  return pageMetadata({
    locale,
    path: `/categories/${slug}`,
    title: category.name,
    description: category.description ?? undefined,
    image: mediaUrl(category.image, 'card'),
  })
}

export default async function CategoryPage({ params }: LocaleSlugParams) {
  const locale = await resolveLocale(params)
  const { slug } = await params
  const category = await getCategoryBySlug(slug, locale)
  if (!category) notFound()

  const [t, products] = await Promise.all([
    getTranslations('products'),
    getProducts(locale, { categoryId: category.id }),
  ])

  return (
    <>
      <PageHeader title={category.name} intro={category.description} />
      <Container className="py-10">
        {products.length === 0 ? (
          <p>{t('empty')}</p>
        ) : (
          <CardGrid>
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </CardGrid>
        )}
      </Container>
    </>
  )
}
