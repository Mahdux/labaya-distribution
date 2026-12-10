import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { CardGrid } from '@/components/catalog/CardGrid'
import { ProductCard } from '@/components/catalog/ProductCard'
import { RecipeCard } from '@/components/catalog/RecipeCard'
import { RangeCatalogue } from '@/components/home/RangeCatalogue'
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

const ICON = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

function StepIcon({ step }: { step: 1 | 2 | 3 }) {
  return (
    <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true" {...ICON}>
      {step === 1 ? (
        <path d="M12 21v-9m0 0c0-4 3-7 7-7 0 4-3 7-7 7Zm0 3c0-3.3-2.5-6-6-6 0 3.3 2.5 6 6 6Z" />
      ) : step === 2 ? (
        <path d="M12 2v20M4.5 6.5l15 11M19.5 6.5l-15 11M9 4l3 2.5L15 4M9 20l3-2.5 3 2.5" />
      ) : (
        <path d="M4 11h16v2a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7v-2Zm4-4c0-1 1-1.5 1-2.5M12 7c0-1 1-1.5 1-2.5M16 7c0-1 1-1.5 1-2.5" />
      )}
    </svg>
  )
}

export default async function HomePage({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const [t, products, recipes] = await Promise.all([
    getTranslations('home'),
    getProducts(locale, { featured: true, limit: 6 }),
    getRecipes(locale, { featured: true, limit: 3 }),
  ])

  const steps = [1, 2, 3] as const

  return (
    <>
      <section className="bg-brand text-white" aria-labelledby="home-title">
        <Container className="py-14 lg:py-24">
          <h1 id="home-title" className="max-w-3xl text-[32px] font-bold lg:text-5xl">
            {t('title')}
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-white/85">{t('intro')}</p>
          <Link
            href="/produits"
            className="btn mt-8 inline-flex h-12 items-center rounded-md bg-gold px-6 font-semibold text-brand hover:bg-gold-300 active:bg-gold-300"
          >
            {t('heroCta')}
          </Link>

          <h2 className="sr-only">{t('journeyLabel')}</h2>
          <ol className="journey relative mt-14 grid gap-8 lg:mt-20 lg:grid-cols-3 lg:gap-10">
            {steps.map((s) => (
              <li key={s} className="journey-step relative ps-16 lg:ps-0 lg:pt-20">
                <span className="absolute start-0 top-0 grid size-12 place-items-center rounded-full border border-gold bg-brand text-gold lg:size-14">
                  <StepIcon step={s} />
                </span>
                <h3 className="text-lg font-semibold">
                  <span className="me-2 font-semibold text-gold tabular-nums">{s}.</span>
                  {t(`step${s}Title`)}
                </h3>
                <p className="mt-1 text-white/85">{t(`step${s}Text`)}</p>
              </li>
            ))}
          </ol>

          <h2 id="home-doors" className="sr-only">
            {t('doorsLabel')}
          </h2>
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:mt-20">
            <div className="flex flex-col rounded-lg bg-white p-6 text-ink lg:p-8">
              <h3 className="text-[21px] font-bold text-brand lg:text-[26px]">{t('proDoorTitle')}</h3>
              <p className="mt-2 text-muted">{t('proDoorText')}</p>
              <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-6">
                <Link href="/espace-pro/devis" className="btn inline-flex h-12 items-center rounded-md bg-brand px-6 font-semibold text-white hover:bg-brand-700 active:bg-brand-700">
                  {t('proDoorCta')}
                </Link>
                <Link href="/espace-pro/partenariat" className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4 hover:decoration-2 hover:text-brand-700">
                  {t('proDoorLink')}
                </Link>
              </div>
            </div>
            <div className="flex flex-col rounded-lg bg-white p-6 text-ink lg:p-8">
              <h3 className="text-[21px] font-bold text-brand lg:text-[26px]">{t('homeDoorTitle')}</h3>
              <p className="mt-2 text-muted">{t('homeDoorText')}</p>
              <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-6">
                <Link href="/produits" className="btn inline-flex h-12 items-center rounded-md border border-brand px-6 font-semibold text-brand hover:bg-brand/5">
                  {t('homeDoorCta')}
                </Link>
                <Link href="/recettes" className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4 hover:decoration-2 hover:text-brand-700">
                  {t('homeDoorLink')}
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <RangeCatalogue />

      {products.length > 0 ? (
        <section aria-labelledby="home-products">
          <Container className="py-14 lg:py-20">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="home-products" className="text-[26px] font-bold text-brand lg:text-4xl">{t('featuredProducts')}</h2>
                <p className="mt-1 text-muted">{t('rangeText')}</p>
              </div>
              <Link href="/produits" className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4 hover:decoration-2 hover:text-brand-700">{t('seeAll')}</Link>
            </div>
            <CardGrid variant="products">
              {products.map((p) => <ProductCard key={p.id} product={p} />)}
            </CardGrid>
          </Container>
        </section>
      ) : null}

      <section aria-labelledby="home-facts">
        <Container className="pb-14 lg:pb-20">
          <h2 id="home-facts" className="text-[26px] font-bold text-brand lg:text-4xl">{t('factsTitle')}</h2>
          <dl className="mt-8 grid gap-6 sm:grid-cols-3">
            <div className="border-t-2 border-brand pt-4">
              <dt className="text-[15px] font-semibold text-muted">{t('factCold')}</dt>
              <dd className="mt-1 text-lg font-semibold text-ink">{t('factColdValue')}</dd>
            </div>
            {(['factZone', 'factYears'] as const).map((k) => (
              <div key={k} className="border-t-2 border-line pt-4">
                <dt className="text-[15px] font-semibold text-muted">{t(k)}</dt>
                <dd className="mt-1 text-lg font-semibold text-warning">{t('toProvide')}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {recipes.length > 0 ? (
        <section aria-labelledby="home-recipes">
          <Container className="pb-14 lg:pb-20">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="home-recipes" className="text-[26px] font-bold text-brand lg:text-4xl">{t('featuredRecipes')}</h2>
                <p className="mt-1 text-muted">{t('recipesText')}</p>
              </div>
              <Link href="/recettes" className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4 hover:decoration-2 hover:text-brand-700">{t('seeAll')}</Link>
            </div>
            <CardGrid>
              {recipes.map((r) => <RecipeCard key={r.id} recipe={r} />)}
            </CardGrid>
          </Container>
        </section>
      ) : null}

      <section className="bg-brand text-white" aria-labelledby="home-close">
        <Container className="flex flex-col items-start gap-6 py-14 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 id="home-close" className="text-[26px] font-bold lg:text-4xl">{t('closeTitle')}</h2>
            <p className="mt-2 max-w-xl text-white/85">{t('closeText')}</p>
          </div>
          <Link href="/contact" className="btn inline-flex h-12 shrink-0 items-center rounded-md bg-white px-6 font-semibold text-brand hover:bg-cream">
            {t('closeCta')}
          </Link>
        </Container>
      </section>
    </>
  )
}
