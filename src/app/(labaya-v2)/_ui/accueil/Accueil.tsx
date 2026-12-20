/* eslint-disable @next/next/no-html-link-for-pages -- liens classiques voulus : chaque page recharge ses interactions */
import { LaBayaHero } from '../../../../components/labaya-hero/LaBayaHero'
import { packs } from './packs'
import { Frame } from '../shared/Frame'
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
          contactHref="/labaya-v2.preview#contact"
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
        <Contact />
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
              src="/labaya-v2/assets/gamme-wedges-993.webp"
              srcSet="/labaya-v2/assets/gamme-wedges-480.webp 480w, /labaya-v2/assets/gamme-wedges-993.webp 993w"
              sizes="(max-width: 1000px) 50vw, 25vw"
              loading="lazy"
              width="993"
              height="1092"
              alt="Quartiers de pommes de terre épicés sur une planche en bois"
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
              src="/labaya-v2/assets/gamme-frites-993.webp"
              srcSet="/labaya-v2/assets/gamme-frites-480.webp 480w, /labaya-v2/assets/gamme-frites-993.webp 993w"
              sizes="(max-width: 1000px) 50vw, 25vw"
              loading="lazy"
              width="993"
              height="1092"
              alt="Assiette de frites dorées avec du ketchup"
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
              src="/labaya-v2/assets/gamme-fruits-993.webp"
              srcSet="/labaya-v2/assets/gamme-fruits-480.webp 480w, /labaya-v2/assets/gamme-fruits-993.webp 993w"
              sizes="(max-width: 1000px) 50vw, 25vw"
              loading="lazy"
              width="993"
              height="1092"
              alt="Saladier de fraises, framboises, myrtilles et mûres"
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
        <a className="tile" href="/labaya-v2.preview/produits/macedoine">
          <span className="crop">
            <img
              src="/labaya-v2/assets/gamme-legumes-993.webp"
              srcSet="/labaya-v2/assets/gamme-legumes-480.webp 480w, /labaya-v2/assets/gamme-legumes-993.webp 993w"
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
          width="623"
          height="623"
          src="/labaya-v2/assets/chef.webp"
          alt="Un chef prépare une poêlée de légumes"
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
          width="623"
          height="623"
          src="/labaya-v2/assets/famille.webp"
          alt="Une mère et sa fille préparent une tarte aux fruits rouges"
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
        {packs.map(({ image, name }) => (
          <a
            key={image}
            className="pack"
            href={
              '/labaya-v2.preview/produits/' +
              (image.endsWith('/pois.webp')
                ? 'petits-pois'
                : image.split('/').pop()!.replace('.webp', ''))
            }
          >
            <span className="pack-art">
              <img width={500} height={500} src={image} alt="" />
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
            src="/labaya-v2/assets/flotte.webp"
            alt="Illustration de camions frigorifiques devant un entrepôt"
            width="623"
            height="623"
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
function Questions() {
  return (
    <section id="faq" className="faq wrap space">
      <div>
        <div className="label">FAQ</div>
        <h2>
          Questions <em>fréquentes</em>
        </h2>
      </div>
      <div className="questions">
        <details>
          <summary>Quels produits distribue LaBaya ?</summary>
          <p>
            LaBaya distribue les fruits et légumes surgelés The Nile, les frites allumettes Hot
            &amp; Crispy et les quartiers de pommes de terre Crown. Consultez{' '}
            <a href="/labaya-v2.preview/produits">les quatre gammes</a> pour découvrir leurs
            utilisations en cuisine.
          </p>
        </details>
        <details>
          <summary>Où acheter vos surgelés en Tunisie ?</summary>
          <p>
            Indiquez votre ville ou votre quartier et le produit que vous cherchez dans votre{' '}
            <a href="#contact">demande de point de vente</a>. Nous pourrons vous orienter vers un
            distributeur.
          </p>
        </details>
        <details>
          <summary>Comment obtenir un devis professionnel ?</summary>
          <p>
            Précisez votre activité, les produits, les quantités et la ville de livraison dans votre{' '}
            <a href="#contact">demande de devis</a>. L’équipe pourra vous proposer des formats et
            des conditions adaptés.
          </p>
        </details>
        <details>
          <summary>Comment assurez-vous la chaîne du froid ?</summary>
          <p>
            Les produits séjournent dans nos chambres froides avant d’être acheminés en camion
            réfrigéré. Retrouvez les étapes de <a href="#logistique">notre logistique</a>.
          </p>
        </details>
        <details>
          <summary>Quels formats sont disponibles ?</summary>
          <p>
            Les conditionnements varient selon la référence. Sélectionnez un produit puis cliquez
            sur « Demander les formats » pour préparer votre demande auprès de LaBaya.
          </p>
        </details>
      </div>
    </section>
  )
}
function Contact() {
  return (
    <section id="contact" className="contact">
      <div className="wrap space">
        <div>
          <div className="label">Contact</div>
          <h2>
            Parlons de <em>vos besoins.</em>
          </h2>
          <p>Une demande de devis, un produit à trouver ou une question sur nos gammes ?</p>
          <a className="mail" href="mailto:contact@labaya.tn">
            <svg className="ico">
              <use href="#mail" />
            </svg>
            contact@labaya.tn
          </a>
        </div>
        <form id="request">
          <div className="pair">
            <label>
              Nom ou société
              <input
                required
                name="nom"
                maxLength={80}
                placeholder="Votre nom"
                autoComplete="name"
              />
            </label>
            <label>
              Adresse e-mail
              <input
                type="email"
                required
                name="email"
                maxLength={150}
                autoComplete="email"
                placeholder="vous@exemple.tn"
              />
            </label>
          </div>
          <label>
            Objet de la demande
            <span className="select">
              <select name="sujet">
                <option>Renseignement produit</option>
                <option>Devis professionnel</option>
                <option>Point de vente</option>
                <option>Autre demande</option>
              </select>
              <svg className="ico">
                <use href="#chevron" />
              </svg>
            </span>
          </label>
          <label>
            Message
            <textarea
              required
              rows={3}
              name="message"
              maxLength={1200}
              placeholder="Quels produits vous intéressent ?"
            />
          </label>
          <button type="button" className="btn primary">
            <svg className="ico">
              <use href="#mail" />
            </svg>
            Préparer mon e-mail
          </button>
          <p className="help">Vous pourrez relire et envoyer la demande depuis votre messagerie.</p>
          <div id="draft" hidden>
            <p role="status">
              Votre e-mail est prêt. Si votre messagerie ne s’ouvre pas, copiez la demande et
              envoyez-la à contact@labaya.tn.
            </p>
            <button className="copy" type="button">
              <svg className="ico">
                <use href="#copy" />
              </svg>
              <span>Copier la demande</span>
            </button>
            <textarea hidden readOnly id="copy-field" aria-label="Demande à copier" />
          </div>
        </form>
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
  )
}
