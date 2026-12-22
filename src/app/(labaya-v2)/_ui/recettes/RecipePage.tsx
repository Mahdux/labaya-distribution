/* eslint-disable @next/next/no-html-link-for-pages -- liens classiques voulus : chaque page recharge ses interactions */
import { absoluteUrl } from '@/lib/media'
import { isoDuration, jsonLd } from '@/lib/seo'
import { Frame } from '../shared/Frame'
import { RecipeCard } from './RecipeCard'
import { recipeHref, recipes, type RecipeSample } from './recipes'

const HOME = '/labaya-v2.preview'
const LISTE = `${HOME}/recettes`

const Icon = ({ id }: { id: string }) => (
  <svg className="ico" aria-hidden="true">
    <use href={'#' + id} />
  </svg>
)

/** Une recette, à sa propre adresse : partageable et lisible par Google et les moteurs IA. */
export function RecipePage({ recipe: r }: { recipe: RecipeSample }) {
  const others = recipes.filter((x) => x.slug !== r.slug)
  // La même famille d'abord, puis les autres.
  const suggestions = [
    ...others.filter((x) => x.category === r.category),
    ...others.filter((x) => x.category !== r.category),
  ].slice(0, 3)
  return (
    <Frame active="Recettes" className="company cookbook recipe-page">
      <main id="contenu">
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(donnees(r))} />
        <article>
          <div className="recipe-top wrap">
            {/* Pas de <header> ni de <nav> ici : le menu du site cible ces balises. */}
            <div className="recipe-trail" role="navigation" aria-label="Fil d’Ariane">
              <ol role="list">
                <li>
                  <a href={HOME}>Accueil</a>
                </li>
                <li>
                  <a href={LISTE}>Nos recettes</a>
                </li>
                <li aria-current="page">{r.title}</li>
              </ol>
            </div>
            <div className="recipe-lead">
              <div className="recipe-title">
                <div className="label">{r.category}</div>
                <h1>
                  {r.title.slice(0, -r.accent.length)}
                  <em>{r.accent}</em>
                </h1>
                <div className="dish-meta">
                  <span>
                    <Icon id="clock" />
                    {r.time}
                  </span>
                  <span>
                    <Icon id="people" />
                    {r.portions}
                  </span>
                </div>
                <a className="btn" href={r.link}>
                  {r.label} <Icon id="go" />
                </a>
              </div>
              <img src={r.image} alt={r.title} width={950} height={713} fetchPriority="high" />
            </div>
          </div>
          <div className="recipe-steps">
            <div className="wrap">
              <section className="shopping" aria-labelledby="ingredients">
                <h2 id="ingredients">Ingrédients</h2>
                <ul role="list">
                  {r.ingredients.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </section>
              <section className="method" aria-labelledby="preparation">
                <h2 id="preparation">Préparation</h2>
                <ol role="list">
                  {r.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </section>
            </div>
          </div>
        </article>
        <section className="recipe-more wrap" aria-labelledby="autres">
          <div className="dish-bar">
            <h2 id="autres">
              Autres <em>recettes</em>
            </h2>
            <a href={LISTE}>
              Toutes les recettes <Icon id="go" />
            </a>
          </div>
          <div className="dishes">
            {suggestions.map((x) => (
              <RecipeCard key={x.slug} recipe={x} />
            ))}
          </div>
        </section>
      </main>
    </Frame>
  )
}

/** Données structurées : la recette et son fil d'Ariane. */
function donnees(r: RecipeSample) {
  const url = absoluteUrl(recipeHref(r))
  const fil = [
    ['Accueil', HOME],
    ['Nos recettes', LISTE],
    [r.title, recipeHref(r)],
  ]
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Recipe',
        name: r.title,
        url,
        image: absoluteUrl(r.image),
        inLanguage: 'fr',
        author: { '@type': 'Organization', name: 'LaBaya Distribution' },
        recipeCategory: r.category,
        totalTime: isoDuration(parseInt(r.time, 10)),
        recipeYield: r.portions,
        recipeIngredient: r.ingredients,
        recipeInstructions: r.steps.map((text) => ({ '@type': 'HowToStep', text })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: fil.map(([name, path], i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name,
          item: absoluteUrl(path),
        })),
      },
    ],
  }
}
