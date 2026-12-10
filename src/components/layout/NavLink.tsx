'use client'

import type { ReactNode } from 'react'

import { Link, usePathname } from '@/i18n/navigation'

/** Lien de navigation qui sait s'il désigne la page courante (aria-current). */
export function NavLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  const pathname = usePathname()
  // Les pages catégories font partie de la rubrique « Produits ».
  const current =
    href === '/'
      ? pathname === '/'
      : pathname === href ||
        pathname.startsWith(`${href}/`) ||
        (href === '/produits' && pathname.startsWith('/categories/'))
  return (
    <Link href={href} aria-current={current ? 'page' : undefined} className={className}>
      {children}
    </Link>
  )
}
