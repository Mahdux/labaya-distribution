import { getLocale, getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { getCategories, getSiteSettings } from '@/lib/data'

import { Container } from '../ui/Container'
import { LocaleSwitcher } from './LocaleSwitcher'
import { Logo } from './Logo'
import { MenuCloser } from './MenuCloser'
import { NavLink } from './NavLink'
import { SocialIconLinks, socialLinks } from './social'

/** Ordre de la navigation, repris par le pied de page. */
export const NAV_ITEMS = [
  { href: '/', key: 'home' },
  { href: '/produits', key: 'products' },
  { href: '/recettes', key: 'recipes' },
  { href: '/a-propos', key: 'about' },
  { href: '/contact', key: 'contact' },
  { href: '/espace-pro', key: 'pro' },
] as const

/** Les propositions d'accueil, présentées au client sous l'onglet « Accueil ». */
const HOME_VARIANTS = [
  { href: '/', key: 'home1' },
  { href: '/accueil-2', key: 'home2' },
  { href: '/accueil-3', key: 'home3' },
] as const

/** Liens simples de la barre (Accueil et Produits ont leur menu déroulant). */
const BAR_LINKS = NAV_ITEMS.filter((item) => item.key !== 'home' && item.key !== 'products')

const QUOTE_HREF = '/espace-pro/devis'

/* Lien de la barre verte : blanc atténué, doré sur la page courante. */
const BAR_LINK =
  'flex min-h-11 items-center whitespace-nowrap rounded-md px-2 text-[15px] font-medium text-white/85 transition-[color,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-white active:scale-[0.97] motion-reduce:active:scale-100 xl:px-3 decoration-gold decoration-2 underline-offset-[6px] aria-[current=page]:text-gold aria-[current=page]:underline aria-[current=page]:hover:text-gold-300'

/* Lignes du menu mobile (fond crème) : page courante en gras, teintée et cerclée d'or foncé. */
const MOBILE_CURRENT =
  'aria-[current=page]:bg-brand/8 aria-[current=page]:font-bold aria-[current=page]:text-brand aria-[current=page]:ring-1 aria-[current=page]:ring-inset aria-[current=page]:ring-gold-700'
const MOBILE_ROW = `-mx-3 flex min-h-12 items-center rounded-md px-3 py-3 text-lg font-medium text-ink hover:bg-brand/5 active:bg-brand/10 ${MOBILE_CURRENT}`
const MOBILE_SUBROW = `-mx-3 flex min-h-11 items-center rounded-md pe-3 text-base text-ink/85 hover:bg-brand/5 active:bg-brand/10 ${MOBILE_CURRENT}`

/** Les contenus du back-office sont facultatifs pour l'en-tête : en cas d'erreur, la barre s'affiche sans eux. */
async function optional<T>(request: Promise<T>, fallback: T): Promise<T> {
  try {
    return await request
  } catch (error) {
    console.error('[en-tête] Contenu indisponible.', error)
    return fallback
  }
}

/** Menu déroulant de la barre (<details> natif, fermé par MenuCloser). */
function BarDropdown({ id, label, items }: { id: string; label: string; items: { href: string; label: string; exact?: boolean }[] }) {
  return (
    <details id={id} className="group relative">
      <MenuCloser id={id} />
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1 whitespace-nowrap rounded-md px-2 text-[15px] font-medium text-white/85 transition-[color,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-white group-open:text-white decoration-gold decoration-2 underline-offset-[6px] group-has-[[aria-current=page]]:text-gold! group-has-[[aria-current=page]]:underline active:scale-[0.97] motion-reduce:active:scale-100 xl:px-3 [&::-webkit-details-marker]:hidden">
        {label}
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-open:rotate-180 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="m4 6 4 4 4-4" />
        </svg>
      </summary>
      <ul className="menu-pop menu-pop-start absolute start-0 top-full mt-2 max-h-[min(70vh,32rem)] min-w-48 overflow-y-auto rounded-lg border border-line bg-cream p-1.5 shadow-[0_16px_32px_rgb(18_61_50/0.16)]">
        {items.map((item) => (
          <li key={item.href}>
            <NavLink
              href={item.href}
              exact={item.exact}
              className="flex min-h-11 items-center whitespace-nowrap rounded-md px-3 text-[15px] font-medium text-ink hover:bg-brand/5 active:bg-brand/10 aria-[current=page]:bg-brand/8 aria-[current=page]:ring-1 aria-[current=page]:ring-inset aria-[current=page]:ring-gold-700 aria-[current=page]:font-bold aria-[current=page]:text-brand"
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </details>
  )
}

export async function Header() {
  const locale = (await getLocale()) as Locale
  const [t, tFooter, categories, settings] = await Promise.all([
    getTranslations('nav'),
    getTranslations('footer'),
    optional(getCategories(locale), []),
    optional(getSiteSettings(locale), null),
  ])
  const social = socialLinks(settings?.social, ['instagram', 'facebook', 'tiktok'])
  const productItems = [
    { href: '/produits', label: t('allProducts'), exact: true },
    ...categories.filter((c) => c.slug).map((c) => ({ href: `/categories/${c.slug}`, label: c.name })),
  ]

  return (
    // Barre verte, logo blanc. Bureau (lg+) : liens au centre, devis et langue à droite ; en dessous, menu « Menu ».
    <header className="site-header sticky top-0 z-40 border-b border-brand bg-brand">
      <Container className="flex min-h-18 flex-wrap items-center justify-between gap-x-2 gap-y-2 sm:gap-x-4 py-2 lg:h-18 lg:flex-nowrap lg:gap-3 lg:py-0">
        <Link href="/" aria-label={t('home')} className="shrink-0">
          {/* Couleurs forcées (contraste élevé Windows) : fond imposé clair, on garde le logo couleur. */}
          <Logo className="hidden !h-13 forced-colors:block" />
          <Logo variant="white" className="!h-13 forced-colors:hidden" />
        </Link>

        {/* Navigation bureau : Accueil, Produits, Recettes, La société, Contact, Professionnels. */}
        <nav aria-label={t('mainNav')} className="hidden lg:block">
          <ul className="flex items-center xl:gap-1">
            <li>
              <BarDropdown id="home-menu" label={t('home')} items={HOME_VARIANTS.map((item) => ({ href: item.href, label: t(item.key) }))} />
            </li>
            <li>
              <BarDropdown id="products-menu" label={t('products')} items={productItems} />
            </li>
            {BAR_LINKS.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href} className={BAR_LINK}>
                  {t(item.key)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-wrap items-center justify-end gap-2 lg:flex-nowrap">
          {/* Demande de devis : bouton contour doré, rempli au survol. */}
          <Link
            href={QUOTE_HREF}
            className="btn hidden h-11 items-center whitespace-nowrap rounded-md border border-gold px-4 text-[15px] font-semibold text-gold hover:bg-gold hover:text-brand active:bg-gold active:text-brand sm:inline-flex xl:px-5"
          >
            {t('quote')}
          </Link>
          <LocaleSwitcher />

          {/* Menu mobile et tablette sans JavaScript : <details> natif, panneau sous l'en-tête */}
          <details id="mobile-menu" className="group lg:hidden">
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
              className="menu-pop absolute inset-x-0 top-full h-[calc(100svh-100%)] overflow-y-auto overscroll-contain border-b border-line bg-cream pb-6 pt-2 shadow-[0_16px_32px_rgb(18_61_50/0.12)]"
            >
              <ul className="page-container divide-y divide-line">
                {[...HOME_VARIANTS, ...NAV_ITEMS.filter((item) => item.key !== 'home')].map((item) => (
                  <li key={item.href}>
                    <NavLink href={item.href} exact={item.key === 'products'} className={MOBILE_ROW}>
                      {t(item.key)}
                    </NavLink>
                    {/* Sous Produits : « Tous les produits » est la ligne elle-même, puis les catégories en retrait. */}
                    {item.key === 'products' && productItems.length > 1 ? (
                      <ul className="pb-2">
                        {productItems.slice(1).map((sub) => (
                          <li key={sub.href}>
                            <NavLink href={sub.href} className={`${MOBILE_SUBROW} ps-6`}>
                              {sub.label}
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ul>
              <div className="page-container mt-(--space-title-text)">
                <Link
                  href={QUOTE_HREF}
                  className="btn flex min-h-12 items-center justify-center rounded-md bg-brand py-2 text-center text-base font-bold text-white hover:bg-brand-700"
                >
                  {t('quote')}
                </Link>
                {social.length > 0 ? (
                  <div className="mt-4 flex items-center gap-3">
                    <p id="menu-follow" className="text-[13px] font-medium text-ink rtl:text-sm">{t('followUs')}</p>
                    <span aria-hidden="true" className="h-px w-6 bg-gold-700" />
                    <SocialIconLinks links={social} newTab={tFooter('newTab')} tone="onLight" labelledBy="menu-follow" />
                  </div>
                ) : null}
              </div>
            </nav>
          </details>
        </div>
      </Container>
    </header>
  )
}
