import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RecipePage } from '../../../_ui/recettes/RecipePage'
import { meta } from '../../../_ui/shared/seo'
import { recipeBySlug, recipeHref, recipes } from '../../../_ui/recettes/recipes'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return recipes.map((r) => ({ slug: r.slug }))
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const recipe = recipeBySlug((await params).slug)
  if (!recipe) return {}
  const title = `${recipe.title} · Recette LaBaya`
  // Google coupe vers 160 caractères : on s'arrête à un ingrédient entier.
  let description = `${recipe.title} : ${recipe.time}, ${recipe.portions}. Ingrédients : ${recipe.ingredients[0]}`
  const reste = recipe.ingredients.slice(1)
  while (reste.length && `${description}, ${reste[0]}`.length < 158) description += `, ${reste.shift()}`
  description += reste.length ? '…' : '.'
  return meta({
    href: recipeHref(recipe),
    title,
    description,
    image: { url: recipe.image, width: 950, height: 713, alt: recipe.title },
    type: 'article',
  })
}
export default async function Page({ params }: Props) {
  const recipe = recipeBySlug((await params).slug)
  if (!recipe) notFound()
  return <RecipePage recipe={recipe} />
}
