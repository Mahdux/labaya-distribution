import { recipeHref } from '@/v2/adresses'
import { FAMILLES, type Recette } from '@/v2/catalogue'
import type { Contenu } from '@/v2/champs'
import { getCatalogue, getPage } from '@/v2/lire'
import type { pages } from '@/v2/pages'
import { Frame } from '../shared/Frame'
import { Icone } from '../shared/Icone'
import { Image } from '../shared/Image'
import { contexte } from '../shared/langue'
import { Titre } from '../shared/Texte'
import { RecipeCard, TitreRecette } from './RecipeCard'

type Textes = Contenu<typeof pages.recettes>
type Partie<K extends keyof Textes> = { t: Textes[K] }

export async function Recettes() {
  const { langue } = await contexte()
  const [t, { recettes }] = await Promise.all([getPage('recettes', langue), getCatalogue(langue)])
  const une = recettes.find((r) => r.slug === t.une.recette) ?? recettes[0]
  return (
    <Frame active="Recettes" chemin="/recettes" className="company cookbook">
      <main id="contenu">
        {une && <AlaUne t={t.une} r={une} />}
        <Carnet t={t.carnet} recettes={recettes.filter((r) => r !== une)} />
        <Cuisine t={t.cuisine} />
      </main>
    </Frame>
  )
}
async function AlaUne({ t, r }: Partie<'une'> & { r: Recette }) {
  const { langue } = await contexte()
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
        <a className="btn" href={recipeHref(r, langue)}>
          {t.bouton} <Icone id="go" />
        </a>
      </div>
      <Image photo={t.photo} prioritaire sizes="(max-width: 760px) 90vw, 48vw" />
    </section>
  )
}
async function Carnet({ t, recettes }: Partie<'carnet'> & { recettes: Recette[] }) {
  const { ui } = await contexte()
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
            aria-label={ui.recettes.filtrer}
          >
            {(['toutes', ...FAMILLES] as const).map((f) => (
              <button key={f} type="button" data-filter={f} aria-pressed={f === 'toutes'}>
                {f === 'toutes' ? ui.recettes.toutes : ui.familles[f]}
              </button>
            ))}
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
async function Cuisine({ t }: Partie<'cuisine'>) {
  const { lien } = await contexte()
  return (
    <section className="recipe-kitchen wrap" aria-labelledby="kitchen-title">
      <Image photo={t.photo} sizes="(max-width: 760px) 90vw, 40vw" />
      <div>
        <h2 id="kitchen-title">
          <Titre texte={t.titre} />
        </h2>
        <p>{t.texte}</p>
        <div className="kitchen-links">
          <a className="btn" href={lien('/produits')}>
            {t.bouton} <Icone id="go" />
          </a>
          <a href={lien('/particuliers#points-de-vente')}>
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
