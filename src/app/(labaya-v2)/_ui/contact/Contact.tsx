import type { Reglages } from '@/v2/catalogue'
import type { Contenu } from '@/v2/champs'
import { getCatalogue, getPage, getReglages } from '@/v2/lire'
import type { pages } from '@/v2/pages'
import { Frame } from '../shared/Frame'
import { Icone } from '../shared/Icone'
import { Riche, Titre } from '../shared/Texte'
import { DemandeForm } from './DemandeForm'

type Textes = Contenu<typeof pages.contact>
type Partie<K extends keyof Textes> = { t: Textes[K] }

const chiffres = (numero: string) => numero.replace(/\D/g, '')

export async function ContactPage() {
  const [t, reglages, { fiches }] = await Promise.all([getPage('contact'), getReglages(), getCatalogue()])
  // Seulement ce dont le formulaire a besoin : ces données partent dans le navigateur.
  const produits = fiches.map(({ slug, dbId, name, brand, family, format }) => ({ id: slug, dbId, name, brand, family, format }))
  return (
    <Frame active="Contact" className="contact-page">
      <main className="content" id="contenu">
        <Intro t={t.intro} r={reglages} />
        <section id="formulaire" className="contact" aria-labelledby="form-title">
          <div className="wrap space">
            <div>
              <div className="label">{t.formulaire.label}</div>
              <h2 id="form-title">
                <Titre texte={t.formulaire.titre} />
              </h2>
              <p>{t.formulaire.texte}</p>
              <a className="mail" href={`mailto:${reglages.email}`}>
                <Icone id="mail" />
                {reglages.email}
              </a>
            </div>
            <DemandeForm produits={produits} />
          </div>
        </section>
        <Questions t={t.faq} />
      </main>
    </Frame>
  )
}

function Intro({ t, r }: Partie<'intro'> & { r: Reglages }) {
  const marge = 0.012
  const carte = `https://www.openstreetmap.org/export/embed.html?bbox=${[
    r.lon - marge * 1.4,
    r.lat - marge,
    r.lon + marge * 1.4,
    r.lat + marge,
  ].join(',')}&layer=mapnik&marker=${r.lat},${r.lon}`
  const itineraire = `https://www.google.com/maps/dir/?api=1&destination=${r.lat},${r.lon}`
  const channels = [
    { icon: 'phone', kind: 'Téléphone', value: r.phone, href: `tel:+${chiffres(r.phone)}` },
    { icon: 'chat', kind: 'WhatsApp', value: r.whatsapp, note: t.noteWhatsapp, href: `https://wa.me/${chiffres(r.whatsapp)}` },
    { icon: 'mail', kind: 'E-mail', value: r.email, href: `mailto:${r.email}` },
    { icon: 'pin', kind: 'Entrepôt', value: r.adresse, note: t.noteItineraire, href: itineraire },
  ]
  return (
    <section className="contact-intro wrap space" aria-labelledby="contact-title">
      <div className="contact-copy">
        <div className="label">{t.label}</div>
        <h1 id="contact-title">
          <Titre texte={t.titre} />
        </h1>
        <p>{t.texte}</p>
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
        <iframe src={carte} title="Carte : entrepôt LaBaya Distribution" referrerPolicy="no-referrer" />
        <div className="map-card">
          <div className="map-card-head">
            <span className="channel-icon">
              <svg className="ico" aria-hidden="true">
                <use href="#pin" />
              </svg>
            </span>
            <address>
              <strong>{r.nom}</strong>
              {r.adresse}
            </address>
          </div>
          <dl className="hours">
            {r.horaires.map(([day, time]) => (
              <div key={day}>
                <dt>{day}</dt>
                <dd>{time}</dd>
              </div>
            ))}
          </dl>
          <a className="btn primary" href={itineraire} target="_blank" rel="noopener">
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

function Questions({ t }: Partie<'faq'>) {
  return (
    <section id="faq" className="faq wrap space" aria-labelledby="contact-faq-title">
      <div>
        <div className="label">{t.label}</div>
        <h2 id="contact-faq-title">
          <Titre texte={t.titre} />
        </h2>
      </div>
      <div className="questions">
        {t.liste.map((x) => (
          <details key={x.question} name="contact-faq">
            <summary>{x.question}</summary>
            <p>
              <Riche texte={x.reponse} page="/contact" />
            </p>
          </details>
        ))}
      </div>
    </section>
  )
}
