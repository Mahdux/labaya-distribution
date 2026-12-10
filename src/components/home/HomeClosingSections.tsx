import { getTranslations } from 'next-intl/server'

import { Container } from '@/components/ui/Container'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { jsonLd } from '@/lib/seo'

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

export async function HomeClosingSections({ locale }: { locale: Locale }) {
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

      <section className="page-section is-plain" aria-labelledby="home-partners">
        <Container>
          <h2 id="home-partners" className="type-h2 text-brand">{t('partners.title')}</h2>
          <p className="type-body mt-(--space-title-text) max-w-[72ch] text-muted">{t('partners.intro')}</p>
          <p className={assetPlaceholder}>{t('partners.logoPlaceholder')}</p>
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
        <Container className="grid gap-(--space-head) lg:grid-cols-[1fr_2fr] lg:gap-(--space-split)">
          <h2 id="home-faq" className="type-h2 text-brand">{t('faq.title')}</h2>
          <div className="divide-y divide-line border-y border-line">
            {faq.map((item) => (
              <details key={item.id} className="group" open={item.id === 'supplier'}>
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-4 text-start font-semibold text-brand hover:text-brand-700 [&::-webkit-details-marker]:hidden">
                  <span>{item.question}</span>
                  <span className="grid size-5 shrink-0 place-items-center" aria-hidden="true">
                    <span className="col-start-1 row-start-1 h-0.5 w-3.5 rounded-sm bg-current" />
                    <span className="col-start-1 row-start-1 h-3.5 w-0.5 rounded-sm bg-current group-open:hidden" />
                  </span>
                </summary>
                <p className="type-body max-w-[68ch] pb-4 text-muted">{item.answer}</p>
                {'href' in item ? (
                  <Link href={item.href} className="mb-1 inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4 hover:decoration-2">
                    {t(item.label)}
                  </Link>
                ) : null}
              </details>
            ))}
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
