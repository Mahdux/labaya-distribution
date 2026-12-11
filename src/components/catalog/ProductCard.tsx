import Image from 'next/image'
import { useTranslations } from 'next-intl'

import { Link } from '@/i18n/navigation'
import { asMedia, mediaUrl } from '@/lib/media'
import type { Product } from '@/payload-types'

/** « 10 kg » : le nombre ne se sépare jamais de son unité en fin de ligne. */
const keepUnits = (value: string) => value.replace(/(\d) (?=\S)/g, '$1 ')

/**
 * Carte produit : photo, nom, phrase courte, conditionnements (le produit d'abord).
 * Le lien porte seulement le nom (annonce courte) et s'étend sur toute la carte.
 * `details` (page Nos produits) ajoute l'origine, la conservation et la durée, quand elles sont renseignées.
 */
export function ProductCard({
  product,
  headingLevel = 3,
  details = false,
}: {
  product: Product
  headingLevel?: 2 | 3
  details?: boolean
}) {
  const t = useTranslations('products')
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const src = mediaUrl(product.image, 'card')
  const media = asMedia(product.image)
  const packaging = [...new Set((product.packaging ?? []).map((p) => p.label).filter(Boolean))]
  const specs = details
    ? ([
        [t('origin'), product.origin],
        [t('storage'), product.storage],
        [t('shelfLifeShort'), product.shelfLife],
      ].filter(([, value]) => value) as [string, string][])
    : []

  return (
    <article className="product-card relative flex h-full flex-col rounded-lg bg-white forced-colors:outline forced-colors:outline-1 forced-colors:outline-[CanvasText]">
        <div className="relative aspect-[4/3] overflow-hidden rounded-t-lg bg-sand">
          {src ? (
            <Image
              src={src}
              alt={media?.alt ?? ''}
              fill
              sizes="(min-width: 1152px) 352px, (min-width: 1024px) 31vw, 50vw"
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
        <div className="flex flex-1 flex-col p-3 sm:p-5">
          {/* Téléphone (cartes étroites) seulement : un nom long se coupe à la syllabe, avec tiret, plutôt qu'au hasard. */}
          <Heading className="type-card-title text-brand hyphens-auto [hyphenate-limit-chars:10_4_4] sm:hyphens-manual">
            <Link
              href={`/produits/${product.slug}`}
              className="product-card-link underline-offset-4 after:absolute after:inset-0 after:rounded-lg after:content-['']"
            >
              {product.name}
            </Link>
          </Heading>
          {product.shortDescription ? (
            <p className="type-small mt-(--space-sub-text) line-clamp-2 hidden text-muted sm:block">{product.shortDescription}</p>
          ) : null}
          {specs.length > 0 || packaging.length > 0 ? (
            <div className="mt-auto pt-3 sm:pt-4">
              {specs.length > 0 ? (
                // Libellé et valeur sur une ligne ; la valeur passe dessous quand la carte est étroite.
                <dl className="type-small mt-1.5 space-y-1 border-t border-line pt-3 sm:mt-0">
                  {specs.map(([label, value]) => (
                    <div key={label} className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <dt className="text-muted">{label}</dt>
                      <dd className="font-semibold text-ink">
                        <bdi>{keepUnits(value)}</bdi>
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {packaging.length > 0 ? (
                <ul aria-label={t('packaging')} className={`flex flex-wrap gap-1 sm:gap-1.5 ${specs.length > 0 ? 'pt-3' : ''}`}>
                  {packaging.map((label) => (
                    <li key={label} className="rounded-sm bg-sand forced-colors:border forced-colors:border-[CanvasText] px-1.5 py-0.5 text-[0.8125rem] font-medium text-ink sm:px-2 sm:text-sm">
                      <bdi>{keepUnits(label)}</bdi>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
        </div>
    </article>
  )
}
