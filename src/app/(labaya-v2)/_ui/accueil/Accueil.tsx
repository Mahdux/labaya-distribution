/* eslint-disable @next/next/no-html-link-for-pages -- liens classiques voulus : chaque page recharge ses interactions */
import { LaBayaHero } from '../../../../components/labaya-hero/LaBayaHero'
import { packs } from './packs'
import { fiches, productHref, type Fiche } from '../produit/fiches'
import { Frame } from '../shared/Frame'
import type { QuestionReponse } from '../shared/seo'
import { Newsletter } from './Newsletter'
export function Accueil({ plate = 0 }: { plate?: 0 | 1 | 2 }) {
  return (
    <Frame
      active="Accueil"
      className="home"
      banner={
        <LaBayaHero
          embedded
          initialPlate={plate}
          productsHref="/labaya-v2.preview/produits"
          broccoliHref="/labaya-v2.preview/produits/brocolis"
          productBaseHref="/labaya-v2.preview/produits"
          contactHref="/labaya-v2.preview/contact"
        />
      }
    >
      <main className="content">
        <PourquoiLaBaya />
        <Gammes />
        <Publics />
        <CollectionNile />
        <Logistique />
        <Partenaires />
        <Questions />
        <Newsletter />
      </main>
    </Frame>
  )
}
function PourquoiLaBaya() {
  return (
    <section id="labaya" className="why">
      <div className="wrap why-inner">
        <h2>
          Nos <em>points forts</em>
        </h2>
        <div>
          <svg className="engraving">
            <use href="#field" />
          </svg>
          <h3>Une offre variée</h3>
          <p>
            Des fruits rouges aux frites allumettes, de quoi composer un menu de l’entrée au
            dessert.
          </p>
        </div>
        <div>
          <svg className="engraving">
            <use href="#cold" />
          </svg>
          <h3>Le froid maîtrisé</h3>
          <p>
            LaBaya assure le stockage et le transport des surgelés dans ses propres équipements.
          </p>
        </div>
        <div>
          <svg className="engraving">
            <use href="#dish" />
          </svg>
          <h3>Pour toutes les tables</h3>
          <p>Des produits faciles à portionner pour un service en salle ou un repas en famille.</p>
        </div>
      </div>
    </section>
  )
}
function Gammes() {
  return (
    <section id="produits" className="products space wrap">
      <div className="heading">
        <div className="label">Nos produits</div>
        <h2>
          Nos quatre <em>gammes</em>
        </h2>
        <p className="range-intro-home">
          Chaque marque couvre un usage précis en cuisine, du légume prêt à mijoter aux fruits
          surgelés et pommes de terre calibrées.
        </p>
      </div>
      <div className="product-grid">
        <a className="tile" href="/labaya-v2.preview/produits/wedges">
          <span className="crop">
            <img
              src="/labaya-v2/assets/gamme-wedges-cuisine-993.webp"
              srcSet="/labaya-v2/assets/gamme-wedges-cuisine-480.webp 480w, /labaya-v2/assets/gamme-wedges-cuisine-993.webp 993w"
              sizes="(max-width: 1000px) 50vw, 25vw"
              loading="lazy"
              width="993"
              height="1092"
              alt="Quartiers de pommes de terre épicés et romarin sur une planche en bois"
            />
          </span>
          <span className="caption">
            <span className="kicker">Crown</span>
            <span className="name">Potato Wedges</span>
            <span className="plus" aria-hidden="true">
              <svg className="ico">
                <use href="#go" />
              </svg>
            </span>
          </span>
        </a>
        <a className="tile" href="/labaya-v2.preview/produits/allumettes">
          <span className="crop">
            <img
              src="/labaya-v2/assets/gamme-frites-cuisine-993.webp"
              srcSet="/labaya-v2/assets/gamme-frites-cuisine-480.webp 480w, /labaya-v2/assets/gamme-frites-cuisine-993.webp 993w"
              sizes="(max-width: 1000px) 50vw, 25vw"
              loading="lazy"
              width="993"
              height="1092"
              alt="Assiette de frites dorées et coupelle de ketchup"
            />
          </span>
          <span className="caption">
            <span className="kicker">Hot &amp; Crispy</span>
            <span className="name">Frites allumettes</span>
            <span className="plus" aria-hidden="true">
              <svg className="ico">
                <use href="#go" />
              </svg>
            </span>
          </span>
        </a>
        <a className="tile" href="/labaya-v2.preview/produits#fruits">
          <span className="crop">
            <img
              src="/labaya-v2/assets/gamme-fruits-cuisine-993.webp"
              srcSet="/labaya-v2/assets/gamme-fruits-cuisine-480.webp 480w, /labaya-v2/assets/gamme-fruits-cuisine-993.webp 993w"
              sizes="(max-width: 1000px) 50vw, 25vw"
              loading="lazy"
              width="993"
              height="1092"
              alt="Saladier en verre rempli de fraises, framboises, myrtilles et mûres"
            />
          </span>
          <span className="caption">
            <span className="kicker">The Nile</span>
            <span className="name">Fruits surgelés</span>
            <span className="plus" aria-hidden="true">
              <svg className="ico">
                <use href="#go" />
              </svg>
            </span>
          </span>
        </a>
        <a className="tile" href="/labaya-v2.preview/produits#legumes">
          <span className="crop">
            <img
              src="/labaya-v2/assets/gamme-legumes-cuisine-993.webp"
              srcSet="/labaya-v2/assets/gamme-legumes-cuisine-480.webp 480w, /labaya-v2/assets/gamme-legumes-cuisine-993.webp 993w"
              sizes="(max-width: 1000px) 50vw, 25vw"
              loading="lazy"
              width="993"
              height="1092"
              alt="Assiette de brocolis, haricots verts, petits pois et carottes"
            />
          </span>
          <span className="caption">
            <span className="kicker">The Nile</span>
            <span className="name">Légumes surgelés</span>
            <span className="plus" aria-hidden="true">
              <svg className="ico">
                <use href="#go" />
              </svg>
            </span>
          </span>
        </a>
      </div>
      <a className="explore-all" href="/labaya-v2.preview/produits">
        Voir tous les produits{' '}
        <svg className="ico" aria-hidden="true">
          <use href="#go" />
        </svg>
      </a>
    </section>
  )
}
function Publics() {
  return (
    <section id="profils" className="profiles wrap" aria-label="Professionnels et particuliers">
      <article>
        <img
          loading="lazy"
          width="1360"
          height="850"
          src="/labaya-v2/assets/profil-pro-1360.webp"
          srcSet="/labaya-v2/assets/profil-pro-680.webp 680w, /labaya-v2/assets/profil-pro-1360.webp 1360w"
          sizes="(max-width: 760px) 100vw, 50vw"
          alt="Un chef en tablier vert fait sauter une poêlée de légumes dans une cuisine professionnelle"
        />
        <div>
          <h2>
            Je suis <em>professionnel</em>
          </h2>
          <p>
            Pour votre restaurant ou votre commerce, précisez les références et les volumes
            souhaités.
          </p>
          <a className="btn light" href="/labaya-v2.preview/professionnels">
            Espace professionnel
          </a>
        </div>
      </article>
      <article>
        <img
          loading="lazy"
          width="1360"
          height="850"
          src="/labaya-v2/assets/profil-famille-1360.webp"
          srcSet="/labaya-v2/assets/profil-famille-680.webp 680w, /labaya-v2/assets/profil-famille-1360.webp 1360w"
          sizes="(max-width: 760px) 100vw, 50vw"
          alt="Une mère et sa fille décorent une tarte aux fruits rouges dans leur cuisine"
        />
        <div>
          <h2>
            Je cuisine <em>chez moi</em>
          </h2>
          <p>Indiquez-nous votre ville et le produit recherché pour savoir où le trouver.</p>
          <a className="btn light" href="/labaya-v2.preview/particuliers">
            Espace particuliers{' '}
            <svg className="ico" aria-hidden="true">
              <use href="#go" />
            </svg>
          </a>
        </div>
      </article>
    </section>
  )
}
function CollectionNile() {
  return (
    <section
      id="the-nile"
      className="collection space wrap"
      aria-label="Les sachets The Nile"
      aria-roledescription="carrousel"
    >
      <div className="collection-top">
        <div>
          <div className="label">Fruits et légumes surgelés</div>
          <h2>
            La gamme <em>The Nile</em>
          </h2>
        </div>
        <div className="controls">
          <button
            className="circle shelf-play"
            aria-label="Suspendre le défilement des sachets"
            aria-controls="catalogue"
            type="button"
          >
            <svg className="ico" aria-hidden="true" viewBox="0 0 24 24">
              <path d="M9 6v12m6-12v12" />
              <path d="M8 5l11 7-11 7Z" />
            </svg>
          </button>
          <button
            className="circle prev"
            aria-label="Sachets précédents"
            aria-controls="catalogue"
            type="button"
          >
            <svg className="ico">
              <use href="#chevron" />
            </svg>
          </button>
          <button
            className="circle next"
            aria-label="Sachets suivants"
            aria-controls="catalogue"
            type="button"
          >
            <svg className="ico">
              <use href="#chevron" />
            </svg>
          </button>
        </div>
      </div>
      <p className="range-intro-home">
        Une sélection de fruits et légumes surgelés, choisis avec soin pour répondre aux besoins des
        professionnels et simplifier la cuisine au quotidien des particuliers.
      </p>
      <div className="shelf" id="catalogue">
        {packs.map(({ id, image, name }) => (
          <a
            key={id}
            className="pack"
            href={productHref(id)}
          >
            <span className="pack-art">
              <img width={500} height={500} src={image} alt="" loading="lazy" />
            </span>
            <span>{name}</span>
          </a>
        ))}
      </div>
      <div className="meter" aria-hidden="true">
        <span />
      </div>
      <p className="note">Visuels des emballages non contractuels.</p>
    </section>
  )
}
function Logistique() {
  return (
    <section id="logistique" className="logistics">
      <div className="wrap">
        <div className="truck-photo">
          <img
            loading="lazy"
            src="/labaya-v2/assets/logistique-quai-1440.webp"
            srcSet="/labaya-v2/assets/logistique-quai-720.webp 720w, /labaya-v2/assets/logistique-quai-1440.webp 1440w"
            sizes="(max-width: 760px) 90vw, 45vw"
            alt="Camion frigorifique LaBaya devant les quais de chargement de l’entrepôt"
            width="1440"
            height="1072"
          />
        </div>
        <div className="log-copy">
          <div className="label">Chaîne du froid</div>
          <h2>
            Une logistique au service de <em>nos clients</em>
          </h2>
          <p>
            LaBaya Distribution dispose de ses propres installations frigorifiques et d’une flotte
            de camions réfrigérés pour maintenir la chaîne du froid du stockage à la livraison.
          </p>
          <ul>
            <li>
              <svg className="ico">
                <use href="#snow" />
              </svg>
              Stockage frigorifique
            </li>
            <li>
              <svg className="ico">
                <use href="#truck" />
              </svg>
              Camions réfrigérés
            </li>
            <li>
              <svg className="ico">
                <use href="#pin" />
              </svg>
              Livraison en Tunisie
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}
function Partenaires() {
  return (
    <section className="trust wrap running" id="partenaires" aria-labelledby="trust-title">
      <div className="label">Grande distribution</div>
      <div className="trust-heading">
        <h2 id="trust-title">
          Nos enseignes <em>partenaires</em>
        </h2>
        <button
          type="button"
          aria-label="Suspendre le défilement des logos"
          aria-controls="logo-track"
        >
          <svg viewBox="0 0 24 24" className="ico" aria-hidden="true">
            <path d="M9 6v12m6-12v12" />
            <path d="M8 5l11 7-11 7Z" />
          </svg>
        </button>
      </div>
      <p className="trust-intro">
        Nous travaillons dans la durée avec ces enseignes&nbsp;: vous trouvez nos produits dans leur
        rayon surgelés.
      </p>
      <div className="trust-window">
        <div id="logo-track">
          <PartnerLogos />
          <PartnerLogos duplicate />
          <PartnerLogos duplicate />
        </div>
      </div>
    </section>
  )
}
// Compté dans le catalogue : la réponse reste juste quand un produit est ajouté ou retiré.
const nombre = (family: Fiche['family']) => fiches.filter((f) => f.family === family).length

export const questionsAccueil: QuestionReponse[] = [
  {
    q: 'Quels produits distribue LaBaya ?',
    a: (
      <>
        LaBaya distribue {fiches.length} produits surgelés en Tunisie : {nombre('legumes')} légumes et{' '}
        {nombre('fruits')} fruits The Nile, et {nombre('frites')} frites Crown et Hot &amp; Crispy.{' '}
        <a href="/labaya-v2.preview/produits">Voir tous les produits</a>.
      </>
    ),
  },
  {
    q: 'Où acheter vos surgelés en Tunisie ?',
    a: (
      <>
        Dans le rayon surgelés de nos enseignes partenaires : Carrefour, Géant, MG et Cash &amp;
        Carry. Tapez votre ville dans{' '}
        <a href="/labaya-v2.preview/particuliers#recherche-magasin">la recherche de magasins</a> pour trouver le
        plus proche.
      </>
    ),
  },
  {
    q: 'Comment obtenir un devis professionnel ?',
    a: (
      <>
        Remplissez <a href="/labaya-v2.preview/contact?demande=devis#formulaire">la demande de devis</a> avec votre
        activité, les produits, les quantités et la ville de livraison. Notre équipe vous répond par
        e-mail ou par téléphone.
      </>
    ),
  },
  {
    q: 'Comment assurez-vous la chaîne du froid ?',
    a: (
      <>
        Nos produits restent à −18 °C du stockage à la livraison. LaBaya a ses propres{' '}
        <a href="#logistique">installations frigorifiques</a> et sa flotte de camions réfrigérés.
      </>
    ),
  },
  {
    q: 'Quels formats sont disponibles ?',
    a: (
      <>
        Nos légumes et nos fruits sont en sachets, de 400 g pour la plupart. Les frites Hot &amp;
        Crispy existent en 450 g et en 2,5 kg. Pour les autres produits, demandez-nous le format.
      </>
    ),
  },
]

function Questions() {
  return (
    <section id="faq" className="faq wrap space">
      <div>
        <div className="label">FAQ</div>
        <h2>
          Questions <em>fréquentes</em>
        </h2>
        <p className="faq-intro">
          Une question sur nos produits ou nos livraisons&nbsp;? Vous trouverez sans doute la
          réponse ici.
        </p>
      </div>
      <div className="questions">
        {questionsAccueil.map(({ q, a }) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
const P = '/labaya-v2.preview/produits'
function PartnerLogos({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <ul aria-hidden={duplicate || undefined}>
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
  )
}
