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

/** Les propositions d'accueil, présentées au client sous l'onglet « Accueil ». */
const HOME_VARIANTS = [
  { href: '/', key: 'home1' },
  { href: '/accueil-2', key: 'home2' },
  { href: '/accueil-3', key: 'home3' },
] as const

/** Liens du centre de la barre (tablette et bureau). */
const DESKTOP_NAV = NAV_ITEMS.filter((item) => item.key !== 'home' && item.key !== 'pro')

export async function Header() {
  const t = await getTranslations('nav')

  return (
    // Barre verte pleine sur tous les écrans, logo blanc. Tablette et bureau (md+) : liens au centre, « Espace pro » en beige et langue à droite.
    <header className="site-header sticky top-0 z-40 border-b border-brand bg-brand">
      <Container className="flex min-h-18 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2 md:grid md:h-18 md:flex-nowrap md:py-0 md:grid-cols-[1fr_auto_1fr] md:gap-4">
        <Link href="/" aria-label={t('home')} className="shrink-0 justify-self-start">
          {/* Couleurs forcées (contraste élevé Windows) : fond imposé clair, on garde le logo couleur. */}
          <Logo className="hidden !h-13 forced-colors:block" />
          <Logo variant="white" className="!h-13 forced-colors:hidden" />
        </Link>

        {/* Navigation tablette et bureau : l'accueil passe par le logo, les pros par « Espace pro ». */}
        <nav aria-label={t('mainNav')} className="hidden md:block">
          <ul className="flex items-center lg:gap-2">
            <li>
              <details id="home-menu" className="group relative">
                <MenuCloser id="home-menu" />
                <summary
                  className="flex min-h-11 cursor-pointer list-none items-center gap-1 whitespace-nowrap rounded-md px-2.5 text-[15px] font-medium text-white/85 transition-colors duration-150 ease-[ease] hover:text-white group-open:text-white group-has-[[aria-current=page]]:text-gold active:scale-[0.97] motion-reduce:active:scale-100 lg:px-3 [&::-webkit-details-marker]:hidden"
                >
                  {t('home')}
                  <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-open:rotate-180 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m4 6 4 4 4-4" />
                  </svg>
                </summary>
                <ul className="menu-pop menu-pop-start absolute start-0 top-full mt-2 min-w-44 rounded-lg border border-line bg-cream p-1.5 shadow-[0_16px_32px_rgb(18_61_50/0.16)]">
                  {HOME_VARIANTS.map((item) => (
                    <li key={item.href}>
                      <NavLink
                        href={item.href}
                        className="flex min-h-11 items-center rounded-md px-3 text-[15px] font-medium text-ink hover:bg-brand/5 aria-[current=page]:font-bold aria-[current=page]:text-brand"
                      >
                        {t(item.key)}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
            {DESKTOP_NAV.map((item) => (
              <li key={item.href}>
                <NavLink
                  href={item.href}
                  className="flex min-h-11 items-center whitespace-nowrap rounded-md px-2.5 text-[15px] font-medium text-white/85 transition-colors duration-150 ease-[ease] hover:text-white lg:px-3 aria-[current=page]:text-gold aria-[current=page]:hover:text-gold-300"
                >
                  {t(item.key)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-wrap items-center justify-end gap-2 justify-self-end md:flex-nowrap md:gap-1 lg:gap-4">
          <Link
            href="/espace-pro/devis"
            className="btn hidden h-11 items-center rounded-md bg-gold px-5 text-[15px] font-bold text-brand hover:bg-gold-300 sm:inline-flex md:hidden"
          >
            {t('quote')}
          </Link>
          <NavLink
            href="/espace-pro"
            className="hidden min-h-11 items-center whitespace-nowrap rounded-md px-2.5 text-[15px] font-semibold text-gold transition-colors duration-150 ease-[ease] hover:text-gold-300 md:flex lg:px-3 aria-[current=page]:text-gold-300"
          >
            {t('proSpace')}
          </NavLink>
          <LocaleSwitcher />

          {/* Menu mobile sans JavaScript : <details> natif, panneau sous l'en-tête */}
          <details id="mobile-menu" className="group md:hidden">
            <MenuCloser id="mobile-menu" />
            <summary className="btn flex h-11 cursor-pointer list-none items-center gap-2 rounded-md border border-white/40 px-4 group-open:border-white group-open:bg-white/10 text-[15px] font-semibold text-white [&::-webkit-details-marker]:hidden">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" className="group-open:hidden" />
                <path d="M6 6l12 12M18 6L6 18" className="hidden group-open:block" />
              </svg>
              {t('menu')}
            </summary>
            <nav
              aria-label={t('mainNav')}
              className="menu-pop absolute inset-x-0 top-full border-b border-line bg-cream pb-6 pt-2 shadow-[0_16px_32px_rgb(18_61_50/0.12)]"
            >
              <ul className="page-container divide-y divide-line">
                {[...HOME_VARIANTS, ...NAV_ITEMS.filter((item) => item.key !== 'home')].map((item) => (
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
              <div className="page-container mt-(--space-title-text)">
                <Link
                  href="/espace-pro/devis"
                  className="btn flex min-h-12 items-center justify-center rounded-md bg-brand py-2 text-center text-base font-bold text-white hover:bg-brand-700"
                >
                  {t('quote')}
                </Link>
              </div>
            </nav>
          </details>
        </div>
      </Container>
    </header>
  )
}
