import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { absoluteUrl } from '@/lib/media'
import { RecipePage } from '../../../_ui/recettes/RecipePage'
import { recipeBySlug, recipeHref, recipes } from '../../../_ui/recettes/recipes'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return recipes.map((r) => ({ slug: r.slug }))
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const recipe = recipeBySlug((await params).slug)
  if (!recipe) return {}
  const title = `${recipe.title} · Recette LaBaya`
  const description = `${recipe.title} : ${recipe.time}, ${recipe.portions}. Ingrédients : ${recipe.ingredients.join(', ')}.`
  return {
    title,
    description,
    alternates: { canonical: absoluteUrl(recipeHref(recipe)) },
    openGraph: {
      type: 'article',
      locale: 'fr_TN',
      title,
      description,
      url: absoluteUrl(recipeHref(recipe)),
      images: [{ url: absoluteUrl(recipe.image)! }],
    },
  }
}
export default async function Page({ params }: Props) {
  const recipe = recipeBySlug((await params).slug)
  if (!recipe) notFound()
  return <RecipePage recipe={recipe} />
}
