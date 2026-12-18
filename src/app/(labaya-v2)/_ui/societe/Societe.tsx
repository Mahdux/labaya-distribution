/* eslint-disable @next/next/no-html-link-for-pages -- liens classiques voulus : chaque page recharge ses interactions */
import { Frame } from '../shared/Frame'
import { Sheet } from '../shared/Sheet'
export function Societe() {
  return (
    <Frame active="Societe" className="company">
      <main id="contenu">
        <Introduction />
        <Histoire />
        <Clients />
        <Marques />
        <Engagements />
        <Certifications />
        <Contact />
      </main>
    </Frame>
  )
}
function Introduction() {
  return (
    <section className="intro wrap" aria-labelledby="titre">
      <div>
        <div className="label">LaBaya Distribution</div>
        <h1 id="titre">
          Distributeur de surgelés <em>en&nbsp;Tunisie</em>
        </h1>
        <p>
          Depuis 2015, notre histoire s’écrit en Tunisie, avec une ambition
          simple&nbsp;: rendre les frites, les fruits et les légumes surgelés de
          qualité accessibles à tous, particuliers comme professionnels.
        </p>
        <a className="story-link" href="#qui-sommes-nous">
          <span>
            <svg className="ico" aria-hidden="true">
              <use href="#go" />
            </svg>
          </span>
          Découvrir LaBaya
        </a>
      </div>
      <div className="fleet">
        <img
          fetchPriority="high"
          src="/labaya-v2/assets/distribution-1536.webp"
          srcSet="/labaya-v2/assets/distribution-768.webp 768w, /labaya-v2/assets/distribution-1536.webp 1536w"
          sizes="(max-width: 740px) 90vw, (max-width: 1632px) 49vw, 788px"
          alt="Illustration de la flotte frigorifique devant l’entrepôt LaBaya Distribution"
          width="1536"
          height="1024"
        />
        <svg className="year" viewBox="0 0 140 140" aria-hidden="true">
          <defs>
            <path id="top-arc" d="M23 70a47 47 0 1 1 94 0" />
            <path id="bottom-arc" d="M15 70a55 55 0 0 0 110 0" />
          </defs>
          <circle cx="70" cy="70" r="69.5" fill="#f9f5f0" />
          <circle cx="70" cy="70" r="63" stroke="#ccb075" fill="none" />
          <g fill="#113d32" textAnchor="middle">
            <text>
              <textPath href="#top-arc" startOffset="50%">
                DEPUIS
              </textPath>
            </text>
            <text className="numerals" x="69" y="81">
              2015
            </text>
            <text>
              <textPath href="#bottom-arc" startOffset="50%">
                TUNISIE
              </textPath>
            </text>
          </g>
          <path
            d="M66 41H74M66 99H74"
            stroke="#b18c48"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </section>
  )
}
function Histoire() {
  return (
    <section className="story" id="qui-sommes-nous" aria-labelledby="histoire">
      <div className="wrap pair-grid">
        <div>
          <div className="label">Qui sommes-nous ?</div>
          <h2 id="histoire">
            Une entreprise,
            <br /> une expertise,
            <br /> <em>un engagement</em>
          </h2>
        </div>
        <div className="company-copy">
          <p>
            Depuis 2015, LaBaya Distribution travaille aux côtés des enseignes,
            des restaurateurs et des traiteurs en Tunisie.
          </p>
          <p>
            Un restaurateur cherche la bonne coupe de frites pour ses sandwichs.
            Une enseigne souhaite proposer des formats adaptés aux familles. Ces
            échanges nous aident à choisir nos produits et à adapter notre
            service aux besoins de chacun.
          </p>
        </div>
      </div>
    </section>
  )
}
function Clients() {
  return (
    <section className="clients pair-grid wrap" aria-labelledby="metier">
      <img
        className="kitchen"
        loading="lazy"
        src="/labaya-v2/assets/chef.webp"
        alt="Un chef prépare une poêlée de légumes en cuisine"
        width="623"
        height="623"
      />
      <div className="company-copy">
        <div className="label">Notre métier</div>
        <h2 id="metier">
          La distribution, du rayon <em>à l’assiette</em>
        </h2>
        <p>
          Nous sélectionnons les produits et assurons leur distribution. De nos
          installations frigorifiques à la livraison en camion réfrigéré, nous
          veillons au maintien de la chaîne du froid.
        </p>
        <ul className="audiences">
          <li>
            <svg className="ico" viewBox="0 0 40 40" aria-hidden="true">
              <path d="M6 18v16h28V18M4 14l3-8h26l3 8a4 4 0 0 1-8 0 4 4 0 0 1-8 0 4 4 0 0 1-8 0 4 4 0 0 1-8 0ZM12 14l1.5-8M20 14V6m8 8-1.5-8M11 34V23h8v11m4-11h7v6h-7z" />
            </svg>
            <div>
              <h3>Grande distribution</h3>
              <p>
                Une sélection de fruits, de légumes et de frites pour les
                enseignes et les réseaux de magasins.
              </p>
            </div>
          </li>
          <li>
            <svg className="ico" viewBox="0 0 40 40" aria-hidden="true">
              <path d="M4 28h32l-4 5H8zM6 24a14 14 0 0 1 28 0ZM20 10V8m-3-2h6M11 20q1.7-4.4 6-5.5" />
            </svg>
            <div>
              <h3>Restauration et hôtellerie</h3>
              <p>
                Des formats professionnels pour les restaurants, les hôtels, la
                restauration rapide et les traiteurs.
              </p>
            </div>
          </li>
          <li>
            <svg className="ico" viewBox="0 0 40 40" aria-hidden="true">
              <path d="M4 17 20 4l16 13M8 14v20h24V14M20 29s-7-4.2-7-8a3.8 3.8 0 0 1 7-2 3.8 3.8 0 0 1 7 2c0 3.8-7 8-7 8Z" />
            </svg>
            <div>
              <h3>Particuliers</h3>
              <p>
                Des produits pratiques pour les repas du quotidien, disponibles
                dans nos points de vente partenaires.
              </p>
            </div>
          </li>
        </ul>
      </div>
    </section>
  )
}
function Marques() {
  return (
    <section className="growth pair-grid wrap" aria-labelledby="evolution">
      <div className="company-copy">
        <div className="label">Notre évolution</div>
        <h2 id="evolution">
          Une offre qui évolue avec <em>le marché tunisien</em>
        </h2>
        <p>
          Au fil des années, nous avons élargi notre gamme et développé nos
          propres marques de frites surgelées, <strong>Crown</strong> et{' '}
          <strong>Hot &amp; Crispy</strong>.
        </p>
        <p>
          Avec nos partenaires, nous voulons proposer ces produits dans
          davantage de points de vente en Tunisie et accompagner les
          professionnels dans la durée.
        </p>
        <a className="range-cta" href="/labaya-v2.preview/produits#frites">
          Découvrir nos frites{' '}
          <svg className="ico" aria-hidden="true">
            <use href="#go" />
          </svg>
        </a>
      </div>
      <div className="brand-photo" aria-hidden="true">
        <img
          className="crown"
          loading="lazy"
          src="/labaya-v2/assets/crown-pommes-frites.webp"
          width="660"
          height="660"
          alt=""
        />
        <img
          className="crispy"
          loading="lazy"
          src="/labaya-v2/assets/hot-crispy-pommes-frites-450g.webp"
          width="660"
          height="660"
          alt=""
        />
      </div>
    </section>
  )
}
function Engagements() {
  return (
    <section className="values" aria-labelledby="vision">
      <div className="wrap">
        <div className="belief">
          <div className="label">Notre vision</div>
          <h2 id="vision">
            Nos engagements <em>au quotidien</em>
          </h2>
          <p>
            Pour grandir durablement avec nos clients, nous devons mériter leur
            confiance à chaque commande. Quatre valeurs guident notre travail.
          </p>
        </div>
        <ul className="principles">
          <li>
            <svg className="ico" viewBox="0 0 48 48" aria-hidden="true">
              <path d="M11 36C5 13 23 14 39 6c1 20-4 36-24 30M6 42l24-24m-11 11V19m5 5h9" />
            </svg>
            <h3>Qualité</h3>
            <p>Nous choisissons chaque produit avec soin.</p>
          </li>
          <li>
            <svg className="ico" viewBox="0 0 48 48" aria-hidden="true">
              <path d="M24 4c5 4 11 6 17 7 0 17-4 25-17 33C11 36 7 28 7 11c6-1 12-3 17-7Z" />
              <path d="m16 23 6 6 11-12" />
            </svg>
            <h3>Fiabilité</h3>
            <p>Nous tenons les engagements pris avec nos clients.</p>
          </li>
          <li>
            <svg className="ico" viewBox="0 0 48 48" aria-hidden="true">
              <path d="M8 27a18 18 0 1 1 7 10M25 13v11l8 4M3 22h9m-7 7h9m-6 7h9" />
            </svg>
            <h3>Écoute</h3>
            <p>Notre équipe répond à chacune de vos demandes.</p>
          </li>
          <li>
            <svg className="ico" viewBox="0 0 48 48" aria-hidden="true">
              <circle cx="17" cy="16" r="7" />
              <path d="M4 39v-2c0-7 5-11 13-11s13 4 13 11v2ZM29 10a7 7 0 0 1 0 13m4 4q11 1 11 12h-9" />
            </svg>
            <h3>Proximité</h3>
            <p>Nous gardons un contact direct avec nos partenaires.</p>
          </li>
        </ul>
      </div>
    </section>
  )
}
function Certifications() {
  return (
    <section
      className="quality pair-grid wrap"
      id="certifications"
      aria-labelledby="qualite"
    >
      <div className="company-copy">
        <div className="label">The Nile</div>
        <h2 id="qualite">
          Les certifications de <em>notre fournisseur The Nile</em>
        </h2>
        <p>
          Nous veillons au respect des exigences de qualité et des normes
          applicables à la distribution de produits surgelés.
        </p>
        <p>
          Ces deux certificats délivrés par Certiva à{' '}
          <strong>The Nile Egyptian For Food Industries</strong> couvrent la
          réception, le tri, le conditionnement et la congélation des fruits et
          légumes.
        </p>
      </div>
      <div className="documents">
        <a href="/labaya-v2/assets/89ISO22E.webp" className="certificate">
          <img
            loading="lazy"
            src="/labaya-v2/assets/89ISO22E.webp"
            width="1456"
            height="2104"
            alt=""
          />
          <span>
            <strong>ISO 22000:2018</strong>Sécurité des denrées alimentaires
            <small>Voir le certificat</small>
          </span>
          <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10" cy="10" r="7" />
            <path d="m15 15 6 6M7 10h6m-3-3v6" />
          </svg>
        </a>
        <a href="/labaya-v2/assets/89ISO45E.webp" className="certificate">
          <img
            loading="lazy"
            src="/labaya-v2/assets/89ISO45E.webp"
            width="898"
            height="1302"
            alt=""
          />
          <span>
            <strong>ISO 45001:2018</strong>Santé et sécurité au travail
            <small>Voir le certificat</small>
          </span>
          <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10" cy="10" r="7" />
            <path d="m15 15 6 6M7 10h6m-3-3v6" />
          </svg>
        </a>
      </div>
      <Sheet id="certificate-view" labelledBy="certificate-title" closeLabel="Fermer le certificat" width={760}>
        <div className="doc-bar">
          <strong id="certificate-title">Certificat</strong>
          <a href="/labaya-v2/assets/89ISO22E.webp" download aria-label="Télécharger le certificat">
            <svg className="ico" aria-hidden="true">
              <use href="#dl" />
            </svg>
          </a>
        </div>
        <div className="doc-scroll">
          <img src="/labaya-v2/assets/89ISO22E.webp" alt="" />
        </div>
      </Sheet>
    </section>
  )
}
function Contact() {
  return (
    <section id="contact" className="connect" aria-labelledby="contact-title">
      <img
        loading="lazy"
        src="/labaya-v2/assets/baies-2172.webp"
        srcSet="/labaya-v2/assets/baies-1086.webp 1086w, /labaya-v2/assets/baies-2172.webp 2172w"
        sizes="100vw"
        alt=""
        width="2172"
        height="724"
      />
      <div className="wrap">
        <h2 id="contact-title">
          Construisons ensemble <em>une relation durable</em>
        </h2>
        <p>
          Vous souhaitez mieux connaître LaBaya Distribution ou découvrir notre
          offre ? Notre équipe est à votre disposition pour répondre à vos
          questions.
        </p>
        <a href="/labaya-v2.preview#contact" className="btn light">
          <svg className="ico" aria-hidden="true">
            <use href="#mail" />
          </svg>
          Nous contacter
        </a>
      </div>
    </section>
  )
}
