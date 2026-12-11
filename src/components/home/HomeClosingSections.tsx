import { getTranslations } from 'next-intl/server'

import { Container } from '@/components/ui/Container'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { jsonLd } from '@/lib/seo'

import s from './HomeFaq.module.css'
import { PartnersMarquee, type Partner } from './PartnersMarquee'

const logisticsServices = ['storage', 'transport', 'distribution'] as const

const faqTopics = [
  { id: 'supplier' },
  { id: 'brands', href: '/produits', label: 'catalogLink' },
  { id: 'coldChain' },
  { id: 'delivery', href: '/contact', label: 'contactLink' },
  { id: 'quote', href: '/espace-pro/devis', label: 'quoteLink' },
  { id: 'stores', href: '/contact', label: 'contactLink' },
] as const

const assetPlaceholder = 'type-small mt-(--space-head) grid min-h-24 place-items-center rounded-lg border border-dashed border-control bg-cream px-4 py-5 text-center font-semibold text-muted'

export async function HomeClosingSections({ locale, partners }: { locale: Locale; partners: Partner[] }) {
  const t = await getTranslations({ locale, namespace: 'homeClosing' })
  const faq = faqTopics.map((topic) => ({
    ...topic,
    question: t(`faq.${topic.id}.question`),
    answer: t(`faq.${topic.id}.answer`),
  }))

  return (
    <>
      <section className="page-section is-plain" aria-labelledby="home-logistics">
        <Container>
          <h2 id="home-logistics" className="type-h2 text-brand">{t('logistics.title')}</h2>
          <p className="type-body mt-(--space-title-text) max-w-[72ch] text-muted">{t('logistics.intro')}</p>
          <p className={assetPlaceholder}>{t('logistics.photoPlaceholder')}</p>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
            {logisticsServices.map((service) => (
              <li key={service} className="type-card-title rounded-md border border-line p-4 text-brand sm:px-5">
                {t(`logistics.${service}`)}
              </li>
            ))}
          </ul>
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

      <section className="page-section is-plain" aria-labelledby="home-close">
        <Container>
          <h2 id="home-close" className="type-h2 text-brand">{t('contact.title')}</h2>
          <p className="type-body mt-(--space-title-text) max-w-[72ch] text-muted">{t('contact.intro')}</p>
          <div className="mt-(--space-text-action) flex flex-wrap gap-3">
            <Link href="/espace-pro/devis" className="btn inline-flex min-h-12 items-center justify-center rounded-md border border-brand bg-brand px-5 py-2 text-center font-semibold text-white hover:border-brand-700 hover:bg-brand-700">
              {t('quoteLink')}
            </Link>
            <Link href="/contact" className="btn inline-flex min-h-12 items-center justify-center rounded-md border border-brand px-5 py-2 text-center font-semibold text-brand hover:bg-cream">
              {t('contactLink')}
            </Link>
          </div>
        </Container>
      </section>

      <section className="page-section border-t border-line bg-cream" aria-labelledby="home-faq">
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
    </>
  )
}
