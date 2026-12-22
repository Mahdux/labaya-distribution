import type { Metadata } from 'next'
import Image from 'next/image'
import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { CardGrid } from '@/components/catalog/CardGrid'
import { ProductCard } from '@/components/catalog/ProductCard'
import { Container } from '@/components/ui/Container'
import { resolveLocale, type LocaleSlugParams } from '@/i18n/server'
import { getRecipeBySlug } from '@/lib/data'
import { absoluteUrl, asMedia, mediaUrl } from '@/lib/media'
import { isoDuration, jsonLd, pageMetadata } from '@/lib/seo'
import type { Product } from '@/payload-types'

export const revalidate = 3600

// Aucune page générée au build (pas de base pendant le build Docker) : chaque page est
// rendue à sa première visite puis mise en cache (ISR), et rafraîchie par les hooks Payload.
export function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: LocaleSlugParams): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const { slug } = await params
  const recipe = await getRecipeBySlug(slug, locale)
  if (!recipe) return {}
  return pageMetadata({
    locale,
    path: `/recettes/${slug}`,
    title: recipe.meta?.title || recipe.title,
    description: recipe.meta?.description || recipe.intro || undefined,
    image: mediaUrl(recipe.meta?.image, 'hero') ?? mediaUrl(recipe.image, 'hero'),
  })
}

export default async function RecipePage({ params }: LocaleSlugParams) {
  const locale = await resolveLocale(params)
  const { slug } = await params
  const recipe = await getRecipeBySlug(slug, locale)
  if (!recipe) notFound()

  const t = await getTranslations('recipes')
  const heroSrc = mediaUrl(recipe.image, 'hero')
  const image = asMedia(recipe.image)
  const products = (recipe.relatedProducts ?? []).filter(
    (p): p is Product => typeof p === 'object' && p?._status === 'published',
  )
  const ingredientLine = (i: { quantity?: string | null; item: string }) =>
    [i.quantity, i.item].filter(Boolean).join(' ')

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@context': 'https://schema.org',
          '@type': 'Recipe',
          name: recipe.title,
          description: recipe.intro,
          image: absoluteUrl(mediaUrl(recipe.image, 'hero')),
          prepTime: isoDuration(recipe.prepTime),
          cookTime: isoDuration(recipe.cookTime),
          totalTime: isoDuration((recipe.prepTime ?? 0) + (recipe.cookTime ?? 0)),
          recipeYield: String(recipe.servings),
          recipeIngredient: recipe.ingredients.map(ingredientLine),
          recipeInstructions: recipe.steps.map((s) => ({ '@type': 'HowToStep', text: s.text })),
          inLanguage: locale,
          author: { '@type': 'Organization', name: 'Labaya Distribution' },
        })}
      />

      <Container className="py-10">
        <h1 className="type-h2 section-title text-brand">{recipe.title}</h1>
        <p className="section-intro">{recipe.intro}</p>

        <ul className="mt-4 flex flex-wrap gap-4 text-sm text-ink/70">
          <li>
            {t('prepTime')} : {t('minutes', { count: recipe.prepTime })}
          </li>
          {recipe.cookTime ? (
            <li>
              {t('cookTime')} : {t('minutes', { count: recipe.cookTime })}
            </li>
          ) : null}
          <li>{t('servings', { count: recipe.servings })}</li>
          {recipe.difficulty ? <li>{t(`difficulty.${recipe.difficulty}`)}</li> : null}
        </ul>

        {heroSrc ? (
          <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-lg bg-cream">
            <Image
              src={heroSrc}
              alt={image?.alt ?? recipe.title}
              fill
              priority
              sizes="(min-width: 1152px) 1152px, 100vw"
              className="object-cover"
            />
          </div>
        ) : null}

        <div className="mt-10 grid gap-10 md:grid-cols-[1fr_2fr]">
          <section aria-labelledby="ingredients">
            <h2 id="ingredients" className="text-xl font-bold text-brand">
              {t('ingredients')}
            </h2>
            <ul className="mt-3 list-disc space-y-1 ps-5">
              {recipe.ingredients.map((i) => (
                <li key={i.id}>{ingredientLine(i)}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="steps">
            <h2 id="steps" className="text-xl font-bold text-brand">
              {t('steps')}
            </h2>
            <ol className="mt-3 list-decimal space-y-3 ps-5">
              {recipe.steps.map((s) => (
                <li key={s.id} className="whitespace-pre-line">
                  {s.text}
                </li>
              ))}
            </ol>
          </section>
        </div>
      </Container>

      {products.length > 0 ? (
        <Container className="pb-10">
          <h2 className="type-h2 section-title mb-(--space-head) text-brand">{t('products')}</h2>
          <CardGrid>
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </CardGrid>
        </Container>
      ) : null}
    </article>
  )
}
