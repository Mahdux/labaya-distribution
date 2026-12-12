'use client'

import type { ReactNode } from 'react'

import { Link, usePathname } from '@/i18n/navigation'

/** Lien de navigation qui sait s'il désigne la page courante (aria-current). */
export function NavLink({ href, className, children, exact = false }: { href: string; className: string; children: ReactNode; /** Page exacte seulement (ex. « Tous les produits » dans le menu Produits). */ exact?: boolean }) {
  const pathname = usePathname()
  // Les pages catégories font partie de la rubrique « Produits ».
  const current =
    href === '/' || exact
      ? pathname === href
      : pathname === href ||
        pathname.startsWith(`${href}/`) ||
        (href === '/produits' && pathname.startsWith('/categories/'))
  return (
    <Link href={href} aria-current={current ? 'page' : undefined} className={className}>
      {children}
    </Link>
  )
}
