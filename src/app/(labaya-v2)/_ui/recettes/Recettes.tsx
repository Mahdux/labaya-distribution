/* eslint-disable @next/next/no-html-link-for-pages -- liens classiques voulus : chaque page recharge ses interactions */
import { recipeHref } from '@/v2/adresses'
import type { Recette } from '@/v2/catalogue'
import type { Contenu } from '@/v2/champs'
import { getCatalogue, getPage } from '@/v2/lire'
import type { pages } from '@/v2/pages'
import { Frame } from '../shared/Frame'
import { Icone } from '../shared/Icone'
import { Image } from '../shared/Image'
import { Titre } from '../shared/Texte'
import { RecipeCard, TitreRecette } from './RecipeCard'

type Textes = Contenu<typeof pages.recettes>
type Partie<K extends keyof Textes> = { t: Textes[K] }

export async function Recettes() {
  const [t, { recettes }] = await Promise.all([getPage('recettes'), getCatalogue()])
  const une = recettes.find((r) => r.slug === t.une.recette) ?? recettes[0]
  return (
    <Frame active="Recettes" className="company cookbook">
      <main id="contenu">
        {une && <AlaUne t={t.une} r={une} />}
        <Carnet t={t.carnet} recettes={recettes.filter((r) => r !== une)} />
        <Cuisine t={t.cuisine} />
      </main>
    </Frame>
  )
}
function AlaUne({ t, r }: Partie<'une'> & { r: Recette }) {
  return (
    <section className="special wrap">
      <div>
        <div className="label">{t.label}</div>
        <h1>
          <TitreRecette r={r} />
        </h1>
        <span className="dish-meta">
          <span>
            <Icone id="clock" />
            {r.time}
          </span>
          <span>
            <Icone id="people" />
            {r.portions}
          </span>
        </span>
        <p>{t.texte}</p>
        <a className="btn" href={recipeHref(r)}>
          {t.bouton} <Icone id="go" />
        </a>
      </div>
      <Image photo={t.photo} prioritaire sizes="(max-width: 760px) 90vw, 48vw" />
    </section>
  )
}
function Carnet({ t, recettes }: Partie<'carnet'> & { recettes: Recette[] }) {
  return (
    <section className="collection">
      <div className="wrap">
        <div className="dish-bar">
          <h2>
            <Titre texte={t.titre} />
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
          {recettes.map((recipe) => (
            <RecipeCard key={recipe.slug} recipe={recipe} />
          ))}
        </div>
      </div>
    </section>
  )
}
function Cuisine({ t }: Partie<'cuisine'>) {
  return (
    <section className="recipe-kitchen wrap" aria-labelledby="kitchen-title">
      <Image photo={t.photo} sizes="(max-width: 760px) 90vw, 40vw" />
      <div>
        <h2 id="kitchen-title">
          <Titre texte={t.titre} />
        </h2>
        <p>{t.texte}</p>
        <div className="kitchen-links">
          <a className="btn" href="/labaya-v2.preview/produits">
            {t.bouton} <Icone id="go" />
          </a>
          <a href="/labaya-v2.preview/particuliers#points-de-vente">
            <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            {t.lien}
          </a>
        </div>
      </div>
    </section>
  )
}
