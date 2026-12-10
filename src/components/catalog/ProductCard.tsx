import Image from 'next/image'

import { Link } from '@/i18n/navigation'
import { asMedia, mediaUrl } from '@/lib/media'
import type { Product } from '@/payload-types'

/** « 10 kg » : le nombre ne se sépare jamais de son unité en fin de ligne. */
const keepUnits = (value: string) => value.replace(/(\d) (?=\S)/g, '$1 ')

/**
 * Carte produit : photo, nom, phrase courte, conditionnements (le produit d'abord).
 * Toute la carte est un seul lien vers la fiche.
 */
export function ProductCard({ product }: { product: Product }) {
  const src = mediaUrl(product.image, 'card')
  const media = asMedia(product.image)
  const packaging = [...new Set((product.packaging ?? []).map((p) => p.label).filter(Boolean))]

  return (
    <article className="product-card group h-full rounded-lg bg-white shadow-card">
      <Link href={`/produits/${product.slug}`} className="flex h-full flex-col rounded-lg">
        <div className="relative aspect-[4/3] overflow-hidden rounded-t-lg bg-sand">
          {src ? (
            <Image
              src={src}
              alt={media?.alt ?? ''}
              fill
              sizes="(min-width: 1152px) 352px, (min-width: 1024px) 31vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover"
            />
          ) : (
            // Pas encore de photo : emplacement neutre, aucune image inventée.
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="absolute inset-0 m-auto size-10 text-control/50"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2v20M4.5 6.5l15 11M19.5 6.5l-15 11M9 4l3 2.5L15 4M9 20l3-2.5 3 2.5" />
            </svg>
          )}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <h3 className="text-lg font-semibold leading-snug text-brand underline-offset-4 group-hover:underline">
            {product.name}
          </h3>
          {product.shortDescription ? (
            <p className="mt-1.5 line-clamp-2 text-[15px] text-muted">{product.shortDescription}</p>
          ) : null}
          {packaging.length > 0 ? (
            <ul className="mt-auto flex flex-wrap gap-1.5 pt-4">
              {packaging.map((label) => (
                <li key={label} className="rounded-sm bg-sand px-2 py-0.5 text-sm font-medium text-ink">
                  <bdi>{keepUnits(label)}</bdi>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </Link>
    </article>
  )
}
