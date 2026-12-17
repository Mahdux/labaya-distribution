/* eslint-disable @next/next/no-html-link-for-pages -- liens classiques voulus : chaque page recharge ses interactions */
import { Frame } from '../shared/Frame'
import { RecipeCard } from './RecipeCard'
import { RecipeWindow } from './RecipeWindow'
import { recipes } from './recipes'
export function Recettes({ preview = false }: { preview?: boolean }) {
  return (
    <Frame active="Recettes" className="company cookbook">
      <main id="contenu">
        <AlaUne />
        <Carnet />
        <Cuisine />
      </main>
      {recipes.map((recipe) => (
        <RecipeWindow key={recipe.id} recipe={recipe} />
      ))}
      {preview && <span hidden data-open-on-load={recipes[0].id} />}
    </Frame>
  )
}
function AlaUne() {
  return (
    <section className="special wrap">
      <div>
        <div className="label">Nos idées recettes</div>
        <h1>
          Brocolis poêlés <em>au citron et aux amandes</em>
        </h1>
        <span className="dish-meta">
          <span>
            <svg className="ico" aria-hidden="true">
              <use href="#clock" />
            </svg>
            20 min
          </span>
          <span>
            <svg className="ico" aria-hidden="true">
              <use href="#people" />
            </svg>
            4 personnes
          </span>
        </span>
        <p>
          Un filet d’huile d’olive, du zeste de citron et des amandes effilées
          pour donner du croquant aux fleurettes dorées à la poêle.
        </p>
        <button
          type="button"
          className="btn"
          data-recipe="recipe-brocolis"
          aria-haspopup="dialog"
        >
          Voir la recette{' '}
          <svg className="ico" aria-hidden="true">
            <use href="#go" />
          </svg>
        </button>
      </div>
      <img
        src="/labaya-v2/assets/brocolis-citron.webp"
        width="1240"
        height="827"
        fetchPriority="high"
        alt="Poêlée de brocolis aux amandes et au citron"
      />
    </section>
  )
}
function Carnet() {
  return (
    <section className="collection">
      <div className="wrap">
        <div className="dish-bar">
          <h2>
            Le carnet <em>de recettes</em>
          </h2>
          <div
            className="dish-filters"
            role="group"
            aria-label="Filtrer par produit"
          >
            <button aria-pressed="true" type="button" data-filter="Toutes">
              Toutes
            </button>
            <button aria-pressed="false" type="button" data-filter="Légumes">
              Légumes
            </button>
            <button aria-pressed="false" type="button" data-filter="Fruits">
              Fruits
            </button>
            <button aria-pressed="false" type="button" data-filter="Frites">
              Frites
            </button>
          </div>
        </div>
        <p className="dish-status" role="status" />
        <div className="dishes">
          {recipes.slice(1).map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      </div>
    </section>
  )
}
function Cuisine() {
  return (
    <section className="recipe-kitchen wrap" aria-labelledby="kitchen-title">
      <img
        loading="lazy"
        src="/labaya-v2/assets/famille.webp"
        width="623"
        height="623"
        alt="Une mère et sa fille préparent une tarte aux fruits rouges"
      />
      <div>
        <h2 id="kitchen-title">
          À vous <em>de cuisiner</em>
        </h2>
        <p>
          Une recette vous tente ? Choisissez vos ingrédients et retrouvez-les
          au rayon surgelés de nos enseignes partenaires.
        </p>
        <div className="kitchen-links">
          <a className="btn" href="/labaya-v2.preview/produits">
            Découvrir nos produits{' '}
            <svg className="ico" aria-hidden="true">
              <use href="#go" />
            </svg>
          </a>
          <a href="/labaya-v2.preview/particuliers#points-de-vente">
            <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            Où acheter ?
          </a>
        </div>
      </div>
    </section>
  )
}
