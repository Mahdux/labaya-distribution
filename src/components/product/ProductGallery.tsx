'use client'

import Image from 'next/image'
import { useState } from 'react'

export type GalleryImage = { src: string; thumb: string; alt: string }

/**
 * Galerie de la fiche produit : une grande image et, s'il y en a plusieurs, des miniatures.
 * Le changement d'image est instantané (action répétée, aucune animation à attendre).
 */
export function ProductGallery({ images, thumbLabel }: { images: GalleryImage[]; thumbLabel: string }) {
  const [active, setActive] = useState(0)
  const current = images[active]

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-cream">
        {current ? (
          <Image
            key={current.src}
            src={current.src}
            alt={current.alt}
            fill
            priority={active === 0}
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        ) : null}
      </div>

      {images.length > 1 ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {images.map((img, i) => (
            <li key={img.src}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-pressed={i === active}
                aria-label={`${thumbLabel} ${i + 1}`}
                className={`btn relative block size-16 overflow-hidden rounded bg-cream outline-offset-2 ${
                  i === active ? 'ring-2 ring-brand ring-offset-2' : 'opacity-80 hover:opacity-100'
                }`}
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
