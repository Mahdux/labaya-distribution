import type { ReactNode } from 'react'

/** Conteneur commun du site : largeur et marges latérales dans globals.css (.page-container). */
export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`page-container ${className}`}>{children}</div>
}
