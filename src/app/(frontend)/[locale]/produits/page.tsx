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
        <h1 className="text-[32px] font-bold text-brand lg:text-5xl lg:leading-[1.1]">{t('title')}</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted [html[lang=ar]_&]:leading-[1.75]">{t('intro')}</p>
        <div className="mt-8">
          <CategoryNav categories={categories} counts={counts} total={products.length} current={null} />
        </div>
      </Container>

      <Container className="mt-12 space-y-16 lg:mt-16 lg:space-y-24">
        {groups.length === 0 ? <p className="text-lg text-muted">{t('empty')}</p> : null}
        {groups.map(({ category, items }) => (
          <section key={category.id} aria-labelledby={`cat-${category.id}`}>
            <div className="mb-5 sm:mb-6">
              <h2 id={`cat-${category.id}`} className="text-[26px] font-bold text-brand lg:text-[32px]">
                <Link
                  href={`/categories/${category.slug}`}
                  className="group inline-flex items-center gap-2 underline-offset-[6px] transition-[color,text-decoration-color] duration-150 ease-[ease] hover:underline hover:decoration-2"
                >
                  {category.name}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="size-6 shrink-0 text-gold-700 transition-transform duration-150 ease-[ease] group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                </Link>
              </h2>
              {category.description ? <p className="mt-1 max-w-prose text-muted">{category.description}</p> : null}
            </div>
            <CardGrid variant="products">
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
