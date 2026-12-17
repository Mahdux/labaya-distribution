/* eslint-disable @next/next/no-html-link-for-pages -- liens classiques voulus : chaque page recharge ses interactions */
import { packs } from './packs'
import { Frame } from '../shared/Frame'
export function Accueil({ plate = 0 }: { plate?: 0 | 1 | 2 }) {
  return (
    <Frame active="Accueil" className="home" banner={<Banner plate={plate} />}>
      <main className="content">
        <PourquoiLaBaya />
        <Gammes />
        <Publics />
        <CollectionNile />
        <Logistique />
        <Partenaires />
        <Questions />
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
          Pourquoi choisir <em>LaBaya ?</em>
        </h2>
        <div>
          <svg className="engraving">
            <use href="#field" />
          </svg>
          <h3>Une offre variée</h3>
          <p>
            Des fruits rouges aux frites allumettes, de quoi composer un menu de
            l’entrée au dessert.
          </p>
        </div>
        <div>
          <svg className="engraving">
            <use href="#cold" />
          </svg>
          <h3>Le froid maîtrisé</h3>
          <p>
            LaBaya assure le stockage et le transport des surgelés dans ses
            propres équipements.
          </p>
        </div>
        <div>
          <svg className="engraving">
            <use href="#dish" />
          </svg>
          <h3>Pour toutes les tables</h3>
          <p>
            Des produits faciles à portionner pour un service en salle ou un
            repas en famille.
          </p>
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
          Chaque marque couvre un usage précis en cuisine, du légume prêt à
          mijoter aux fruits surgelés et pommes de terre calibrées.
        </p>
      </div>
      <div className="product-grid">
        <a className="tile" href="/labaya-v2.preview/produits/wedges">
          <span className="crop">
            <img
              src="/labaya-v2/assets/details/wedges-800.webp"
              loading="lazy"
              width="800"
              height="1200"
              alt="Quartiers de pommes de terre dorés"
            />
          </span>
          <span className="caption">
            <span className="kicker">Crown</span>
            <span className="name">Potato Wedges</span>
            <span className="plus">
              <svg className="ico">
                <use href="#cross" />
              </svg>
            </span>
          </span>
        </a>
        <a className="tile" href="/labaya-v2.preview/produits/allumettes">
          <span className="crop">
            <img
              src="/labaya-v2/assets/details/allumettes-736.webp"
              loading="lazy"
              width="736"
              height="1308"
              alt="Frites fines dorées"
            />
          </span>
          <span className="caption">
            <span className="kicker">Crispy</span>
            <span className="name">Frites allumettes</span>
            <span className="plus">
              <svg className="ico">
                <use href="#cross" />
              </svg>
            </span>
          </span>
        </a>
        <a className="tile" href="/labaya-v2.preview/produits#fruits">
          <span className="crop">
            <img
              src="/labaya-v2/assets/details/fruits-rouges-800.webp"
              loading="lazy"
              width="800"
              height="1200"
              alt="Mélange de baies givrées"
            />
          </span>
          <span className="caption">
            <span className="kicker">The Nile</span>
            <span className="name">Fruits surgelés</span>
            <span className="plus">
              <svg className="ico">
                <use href="#cross" />
              </svg>
            </span>
          </span>
        </a>
        <a className="tile" href="/labaya-v2.preview/produits/macedoine">
          <span className="crop">
            <img
              src="/labaya-v2/assets/details/macedoine-800.webp"
              loading="lazy"
              width="800"
              height="1200"
              alt="Assortiment de légumes surgelés"
            />
          </span>
          <span className="caption">
            <span className="kicker">The Nile</span>
            <span className="name">Légumes surgelés</span>
            <span className="plus">
              <svg className="ico">
                <use href="#cross" />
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
    <section
      id="profils"
      className="profiles wrap"
      aria-label="Professionnels et particuliers"
    >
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
            Pour votre restaurant ou votre commerce, précisez les références et
            les volumes souhaités.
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
          <p>
            Indiquez-nous votre ville et le produit recherché pour savoir où le
            trouver.
          </p>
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
        Une sélection de fruits et légumes surgelés, choisis avec soin pour
        répondre aux besoins des professionnels et simplifier la cuisine au
        quotidien des particuliers.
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
            LaBaya Distribution dispose de ses propres installations
            frigorifiques et d’une flotte de camions réfrigérés pour maintenir
            la chaîne du froid du stockage à la livraison.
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
              Distribution réactive
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}
function Partenaires() {
  return (
    <section
      className="trust wrap running"
      id="partenaires"
      aria-labelledby="trust-title"
    >
      <div className="trust-heading">
        <h2 id="trust-title">
          Ils nous font <em>confiance</em>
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
        Nous développons des relations durables avec les enseignes de la grande
        distribution et nos partenaires commerciaux.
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
            LaBaya distribue les fruits et légumes surgelés The Nile, les frites
            allumettes Crispy et les quartiers de pommes de terre Crown.
            Consultez{' '}
            <a href="/labaya-v2.preview/produits">les quatre gammes</a> pour
            découvrir leurs utilisations en cuisine.
          </p>
        </details>
        <details>
          <summary>Où acheter vos surgelés en Tunisie ?</summary>
          <p>
            Indiquez votre ville ou votre quartier et le produit que vous
            cherchez dans votre <a href="#contact">demande de point de vente</a>
            . Nous pourrons vous orienter vers un distributeur.
          </p>
        </details>
        <details>
          <summary>Comment obtenir un devis professionnel ?</summary>
          <p>
            Précisez votre activité, les produits, les quantités et la ville de
            livraison dans votre <a href="#contact">demande de devis</a>.
            L’équipe pourra vous proposer des formats et des conditions adaptés.
          </p>
        </details>
        <details>
          <summary>Comment assurez-vous la chaîne du froid ?</summary>
          <p>
            Les produits séjournent dans nos chambres froides avant d’être
            acheminés en camion réfrigéré. Retrouvez les étapes de{' '}
            <a href="#logistique">notre logistique</a>.
          </p>
        </details>
        <details>
          <summary>Quels formats sont disponibles ?</summary>
          <p>
            Les conditionnements varient selon la référence. Sélectionnez un
            produit puis cliquez sur « Demander les formats » pour préparer
            votre demande auprès de LaBaya.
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
          <p>
            Une demande de devis, un produit à trouver ou une question sur nos
            gammes ?
          </p>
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
          <p className="help">
            Vous pourrez relire et envoyer la demande depuis votre messagerie.
          </p>
          <div id="draft" hidden>
            <p role="status">
              Votre e-mail est prêt. Si votre messagerie ne s’ouvre pas, copiez
              la demande et envoyez-la à contact@labaya.tn.
            </p>
            <button className="copy" type="button">
              <svg className="ico">
                <use href="#copy" />
              </svg>
              <span>Copier la demande</span>
            </button>
            <textarea
              hidden
              readOnly
              id="copy-field"
              aria-label="Demande à copier"
            />
          </div>
        </form>
      </div>
    </section>
  )
}
const P = '/labaya-v2.preview/produits'
const spots = [
  [
    { left: '34%', top: '36%', name: 'Frites allumettes', href: P + '/allumettes' },
    { left: '72%', top: '60%', name: 'Potato Wedges', href: P + '/wedges' },
  ],
  [
    { left: '26%', top: '35%', name: 'Brocolis', href: P + '/brocolis' },
    { left: '61%', top: '61%', name: 'Petits pois', href: P + '/petits-pois' },
    { left: '50%', top: '76%', name: 'Haricots verts', href: P + '/haricots' },
  ],
  [
    { left: '37%', top: '27%', name: 'Fraises', href: P + '/fraises' },
    { left: '80%', top: '45%', name: 'Framboises', href: P + '/framboises' },
    { left: '55%', top: '57%', name: 'Myrtilles', href: P + '/myrtilles' },
  ],
]
function Banner({ plate }: { plate: 0 | 1 | 2 }) {
  return (
    <div id="contenu">
      <section className="hero wrap" aria-label="Les surgelés LaBaya">
        <div className="hero-copy">
          <h1>
            Le goût du frais,
            <br />
            <em>toute l’année.</em>
          </h1>
          <p>
            Des légumes, des fruits et des frites surgelés pour les
            professionnels et les familles en Tunisie.
          </p>
          <a className="btn primary" href="/labaya-v2.preview/produits">
            Découvrir nos produits
          </a>
        </div>
        <div
          className="showcase" data-plate-current={plate}
          role="group"
          aria-label="Explorer les produits sur la photo"
        >
          <div className="photos" id="photos-plats">
            <picture
              className={plate === 0 ? 'plate current' : 'plate'}
              aria-hidden={plate !== 0}
            >
              <source
                media="(max-width: 720px)"
                srcSet="/labaya-v2/assets/frites-sm.webp"
              />
              <img
                src="/labaya-v2/assets/frites.webp"
                fetchPriority="high"
                width="1254"
                height="1254"
                alt="Frites allumettes et quartiers de pommes de terre après cuisson"
              />
            </picture>
            <picture
              className={plate === 1 ? 'plate current' : 'plate'}
              aria-hidden={plate !== 1}
            >
              <source
                media="(max-width: 720px)"
                srcSet="/labaya-v2/assets/legumes-sm.webp"
              />
              <img
                src="/labaya-v2/assets/legumes.webp"
                fetchPriority="low"
                width="1254"
                height="1254"
                alt="Bol de légumes surgelés aux brocolis, petits pois et haricots verts"
              />
            </picture>
            <picture
              className={plate === 2 ? 'plate current' : 'plate'}
              aria-hidden={plate !== 2}
            >
              <source
                media="(max-width: 720px)"
                srcSet="/labaya-v2/assets/fruits-sm.webp"
              />
              <img
                src="/labaya-v2/assets/fruits.webp"
                fetchPriority="low"
                width="1254"
                height="1254"
                alt="Fruits surgelés, fraises, framboises et myrtilles"
              />
            </picture>
          </div>
          <div id="spots">
            {spots.map((group, index) => (
              <div
                key={index}
                className="spot-group"
                data-plate={index}
                hidden={index !== plate}
              >
                {group.map(({ name, href, ...pos }, i) => (
                  <div key={name} className="spot" style={pos}>
                    <button
                      type="button"
                      className="spot-btn"
                      aria-expanded="false"
                      aria-controls={`spot-${index}-${i}`}
                      aria-label={'Voir ' + name}
                    >
                      <svg className="ico" aria-hidden="true">
                        <use href="#cross" />
                      </svg>
                    </button>
                    <a
                      className="tooltip"
                      id={`spot-${index}-${i}`}
                      href={href}
                      tabIndex={-1}
                    >
                      {name}
                      <svg className="ico" aria-hidden="true">
                        <use href="#go" />
                      </svg>
                    </a>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="sr" id="selection" aria-live="polite" />
        </div>
        <div
          className="tabs"
          role="group"
          aria-label="Choisir une famille de produits"
        >
          <button data-plate={0} aria-pressed={plate === 0} type="button">
            <span>
              <img src="/labaya-v2/assets/frites-mini.webp" alt="" />
            </span>
            Frites
          </button>
          <button data-plate={1} aria-pressed={plate === 1} type="button">
            <span>
              <img src="/labaya-v2/assets/legumes-mini.webp" alt="" />
            </span>
            Légumes
          </button>
          <button data-plate={2} aria-pressed={plate === 2} type="button">
            <span>
              <img src="/labaya-v2/assets/fruits-mini.webp" alt="" />
            </span>
            Fruits
          </button>
        </div>
        <button type="button" className="hero-play" aria-label="Suspendre la rotation des photos">
          <svg className="ico" aria-hidden="true" viewBox="0 0 24 24">
            <path d="M9 6v12m6-12v12" />
            <path d="M8 5l11 7-11 7Z" />
          </svg>
        </button>
      </section>
    </div>
  )
}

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
