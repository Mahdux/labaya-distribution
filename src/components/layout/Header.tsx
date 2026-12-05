import { getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'

import { Container } from '../ui/Container'
import { LocaleSwitcher } from './LocaleSwitcher'
import { Logo } from './Logo'
import { MenuCloser } from './MenuCloser'
import { NavLink } from './NavLink'

export const NAV_ITEMS = [
  { href: '/', key: 'home' },
  { href: '/produits', key: 'products' },
  { href: '/recettes', key: 'recipes' },
  { href: '/espace-pro', key: 'pro' },
  { href: '/a-propos', key: 'about' },
  { href: '/contact', key: 'contact' },
] as const

export async function Header() {
  const t = await getTranslations('nav')

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-cream/95 backdrop-blur supports-[backdrop-filter]:bg-cream/85">
      <Container className="flex h-18 items-center justify-between gap-6">
        <Link href="/" aria-label={t('home')} className="shrink-0">
          <Logo className="!h-11" />
        </Link>

        {/* Navigation bureau */}
        <nav aria-label={t('mainNav')} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <NavLink
                  href={item.href}
                  className="nav-link relative block rounded-md px-3 py-2.5 text-[15px] font-medium text-ink hover:text-brand aria-[current=page]:font-bold aria-[current=page]:text-brand"
                >
                  {t(item.key)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/espace-pro/devis"
            className="btn hidden h-11 items-center rounded-md bg-brand px-5 text-[15px] font-bold text-white hover:bg-brand-700 sm:inline-flex"
          >
            {t('quote')}
          </Link>
          <LocaleSwitcher />

          {/* Menu mobile sans JavaScript : <details> natif, panneau sous l'en-tête */}
          <details id="mobile-menu" className="group lg:hidden">
            <MenuCloser id="mobile-menu" />
            <summary className="btn flex h-11 cursor-pointer list-none items-center gap-2 rounded-md border border-brand/25 px-4 group-open:border-brand group-open:bg-brand/5 text-[15px] font-semibold text-brand [&::-webkit-details-marker]:hidden">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" className="group-open:hidden" />
                <path d="M6 6l12 12M18 6L6 18" className="hidden group-open:block" />
              </svg>
              {t('menu')}
            </summary>
            <nav
              aria-label={t('mainNav')}
              className="menu-pop absolute inset-x-0 top-full border-b border-line bg-cream px-4 pb-6 pt-2 shadow-[0_16px_32px_rgb(18_61_50/0.12)]"
            >
              <ul className="mx-auto max-w-6xl divide-y divide-line">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <NavLink
                      href={item.href}
                      className="flex min-h-12 items-center py-3 text-lg font-medium text-ink aria-[current=page]:font-bold aria-[current=page]:text-brand"
                    >
                      {t(item.key)}
                    </NavLink>
                  </li>
                ))}
              </ul>
              <Link
                href="/espace-pro/devis"
                className="btn mx-auto mt-4 flex h-12 max-w-6xl items-center justify-center rounded-md bg-brand text-base font-bold text-white hover:bg-brand-700"
              >
                {t('quote')}
              </Link>
            </nav>
          </details>
        </div>
      </Container>
    </header>
  )
}
