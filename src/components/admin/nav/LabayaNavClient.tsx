'use client'

import { Link, NavToggler, useNav } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'

import { ACCUEIL } from '@/v2/adresses'

import { initials as toInitials, nf } from '../format'
import { NavIcon } from './icons'
import type { NavItem, NavSection } from './LabayaNav'

type Props = {
  sections: NavSection[]
  account: NavItem[]
  user: { name: string; role: string }
  accountHref: string
  logoutHref: string
}

export function LabayaNavClient({ sections, account, user, accountHref, logoutHref }: Props) {
  const pathname = usePathname()
  const { hydrated, navOpen, navRef, shouldAnimate } = useNav()

  const isActive = (item: NavItem) =>
    item.exact
      ? pathname === item.href || pathname === `${item.href}/`
      : pathname === item.href || pathname.startsWith(`${item.href}/`)

  const initials = toInitials(user.name)

  // Mêmes classes que le menu Payload (`nav`, `nav__scroll`) : position, ouverture et animation inchangées.
  const className = ['nav', 'lnav', navOpen && 'nav--nav-open', shouldAnimate && 'nav--nav-animate', hydrated && 'nav--nav-hydrated']
    .filter(Boolean)
    .join(' ')

  return (
    <aside className={className} inert={!navOpen ? true : undefined}>
      <div className="nav__scroll lnav__scroll" ref={navRef}>
        <div className="lnav__head">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="lnav__logo" src="/brand/labaya-logo-blanc.svg" alt="Labaya Distribution" />
          <NavToggler className="lnav__collapse">
            <NavIcon name="collapse" />
            <span className="lnav__sr">Fermer le menu</span>
          </NavToggler>
        </div>

        <nav className="lnav__body" aria-label="Menu principal">
          {sections.map((section) => (
            <Section key={section.title} section={section} isActive={isActive} />
          ))}
        </nav>

        <div className="lnav__foot">
          {account.length > 0 ? (
            <Section section={{ title: 'Compte', items: account }} isActive={isActive} />
          ) : null}
          <a className="lnav__link" href={ACCUEIL} target="_blank" rel="noopener noreferrer">
            <NavIcon name="site" />
            <span className="lnav__label">Voir le site</span>
          </a>
          <div className="lnav__user">
            <Link className="lnav__user-main" href={accountHref} prefetch={false}>
              <span className="lnav__avatar" aria-hidden="true">
                {initials}
              </span>
              <span className="lnav__user-text">
                <strong>{user.name}</strong>
                <small>{user.role}</small>
              </span>
            </Link>
            <Link className="lnav__logout" href={logoutHref} prefetch={false} title="Se déconnecter">
              <NavIcon name="logout" />
              <span className="lnav__sr">Se déconnecter</span>
            </Link>
          </div>
        </div>
      </div>
    </aside>
  )
}

function Section({ section, isActive }: { section: NavSection; isActive: (item: NavItem) => boolean }) {
  return (
    <div className="lnav__section">
      <p className="lnav__title">{section.title}</p>
      <ul className="lnav__list">
        {section.items.map((item) => {
          const active = isActive(item)
          return (
            <li key={item.href}>
              <Link
                className={`lnav__link${active ? ' lnav__link--active' : ''}`}
                href={item.href}
                prefetch={false}
                aria-current={active ? 'page' : undefined}
              >
                <NavIcon name={item.icon} />
                <span className="lnav__label">{item.label}</span>
                {item.badge ? (
                  <span className="lnav__badge" aria-label={item.badge > 1 ? `${nf(item.badge)} nouvelles` : '1 nouvelle'}>
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                ) : null}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
