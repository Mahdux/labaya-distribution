import type { ReactNode } from 'react'

/**
 * Grille de cartes. `products` : deux colonnes dès le téléphone pour parcourir la gamme
 * (cartes compactes), trois sur grand écran. Par défaut (recettes) : une colonne sur téléphone.
 */
export function CardGrid({ children, variant = 'default' }: { children: ReactNode; variant?: 'default' | 'products' }) {
  const cols = variant === 'products' ? 'grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3' : 'gap-6 sm:grid-cols-2 lg:grid-cols-3'
  return <div className={`grid ${cols}`}>{children}</div>
}
