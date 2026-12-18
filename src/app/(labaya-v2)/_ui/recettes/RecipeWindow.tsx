import { Sheet } from '../shared/Sheet'
import type { RecipeSample } from './recipes'
export function RecipeWindow({ recipe }: { recipe: RecipeSample }) {
  return (
    <Sheet
      id={recipe.id}
      labelledBy={recipe.id + '-title'}
      className="recipe-window"
      closeLabel="Fermer la recette"
      width={920}
    >
        <div className="recipe-layout">
          <div className="recipe-head">
            <h2 id={recipe.id + '-title'}>
              {recipe.id === 'recipe-brocolis' ? (
                <>
                  Brocolis poêlés <em>au citron et aux amandes</em>
                </>
              ) : (
                recipe.title
              )}
            </h2>
            <span className="dish-meta">
              <span>
                <svg className="ico" aria-hidden="true">
                  <use href="#clock" />
                </svg>
                {recipe.time}
              </span>
              <span>
                <svg className="ico" aria-hidden="true">
                  <use href="#people" />
                </svg>
                {recipe.portions}
              </span>
            </span>
          </div>
          <img src={recipe.image} alt="" loading="lazy" />
          <div className="shopping">
            <h3>Ingrédients</h3>
            <ul>
              {recipe.ingredients.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <div className="method">
            <h3>Préparation</h3>
            <ol>
              {recipe.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <a href={recipe.link}>
              {recipe.label}
              <svg className="ico" aria-hidden="true">
                <use href="#go" />
              </svg>
            </a>
          </div>
        </div>
    </Sheet>
  )
}
