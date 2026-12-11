import Image from 'next/image'
import { getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'
import { asMedia, mediaUrl } from '@/lib/media'
import type { Recipe } from '@/payload-types'

export async function RecipeCard({ recipe }: { recipe: Recipe }) {
  const t = await getTranslations('recipes')
  const src = mediaUrl(recipe.image, 'card')
  const media = asMedia(recipe.image)
  const total = (recipe.prepTime ?? 0) + (recipe.cookTime ?? 0)

  return (
    <article className="group overflow-hidden rounded-lg border border-black/5 bg-white">
      <Link href={`/recettes/${recipe.slug}`} className="block">
        <div className="relative aspect-[4/3] bg-cream">
          {src ? (
            <Image
              src={src}
              alt={media?.alt ?? recipe.title}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover"
            />
          ) : null}
        </div>
        <div className="p-4">
          <h3 className="type-card-title text-brand transition-colors duration-150 group-hover:text-gold-700">{recipe.title}</h3>
          <p className="type-small mt-(--space-sub-text) text-ink/70">
            {/* Temps absent : on n'affiche pas « 0 min ». */}
            {total > 0 ? `${t('minutes', { count: total })} · ` : null}
            {t('servings', { count: recipe.servings })}
          </p>
        </div>
      </Link>
    </article>
  )
}
