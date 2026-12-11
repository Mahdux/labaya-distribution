import type { ReactNode } from 'react'

/**
 * Grille de cartes : une carte par ligne sur téléphone (description, tailles et flèche ont la place),
 * deux sur tablette, trois puis quatre sur grand écran. `products` resserre un peu l'écart sur téléphone.
 */
export function CardGrid({ children, variant = 'default' }: { children: ReactNode; variant?: 'default' | 'products' }) {
  const cols = variant === 'products' ? 'gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4' : 'gap-6 sm:grid-cols-2 lg:grid-cols-3'
  return <div className={`grid ${cols}`}>{children}</div>
}
