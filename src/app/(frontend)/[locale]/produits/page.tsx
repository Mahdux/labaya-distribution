import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { CardGrid } from '@/components/catalog/CardGrid'
import { CategoryNav } from '@/components/catalog/CategoryNav'
import { ProductCard } from '@/components/catalog/ProductCard'
import { QuoteBand } from '@/components/catalog/QuoteBand'
import { Container } from '@/components/ui/Container'
import { Link } from '@/i18n/navigation'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { getCategories, getProducts } from '@/lib/data'
import { categoryId } from '@/lib/catalog'
import { pageMetadata } from '@/lib/seo'

export const revalidate = 3600

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const t = await getTranslations({ locale, namespace: 'products' })
  return pageMetadata({ locale, path: '/produits', title: t('title'), description: t('intro') })
}

export default async function ProductsPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const [t, categories, products] = await Promise.all([
    getTranslations('products'),
    getCategories(locale),
    getProducts(locale),
  ])

  // Produits regroupés par catégorie, dans l'ordre défini dans le back-office.
  const groups = categories
    .map((category) => ({
      category,
      items: products.filter((p) => categoryId(p) === category.id),
    }))
    .filter((g) => g.items.length > 0)
  const counts = new Map(groups.map((g) => [g.category.id, g.items.length]))

  return (
    <>
      <Container className="pt-10 lg:pt-16">
        <h1 className="text-[32px] font-bold text-brand lg:text-5xl">{t('title')}</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">{t('intro')}</p>
        <div className="mt-8">
          <CategoryNav categories={categories} counts={counts} total={products.length} current={null} />
        </div>
      </Container>

      <Container className="mt-10 space-y-14 lg:mt-14 lg:space-y-20">
        {groups.length === 0 ? <p className="text-lg text-muted">{t('empty')}</p> : null}
        {groups.map(({ category, items }) => (
          <section key={category.id} aria-labelledby={`cat-${category.id}`}>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-t border-line pt-6">
              <div>
                <h2 id={`cat-${category.id}`} className="text-[26px] font-bold text-brand lg:text-[32px]">
                  {category.name}
                </h2>
                {category.description ? (
                  <p className="mt-1 max-w-prose text-muted">{category.description}</p>
                ) : null}
              </div>
              <Link
                href={`/categories/${category.slug}`}
                aria-describedby={`cat-${category.id}`}
                className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4 hover:text-brand-700 hover:decoration-2"
              >
                {t('seeCategory')}
              </Link>
            </div>
            <CardGrid>
              {items.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </CardGrid>
          </section>
        ))}
      </Container>

      <QuoteBand />
    </>
  )
}
