import Image from 'next/image'

/** Logo Labaya. `variant="white"` pour les fonds verts (pied de page). */
export function Logo({ variant = 'color', className = '' }: { variant?: 'color' | 'white'; className?: string }) {
  return (
    <Image
      src={variant === 'white' ? '/brand/labaya-logo-blanc.svg' : '/brand/labaya-logo.svg'}
      alt="Labaya Distribution"
      width={324}
      height={138}
      priority={variant === 'color'}
      className={`h-12 w-auto ${className}`}
    />
  )
}
