import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { CardGrid } from '@/components/catalog/CardGrid'
import { ProductCard } from '@/components/catalog/ProductCard'
import { RecipeCard } from '@/components/catalog/RecipeCard'
import { AudienceCards, type AudienceContent } from '@/components/home/AudienceCards'
import { NileCarousel, type NileItem } from '@/components/home/NileCarousel'
import { RangeCatalogue, type RangeContent } from '@/components/home/RangeCatalogue'
import { WhyLabaya } from '@/components/home/WhyLabaya'
import { Container } from '@/components/ui/Container'
import { Link } from '@/i18n/navigation'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { getHomePage, getHomeEditable, getProducts, getRecipes } from '@/lib/data'
import { asMedia, mediaUrl } from '@/lib/media'
import { pageMetadata } from '@/lib/seo'

export const revalidate = 3600

// Section « trajet » (Récolte → Surgélation → Votre cuisine) masquée à la demande du client ; passer à true pour la réafficher.
const SHOW_JOURNEY = false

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
  const [t, products, recipes, home, editable] = await Promise.all([
    getTranslations('home'),
    getProducts(locale, { featured: true, limit: 6 }),
    getRecipes(locale, { featured: true, limit: 3 }),
    getHomePage(locale),
    getHomeEditable(locale),
  ])

  // Carrousel The Nile (back-office › Page d'accueil) : visuel du sachet, sinon image principale du produit.
  const chosenItems: NileItem[] = (home.nileCarousel ?? []).flatMap((row, i) => {
    const product = row.product
    if (!product || typeof product !== 'object') return [] // produit non publié ou supprimé
    const media = asMedia(row.image) ?? asMedia(product.image)
    const src = mediaUrl(media)
    if (!src) return []
    // Pas de texte affiché : le nom du produit (dans la langue de la page) nomme le lien du sachet.
    return [{ id: `${row.id ?? i}`, name: product.name, href: `/produits/${product.slug}`, src, alt: product.name }]
  })

  // Liste vide (ou illisible) au back-office : le carrousel ne disparaît pas, il montre les produits publiés.
  const nileItems: NileItem[] =
    chosenItems.length > 0
      ? chosenItems
      : (await getProducts(locale, { limit: 8 })).flatMap((product) => {
          const src = mediaUrl(product.image)
          if (!src) return []
          return [{ id: `p${product.id}`, name: product.name, href: `/produits/${product.slug}`, src, alt: product.name }]
        })

  // Cartes des gammes (back-office › Page d'accueil › Gammes) : seuls les champs remplis remplacent le contenu d'origine.
  const filled = (v: string | null | undefined) => v?.trim() || undefined
  const rangeContent: RangeContent = {}
  for (const key of ['crown', 'crispy', 'fruit', 'veg'] as const) {
    const card = editable.ranges?.[key]
    if (!card) continue
    rangeContent[key] = {
      image: mediaUrl(card.image) ?? undefined,
      detailImage: 'detailImage' in card ? (mediaUrl(card.detailImage) ?? undefined) : undefined,
      title: filled(card.title),
      text: filled(card.text),
      button: filled(card.button),
    }
  }

  // Accès pro / particulier (back-office › Page d'accueil › Professionnel / Particulier).
  const doorsContent: AudienceContent = {}
  for (const key of ['pro', 'home'] as const) {
    const door = editable.doors?.[key]
    if (!door) continue
    doorsContent[key] = {
      image: mediaUrl(door.image) ?? undefined,
      title: filled(door.title),
      text: filled(door.text),
      cta: filled(door.cta),
      link: filled(door.link),
    }
  }

  const steps = [1, 2, 3] as const

  return (
    <>
      <section className="page-section bg-brand text-white" aria-labelledby="home-title">
        <Container>
          <h1 id="home-title" className="type-h1 max-w-3xl">
            {t('title')}
          </h1>
          <p className="type-body mt-(--space-title-text) max-w-[65ch] text-white/85">{t('intro')}</p>
          <Link
            href="/produits"
            className="btn mt-(--space-text-action) inline-flex max-w-full min-h-12 py-2 text-center items-center rounded-md bg-gold px-6 font-semibold text-brand hover:bg-gold-300 active:bg-gold-300"
          >
            {t('heroCta')}
          </Link>
        </Container>
      </section>

      <WhyLabaya />

      {SHOW_JOURNEY ? (
        <section className="page-section is-plain" aria-labelledby="home-journey">
          <Container>
            <h2 id="home-journey" className="sr-only">{t('journeyLabel')}</h2>
            <ol className="journey relative grid gap-8 lg:grid-cols-3 lg:gap-10">
              {steps.map((s) => (
                <li key={s} className="journey-step relative min-w-0 ps-14 sm:ps-16 lg:ps-0 lg:pt-20">
                  <span className="absolute start-0 top-0 grid size-12 place-items-center rounded-full border border-gold bg-white text-gold-700 lg:size-14">
                    <StepIcon step={s} />
                  </span>
                  <h3 className="type-h3 text-brand">
                    <span className="me-2 text-gold-700 tabular-nums">{s}.</span>
                    {t(`step${s}Title`)}
                  </h3>
                  <p className="type-body mt-(--space-sub-text) text-muted">{t(`step${s}Text`)}</p>
                </li>
              ))}
            </ol>
          </Container>
        </section>
      ) : null}

      <RangeCatalogue content={rangeContent} />

      <AudienceCards content={doorsContent} />

      {nileItems.length > 0 ? (
        <section className="page-section is-plain" aria-labelledby="home-nile">
          <Container>
            <NileCarousel
              items={nileItems}
              labels={{
                region: t('nileCarouselLabel'),
                roledescription: t('nileRoledescription'),
                pause: t('nilePause'),
                play: t('nilePlay'),
                prev: t('nilePrev'),
                next: t('nileNext'),
              }}
              header={
                <>
                  <p className="type-eyebrow">{t('nileEyebrow')}</p>
                  <h2 id="home-nile" className="type-h2 mt-(--space-sub-text) text-brand">
                    {t('nileTitle')}
                  </h2>
                  <p className="type-body mt-(--space-title-text) max-w-[65ch] text-muted">{t('nileText')}</p>
                </>
              }
            />
          </Container>
        </section>
      ) : null}

      {products.length > 0 ? (
        <section className="page-section is-plain" aria-labelledby="home-products">
          <Container>
            <div className="mb-(--space-head) flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
              <div>
                <h2 id="home-products" className="type-h2 text-brand">{t('featuredProducts')}</h2>
                <p className="type-body mt-(--space-title-text) text-muted">{t('rangeText')}</p>
              </div>
              <Link href="/produits" className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4 hover:decoration-2 hover:text-brand-700">{t('seeAll')}</Link>
            </div>
            <CardGrid variant="products">
              {products.map((p) => <ProductCard key={p.id} product={p} />)}
            </CardGrid>
          </Container>
        </section>
      ) : null}

      <section className="page-section is-plain" aria-labelledby="home-facts">
        <Container>
          <h2 id="home-facts" className="type-h2 text-brand">{t('factsTitle')}</h2>
          <dl className="mt-(--space-head) grid gap-6 sm:grid-cols-3">
            <div className="border-t-2 border-brand pt-4">
              <dt className="type-small font-semibold text-muted">{t('factCold')}</dt>
              <dd className="type-card-title mt-(--space-sub-text) text-ink">{t('factColdValue')}</dd>
            </div>
            {(['factZone', 'factYears'] as const).map((k) => (
              <div key={k} className="border-t-2 border-line pt-4">
                <dt className="type-small font-semibold text-muted">{t(k)}</dt>
                <dd className="type-card-title mt-(--space-sub-text) text-warning">{t('toProvide')}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {recipes.length > 0 ? (
        <section className="page-section is-plain" aria-labelledby="home-recipes">
          <Container>
            <div className="mb-(--space-head) flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
              <div>
                <h2 id="home-recipes" className="type-h2 text-brand">{t('featuredRecipes')}</h2>
                <p className="type-body mt-(--space-title-text) text-muted">{t('recipesText')}</p>
              </div>
              <Link href="/recettes" className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4 hover:decoration-2 hover:text-brand-700">{t('seeAll')}</Link>
            </div>
            <CardGrid>
              {recipes.map((r) => <RecipeCard key={r.id} recipe={r} />)}
            </CardGrid>
          </Container>
        </section>
      ) : null}

      <section className="page-section bg-brand text-white" aria-labelledby="home-close">
        <Container className="flex flex-col items-start gap-(--space-text-action) lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 id="home-close" className="type-h2">{t('closeTitle')}</h2>
            <p className="type-body mt-(--space-title-text) max-w-xl text-white/85">{t('closeText')}</p>
          </div>
          <Link href="/contact" className="btn inline-flex max-w-full min-h-12 py-2 text-center shrink-0 items-center rounded-md bg-white px-6 font-semibold text-brand hover:bg-cream">
            {t('closeCta')}
          </Link>
        </Container>
      </section>
    </>
  )
}
