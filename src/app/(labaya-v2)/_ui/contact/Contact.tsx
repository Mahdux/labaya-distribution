/* eslint-disable @next/next/no-html-link-for-pages -- liens classiques voulus : chaque page recharge ses interactions */
import { Frame } from '../shared/Frame'

/*
 * COORDONNÉES FACTICES (maquette) : téléphone, WhatsApp, adresse, horaires et position de la carte
 * sont des exemples à remplacer par les vraies coordonnées de LaBaya Distribution.
 */
const fake = {
  phone: '+216 71 000 000',
  phoneHref: 'tel:+21671000000',
  whatsapp: '+216 20 000 000',
  whatsappHref: 'https://wa.me/21620000000',
  street: 'Zone industrielle',
  city: 'Ben Arous, Tunisie',
  hours: [
    ['Lundi – vendredi', '8 h – 17 h'],
    ['Samedi', '8 h – 13 h'],
  ],
  lat: 36.7531,
  lon: 10.2189,
}

/*
 * Page Contact V2, sur le modèle de la page Contact de la V1 : un titre, les canaux directs,
 * le formulaire, puis les questions fréquentes. Téléphone, WhatsApp, adresse et carte viennent
 * des réglages du site en V1 : ils seront ajoutés ici avec les vraies coordonnées.
 */
export function ContactPage() {
  return (
    <Frame active="Contact" className="contact-page">
      <main className="content" id="contenu">
        <Intro />
        <Adresse />
        <Formulaire />
        <Questions />
      </main>
    </Frame>
  )
}

const channels = [
  {
    icon: 'phone',
    kind: 'Téléphone',
    value: fake.phone,
    note: 'Du lundi au samedi, aux heures d’ouverture.',
    href: fake.phoneHref,
  },
  {
    icon: 'chat',
    kind: 'WhatsApp',
    value: fake.whatsapp,
    note: 'Écrivez-nous, nous répondons dans la journée.',
    href: fake.whatsappHref,
  },
  {
    icon: 'mail',
    kind: 'E-mail',
    value: 'contact@labaya.tn',
    note: 'Pour toute question, nous répondons par e-mail.',
    href: 'mailto:contact@labaya.tn',
  },
]

function Intro() {
  return (
    <section className="contact-intro wrap space" aria-labelledby="contact-title">
      <div className="contact-copy">
        <div className="label">Contact</div>
        <h1 id="contact-title">
          Un échange, <em>en direct</em>
        </h1>
        <p>
          Une question sur nos gammes, un devis ou un point de vente à trouver : appelez-nous,
          écrivez-nous sur WhatsApp ou par e-mail, notre équipe vous répond.
        </p>
        <ul className="channels" aria-label="Nous joindre">
          {channels.map((c) => (
            <li key={c.kind}>
              <a
                className="channel"
                href={c.href}
                {...(c.href.startsWith('https') ? { target: '_blank', rel: 'noopener' } : {})}
              >
                <span className="channel-icon">
                  <svg className="ico" aria-hidden="true">
                    <use href={'#' + c.icon} />
                  </svg>
                </span>
                <span className="channel-text">
                  <span className="channel-kind">{c.kind}</span>
                  <span className="channel-value">{c.value}</span>
                  <span className="channel-note">{c.note}</span>
                </span>
                <svg className="ico channel-go" aria-hidden="true">
                  <use href="#go" />
                </svg>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="contact-photo">
        <img
          src="/labaya-v2/assets/flotte.webp"
          alt="Camions frigorifiques LaBaya devant les quais de chargement de l’entrepôt"
          width="623"
          height="623"
          fetchPriority="high"
        />
      </div>
    </section>
  )
}

function Adresse() {
  const d = 0.012
  const bbox = [fake.lon - d * 1.6, fake.lat - d, fake.lon + d * 1.6, fake.lat + d].join(',')
  const map = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${fake.lat},${fake.lon}`
  const route = `https://www.google.com/maps/dir/?api=1&destination=${fake.lat},${fake.lon}`
  return (
    <section className="visit wrap space" aria-labelledby="visit-title">
      <div className="visit-map">
        <iframe
          src={map}
          title="Carte : entrepôt LaBaya Distribution"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      </div>
      <div className="visit-card">
        <div className="label">Nous trouver</div>
        <h2 id="visit-title">
          Notre <em>entrepôt</em>
        </h2>
        <address>
          <svg className="ico" aria-hidden="true">
            <use href="#pin" />
          </svg>
          <span>
            {fake.street}
            <br />
            {fake.city}
          </span>
        </address>
        <dl className="hours">
          {fake.hours.map(([day, time]) => (
            <div key={day}>
              <dt>{day}</dt>
              <dd>{time}</dd>
            </div>
          ))}
        </dl>
        <a className="btn primary" href={route} target="_blank" rel="noopener">
          <svg className="ico" aria-hidden="true">
            <use href="#go" />
          </svg>
          Itinéraire
        </a>
      </div>
    </section>
  )
}

function Formulaire() {
  return (
    <section id="formulaire" className="contact" aria-labelledby="form-title">
      <div className="wrap space">
        <div>
          <div className="label">Votre message</div>
          <h2 id="form-title">
            Écrivez-nous <em>en quelques lignes.</em>
          </h2>
          <p>Précisez votre demande : nous vous répondons rapidement par e-mail.</p>
          <a className="mail" href="mailto:contact@labaya.tn">
            <svg className="ico" aria-hidden="true">
              <use href="#mail" />
            </svg>
            contact@labaya.tn
          </a>
        </div>
        <form id="request">
          <div className="pair">
            <label>
              Nom ou société
              <input required name="nom" maxLength={80} placeholder="Votre nom" autoComplete="name" />
            </label>
            <label>
              Adresse e-mail
              <input
                type="email"
                required
                name="email"
                maxLength={150}
                autoComplete="email"
                inputMode="email"
                placeholder="vous@exemple.tn"
              />
            </label>
          </div>
          <label>
            Téléphone <span className="optional">(facultatif)</span>
            <input name="telephone" type="tel" maxLength={40} autoComplete="tel" dir="ltr" />
          </label>
          <label>
            Objet de la demande
            <span className="select">
              <select name="sujet">
                <option>Renseignement produit</option>
                <option>Devis professionnel</option>
                <option>Point de vente</option>
                <option>Autre demande</option>
              </select>
              <svg className="ico" aria-hidden="true">
                <use href="#chevron" />
              </svg>
            </span>
          </label>
          <div className="locality" hidden>
            <label>
              Votre ville
              <input name="ville" autoComplete="address-level2" maxLength={80} placeholder="Votre ville" />
            </label>
            <label>
              Quantités souhaitées
              <input maxLength={140} name="volumes" placeholder="Ex. 5 cartons de chaque" />
            </label>
          </div>
          <label>
            Message
            <textarea
              required
              rows={4}
              name="message"
              maxLength={2500}
              placeholder="Quels produits vous intéressent ?"
            />
          </label>
          <button type="button" className="btn primary">
            <svg className="ico" aria-hidden="true">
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
              <svg className="ico" aria-hidden="true">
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

function Questions() {
  return (
    <section id="faq" className="faq wrap space" aria-labelledby="contact-faq-title">
      <div>
        <div className="label">FAQ</div>
        <h2 id="contact-faq-title">
          Questions <em>fréquentes</em>
        </h2>
      </div>
      <div className="questions">
        <details name="contact-faq">
          <summary>LaBaya Distribution livre-t-elle dans ma ville ?</summary>
          <p>
            Indiquez votre ville et les produits souhaités dans{' '}
            <a href="#formulaire" data-subject="Devis professionnel">
              votre demande
            </a>
            . L’équipe vous précisera si votre établissement peut être livré et selon quelles
            modalités.
          </p>
        </details>
        <details name="contact-faq">
          <summary>Où acheter les produits The Nile en Tunisie ?</summary>
          <p>
            Précisez le produit et votre ville dans{' '}
            <a href="#formulaire" data-subject="Point de vente">
              une demande de point de vente
            </a>
            . L’équipe vous orientera vers les magasins selon les informations disponibles.
          </p>
        </details>
        <details name="contact-faq">
          <summary>Comment obtenir un devis professionnel ?</summary>
          <p>
            Indiquez votre établissement, les produits et les quantités dans{' '}
            <a href="#formulaire" data-subject="Devis professionnel">
              votre demande de devis
            </a>
            . L’équipe vous répondra par e-mail ou par téléphone. Découvrez aussi{' '}
            <a href="/labaya-v2.preview/professionnels">l’espace professionnel</a>.
          </p>
        </details>
        <details name="contact-faq">
          <summary>Comment LaBaya maintient-elle la chaîne du froid ?</summary>
          <p>
            Nos produits restent à −18 °C du stockage à la livraison, grâce à nos installations
            frigorifiques et à notre flotte de camions réfrigérés.
          </p>
        </details>
      </div>
    </section>
  )
}
