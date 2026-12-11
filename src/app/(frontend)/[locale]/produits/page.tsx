import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import s from '@/components/catalog/Catalog.module.css'
import { CardGrid } from '@/components/catalog/CardGrid'
import { CatalogIndexNav } from '@/components/catalog/CatalogIndexNav'
import { ProductCard } from '@/components/catalog/ProductCard'
import { QuoteBand } from '@/components/catalog/QuoteBand'
import { Container } from '@/components/ui/Container'
import { Link } from '@/i18n/navigation'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { categoryId } from '@/lib/catalog'
import { getCategories, getProducts } from '@/lib/data'
import { pageMetadata } from '@/lib/seo'

export const revalidate = 3600

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const t = await getTranslations({ locale, namespace: 'products' })
  return pageMetadata({ locale, path: '/produits', title: t('title'), description: t('intro') })
}

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Nos produits : un rayon par catégorie, dans l'ordre des familles (légumes, fruits, frites, puis le reste).
 * Un rayon encore vide reste affiché, avec un message, pour que la famille soit annoncée.
 */
export default async function ProductsPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const [t, categories, products] = await Promise.all([
    getTranslations('products'),
    getCategories(locale),
    getProducts(locale),
  ])

  const rayons = categories.map((category) => ({
    category,
    anchor: `rayon-${category.slug ?? category.id}`,
    items: products.filter((p) => categoryId(p) === category.id),
  }))

  return (
    <>
      <Container>
        <header className={s.head}>
          <div>
            <p className="type-eyebrow">{t('eyebrow')}</p>
            <h1 className={s.title}>{t('title')}</h1>
          </div>
          <p className={`section-intro ${s.intro}`}>{t('intro')}</p>
        </header>
      </Container>

      <CatalogIndexNav
        label={t('familiesNav')}
        items={rayons.map(({ category, anchor, items }) => ({
          id: anchor,
          label: category.name,
          count: items.length,
          countLabel: t('count', { count: items.length }),
        }))}
      />

      <Container className="space-y-(--section-space) pb-(--section-space)">
        {rayons.length === 0 ? <p className="text-lg text-muted">{t('empty')}</p> : null}
        {rayons.map(({ category, anchor, items }, i) => (
          <section key={category.id} id={anchor} aria-labelledby={`${anchor}-title`} className={s.section}>
            <div className="section-head mb-(--space-head)">
              <p className="type-eyebrow tabular-nums">
                {pad(i + 1)} · {t('count', { count: items.length })}
              </p>
              <h2 id={`${anchor}-title`} className="type-h2 section-title text-brand">
                <Link
                  href={`/categories/${category.slug}`}
                  className="group underline-offset-[6px] transition-[color,text-decoration-color] duration-150 ease-[ease] hover:underline hover:decoration-2 active:underline active:decoration-2"
                >
                  {category.name}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="ms-1.5 inline-block size-6 align-middle text-gold-700 transition-transform duration-150 ease-[ease] group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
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
              {category.description ? <p className="section-intro">{category.description}</p> : null}
            </div>
            {items.length > 0 ? (
              <CardGrid variant="products">
                {items.map((p) => (
                  <ProductCard key={p.id} product={p} details />
                ))}
              </CardGrid>
            ) : (
              <p className={s.empty}>{t('emptyCategory')}</p>
            )}
          </section>
        ))}
      </Container>

      <QuoteBand />
    </>
  )
}
