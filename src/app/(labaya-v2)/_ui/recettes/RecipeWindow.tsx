import type { RecipeSample } from './recipes'
export function RecipeWindow({ recipe }: { recipe: RecipeSample }) {
  return (
    <dialog
      id={recipe.id}
      aria-labelledby={recipe.id + '-title'}
      className="recipe-window"
    >
      <button
        type="button"
        className="dismiss"
        data-close
        aria-label="Fermer la recette"
      >
        <svg className="ico" aria-hidden="true" viewBox="0 0 24 24">
          <path d="M5 5l14 14M5 19 19 5" />
        </svg>
      </button>
      <div className="recipe-scroll">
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
      </div>
    </dialog>
  )
}
