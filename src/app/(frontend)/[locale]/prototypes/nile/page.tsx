import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { NileCarousel, type NileItem } from '@/components/home/NileCarousel'
import { Container } from '@/components/ui/Container'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { getHomePage } from '@/lib/data'
import { asMedia, mediaUrl } from '@/lib/media'

import { Etagere } from './Etagere'
import { Focale } from './Focale'
import { Harness } from './Harness'
import { Vitrine } from './Vitrine'

// Prototype de comparaison : jamais indexé, rendu à chaque requête.
export const metadata: Metadata = { title: 'Prototype — section The Nile', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

export default async function NilePrototype({
  params,
  searchParams,
}: LocaleParams & { searchParams: Promise<{ v?: string }> }) {
  const locale = await resolveLocale(params)
  const v = parseInt((await searchParams).v ?? '', 10)
  const names = ['Actuel', 'Vitrine', 'Étagère', 'Focale']
  const initial = v >= 1 && v <= names.length ? v - 1 : 0
  const [t, home] = await Promise.all([getTranslations('home'), getHomePage(locale)])

  const items: NileItem[] = (home.nileCarousel ?? []).flatMap((row, i) => {
    const product = row.product
    if (!product || typeof product !== 'object') return []
    const src = mediaUrl(asMedia(row.image) ?? asMedia(product.image))
    if (!src) return []
    return [{ id: `${row.id ?? i}`, name: product.name, href: `/produits/${product.slug}`, src, alt: product.name }]
  })

  const ar = locale === 'ar'
  const labels = {
    region: t('nileCarouselLabel'),
    prev: t('nilePrev'),
    next: t('nileNext'),
    pause: t('nilePause'),
    play: t('nilePlay'),
    view: ar ? 'عرض المنتج' : 'Voir le produit',
    pick: ar ? 'اختيار المنتج' : 'Choisir un produit',
  }
  const header = (
    <div>
      <p className="type-eyebrow">{t('nileEyebrow')}</p>
      <h2 id="home-nile" className="type-h2 mt-(--space-sub-text) text-brand">
        {t('nileTitle')}
      </h2>
      <p className="type-body mt-(--space-title-text) max-w-2xl text-muted">{t('nileText')}</p>
    </div>
  )

  if (items.length === 0) {
    return <Container className="py-20">Aucun produit dans Page d&apos;accueil › Carrousel The Nile.</Container>
  }

  return (
    <>
      {/* Contexte réel : la section qui précède sur l'accueil. */}
      <section className="page-section bg-brand" aria-label={t('doorsLabel')}>
        <Container>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-2">
            {(['pro', 'home'] as const).map((k) => (
              <div key={k} className="flex min-w-0 flex-col rounded-lg bg-white p-5 text-ink sm:p-6 lg:p-8">
                <h3 className="type-h3 text-brand">{t(`${k}DoorTitle`)}</h3>
                <p className="type-body mt-(--space-sub-text) text-muted">{t(`${k}DoorText`)}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="page-section is-plain pb-32" aria-labelledby="home-nile">
        <Container>
          <Harness names={names} initial={initial}>
            {[
              <NileCarousel
                key="actuel"
                items={items}
                header={header}
                labels={{
                  region: labels.region,
                  roledescription: t('nileRoledescription'),
                  pause: labels.pause,
                  play: labels.play,
                  prev: labels.prev,
                  next: labels.next,
                }}
              />,
              <Vitrine key="vitrine" items={items} header={header} labels={labels} />,
              <Etagere key="etagere" items={items} header={header} labels={labels} />,
              <Focale key="focale" items={items} header={header} labels={labels} />,
            ]}
          </Harness>
        </Container>
      </section>
    </>
  )
}
