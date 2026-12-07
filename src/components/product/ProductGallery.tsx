'use client'

import Image from 'next/image'
import { useState } from 'react'

export type GalleryImage = { src: string; thumb: string; alt: string; label: string }

/**
 * Galerie de la fiche produit : une grande image et, s'il y en a plusieurs, des miniatures.
 * Toutes les grandes images sont chargées et empilées : le changement est instantané
 * (action répétée, aucune animation) et sans cadre vide pendant le chargement.
 */
export function ProductGallery({ images }: { images: GalleryImage[] }) {
  const [active, setActive] = useState(0)

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-cream">
        {images.map((img, i) => (
          <Image
            key={img.src}
            src={img.src}
            alt={img.alt}
            fill
            priority={i === 0}
            loading={i === 0 ? undefined : 'eager'}
            sizes="(min-width: 768px) 50vw, 100vw"
            aria-hidden={i !== active}
            className={`object-cover ${i === active ? '' : 'invisible'}`}
          />
        ))}
      </div>

      {images.length > 1 ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {images.map((img, i) => (
            <li key={img.src}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-pressed={i === active}
                aria-label={img.label}
                className="btn relative block size-16 overflow-hidden rounded bg-cream focus-visible:outline-offset-4 aria-pressed:ring-2 aria-pressed:ring-brand aria-pressed:ring-offset-2 forced-colors:aria-pressed:outline forced-colors:aria-pressed:outline-2 forced-colors:aria-pressed:outline-offset-2 forced-colors:aria-pressed:outline-[Highlight]"
              >
                <Image src={img.thumb} alt="" fill sizes="64px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
