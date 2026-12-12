import type { ReactNode } from 'react'
import { getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { getSiteSettings } from '@/lib/data'

import { Container } from '../ui/Container'
import { NAV_ITEMS } from './Header'
import { Logo } from './Logo'

/* Logos officiels (Simple Icons), en blanc via currentColor. */
const ICONS: Record<string, ReactNode> = {
  instagram: (
    <path d="M12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63a5.88 5.88 0 0 0-2.13 1.38A5.86 5.86 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.31.79.72 1.46 1.38 2.13a5.87 5.87 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.87 5.87 0 0 0 2.13-1.38 5.88 5.88 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.88 5.88 0 0 0-1.38-2.13A5.86 5.86 0 0 0 19.86.63C19.1.33 18.22.13 16.95.07 15.67.01 15.26 0 12 0Zm0 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.72 3.72 0 0 1-1.38-.9 3.72 3.72 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16Zm0 3.68a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm7.85-10.4a1.44 1.44 0 1 1-2.88 0 1.44 1.44 0 0 1 2.88 0Z" />
  ),
  facebook: (
    <path d="M9.1 23.69v-7.98H6.63V12H9.1v-1.6c0-4.08 1.85-5.97 5.86-5.97.76 0 2.07.15 2.61.3v3.36c-.28-.03-.78-.05-1.39-.05-1.97 0-2.73.75-2.73 2.69V12h3.92l-.67 3.71h-3.25v8.34A12 12 0 1 0 9.1 23.7Z" />
  ),
  tiktok: (
    <path d="M12.53.02C13.84 0 15.14.01 16.44 0c.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07Z" />
  ),
  whatsapp: (
    <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.65.08-.3-.15-1.26-.47-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.07-.13-.27-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88a9.82 9.82 0 0 1 6.99 2.9 9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.43 9.88-9.88 9.88m8.41-18.3A11.81 11.81 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9a11.82 11.82 0 0 0-3.48-8.41Z" />
  ),
  linkedin: (
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
  ),
}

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
  const s = (settings.social ?? {}) as Record<string, string | null | undefined>
  const social = (['instagram', 'facebook', 'tiktok', 'linkedin'] as const)
    .map((network) => [network, s[network]] as const)
    .filter((entry): entry is [(typeof entry)[0], string] => typeof entry[1] === 'string' && entry[1].length > 0)
  const whatsapp = s.whatsapp
  const names: Record<string, string> = { instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', linkedin: 'LinkedIn' }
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
                    {names[network]}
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
