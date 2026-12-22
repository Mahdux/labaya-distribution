/* eslint-disable @next/next/no-html-link-for-pages -- liens classiques voulus : chaque page recharge ses interactions */
import { recipeHref, recipes } from '../recettes/recipes'
import { Frame } from '../shared/Frame'
import { StoreFinder } from './StoreFinder'
import { frites, fruits, legumes } from '../catalogue/products'
export function Particuliers() {
  return (
    <Frame active="Particuliers" className="company families">
      <main id="contenu">
        <Introduction />
        <Familles />
        <Idees />
        <PointsDeVente />
        <Actualites />
      </main>
    </Frame>
  )
}
function Introduction() {
  return (
    <section className="family-intro wrap">
      <div>
        <div className="label">Espace particuliers</div>
        <h1>
          Le plaisir du surgelé <em>au quotidien</em>
        </h1>
        <p>
          Une poêlée, une tarte en famille… Nos fruits et légumes surgelés
          trouvent leur place chez vous.
        </p>
        <a className="btn" href="/labaya-v2.preview/produits">
          Découvrir nos produits{' '}
          <svg className="ico" aria-hidden="true">
            <use href="#go" />
          </svg>
        </a>
      </div>
      <img
        src="/labaya-v2/assets/famille-gateau3-1440.webp"
        srcSet="/labaya-v2/assets/famille-gateau3-720.webp 720w, /labaya-v2/assets/famille-gateau3-1440.webp 1440w"
        sizes="(max-width: 760px) 90vw, 44vw"
        alt="Une mère et sa fille décorent un gâteau aux fraises et aux myrtilles"
        width="1440"
        height="1019"
        fetchPriority="high"
      />
    </section>
  )
}
const familles = [
  { id: 'legumes', name: 'Légumes', count: legumes.length },
  { id: 'fruits', name: 'Fruits', count: fruits.length },
  { id: 'frites', name: 'Frites', count: frites.length },
]
function Familles() {
  return (
    <section className="home-range">
      <div className="wrap">
        <div>
          <div className="label">Nos gammes</div>
          <h2>
            Légumes, fruits <em>et frites</em>
          </h2>
          <p>Choisissez une famille pour voir ses produits et leurs formats.</p>
        </div>
        <div className="food-links">
          {familles.map((f) => (
            <a key={f.id} href={`/labaya-v2.preview/produits#${f.id}`}>
              <img
                src={`/labaya-v2/assets/gammes/${f.id}-720.webp`}
                srcSet={`/labaya-v2/assets/gammes/${f.id}-360.webp 360w, /labaya-v2/assets/gammes/${f.id}-720.webp 720w`}
                sizes="(max-width: 760px) 26vw, 14vw"
                width={720}
                height={720}
                loading="lazy"
                alt=""
              />
              <span className="food-name">{f.name}</span>
              {' '}
              <span className="food-count">{f.count} produits</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
const idees = ['recipe-brocolis', 'recipe-wedges', 'recipe-carottes', 'recipe-myrtilles']
  .map((id) => recipes.find((r) => r.id === id))
  .filter((r): r is (typeof recipes)[number] => Boolean(r))
function Idees() {
  return (
    <section className="ideas wrap">
      <div className="label">En cuisine</div>
      <h2>
        Nos idées <em>recettes</em>
      </h2>
      <p>Quatre idées simples pour varier les repas, du plat au dessert.</p>
      <div className="idea-cards">
        {idees.map((r) => (
          <a key={r.id} className="idea-card" href={recipeHref(r)}>
            <span className="idea-photo">
              <img src={r.image} width={950} height={712} alt="" loading="lazy" />
            </span>
            <span className="idea-meta">
              <span>
                <svg className="ico" aria-hidden="true">
                  <use href="#clock" />
                </svg>
                {r.time}
              </span>
              <span>{r.category}</span>
            </span>
            <span className="idea-name">{r.title}</span>
          </a>
        ))}
      </div>
      <a className="btn" href="/labaya-v2.preview/recettes">
        Toutes les recettes{' '}
        <svg className="ico" aria-hidden="true">
          <use href="#go" />
        </svg>
      </a>
    </section>
  )
}
function PointsDeVente() {
  return (
    <section className="retail" id="points-de-vente">
      <div className="wrap">
        <div>
          <div className="label">En Tunisie</div>
          <h2>
            Où trouver <em>nos produits ?</em>
          </h2>
          <p>
            Retrouvez nos surgelés dans les magasins de nos enseignes
            partenaires. Tapez votre ville ou votre quartier pour voir les
            points de vente les plus proches.
          </p>

          <ul>
            <li>
              <img
                className="carrefour"
                loading="lazy"
                src="/labaya-v2/assets/partenaires/carrefour-400.webp"
                alt="Carrefour"
                width="2000"
                height="2000"
              />
            </li>
            <li>
              <img
                className="geant"
                loading="lazy"
                src="/labaya-v2/assets/partenaires/geant-400.webp"
                alt="Géant"
                width="900"
                height="900"
              />
            </li>
            <li>
              <img
                className="mg"
                loading="lazy"
                src="/labaya-v2/assets/partenaires/mg.jpg"
                alt="MG"
                width="154"
                height="71"
              />
            </li>
            <li>
              <img
                className="cash-carry"
                loading="lazy"
                src="/labaya-v2/assets/partenaires/cash-carry.jpg"
                alt="Cash &amp; Carry"
                width="640"
                height="640"
              />
            </li>
          </ul>
        </div>
        <StoreFinder />
      </div>
    </section>
  )
}
function Actualites() {
  return (
    <section className="updates wrap">
      <div>
        <div className="label">Actualités</div>
        <h2>
          Suivez LaBaya <em>sur les réseaux</em>
        </h2>
        <p>
          Idées de plats, nouveautés, coulisses… tout se passe sur nos réseaux
          sociaux.
        </p>
      </div>
      <div className="social-icons">
        <a aria-label="LaBaya sur Facebook" aria-disabled="true">
          <svg viewBox="0 0 24 24">
            <path d="M14 22V13h3.1l.48-3.6H14V7.1c0-1.1.3-1.8 1.82-1.8h1.95V2.12A24 24 0 0 0 14.94 2c-3.05 0-5.12 1.86-5.12 5.25V9.4H6.5V13h3.32v9Z" />
          </svg>
        </a>
        <a aria-label="LaBaya sur Instagram" aria-disabled="true">
          <svg viewBox="0 0 24 24">
            <g fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2.8" y="2.8" width="18.4" height="18.4" rx="5.4" />
              <circle cx="12" cy="12" r="4.35" />
            </g>
            <circle cx="17.65" cy="6.4" r="1.25" />
          </svg>
        </a>
        <a aria-label="LaBaya sur TikTok" aria-disabled="true">
          <svg viewBox="0 0 24 24">
            <path d="M13 2h3.5A5.55 5.55 0 0 0 22 7.5V11a9 9 0 0 1-5.5-1.86v6.25a6.65 6.65 0 1 1-7.7-6.56v3.63a3.12 3.12 0 1 0 4.2 2.93Z" />
          </svg>
        </a>
      </div>
    </section>
  )
}
