import { getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { getSiteSettings } from '@/lib/data'

import { Container } from '../ui/Container'
import { NAV_ITEMS } from './Header'
import { Logo } from './Logo'

export async function Footer({ locale }: { locale: Locale }) {
  const [t, tNav, settings] = await Promise.all([
    getTranslations('footer'),
    getTranslations('nav'),
    getSiteSettings(locale),
  ])
  const social = Object.entries(settings.social ?? {}).filter(
    (entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].length > 0,
  )

  return (
    <footer className="mt-(--section-space) border-t border-white/10 bg-brand text-white">
      <Container className="grid gap-8 py-(--section-space) md:grid-cols-3">
        <div>
          <Logo variant="white" className="h-16" />
          {settings.tagline ? <p className="mt-3 text-white/80">{settings.tagline}</p> : null}
        </div>

        <nav aria-label={t('nav')}>
          <ul>
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-11 items-center transition-colors duration-150 hover:text-gold active:text-gold focus-visible:text-gold">
                  {tNav(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <address className="not-italic text-white/90">
          {settings.phone ? (
            <p>
              <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} dir="ltr" className="inline-flex min-h-11 items-center transition-colors duration-150 hover:text-gold active:text-gold focus-visible:text-gold">
                {settings.phone}
              </a>
            </p>
          ) : null}
          {settings.email ? (
            <p>
              <a href={`mailto:${settings.email}`} dir="ltr" className="inline-flex min-h-11 items-center transition-colors duration-150 hover:text-gold active:text-gold focus-visible:text-gold break-all">
                {settings.email}
              </a>
            </p>
          ) : null}
          {settings.address ? <p className="whitespace-pre-line">{settings.address}</p> : null}
          {social.length > 0 ? (
            <ul className="flex flex-wrap gap-2 pt-2" aria-label={t('follow')}>
              {social.map(([network, url]) => (
                <li key={network}>
                  <a
                    href={network === 'whatsapp' ? `https://wa.me/${url.replace(/\D/g, '')}` : url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center transition-colors duration-150 hover:text-gold active:text-gold focus-visible:text-gold capitalize"
                  >
                    {network}
                    <span className="sr-only"> {t('newTab')}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </address>
      </Container>
      <div className="border-t border-white/10 py-4 text-center text-sm text-white/70">
        © {new Date().getFullYear()} {settings.companyName ?? 'Labaya Distribution'}. {t('rights')}
      </div>
    </footer>
  )
}
