import type { RecipeSample } from './recipes'
export function RecipeCard({ recipe }: { recipe: RecipeSample }) {
  return (
    <button
      type="button"
      className="dish-card"
      data-recipe={recipe.id}
      data-cat={recipe.category}
      aria-haspopup="dialog"
    >
      <span className="dish-photo">
        <img
          src={recipe.image}
          width={950}
          height={712}
          alt=""
          loading="lazy"
        />
      </span>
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
      <span className="dish-name">{recipe.title}</span>
      <svg className="ico" aria-hidden="true">
        <use href="#go" />
      </svg>
    </button>
  )
}

