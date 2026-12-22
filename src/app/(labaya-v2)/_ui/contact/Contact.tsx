/* eslint-disable @next/next/no-html-link-for-pages -- liens classiques voulus : chaque page recharge ses interactions */
import { Frame } from '../shared/Frame'
import type { QuestionReponse } from '../shared/seo'
import { DemandeForm } from './DemandeForm'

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

const span = 0.012
const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${[
  fake.lon - span * 1.4,
  fake.lat - span,
  fake.lon + span * 1.4,
  fake.lat + span,
].join(',')}&layer=mapnik&marker=${fake.lat},${fake.lon}`
const routeHref = `https://www.google.com/maps/dir/?api=1&destination=${fake.lat},${fake.lon}`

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
    href: fake.phoneHref,
  },
  {
    icon: 'chat',
    kind: 'WhatsApp',
    value: fake.whatsapp,
    note: 'Écrivez-nous, nous vous répondons.',
    href: fake.whatsappHref,
  },
  {
    icon: 'mail',
    kind: 'E-mail',
    value: 'contact@labaya.tn',
    href: 'mailto:contact@labaya.tn',
  },
  {
    icon: 'pin',
    kind: 'Entrepôt',
    value: `${fake.street}, ${fake.city}`,
    note: 'Obtenir l’itinéraire',
    href: routeHref,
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
          écrivez-nous ou passez à l’entrepôt, notre équipe vous répond.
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
                  {c.note && <span className="channel-note">{c.note}</span>}
                </span>
                <svg className="ico channel-go" aria-hidden="true">
                  <use href="#go" />
                </svg>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="contact-map">
        <iframe src={mapSrc} title="Carte : entrepôt LaBaya Distribution" referrerPolicy="no-referrer" />
        <div className="map-card">
          <div className="map-card-head">
            <span className="channel-icon">
              <svg className="ico" aria-hidden="true">
                <use href="#pin" />
              </svg>
            </span>
            <address>
              <strong>LaBaya Distribution</strong>
              {fake.street}, {fake.city}
            </address>
          </div>
          <dl className="hours">
            {fake.hours.map(([day, time]) => (
              <div key={day}>
                <dt>{day}</dt>
                <dd>{time}</dd>
              </div>
            ))}
          </dl>
          <a className="btn primary" href={routeHref} target="_blank" rel="noopener">
            <svg className="ico" aria-hidden="true">
              <use href="#go" />
            </svg>
            Itinéraire
          </a>
        </div>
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
          <p>Précisez votre demande : nous vous répondons par e-mail.</p>
          <a className="mail" href="mailto:contact@labaya.tn">
            <svg className="ico" aria-hidden="true">
              <use href="#mail" />
            </svg>
            contact@labaya.tn
          </a>
        </div>
        <DemandeForm />
      </div>
    </section>
  )
}

export const questionsContact: QuestionReponse[] = [
  {
    q: 'LaBaya Distribution livre-t-elle dans ma ville ?',
    a: (
      <>
        LaBaya livre en Tunisie avec ses propres camions réfrigérés. Indiquez votre ville et vos
        produits dans{' '}
        <a href="#formulaire" data-demande="devis">
          votre demande
        </a>
        {' : '}nous vous confirmons la livraison et ses modalités.
      </>
    ),
  },
  {
    q: 'Où acheter les produits The Nile en Tunisie ?',
    a: (
      <>
        Dans le rayon surgelés de Carrefour, Géant, MG et Cash &amp; Carry. Tapez votre ville dans{' '}
        <a href="/labaya-v2.preview/particuliers#recherche-magasin">la recherche de magasins</a> pour trouver le
        plus proche.
      </>
    ),
  },
  {
    q: 'Comment obtenir un devis professionnel ?',
    a: (
      <>
        Remplissez{' '}
        <a href="#formulaire" data-demande="devis">
          votre demande de devis
        </a>{' '}
        avec votre établissement, les produits et les quantités. Notre équipe vous répond par e-mail
        ou par téléphone. Découvrez aussi{' '}
        <a href="/labaya-v2.preview/professionnels">l’espace professionnel</a>.
      </>
    ),
  },
  {
    q: 'Comment LaBaya maintient-elle la chaîne du froid ?',
    a: (
      <>
        Nos produits restent à −18 °C du stockage à la livraison, grâce à nos installations
        frigorifiques et à notre flotte de camions réfrigérés.
      </>
    ),
  },
]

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
        {questionsContact.map(({ q, a }) => (
          <details key={q} name="contact-faq">
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
