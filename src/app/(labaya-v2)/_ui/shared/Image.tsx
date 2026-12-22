import type { ImgHTMLAttributes } from 'react'
import type { Photo } from '@/v2/champs'

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'width' | 'height'> & {
  photo: Photo
  /** Première image de l'écran : demandée tout de suite. Les autres attendent d'être proches. */
  prioritaire?: boolean
}

/** Photo du site, d'origine ou envoyée dans le back-office. `alt=""` pour une photo décorative. */
export function Image({ photo, sizes, prioritaire = false, alt = photo.alt, ...props }: Props) {
  return (
    <img
      {...(prioritaire ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })}
      {...props}
      src={photo.src}
      {...(photo.srcSet && sizes ? { srcSet: photo.srcSet, sizes } : {})}
      width={photo.width}
      height={photo.height}
      alt={alt}
    />
  )
}

/** `sizes` d'une photo recadrée en hauteur : une photo large doit être chargée plus grande. */
export const taillesRecadrees = (photo: Photo, tailles: ReadonlyArray<[media: string, taille: number, unite: string]>, ratio = 1) => {
  const large = Math.max(1, (photo.width / photo.height) * ratio)
  return tailles.map(([media, n, unite]) => `${media ? `(${media}) ` : ''}${Math.round(n * large)}${unite}`).join(', ')
}
