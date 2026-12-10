import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { Container } from '@/components/ui/Container'
import { Link } from '@/i18n/navigation'
import { resolveLocale, type LocaleParams } from '@/i18n/server'

import { Harness } from './Harness'
import { Bande, Chiffres, Liste, type WhyCopy } from './Variants'

// Prototype de comparaison : jamais indexé, rendu à chaque requête.
export const metadata: Metadata = {
  title: 'Prototype — Pourquoi choisir LaBaya ?',
  robots: { index: false, follow: false },
}
export const dynamic = 'force-dynamic'

/** « −18 °C » reste lisible de gauche à droite dans une phrase arabe. */
const cold = <bdi dir="ltr">−18 °C</bdi>

// Texte fourni par le client (français) ; arabe à faire valider.
const COPY: Record<'fr' | 'ar', WhyCopy> = {
  fr: {
    title: 'Pourquoi choisir LaBaya ?',
    intro:
      "LaBaya Distribution accompagne ses clients et partenaires avec un approvisionnement régulier en fruits et légumes surgelés toute l'année.",
    points: [
      { id: 'since', title: 'Depuis 2015', text: 'Importation et distribution de surgelés en Tunisie.' },
      { id: 'ready', title: 'Prêts à cuisiner', text: 'Fruits, légumes, frites et quartiers de pommes de terre.' },
      { id: 'cold', title: <>Stockage à {cold}</>, text: 'Dans nos propres installations frigorifiques.' },
    ],
  },
  ar: {
    title: 'لماذا تختارون لابايا؟',
    intro: 'ترافق لابايا للتوزيع عملاءها وشركاءها بتموين منتظم من الغلال والخضر المجمدة طوال السنة.',
    points: [
      { id: 'since', title: 'منذ 2015', text: 'توريد وتوزيع المنتجات المجمدة في تونس.' },
      { id: 'ready', title: 'جاهزة للطبخ', text: 'غلال وخضر وبطاطا مقلية وقطع بطاطا.' },
      { id: 'cold', title: <>تخزين في {cold}</>, text: 'في منشآت التبريد الخاصة بنا.' },
    ],
  },
}

export default async function WhyPrototype({
  params,
  searchParams,
}: LocaleParams & { searchParams: Promise<{ v?: string }> }) {
  const locale = await resolveLocale(params)
  const v = parseInt((await searchParams).v ?? '', 10)
  const names = ['Liste', 'Chiffres', 'Bande']
  const initial = v >= 1 && v <= names.length ? v - 1 : 0
  const t = await getTranslations('home')
  const copy = COPY[locale === 'ar' ? 'ar' : 'fr']

  return (
    <div className="pb-24">
      {/* Contexte réel : le héros de l'accueil, juste au-dessus de la nouvelle section. */}
      <section className="page-section bg-brand text-white" aria-labelledby="home-title">
        <Container>
          <h1 id="home-title" className="type-h1 max-w-3xl">
            {t('title')}
          </h1>
          <p className="type-body mt-(--space-title-text) max-w-2xl text-white/85">{t('intro')}</p>
          <Link
            href="/produits"
            className="btn mt-(--space-text-action) inline-flex max-w-full min-h-12 py-2 text-center items-center rounded-md bg-gold px-6 font-semibold text-brand hover:bg-gold-300 active:bg-gold-300"
          >
            {t('heroCta')}
          </Link>
        </Container>
      </section>

      <Harness names={names} initial={initial}>
        {[<Liste key="liste" copy={copy} />, <Chiffres key="chiffres" copy={copy} />, <Bande key="bande" copy={copy} />]}
      </Harness>
    </div>
  )
}
