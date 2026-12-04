'use client'

import { Link, useConfig } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'

/**
 * Lien « Tableau de bord » en tête du menu latéral, avant « Catalogue ».
 * Reprend les classes des liens du menu Payload pour garder le même style.
 */
export function NavDashboard() {
  const pathname = usePathname()
  const {
    config: {
      routes: { admin },
    },
  } = useConfig()

  const href = admin || '/'
  const isActive = pathname === href || pathname === `${href}/`

  const content = (
    <>
      {isActive ? <div className="nav__link-indicator" /> : null}
      <svg className="labaya-nav-home__icon" viewBox="0 0 20 20" aria-hidden="true">
        <rect x="2.5" y="2.5" width="6" height="6" rx="1.5" />
        <rect x="11.5" y="2.5" width="6" height="6" rx="1.5" />
        <rect x="2.5" y="11.5" width="6" height="6" rx="1.5" />
        <rect x="11.5" y="11.5" width="6" height="6" rx="1.5" />
      </svg>
      <span className="nav__link-label">Tableau de bord</span>
    </>
  )

  return (
    <div className="labaya-nav-home">
      {isActive ? (
        <div className="nav__link labaya-nav-home__link" aria-current="page">
          {content}
        </div>
      ) : (
        <Link className="nav__link labaya-nav-home__link" href={href} prefetch={false}>
          {content}
        </Link>
      )}
    </div>
  )
}
