import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { ContactForm } from '@/components/contact/ContactForm'
import { ContactMap } from '@/components/contact/ContactMap'
import s from '@/components/contact/Contact.module.css'
import { Container } from '@/components/ui/Container'
import { Link } from '@/i18n/navigation'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { getSiteSettings } from '@/lib/data'
import { pageMetadata } from '@/lib/seo'

export const revalidate = 3600

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const t = await getTranslations({ locale, namespace: 'contact' })
  return pageMetadata({ locale, path: '/contact', title: t('title'), description: t('intro') })
}

const ICONS = {
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  chat: 'M4 5h16v11H8l-4 4z',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  pin: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5',
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  )
}

// Questions déjà rédigées pour l'accueil, utiles au moment de nous contacter.
const FAQ_TOPICS = [
  { id: 'delivery' },
  { id: 'stores' },
  { id: 'quote', href: '/espace-pro/devis', label: 'quoteLink' },
] as const

export default async function ContactPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const [t, th, settings] = await Promise.all([
    getTranslations({ locale, namespace: 'contact' }),
    getTranslations({ locale, namespace: 'homeClosing' }),
    getSiteSettings(locale),
  ])

  const phone = settings.phone?.trim()
  const email = settings.email?.trim()
  const whatsappLabel = settings.social?.whatsapp?.trim()
  const whatsapp = whatsappLabel?.replace(/\D/g, '')
  const address = settings.address?.trim()
  const hours = settings.openingHours?.trim()
  const name = settings.map?.label?.trim() || settings.companyName || 'LaBaya Distribution'

  const lat = settings.map?.latitude
  const lng = settings.map?.longitude
  const hasMap = typeof lat === 'number' && typeof lng === 'number'
  const zoom = settings.map?.zoom ?? 15

  const channels = [
    phone && { key: 'phone', icon: ICONS.phone, kind: t('call'), value: phone, href: `tel:${phone.replace(/[^\d+]/g, '')}`, note: hours, ltr: true },
    whatsapp && { key: 'whatsapp', icon: ICONS.chat, kind: t('whatsapp'), value: whatsappLabel!, href: `https://wa.me/${whatsapp}`, note: t('whatsappCta'), ltr: true, external: true },
    email && { key: 'email', icon: ICONS.mail, kind: t('emailLabel'), value: email, href: `mailto:${email}`, ltr: true },
  ].filter(Boolean) as Array<{ key: string; icon: string; kind: string; value: string; href: string; note?: string; ltr?: boolean; external?: boolean }>

  const heading = (
    <>
      <p className="type-eyebrow">{t('eyebrow')}</p>
      <h1 className="type-h2 section-title text-brand">{t('title')}</h1>
      <p className="section-intro">{t('intro')}</p>
    </>
  )

  return (
    <div className="page-section is-plain">
      <Container>
        {hasMap ? (
          <div className={s.hero}>
            <ContactMap
              lat={lat}
              lng={lng}
              zoom={zoom}
              label={name}
              locale={locale}
              texts={{
                region: t('mapLabel', { name }),
                zoomIn: t('zoomIn'),
                zoomOut: t('zoomOut'),
                windows: t('gesturesWindows'),
                mac: t('gesturesMac'),
                mobile: t('gesturesMobile'),
              }}
            />
            <div className={`section-head ${s.card}`}>
              {heading}
              {address ? (
                <p className={s.address}>
                  <Icon d={ICONS.pin} />
                  <span>{address}</span>
                </p>
              ) : null}
              <p className={s.links}>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center font-semibold text-brand transition-colors duration-150 ease-[ease] hover:text-gold-700 active:text-gold-700"
                >
                  {t('directions')}
                </a>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=${zoom}/${lat}/${lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center font-semibold text-brand transition-colors duration-150 ease-[ease] hover:text-gold-700 active:text-gold-700"
                >
                  {t('mapOpen')}
                </a>
              </p>
            </div>
          </div>
        ) : (
          <div className="section-head">
            {heading}
            {address ? (
              <p className={s.address}>
                <Icon d={ICONS.pin} />
                <span>{address}</span>
              </p>
            ) : null}
          </div>
        )}

        <div className={`${s.direct} ${channels.length > 0 ? s.withChannels : ''}`}>
          {channels.length > 0 ? (
            <ul role="list" aria-label={t('channelsLabel')} className={s.channels}>
              {channels.map((c) => (
                <li key={c.key}>
                  <a href={c.href} className={s.channel} {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    <span className={s.channelIcon}>
                      <Icon d={c.icon} />
                    </span>
                    <span className={s.channelText}>
                      <span className={s.channelKind}>{c.kind}</span>
                      <span className={s.channelValue} dir={c.ltr ? 'ltr' : undefined}>
                        {c.value}
                      </span>
                      {c.note ? <span className={s.channelNote}>{c.note}</span> : null}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          <ContactForm locale={locale} />
        </div>

        <section aria-labelledby="contact-faq" className={s.faqSection}>
          <h2 id="contact-faq" className="text-lg font-semibold text-brand">
            {t('faqTitle')}
          </h2>
          <div className={`mt-4 ${s.faq}`}>
            {FAQ_TOPICS.map((topic) => (
              <details key={topic.id} name="contact-faq">
                <summary>
                  {th(`faq.${topic.id}.question`)}
                  <span aria-hidden="true" className={s.plus}>+</span>
                </summary>
                <div className={s.answer}>
                  <p>{th(`faq.${topic.id}.answer`)}</p>
                  {'href' in topic ? (
                    <Link href={topic.href} className="inline-flex min-h-11 items-center font-semibold text-brand transition-colors duration-150 ease-[ease] hover:text-gold-700 active:text-gold-700">
                      {th(topic.label)}
                    </Link>
                  ) : null}
                </div>
              </details>
            ))}
          </div>
        </section>
      </Container>
    </div>
  )
}
