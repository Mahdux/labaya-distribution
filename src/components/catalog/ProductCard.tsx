import Image from 'next/image'
import { useTranslations } from 'next-intl'

import { Link } from '@/i18n/navigation'
import { productSizes } from '@/lib/catalog'
import { asMedia, mediaUrl } from '@/lib/media'
import type { Product } from '@/payload-types'

/** « 10 kg » : le nombre ne se sépare jamais de son unité en fin de ligne. */
const keepUnits = (value: string) => value.replace(/(\d) (?=\S)/g, '$1 ')

/** Capsules visibles sur la carte ; au-delà, une capsule « +2 ». */
const MAX_SIZES = 2

/**
 * Carte produit au style des cartes « gammes » de l'accueil : photo encadrée, nom, deux lignes de
 * description, bouton « Consulter », deux formats de sachet séparés par un filet doré.
 * Le lien porte seulement le nom (annonce courte) et s'étend sur toute la carte ; le bouton
 * « Consulter » (en bas à gauche, à droite en arabe) montre où mener, il n'est pas un second lien.
 */
export function ProductCard({
  product,
  headingLevel = 3,
  photo = 'card',
}: {
  product: Product
  headingLevel?: 2 | 3
  /** « home » : photo choisie pour l'accueil, sinon photo de la carte. */
  photo?: 'card' | 'home'
}) {
  const t = useTranslations('products')
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const chosen = photo === 'home' && asMedia(product.homeImage) ? product.homeImage : product.image
  const src = mediaUrl(chosen, 'card')
  const media = asMedia(chosen)
  const sizes = productSizes(product)
  const brand = product.brand && typeof product.brand === 'object' ? product.brand : null
  const shown = sizes.slice(0, MAX_SIZES)
  const more = sizes.length - shown.length

  return (
    <article className="product-card relative flex h-full flex-col rounded-[1.375rem] p-4 forced-colors:outline forced-colors:outline-1 forced-colors:outline-[CanvasText]">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-sand">
        {src ? (
          <Image
            src={src}
            alt={media?.alt ?? ''}
            fill
            sizes="(min-width: 1280px) 300px, (min-width: 1024px) 31vw, (min-width: 640px) 50vw, 100vw"
            className="product-card-img object-cover"
          />
        ) : (
          // Pas encore de photo : emplacement neutre, aucune image inventée.
          <svg aria-hidden="true" viewBox="0 0 24 24" className="absolute inset-0 m-auto size-10 text-control/50" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2v20M4.5 6.5l15 11M19.5 6.5l-15 11M9 4l3 2.5L15 4M9 20l3-2.5 3 2.5" />
          </svg>
        )}
      </div>
      <div className="@container flex flex-1 flex-col pt-4">
        {brand ? (
          // Marque au-dessus du nom : petite, dorée, comme sur l'emballage.
          <p className="mb-1 text-[0.8125rem] font-semibold text-gold-700">
            <span className="sr-only">{t('brand')} </span>
            <bdi>{brand.name}</bdi>
          </p>
        ) : null}
        <Heading className="type-card-title text-brand">
          <Link
            href={`/produits/${product.slug}`}
            className="product-card-link after:absolute after:inset-0 after:rounded-[1.375rem] after:content-['']"
          >
            {product.name}
          </Link>
        </Heading>
        {product.shortDescription ? (
          <p className="type-small mt-(--space-sub-text) line-clamp-2 text-[#40544c]">{product.shortDescription}</p>
        ) : null}
        {/* Bouton « Consulter » au début de la ligne, tailles (sachets) à la fin. */}
        {/* Carte étroite : formats au-dessus du bouton, pour toutes les cartes de la ligne à la fois. */}
        <div className="mt-auto flex flex-col-reverse items-start gap-3 pt-4 @[17rem]:flex-row @[17rem]:items-center @[17rem]:justify-between">
          <span aria-hidden="true" className="product-card-go">
            {t('view')}
            <span className="product-card-go-icon">
              <svg viewBox="0 0 24 24" className="size-[1.125rem] rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 17 17 7M8 7h9v9" />
              </svg>
            </span>
          </span>
          {shown.length > 0 ? (
            <ul aria-label={t('sizes')} className="product-card-sizes flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
              {shown.map((size) => (
                <li key={size} className="inline-flex items-center gap-1 text-sm font-bold text-ink">
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0 text-control" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 3.5l1.5 1.5L9 3.5l1.5 1.5L12 3.5l1.5 1.5L15 3.5l1.5 1.5L18 3.5M6 6.5h12M6 6.5c-.6 4.5-.6 9 0 12.7a1.5 1.5 0 0 0 1.5 1.3h9a1.5 1.5 0 0 0 1.5-1.3c.6-3.7.6-8.2 0-12.7M9.5 13.5h5" />
                  </svg>
                  <bdi>{keepUnits(size)}</bdi>
                </li>
              ))}
              {more > 0 ? (
                <li className="text-sm font-bold text-muted">
                  <span aria-hidden="true" dir="ltr">+{more}</span>
                  <span className="sr-only">{t('moreSizes', { count: more })}</span>
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>
      </div>
    </article>
  )
}
