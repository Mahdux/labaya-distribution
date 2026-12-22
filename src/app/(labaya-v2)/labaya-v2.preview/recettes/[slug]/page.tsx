import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { recipeHref } from '@/v2/adresses'
import { getCatalogue } from '@/v2/lire'
import { RecipePage } from '../../../_ui/recettes/RecipePage'
import { meta } from '../../../_ui/shared/seo'

// Page en cache, refaite dès qu'un contenu est enregistré dans le back-office, au plus tard toutes les heures.
export const revalidate = 3600
type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getCatalogue()).recettes.map((r) => ({ slug: r.slug }))
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const recipe = (await getCatalogue()).recettes.find((r) => r.slug === slug)
  if (!recipe) return {}
  const title = `${recipe.title} · Recette LaBaya`
  // Google coupe vers 160 caractères : on s'arrête à un ingrédient entier.
  let description = `${recipe.title} : ${recipe.time}, ${recipe.portions}. Ingrédients : ${recipe.ingredients[0]}`
  const reste = recipe.ingredients.slice(1)
  while (reste.length && `${description}, ${reste[0]}`.length < 158) description += `, ${reste.shift()}`
  description = recipe.description ?? description + (reste.length ? '…' : '.')
  return meta({
    href: recipeHref(recipe),
    title,
    description,
    image: { url: recipe.image.src, width: recipe.image.width, height: recipe.image.height, alt: recipe.title },
    type: 'article',
  })
}
export default async function Page({ params }: Props) {
  const { slug } = await params
  const catalogue = await getCatalogue()
  const recipe = catalogue.recettes.find((r) => r.slug === slug)
  if (!recipe) notFound()
  return <RecipePage recipe={recipe} catalogue={catalogue} />
}
