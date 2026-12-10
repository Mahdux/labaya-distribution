import type { ReactNode } from 'react'

/**
 * Grille de cartes. `products` : deux colonnes dès le téléphone pour parcourir la gamme
 * (cartes compactes), trois sur grand écran. Texte très agrandi sur téléphone : une seule colonne
 * (chaque colonne fait au moins 8rem et au moins la moitié de la largeur, donc jamais plus de deux). Par défaut (recettes) : une colonne sur téléphone.
 */
export function CardGrid({ children, variant = 'default' }: { children: ReactNode; variant?: 'default' | 'products' }) {
  const cols = variant === 'products' ? 'grid-cols-[repeat(auto-fill,minmax(max(min(100%,8rem),calc((100%-0.75rem)/2)),1fr))] gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3' : 'gap-6 sm:grid-cols-2 lg:grid-cols-3'
  return <div className={`grid ${cols}`}>{children}</div>
}
