/* eslint-disable @next/next/no-html-link-for-pages -- liens classiques voulus : chaque page recharge ses interactions */
import { Frame } from '../shared/Frame'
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
          Une poêlée pour le dîner, une tarte à préparer en famille… Nos fruits
          et légumes surgelés trouvent naturellement leur place dans votre
          cuisine.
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
              <img src={`/labaya-v2/assets/${f.id}-sm.webp`} alt="" />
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
function Idees() {
  return (
    <section className="ideas wrap">
      <div className="label">En cuisine</div>
      <h2>
        Nos idées <em>recettes</em>
      </h2>
      <p>Deux idées simples pour varier les repas, du plat au dessert.</p>
      <div className="idea-grid">
        <article>
          <img
            loading="lazy"
            src="/labaya-v2/assets/brocolis-citron.webp"
            alt="Brocolis poêlés aux amandes et au citron"
          />
          <div>
            <span>Accompagnement</span>
            <h3>Brocolis au citron et aux amandes</h3>
            <p>
              Faites revenir les fleurettes cuites avec un filet d’huile
              d’olive. Ajoutez les amandes grillées et un peu de zeste de
              citron.
            </p>
          </div>
        </article>
        <article>
          <img
            loading="lazy"
            src="/labaya-v2/assets/recettes/myrtilles.webp"
            alt="Myrtilles surgelées"
          />
          <div>
            <span>Dessert</span>
            <h3>Compotée de myrtilles au yaourt</h3>
            <p>
              Faites compoter les myrtilles avec une pointe de miel. Laissez
              refroidir, puis répartissez la compotée sur du yaourt nature.
            </p>
          </div>
        </article>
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
            partenaires. Pour connaître le point de vente le plus proche,
            indiquez-nous votre ville et le produit recherché.
          </p>

          <ul>
            <li>
              <img
                className="carrefour"
                src="/labaya-v2/assets/partenaires/carrefour.png"
                alt="Carrefour"
                width="2000"
                height="2000"
              />
            </li>
            <li>
              <img
                className="geant"
                src="/labaya-v2/assets/partenaires/geant.jpg"
                alt="Géant"
                width="900"
                height="900"
              />
            </li>
            <li>
              <img
                className="mg"
                src="/labaya-v2/assets/partenaires/mg.jpg"
                alt="MG"
                width="154"
                height="71"
              />
            </li>
            <li>
              <img
                className="cash-carry"
                src="/labaya-v2/assets/partenaires/cash-carry.jpg"
                alt="Cash &amp; Carry"
                width="640"
                height="640"
              />
            </li>
          </ul>
          <a className="btn" href="/labaya-v2.preview#contact">
            Trouver un point de vente{' '}
            <svg className="ico" aria-hidden="true">
              <use href="#go" />
            </svg>
          </a>
        </div>
        <svg
          className="tunisia"
          viewBox="0 0 320 340"
          role="img"
          aria-label="Silhouette décorative de la Tunisie"
        >
          <g fill="none" stroke="#ccdcd5">
            <circle cx="160" cy="170" r="148" />
            <circle cx="160" cy="170" r="116" />
            <circle cx="160" cy="170" r="84" />
          </g>
          <path
            fill="#fff"
            stroke="#376454"
            strokeWidth="2"
            strokeLinejoin="round"
            d="M94 54l12-14 25-12 18-5 10 6 13-3 6 9-3 11 11 5 24-16 7 4-9 21-16 10-4 11 12 13 11 2-3 9 9 12-6 13 2 12-20 10-17 14-2 11 9 8 18-2 8 9 22-2 10 11-20 12-6 15-10 10-23 10-14 13-6 17 8 14-16 30-9-42-20-27-45-29-13-20 5-13 19-6 14-9-4-20 10-11-6-14 6-18-4-16 7-13-12-10z"
          />
          <path
            fill="#fff"
            stroke="#376454"
            strokeWidth="2"
            d="M190 176l6-8 7 4-3 7z"
          />
          <image
            href="/labaya-v2/assets/labaya.svg"
            x="116"
            y="123"
            width="76"
            height="32"
          />
        </svg>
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
