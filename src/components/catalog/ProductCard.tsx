import Image from 'next/image'

import { Link } from '@/i18n/navigation'
import { asMedia, mediaUrl } from '@/lib/media'
import type { Product } from '@/payload-types'

export function ProductCard({ product }: { product: Product }) {
  const src = mediaUrl(product.image, 'card')
  const media = asMedia(product.image)

  return (
    <article className="group overflow-hidden rounded-lg border border-black/5 bg-white">
      <Link href={`/produits/${product.slug}`} className="block">
        <div className="relative aspect-[4/3] bg-cream">
          {src ? (
            <Image
              src={src}
              alt={media?.alt ?? product.name}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover"
            />
          ) : null}
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-brand group-hover:underline">{product.name}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-ink/70">{product.shortDescription}</p>
        </div>
      </Link>
    </article>
  )
}
