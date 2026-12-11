import Image from 'next/image'
import { getTranslations } from 'next-intl/server'

import { Container } from '@/components/ui/Container'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { asMedia, mediaUrl } from '@/lib/media'
import { jsonLd } from '@/lib/seo'
import type { HomePage } from '@/payload-types'

import s from './HomeFaq.module.css'
import lg from './Logistics.module.css'
import { NewsletterForm } from './NewsletterForm'
import { PartnersMarquee, type Partner } from './PartnersMarquee'
import n from './Newsletter.module.css'

const logisticsServices = ['storage', 'transport', 'distribution'] as const

/** Pictogrammes au trait 1,75 px des atouts logistiques. */
const LOGISTICS_ICONS = {
  storage: 'M3 21V9l9-5 9 5v12M7 21v-8h10v8M10 15.5h4M12 13.5v4',
  transport: 'M2 6h11v10H2zM13 9h4l4 4v3h-8M6.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM17.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
  distribution: 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 17h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7',
  snowflake: 'M12 2v20M4.2 7l15.6 10M4.2 17l15.6-10M9 4l3 2 3-2M9 20l3-2 3 2',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2',
} as const
type LogisticsIcon = keyof typeof LOGISTICS_ICONS

const faqTopics = [
  { id: 'supplier' },
  { id: 'brands', href: '/produits', label: 'catalogLink' },
  { id: 'coldChain' },
  { id: 'delivery', href: '/contact', label: 'contactLink' },
  { id: 'quote', href: '/espace-pro/devis', label: 'quoteLink' },
  { id: 'stores', href: '/contact', label: 'contactLink' },
] as const

export async function HomeClosingSections({
  locale,
  partners,
  logistics,
}: {
  locale: Locale
  partners: Partner[]
  logistics?: HomePage['logistics'] | null
}) {
  const t = await getTranslations({ locale, namespace: 'homeClosing' })
  const tn = await getTranslations({ locale, namespace: 'newsletter' })

  // Logistique (back-office › Page d'accueil › Logistique) ; champ vide : contenu d'origine.
  const chosenPoints = (logistics?.points ?? []).flatMap((p, i) =>
    p.label?.trim() ? [{ key: p.id ?? `${i}`, icon: p.icon as LogisticsIcon, label: p.label }] : [],
  )
  const logisticsPoints = chosenPoints.length
    ? chosenPoints
    : logisticsServices.map((service) => ({ key: service, icon: service as LogisticsIcon, label: t(`logistics.${service}`) }))
  const photo = asMedia(logistics?.photo)
  const photoSrc = mediaUrl(photo, 'hero') ?? '/home/logistique.webp'
  // Point focal choisi au back-office : il reste visible quel que soit le cadrage.
  const focal = photo ? `${photo.focalX ?? 50}% ${photo.focalY ?? 50}%` : undefined
  const faq = faqTopics.map((topic) => ({
    ...topic,
    question: t(`faq.${topic.id}.question`),
    answer: t(`faq.${topic.id}.answer`),
  }))

  return (
    <>
      <section className="page-section is-plain" aria-labelledby="home-logistics">
        <Container className={`split ${lg.layout}`}>
          <div>
            <p className={`type-eyebrow ${lg.eyebrow}`}>{logistics?.eyebrow?.trim() || t('logistics.eyebrow')}</p>
            <h2 id="home-logistics" className="type-h2 text-brand">{logistics?.title?.trim() || t('logistics.title')}</h2>
            <p className={lg.intro}>{logistics?.intro?.trim() || t('logistics.intro')}</p>
            {/* role="list" : Safari retire la sémantique de liste quand les puces sont masquées. */}
            <ul role="list" className={lg.points}>
              {logisticsPoints.map((point) => (
                <li key={point.key} className={lg.point}>
                  <span className={`${lg.pointTitle} ${lg.iconBox}`}>
                    <svg viewBox="0 0 24 24" className={lg.icon} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
                      <path d={LOGISTICS_ICONS[point.icon] ?? LOGISTICS_ICONS.storage} />
                    </svg>
                  </span>
                  <span className={lg.pointTitle}>{point.label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={lg.photo}>
            <Image
              src={photoSrc}
              alt={(photo ? photo.alt : null) || t('logistics.photoAlt')}
              fill
              // Panorama (≈ 2,35:1) recadré en hauteur : l'image affichée est plus large que son cadre.
              sizes="(min-width: 82rem) 860px, (min-width: 47.5625rem) 100vw, 150vw"
              className={lg.img}
              style={focal ? { objectPosition: focal } : undefined}
            />
          </div>
        </Container>
      </section>

      <section className="page-section is-plain is-airy" aria-labelledby="home-partners">
        <Container>
          <h2 id="home-partners" className="type-h2 text-brand">{t('partners.title')}</h2>
          <p className="type-body mt-(--space-title-text) max-w-[72ch] text-muted">{t('partners.intro')}</p>
        </Container>
        <Container>
          <PartnersMarquee partners={partners} label={t('partners.logosLabel')} />
        </Container>
      </section>

      <section className="page-section is-plain" aria-labelledby="home-faq">
        <Container>
          <div className={s.panel}>
            <div className={s.lead}>
              <h2 id="home-faq" className="type-h2 text-brand">{t('faq.title')}</h2>
              <p className="type-small mt-(--space-title-text) max-w-[34ch] text-muted">{t('faq.intro')}</p>
            </div>
            <div className={s.questions}>
              {faq.map((item) => (
                <details key={item.id} name="home-faq" className={s.card} open={item.id === 'coldChain'}>
                  <summary className={`${s.summary} type-small font-semibold text-brand`}>
                    <span>{item.question}</span>
                    <span className={s.indicator} aria-hidden="true" />
                  </summary>
                  <div className={s.answer}>
                    <p className="type-small max-w-[68ch] text-muted">{item.answer}</p>
                    {'href' in item ? (
                      <Link href={item.href} className="type-small inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4 hover:decoration-2">
                        {t(item.label)}
                      </Link>
                    ) : null}
                  </div>
                </details>
              ))}
            </div>
            <div className={s.contact}>
              <p className="type-small font-bold text-brand">{t('faq.contactPrompt')}</p>
              <Link href="/contact" className="btn mt-2 inline-flex min-h-11 items-center justify-center rounded-md bg-brand px-4 py-2 font-semibold text-white hover:bg-brand-700">
                {t('contactLink')}
              </Link>
            </div>
          </div>
        </Container>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            inLanguage: locale,
            mainEntity: faq.map(({ question, answer }) => ({
              '@type': 'Question',
              name: question,
              acceptedAnswer: { '@type': 'Answer', text: answer },
            })),
          })}
        />
      </section>

      {/* Panneau vert dans la largeur de la page, juste sous la carte de la FAQ. */}
      <section className={`page-section ${n.section}`} aria-labelledby="home-newsletter">
        <Container>
          <div className={`split bg-brand text-white ${n.panel}`}>
            <div>
              <h2 id="home-newsletter" className="type-h2">{tn('title')}</h2>
              <p className={`type-body ${n.intro}`}>{tn('intro')}</p>
            </div>
            <NewsletterForm locale={locale} />
          </div>
        </Container>
      </section>
    </>
  )
}
