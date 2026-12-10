import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { CardGrid } from '@/components/catalog/CardGrid'
import { CategoryNav } from '@/components/catalog/CategoryNav'
import { ProductCard } from '@/components/catalog/ProductCard'
import { QuoteBand } from '@/components/catalog/QuoteBand'
import { Container } from '@/components/ui/Container'
import { Link } from '@/i18n/navigation'
import { resolveLocale, type LocaleSlugParams } from '@/i18n/server'
import { categoryId } from '@/lib/catalog'
import { getCategories, getCategoryBySlug, getProducts } from '@/lib/data'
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

  // Toute la gamme (requête mise en cache, partagée avec /produits) : sert aux compteurs
  // de la navigation et à la liste de cette catégorie.
  const [t, tNav, categories, all] = await Promise.all([
    getTranslations('products'),
    getTranslations('nav'),
    getCategories(locale),
    getProducts(locale),
  ])
  const counts = new Map<number, number>()
  for (const p of all) {
    const id = categoryId(p)
    if (id) counts.set(id, (counts.get(id) ?? 0) + 1)
  }
  const products = all.filter((p) => categoryId(p) === category.id)

  return (
    <>
      <Container className="pt-4">
        <nav aria-label={t('breadcrumb')}>
          <ol className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
            <li>
              <Link
                href="/produits"
                className="inline-flex min-h-11 items-center text-brand underline decoration-control underline-offset-4 transition-[color,text-decoration-color] duration-150 ease-[ease] hover:text-brand-700 hover:decoration-brand"
              >
                {tNav('products')}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-semibold text-ink">
              {category.name}
            </li>
          </ol>
        </nav>
      </Container>

      <Container className="pt-4 lg:pt-8">
        <h1 className="text-[32px] font-bold text-brand lg:text-5xl lg:leading-[1.1]">{category.name}</h1>
        {category.description ? (
          <p className="mt-3 max-w-2xl text-lg text-muted [html[lang=ar]_&]:leading-[1.75]">{category.description}</p>
        ) : null}
        <div className="mt-8">
          <CategoryNav categories={categories} counts={counts} total={all.length} current={category.slug} />
        </div>
      </Container>

      <Container className="mt-10 lg:mt-14">
        {products.length === 0 ? (
          <div className="rounded-lg bg-white p-8 shadow-card">
            <p className="text-lg text-ink">{t('emptyCategory')}</p>
            <Link
              href="/produits"
              className="mt-2 inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4 transition-[color,text-decoration-color] duration-150 ease-[ease] hover:text-brand-700 hover:decoration-2"
            >
              {t('backToAll')}
            </Link>
          </div>
        ) : (
          <CardGrid variant="products">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} headingLevel={2} />
            ))}
          </CardGrid>
        )}
      </Container>

      <QuoteBand />
    </>
  )
}
