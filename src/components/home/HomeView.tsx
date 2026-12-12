import heroStyles from '@/components/home/HomeHero.module.css'
import { getTranslations } from 'next-intl/server'

import { CardGrid } from '@/components/catalog/CardGrid'
import { ProductCard } from '@/components/catalog/ProductCard'
import { RecipeCard } from '@/components/catalog/RecipeCard'
import { AudienceCards, type AudienceContent } from '@/components/home/AudienceCards'
import { HomeClosingSections } from '@/components/home/HomeClosingSections'
import type { Partner } from '@/components/home/PartnersMarquee'
import { HomeHero } from '@/components/home/HomeHero'
import { NileCarousel, type NileItem } from '@/components/home/NileCarousel'
import { RangeCatalogue, type RangeContent } from '@/components/home/RangeCatalogue'
import { WhyLabaya } from '@/components/home/WhyLabaya'
import { Container } from '@/components/ui/Container'
import { Link } from '@/i18n/navigation'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { socialLinks } from '@/components/layout/social'
import { getHomePage, getHomeEditable, getProducts, getRecipes, getSiteSettings } from '@/lib/data'
import { asMedia, mediaUrl } from '@/lib/media'

// Section « trajet » (Récolte → Surgélation → Votre cuisine) masquée à la demande du client ; passer à true pour la réafficher.
const SHOW_JOURNEY = false

async function optionalItems<T>(section: string, request: Promise<T[]>): Promise<T[]> {
  try {
    return await request
  } catch (error) {
    console.error(`[accueil] Section « ${section} » indisponible.`, error)
    return []
  }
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

const SAMPLE_PARTNERS: Partner[] = [
  { id: 'geant', name: 'Géant', src: '/home/partners/geant.webp' },
  { id: 'carrefour', name: 'Carrefour', src: '/home/partners/carrefour.webp' },
]

/** Accueil complet ; `variant` choisit la proposition de hero (1 : actuel, 2 et 3 : propositions pour le client). */
export async function HomeView({ params, variant = 1 }: LocaleParams & { variant?: 1 | 2 | 3 }) {
  const locale = await resolveLocale(params)
  const [t, tNav, tFooter, products, recipes, home, editable, settings] = await Promise.all([
    getTranslations('home'),
    getTranslations('nav'),
    getTranslations('footer'),
    optionalItems('produits en vedette', getProducts(locale, { featured: true, limit: 6 })),
    optionalItems('recettes en vedette', getRecipes(locale, { featured: true, limit: 3 })),
    getHomePage(locale),
    getHomeEditable(locale),
    // Réseaux sociaux du hero (accueil 3) : facultatifs, le hero s'affiche sans eux en cas d'erreur.
    variant !== 1 ? getSiteSettings(locale).catch(() => null) : null,
  ])

  // Logos « Ils nous font confiance » (back-office › Page d'accueil › Partenaires), sinon logos d'exemple.
  const chosenPartners: Partner[] = (home.partners ?? []).flatMap((row, i) => {
    const src = mediaUrl(asMedia(row.logo))
    return src ? [{ id: `${row.id ?? i}`, name: row.name, src, url: row.url }] : []
  })
  const partners = chosenPartners.length ? chosenPartners : SAMPLE_PARTNERS

  // Carrousel The Nile (back-office › Page d'accueil) : visuel du sachet, sinon image principale du produit.
  const chosenItems: NileItem[] = (home.nileCarousel ?? []).flatMap((row, i) => {
    const product = row.product
    if (!product || typeof product !== 'object') return [] // produit non publié ou supprimé
    const media = asMedia(row.image) ?? asMedia(product.homeImage) ?? asMedia(product.image)
    const src = mediaUrl(media)
    if (!src) return []
    // Pas de texte affiché : le nom du produit (dans la langue de la page) nomme le lien du sachet.
    return [{ id: `${row.id ?? i}`, name: product.name, href: `/produits/${product.slug}`, src, alt: product.name }]
  })

  // Liste vide (ou illisible) au back-office : le carrousel ne disparaît pas, il montre les produits publiés.
  const nileItems: NileItem[] =
    chosenItems.length > 0
      ? chosenItems
      : (await optionalItems('carrousel The Nile', getProducts(locale, { limit: 8 }))).flatMap((product) => {
          const src = mediaUrl(product.homeImage) ?? mediaUrl(product.image)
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
    <div className="home-page">
      <HomeHero variant={variant} title={t.rich('title', { accent: (chunks) => <span className={heroStyles.accent}>{chunks}</span>, l: (chunks) => <span className={heroStyles.line}>{chunks}</span> })} intro={t('intro')} cta={t('heroCta')} motion={{ pause: t('heroPause'), play: t('heroPlay') }} social={{ links: socialLinks(settings?.social, ['instagram', 'facebook', 'tiktok']), label: tNav('followUs'), newTab: tFooter('newTab') }} />

      <WhyLabaya content={editable.why} />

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
                <div className="section-head">
                  <p className="type-eyebrow">{editable.nileIntro?.eyebrow?.trim() || t('nileEyebrow')}</p>
                  <h2 id="home-nile" className="type-h2 section-title text-brand">
                    {editable.nileIntro?.title?.trim() || t('nileTitle')}
                  </h2>
                  <p className="section-intro">{editable.nileIntro?.text?.trim() || t('nileText')}</p>
                </div>
              }
            />
          </Container>
        </section>
      ) : null}

      {products.length > 0 ? (
        <section className="page-section is-plain" aria-labelledby="home-products">
          <Container>
            <div className="mb-(--space-head) flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
              <div className="section-head">
                <h2 id="home-products" className="type-h2 section-title text-brand">{t('featuredProducts')}</h2>
                <p className="section-intro">{t('rangeText')}</p>
              </div>
              <Link href="/produits" className="inline-flex min-h-11 items-center font-semibold text-brand transition-colors duration-150 ease-[ease] hover:text-gold-700 active:text-gold-700">{t('seeAllProducts')}</Link>
            </div>
            <CardGrid variant="products">
              {products.map((p) => <ProductCard key={p.id} product={p} photo="home" />)}
            </CardGrid>
          </Container>
        </section>
      ) : null}

      {recipes.length > 0 ? (
        <section className="page-section is-plain" aria-labelledby="home-recipes">
          <Container>
            <div className="mb-(--space-head) flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
              <div className="section-head">
                <h2 id="home-recipes" className="type-h2 section-title text-brand">{t('featuredRecipes')}</h2>
                <p className="section-intro">{t('recipesText')}</p>
              </div>
              <Link href="/recettes" className="inline-flex min-h-11 items-center font-semibold text-brand transition-colors duration-150 ease-[ease] hover:text-gold-700 active:text-gold-700">{t('seeAllRecipes')}</Link>
            </div>
            <CardGrid>
              {recipes.map((r) => <RecipeCard key={r.id} recipe={r} />)}
            </CardGrid>
          </Container>
        </section>
      ) : null}

      <HomeClosingSections locale={locale} partners={partners} logistics={editable.logistics} />
    </div>
  )
}
