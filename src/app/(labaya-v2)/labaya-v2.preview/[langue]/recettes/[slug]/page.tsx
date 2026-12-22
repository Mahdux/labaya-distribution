import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { remplacer } from '@/v2/langue'
import { getCatalogue } from '@/v2/lire'
import { RecipePage } from '../../../../_ui/recettes/RecipePage'
import { contexte } from '../../../../_ui/shared/langue'
import { meta } from '../../../../_ui/shared/seo'

// Page en cache, refaite dès qu'un contenu est enregistré dans le back-office, au plus tard toutes les heures.
export const revalidate = 3600
type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getCatalogue('fr')).recettes.map((r) => ({ slug: r.slug }))
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const { langue, ui } = await contexte()
  const recipe = (await getCatalogue(langue)).recettes.find((r) => r.slug === slug)
  if (!recipe) return {}
  const titre = recipe.title
  const title = remplacer(ui.seo.recette, { titre })
  // Google coupe vers 160 caractères : on s'arrête à un ingrédient entier.
  const { virgule } = ui.seo
  let description = remplacer(ui.seo.recetteTexte, {
    titre,
    temps: recipe.time,
    portions: recipe.portions,
    ingredient: recipe.ingredients[0],
  })
  const reste = recipe.ingredients.slice(1)
  while (reste.length && `${description}${virgule}${reste[0]}`.length < 158) description += virgule + reste.shift()
  description = recipe.description ?? description + (reste.length ? '…' : '.')
  return meta({
    chemin: `/recettes/${slug}`,
    title,
    description,
    image: { url: recipe.image.src, width: recipe.image.width, height: recipe.image.height, alt: recipe.title },
    type: 'article',
  })
}
export default async function Page({ params }: Props) {
  const { slug } = await params
  const catalogue = await getCatalogue((await contexte()).langue)
  const recipe = catalogue.recettes.find((r) => r.slug === slug)
  if (!recipe) notFound()
  return <RecipePage recipe={recipe} catalogue={catalogue} />
}
