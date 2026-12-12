import type { ReactNode } from 'react'
import { getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { getSiteSettings } from '@/lib/data'

import { Container } from '../ui/Container'
import { NAV_ITEMS } from './Header'
import { Logo } from './Logo'
import { ICONS, SOCIAL_NAMES, socialLinks } from './social'

const LINE = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const CONTACT_ICONS = {
  address: (
    <g {...LINE}>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </g>
  ),
  phone: (
    <path {...LINE} d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z" />
  ),
  email: (
    <g {...LINE}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </g>
  ),
}

function Icon({ children, size = 'size-5' }: { children: ReactNode; size?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`${size} shrink-0`} fill="currentColor">
      {children}
    </svg>
  )
}

const LINK = 'inline-flex min-h-11 items-center gap-3 transition-colors duration-150 hover:text-gold active:text-gold focus-visible:text-gold'
const HEADING = 'mb-3 text-sm font-semibold tracking-wide text-gold'

export async function Footer({ locale }: { locale: Locale }) {
  const [t, tNav, settings] = await Promise.all([
    getTranslations('footer'),
    getTranslations('nav'),
    getSiteSettings(locale),
  ])
  const social = socialLinks(settings.social)
  const whatsapp = settings.social?.whatsapp
  const hasContact = Boolean(settings.address || settings.phone || settings.email || whatsapp)
  /* Colonnes vides masquées : sans réseaux, la grille passe à 3 colonnes. */
  const columns = social.length > 0 ? 'lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]' : 'lg:grid-cols-[1.4fr_1fr_1.4fr]'

  return (
    <footer className="mt-(--section-space) border-t border-white/10 bg-brand text-white">
      <Container className={`grid gap-10 py-(--section-space) sm:grid-cols-2 lg:gap-8 ${columns}`}>
        <div>
          <Logo variant="white" className="h-16" />
          {settings.tagline ? <p className="mt-4 max-w-xs text-white/80">{settings.tagline}</p> : null}
        </div>

        <nav aria-labelledby="footer-nav">
          <h2 id="footer-nav" className={HEADING}>{t('nav')}</h2>
          <ul>
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={LINK}>
                  {tNav(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {social.length > 0 ? (
          <div>
            <h2 className={HEADING}>{t('social')}</h2>
            <ul>
              {social.map(([network, url]) => (
                <li key={network}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className={LINK}>
                    <Icon>{ICONS[network]}</Icon>
                    {SOCIAL_NAMES[network]}
                    <span className="sr-only"> {t('newTab')}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div>
          <h2 className={HEADING}>{t('contact')}</h2>
          {hasContact ? null : (
            <Link href="/contact" className={LINK}>
              {t('contactCta')}
            </Link>
          )}
          <address className="not-italic text-white/90" hidden={!hasContact}>
            <ul>
              {settings.address ? (
                <li className="flex gap-3 py-2.5">
                  <Icon>{CONTACT_ICONS.address}</Icon>
                  <span className="whitespace-pre-line">{settings.address}</span>
                </li>
              ) : null}
              {settings.phone ? (
                <li>
                  <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className={LINK}>
                    <Icon>{CONTACT_ICONS.phone}</Icon>
                    <span dir="ltr">{settings.phone}</span>
                  </a>
                </li>
              ) : null}
              {settings.email ? (
                <li>
                  <a href={`mailto:${settings.email}`} className={`${LINK} break-all`}>
                    <Icon>{CONTACT_ICONS.email}</Icon>
                    <span dir="ltr">{settings.email}</span>
                  </a>
                </li>
              ) : null}
              {whatsapp ? (
                <li>
                  <a href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className={LINK}>
                    <Icon>{ICONS.whatsapp}</Icon>
                    <span dir="ltr">{whatsapp}</span>
                    <span className="sr-only"> WhatsApp {t('newTab')}</span>
                  </a>
                </li>
              ) : null}
            </ul>
          </address>
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col items-center justify-between gap-2 py-4 text-sm text-white/70 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.companyName ?? 'Labaya Distribution'}. {t('rights')}
          </p>
          <p>
            {t('madeWith')} <span aria-label={t('love')} role="img" className="text-gold">♥</span> {t('by')}{' '}
            <a href="https://www.magma-studio.tn" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-white transition-colors duration-150 hover:text-gold focus-visible:text-gold" dir="ltr">
              www.magma-studio.tn
              <span className="sr-only"> {t('newTab')}</span>
            </a>
          </p>
        </Container>
      </div>
    </footer>
  )
}
