import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { CardGrid } from '@/components/catalog/CardGrid'
import { ProductCard } from '@/components/catalog/ProductCard'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { Link } from '@/i18n/navigation'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { getCategories, getProducts } from '@/lib/data'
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
      items: products.filter(
        (p) => (typeof p.category === 'object' ? p.category?.id : p.category) === category.id,
      ),
    }))
    .filter((g) => g.items.length > 0)

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')}>
        {categories.length > 0 ? (
          <nav aria-label={t('category')} className="mt-6">
            <ul className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/categories/${c.slug}`}
                    className="btn inline-block rounded-full border border-brand/20 bg-white px-4 py-1 text-sm text-brand hover:bg-brand/5"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </PageHeader>

      <Container className="space-y-12 py-10">
        {groups.length === 0 ? <p>{t('empty')}</p> : null}
        {groups.map(({ category, items }) => (
          <section key={category.id} aria-labelledby={`cat-${category.id}`}>
            <h2 id={`cat-${category.id}`} className="mb-4 text-2xl font-bold text-brand">
              <Link href={`/categories/${category.slug}`}>{category.name}</Link>
            </h2>
            <CardGrid>
              {items.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </CardGrid>
          </section>
        ))}
      </Container>
    </>
  )
}
