/* eslint-disable @next/next/no-html-link-for-pages -- liens classiques voulus : chaque page recharge ses interactions */
import { Frame } from '../shared/Frame'
export function Professionnels() {
  return (
    <Frame active="Professionnels" className="company business">
      <main id="contenu">
        <Introduction />
        <Secteurs />
        <Accompagnement />
        <Devis />
      </main>
    </Frame>
  )
}
function Introduction() {
  return (
    <section className="pro-intro wrap">
      <div>
        <div className="label">Espace professionnels</div>
        <h1>
          <span className="h1-line">Le surgelé au service</span>{' '}
          <em>de&nbsp;votre métier</em>
        </h1>
        <p>
          Au buffet, à la carte ou en rayon… Nos fruits et légumes surgelés
          s’adaptent à vos besoins.
        </p>
        <div className="pro-actions">
          <a className="btn" href="#devis">
            Demander un devis{' '}
            <svg className="ico" aria-hidden="true">
              <use href="#go" />
            </svg>
          </a>
          <a href="/labaya-v2.preview/produits">Voir tous les produits</a>
        </div>
      </div>
      <img
        src="/labaya-v2/assets/assiette-legumes-1254.webp"
        srcSet="/labaya-v2/assets/assiette-legumes-640.webp 640w, /labaya-v2/assets/assiette-legumes-1254.webp 1254w"
        sizes="(max-width: 760px) 90vw, 44vw"
        alt="Assiette de brocolis, petits pois, carottes et champignons"
        width="1254"
        height="1254"
        fetchPriority="high"
      />
    </section>
  )
}
function Secteurs() {
  return (
    <section className="sectors">
      <div className="wrap">
        <div className="label">Nos clients</div>
        <h2>
          Nos secteurs <em>d’activité</em>
        </h2>
        <p>À chaque métier, ses besoins en cuisine ou en magasin.</p>
        <ul>
          <li>
            <svg className="ico" aria-hidden="true" viewBox="0 0 24 24">
              <path d="M3 21h18M5 21V5l14-2v18M10 21v-5h4v5M9 8h1m4 0h1m-6 4h1m4 0h1" />
            </svg>
            <div>
              <h3>Hôtellerie</h3>
              <p>Fruits pour les buffets et petits déjeuners.</p>
            </div>
          </li>
          <li>
            <svg className="ico" aria-hidden="true" viewBox="0 0 24 24">
              <path d="M4 3v6a3 3 0 0 0 6 0V3M7 3v18M19 21V3q-5 3-5 11h5" />
            </svg>
            <div>
              <h3>Restaurants</h3>
              <p>Légumes à la carte et garnitures du jour.</p>
            </div>
          </li>
          <li>
            <svg className="ico" aria-hidden="true" viewBox="0 0 24 24">
              <path d="M4 10Q12 15 20 10l-2 11H6zM6 11 4 4l3-1 2 9m1 0V2h3v10m1 0 2-9 3 1-2 7" />
            </svg>
            <div>
              <h3>Restauration rapide</h3>
              <p>
                Frites et quartiers de pommes de terre à servir en portions.
              </p>
            </div>
          </li>
          <li>
            <svg className="ico" aria-hidden="true" viewBox="0 0 24 24">
              <path d="M2 18h20M5 21h14M3 15a9 9 0 0 1 18 0zM12 6V3m-2 0h4M7 12l2-2" />
            </svg>
            <div>
              <h3>Traiteurs</h3>
              <p>Mélanges de légumes pour les réceptions et banquets.</p>
            </div>
          </li>
          <li>
            <svg className="ico" aria-hidden="true" viewBox="0 0 24 24">
              <path d="M4 11v10h16V11M2 9l2-6h16l2 6q-2.5 5-5 0-2.5 5-5 0-2.5 5-5 0-2.5 5-5 0ZM9 21v-6h6v6" />
            </svg>
            <div>
              <h3>Grande distribution</h3>
              <p>Assortiments de surgelés pour les rayons de vos magasins.</p>
            </div>
          </li>
        </ul>
      </div>
    </section>
  )
}
function Accompagnement() {
  return (
    <section className="pro-service wrap">
      <img
        loading="lazy"
        src="/labaya-v2/assets/distribution-1536.webp"
        srcSet="/labaya-v2/assets/distribution-768.webp 768w, /labaya-v2/assets/distribution-1536.webp 1536w"
        sizes="(max-width:760px) 90vw, 44vw"
        alt="Illustration des camions frigorifiques devant l’entrepôt LaBaya Distribution"
        width="1536"
        height="1024"
      />
      <div>
        <div className="label">Nos atouts</div>
        <h2>
          Du conseil <em>à la livraison</em>
        </h2>
        <p>
          Nous vous aidons à choisir vos produits, puis nous les livrons sans
          rompre la chaîne du froid.
        </p>
        <ul className="pro-assets">
          <li>
            <svg className="ico" aria-hidden="true" viewBox="0 0 24 24">
              <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M10 10.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM20 19v-1.5a3.5 3.5 0 0 0-2.5-3.35M15 4.6a3 3 0 0 1 0 5.8" />
            </svg>
            <div>
              <h3>Conseil sur les références</h3>
              <p>
                Parlez-nous de vos menus, de vos rayons et de vos
                volumes&nbsp;: nous vous aidons à choisir les références et les
                conditionnements.
              </p>
            </div>
          </li>
          <li>
            <svg className="ico" aria-hidden="true" viewBox="0 0 24 24">
              <path d="M2 6h11v10H2zM13 9h4.5L21 12.5V16h-8M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
            </svg>
            <div>
              <h3>Stockage et livraison au froid</h3>
              <p>
                Vos produits restent au froid dans nos installations
                frigorifiques, puis dans nos camions réfrigérés jusqu’à la
                livraison.
              </p>
            </div>
          </li>
        </ul>
      </div>
    </section>
  )
}
function Devis() {
  return (
    <section
      className="pro-quote"
      id="devis"
      tabIndex={-1}
      aria-labelledby="pro-title"
    >
      <div className="wrap">
        <div>
          <div className="label">Demande de devis</div>
          <h2 id="pro-title">
            Parlons de <em>votre activité</em>
          </h2>
          <p>
            Vous cherchez un fournisseur pour votre établissement ou votre
            réseau de distribution ? Précisez les produits, les quantités et la
            ville de livraison souhaités.
          </p>
          <a className="mail" href="mailto:contact@labaya.tn">
            <svg className="ico" aria-hidden="true">
              <use href="#mail" />
            </svg>
            contact@labaya.tn
          </a>
        </div>
        <form id="pro-form">
          <div className="pair">
            <label>
              Nom et prénom
              <input name="Nom" autoComplete="name" required />
            </label>
            <label>
              Nom de l’entreprise
              <input
                name="Entreprise"
                autoComplete="organization"
                required
              />
            </label>
          </div>
          <label>
            Secteur d’activité
            <span className="select">
              <select name="Secteur" required>
                <option value="">Choisir un secteur</option>
                <option>Hôtellerie</option>
                <option>Restaurants</option>
                <option>Restauration rapide</option>
                <option>Traiteurs</option>
                <option>Grande distribution</option>
                <option>Autre activité</option>
              </select>
              <svg className="ico" aria-hidden="true">
                <use href="#chevron" />
              </svg>
            </span>
          </label>
          <div className="pair">
            <label>
              Téléphone (facultatif)
              <input type="tel" name="Téléphone" autoComplete="tel" />
            </label>
            <label>
              Adresse e-mail
              <input
                type="email"
                name="E-mail"
                autoComplete="email"
                required
              />
            </label>
          </div>
          <label>
            Message
            <textarea
              name="Message"
              rows={4}
              required
              placeholder="Ex. 30 kg de brocolis par semaine à Sousse"
            />
          </label>
          <div>
            <button className="btn" type="button">
              Préparer mon e-mail{' '}
              <svg className="ico" aria-hidden="true">
                <use href="#go" />
              </svg>
            </button>
            <p className="pro-note">
              Votre messagerie s’ouvrira pour relire et envoyer la demande.
            </p>
          </div>
          <label hidden id="pro-copy">
            Si votre messagerie ne s’ouvre pas, copiez ce texte et envoyez-le à
            contact@labaya.tn.
            <textarea rows={7} readOnly />
          </label>
        </form>
      </div>
    </section>
  )
}
