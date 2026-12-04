import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { CardGrid } from '@/components/catalog/CardGrid'
import { ProductCard } from '@/components/catalog/ProductCard'
import { RecipeCard } from '@/components/catalog/RecipeCard'
import { Container } from '@/components/ui/Container'
import { Link } from '@/i18n/navigation'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { getProducts, getRecipes } from '@/lib/data'
import { pageMetadata } from '@/lib/seo'

export const revalidate = 3600

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const t = await getTranslations({ locale, namespace: 'meta' })
  return pageMetadata({ locale, path: '/', title: t('defaultTitle'), description: t('defaultDescription') })
}

export default async function HomePage({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const [t, products, recipes] = await Promise.all([
    getTranslations('home'),
    getProducts(locale, { featured: true, limit: 6 }),
    getRecipes(locale, { featured: true, limit: 3 }),
  ])

  return (
    <>
      {/* Hero */}
      <section className="bg-cream py-16">
        <Container>
          <h1 className="max-w-3xl text-4xl font-bold text-brand">{t('title')}</h1>
          <p className="mt-4 max-w-2xl text-lg text-ink/80">{t('intro')}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/produits" className="btn rounded bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-700">
              {t('ctaProducts')}
            </Link>
            <Link href="/espace-pro" className="rounded border border-brand px-5 py-3 font-semibold text-brand">
              {t('ctaPro')}
            </Link>
          </div>
        </Container>
      </section>

      {/* Produits mis en avant */}
      {products.length > 0 ? (
        <section className="py-12" aria-labelledby="home-products">
          <Container>
            <div className="mb-6 flex items-baseline justify-between">
              <h2 id="home-products" className="text-2xl font-bold text-brand">
                {t('featuredProducts')}
              </h2>
              <Link href="/produits" className="font-semibold text-brand underline">
                {t('seeAll')}
              </Link>
            </div>
            <CardGrid>
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </CardGrid>
          </Container>
        </section>
      ) : null}

      {/* Recettes mises en avant */}
      {recipes.length > 0 ? (
        <section className="py-12" aria-labelledby="home-recipes">
          <Container>
            <div className="mb-6 flex items-baseline justify-between">
              <h2 id="home-recipes" className="text-2xl font-bold text-brand">
                {t('featuredRecipes')}
              </h2>
              <Link href="/recettes" className="font-semibold text-brand underline">
                {t('seeAll')}
              </Link>
            </div>
            <CardGrid>
              {recipes.map((r) => (
                <RecipeCard key={r.id} recipe={r} />
              ))}
            </CardGrid>
          </Container>
        </section>
      ) : null}

      {/* Bandeau pro */}
      <section className="py-12">
        <Container>
          <div className="rounded-lg bg-brand p-8 text-white">
            <h2 className="text-2xl font-bold">{t('proTitle')}</h2>
            <p className="mt-2 text-white/85">{t('proText')}</p>
            <Link
              href="/espace-pro"
              className="btn mt-6 inline-block rounded bg-gold px-5 py-3 font-semibold text-brand hover:opacity-90"
            >
              {t('ctaPro')}
            </Link>
          </div>
        </Container>
      </section>
    </>
  )
}
