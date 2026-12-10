import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { AudienceCards, type AudienceContent } from '@/components/home/AudienceCards'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { getHomeEditable } from '@/lib/data'
import { mediaUrl } from '@/lib/media'

import { Harness } from './Harness'
import { type Card, Colonnes, Compact, Immersif } from './Variants'

// Prototype de comparaison : jamais indexé, rendu à chaque requête.
export const metadata: Metadata = {
  title: 'Prototype — cartes pro / particulier',
  robots: { index: false, follow: false },
}
export const dynamic = 'force-dynamic'

const filled = (v?: string | null) => (v && v.trim() ? v : undefined)

export default async function AudiencePrototype({
  params,
  searchParams,
}: LocaleParams & { searchParams: Promise<{ v?: string }> }) {
  const locale = await resolveLocale(params)
  const v = parseInt((await searchParams).v ?? '', 10)
  const names = ['Actuel', 'Colonnes', 'Immersif', 'Compact']
  const initial = v >= 1 && v <= names.length ? v - 1 : 0
  const [t, editable] = await Promise.all([getTranslations('home'), getHomeEditable(locale)])

  // Même contenu que l'accueil : back-office d'abord, texte d'origine sinon.
  const content: AudienceContent = {}
  for (const key of ['pro', 'home'] as const) {
    const door = editable.doors?.[key]
    if (!door) continue
    content[key] = {
      image: mediaUrl(door.image) ?? undefined,
      title: filled(door.title),
      text: filled(door.text),
      cta: filled(door.cta),
      link: filled(door.link),
    }
  }

  const base = {
    pro: { ctaHref: '/espace-pro/devis', linkHref: '/espace-pro/partenariat', image: '/home/audience-pro.webp', primary: true },
    home: { ctaHref: '/produits', linkHref: '/recettes', image: '/home/audience-home.webp', primary: false },
  }
  const cards: Card[] = (['pro', 'home'] as const).map((id) => {
    const c = content[id] ?? {}
    return {
      id,
      ...base[id],
      image: c.image ?? base[id].image,
      title: c.title ?? t(`${id}DoorTitle`),
      text: c.text ?? t(`${id}DoorText`),
      cta: c.cta ?? t(`${id}DoorCta`),
      link: c.link ?? t(`${id}DoorLink`),
    }
  })
  const label = t('doorsLabel')

  return (
    <div className="pb-24">
      <Harness names={names} initial={initial}>
        {[
          <AudienceCards key="actuel" content={content} />,
          <Colonnes key="colonnes" cards={cards} label={label} />,
          <Immersif key="immersif" cards={cards} label={label} />,
          <Compact key="compact" cards={cards} label={label} />,
        ]}
      </Harness>
    </div>
  )
}
