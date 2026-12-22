import { recipeHref } from '@/v2/adresses'
import type { Recette } from '@/v2/catalogue'
import { Icone } from '../shared/Icone'
import { Image } from '../shared/Image'
import { contexte } from '../shared/langue'

export async function RecipeCard({ recipe }: { recipe: Recette }) {
  const { langue } = await contexte()
  return (
    <a className="dish-card" href={recipeHref(recipe, langue)} data-cat={recipe.category}>
      <span className="dish-photo">
        <Image photo={recipe.image} alt="" sizes="(max-width: 760px) 90vw, 30vw" />
      </span>
      <span className="dish-meta">
        <span>
          <Icone id="clock" />
          {recipe.time}
        </span>
        <span>
          <Icone id="people" />
          {recipe.portions}
        </span>
      </span>
      <span className="dish-name">{recipe.title}</span>
      <Icone id="go" />
    </a>
  )
}

/** Titre d'une recette : la fin choisie dans le back-office passe en italique. */
export const TitreRecette = ({ r }: { r: Recette }) =>
  r.accent ? (
    <>
      {r.title.slice(0, -r.accent.length)}
      <em>{r.accent}</em>
    </>
  ) : (
    r.title
  )
