import { absoluteUrl } from '@/lib/media'
import { isoDuration } from '@/lib/seo'
import { lienSite, productHref, recipeHref } from '@/v2/adresses'
import type { Catalogue, Recette } from '@/v2/catalogue'
import { remplacer, type Langue } from '@/v2/langue'
import { du } from '@/v2/produit'
import type { Ui } from '@/v2/ui'
import { Frame } from '../shared/Frame'
import { Icone } from '../shared/Icone'
import { Image } from '../shared/Image'
import { contexte } from '../shared/langue'
import { filAriane, JsonLd } from '../shared/seo'
import { Titre } from '../shared/Texte'
import { RecipeCard, TitreRecette } from './RecipeCard'

/** Une recette, à sa propre adresse : partageable et lisible par Google et les moteurs IA. */
export async function RecipePage({ recipe: r, catalogue }: { recipe: Recette; catalogue: Catalogue }) {
  const { langue, ui, lien } = await contexte()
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
      <JsonLd graph={donnees(r, langue, ui)} />
      <Frame active="Recettes" chemin={`/recettes/${r.slug}`} className="company cookbook recipe-page">
        <main id="contenu">
          <article>
            <div className="recipe-top wrap">
              {/* Pas de <header> ni de <nav> ici : le menu du site cible ces balises. */}
              <div className="recipe-trail" role="navigation" aria-label={ui.nav.fil}>
                <ol role="list">
                  <li>
                    <a href={lien('/')}>{ui.nav.accueil}</a>
                  </li>
                  <li>
                    <a href={lien('/recettes')}>{ui.nav.recettes}</a>
                  </li>
                  <li aria-current="page">{r.title}</li>
                </ol>
              </div>
              <div className="recipe-lead">
                <div className="recipe-title">
                  <div className="label">{ui.familles[r.category]}</div>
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
                    <a className="btn" href={productHref(produit.slug, langue)}>
                      {remplacer(ui.recettes.voirFiche, { produit: du(produit.the) })} <Icone id="go" />
                    </a>
                  )}
                </div>
                <Image photo={r.image} prioritaire sizes="(max-width: 760px) 90vw, 48vw" />
              </div>
            </div>
            <div className="recipe-steps">
              <div className="wrap">
                <section className="shopping" aria-labelledby="ingredients">
                  <h2 id="ingredients">{ui.commun.ingredients}</h2>
                  <ul role="list">
                    {r.ingredients.map((line, k) => (
                      <li key={k}>{line}</li>
                    ))}
                  </ul>
                </section>
                <section className="method" aria-labelledby="preparation">
                  <h2 id="preparation">{ui.commun.preparation}</h2>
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
                <Titre texte={ui.recettes.autres} />
              </h2>
              <a href={lien('/recettes')}>
                {ui.recettes.liste} <Icone id="go" />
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
const donnees = (r: Recette, langue: Langue, ui: Ui) => [
  {
    '@type': 'Recipe',
    name: r.title,
    url: absoluteUrl(recipeHref(r, langue)),
    image: absoluteUrl(r.image.src),
    inLanguage: langue,
    author: { '@type': 'Organization', name: 'LaBaya Distribution' },
    recipeCategory: ui.familles[r.category],
    totalTime: isoDuration(r.minutes),
    recipeYield: r.portions,
    recipeIngredient: r.ingredients,
    recipeInstructions: r.steps.map((text) => ({ '@type': 'HowToStep', text })),
  },
  filAriane([
    [ui.nav.accueil, lienSite('/', langue)],
    [ui.nav.recettes, lienSite('/recettes', langue)],
    [r.title, recipeHref(r, langue)],
  ]),
]
