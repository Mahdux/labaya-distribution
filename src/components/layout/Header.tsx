import { getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'

import { Container } from '../ui/Container'
import { LocaleSwitcher } from './LocaleSwitcher'
import { Logo } from './Logo'

export const NAV_ITEMS = [
  { href: '/produits', key: 'products' },
  { href: '/recettes', key: 'recipes' },
  { href: '/a-propos', key: 'about' },
  { href: '/contact', key: 'contact' },
] as const

export async function Header() {
  const t = await getTranslations('nav')

  const links = NAV_ITEMS.map((item) => (
    <li key={item.href}>
      <Link href={item.href} className="block py-2 font-medium text-ink hover:text-brand">
        {t(item.key)}
      </Link>
    </li>
  ))

  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-white/95 backdrop-blur">
      <Container className="flex items-center justify-between gap-6 py-2">
        <Link href="/" aria-label={t('home')}>
          <Logo />
        </Link>

        {/* Navigation bureau */}
        <nav aria-label={t('menu')} className="hidden md:block">
          <ul className="flex items-center gap-6">{links}</ul>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/espace-pro"
            className="btn hidden rounded bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 sm:inline-block"
          >
            {t('pro')}
          </Link>
          <LocaleSwitcher />

          {/* Menu mobile sans JavaScript : <details> natif */}
          <details className="relative md:hidden">
            <summary className="btn cursor-pointer list-none rounded border border-black/10 px-3 py-1 text-sm">
              {t('menu')}
            </summary>
            <nav
              aria-label={t('menu')}
              className="menu-pop absolute end-0 mt-2 w-56 rounded border border-black/10 bg-white p-4 shadow-lg"
            >
              <ul>
                {links}
                <li>
                  <Link href="/espace-pro" className="block py-2 font-semibold text-brand">
                    {t('pro')}
                  </Link>
                </li>
              </ul>
            </nav>
          </details>
        </div>
      </Container>
    </header>
  )
}
