import { absoluteUrl } from '@/lib/media'
import { isoDuration } from '@/lib/seo'
import { productHref, recipeHref } from '@/v2/adresses'
import type { Catalogue, Recette } from '@/v2/catalogue'
import { du } from '@/v2/produit'
import { Frame } from '../shared/Frame'
import { Icone } from '../shared/Icone'
import { Image } from '../shared/Image'
import { filAriane, JsonLd } from '../shared/seo'
import { RecipeCard, TitreRecette } from './RecipeCard'

const HOME = '/labaya-v2.preview'
const LISTE = `${HOME}/recettes`

/** Une recette, à sa propre adresse : partageable et lisible par Google et les moteurs IA. */
export function RecipePage({ recipe: r, catalogue }: { recipe: Recette; catalogue: Catalogue }) {
  const { fiches, recettes } = catalogue
  const produit = fiches.find((f) => f.slug === r.produits[0])
  // Les recettes suivantes, en boucle : chacune reçoit des liens. La même famille d'abord.
  const i = recettes.findIndex((x) => x.slug === r.slug)
  const others = [...recettes.slice(i + 1), ...recettes.slice(0, i)]
  const suggestions = [
    ...others.filter((x) => x.category === r.category),
    ...others.filter((x) => x.category !== r.category),
  ].slice(0, 3)
  return (
    <>
      <JsonLd graph={donnees(r)} />
      <Frame active="Recettes" className="company cookbook recipe-page">
        <main id="contenu">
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
                    <TitreRecette r={r} />
                  </h1>
                  <div className="dish-meta">
                    <span>
                      <Icone id="clock" />
                      {r.time}
                    </span>
                    <span>
                      <Icone id="people" />
                      {r.portions}
                    </span>
                  </div>
                  {produit && (
                    <a className="btn" href={productHref(produit.slug)}>
                      Voir la fiche {du(produit.the)} <Icone id="go" />
                    </a>
                  )}
                </div>
                <Image photo={r.image} prioritaire sizes="(max-width: 760px) 90vw, 48vw" />
              </div>
            </div>
            <div className="recipe-steps">
              <div className="wrap">
                <section className="shopping" aria-labelledby="ingredients">
                  <h2 id="ingredients">Ingrédients</h2>
                  <ul role="list">
                    {r.ingredients.map((line, k) => (
                      <li key={k}>{line}</li>
                    ))}
                  </ul>
                </section>
                <section className="method" aria-labelledby="preparation">
                  <h2 id="preparation">Préparation</h2>
                  <ol role="list">
                    {r.steps.map((step, k) => (
                      <li key={k}>{step}</li>
                    ))}
                  </ol>
                </section>
              </div>
            </div>
          </article>
          {suggestions.length > 0 && <section className="recipe-more wrap" aria-labelledby="autres">
            <div className="dish-bar">
              <h2 id="autres">
                Autres <em>recettes</em>
              </h2>
              <a href={LISTE}>
                Toutes les recettes <Icone id="go" />
              </a>
            </div>
            <div className="dishes">
              {suggestions.map((x) => (
                <RecipeCard key={x.slug} recipe={x} />
              ))}
            </div>
          </section>}
        </main>
      </Frame>
    </>
  )
}

/** Données structurées : la recette et son fil d'Ariane. */
const donnees = (r: Recette) => [
  {
    '@type': 'Recipe',
    name: r.title,
    url: absoluteUrl(recipeHref(r)),
    image: absoluteUrl(r.image.src),
    inLanguage: 'fr',
    author: { '@type': 'Organization', name: 'LaBaya Distribution' },
    recipeCategory: r.category,
    totalTime: isoDuration(r.minutes),
    recipeYield: r.portions,
    recipeIngredient: r.ingredients,
    recipeInstructions: r.steps.map((text) => ({ '@type': 'HowToStep', text })),
  },
  filAriane([
    ['Accueil', HOME],
    ['Nos recettes', LISTE],
    [r.title, recipeHref(r)],
  ]),
]
