import type { Contenu } from '@/v2/champs'
import { getPage, getReglages } from '@/v2/lire'
import type { pages } from '@/v2/pages'
import { EnvoiForm } from '../contact/EnvoiForm'
import { Frame } from '../shared/Frame'
import { Icone } from '../shared/Icone'
import { Image } from '../shared/Image'
import { contexte } from '../shared/langue'
import { Titre } from '../shared/Texte'

type Textes = Contenu<typeof pages.professionnels>
/** `equipe` : le libellé français, lu par l'équipe dans le back-office. */
type Secteur = Textes['secteurs']['liste'][number] & { equipe: string }
type Partie<K extends keyof Textes> = { t: Textes[K] }

export async function Professionnels() {
  const { langue } = await contexte()
  const [t, { email }, fr] = await Promise.all([
    getPage('professionnels', langue),
    getReglages(langue),
    getPage('professionnels', 'fr'),
  ])
  return (
    <Frame active="Professionnels" chemin="/professionnels" className="company business">
      <main id="contenu">
        <Introduction t={t.intro} />
        <Secteurs t={t.secteurs} />
        <Accompagnement t={t.atouts} />
        <Devis t={t.devis} secteurs={t.secteurs.liste.map((s, i) => ({ ...s, equipe: fr.secteurs.liste[i]?.titre ?? s.titre }))} email={email} />
      </main>
    </Frame>
  )
}
async function Introduction({ t }: Partie<'intro'>) {
  const { lien } = await contexte()
  return (
    <section className="pro-intro wrap">
      <div>
        <div className="label">{t.label}</div>
        <h1>
          <Titre texte={t.titre} blocs />
        </h1>
        <p>{t.texte}</p>
        <div className="pro-actions">
          <a className="btn" href="#devis">
            {t.bouton} <Icone id="go" />
          </a>
          <a href={lien('/produits')}>{t.lien}</a>
        </div>
      </div>
      <Image photo={t.photo} prioritaire sizes="(max-width: 760px) 90vw, 44vw" />
    </section>
  )
}
const SECTEUR = {
  hotel: <path d="M3 21h18M5 21V5l14-2v18M10 21v-5h4v5M9 8h1m4 0h1m-6 4h1m4 0h1" />,
  couverts: <path d="M4 3v6a3 3 0 0 0 6 0V3M7 3v18M19 21V3q-5 3-5 11h5" />,
  frites: <path d="M4 10Q12 15 20 10l-2 11H6zM6 11 4 4l3-1 2 9m1 0V2h3v10m1 0 2-9 3 1-2 7" />,
  cloche2: <path d="M2 18h20M5 21h14M3 15a9 9 0 0 1 18 0zM12 6V3m-2 0h4M7 12l2-2" />,
  magasin2: <path d="M4 11v10h16V11M2 9l2-6h16l2 6q-2.5 5-5 0-2.5 5-5 0-2.5 5-5 0-2.5 5-5 0ZM9 21v-6h6v6" />,
}
const ATOUT = {
  conseil: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M10 10.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM20 19v-1.5a3.5 3.5 0 0 0-2.5-3.35M15 4.6a3 3 0 0 1 0 5.8" />,
  camion: <path d="M2 6h11v10H2zM13 9h4.5L21 12.5V16h-8M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />,
}

function Secteurs({ t }: Partie<'secteurs'>) {
  return (
    <section className="sectors">
      <div className="wrap">
        <div className="label">{t.label}</div>
        <h2>
          <Titre texte={t.titre} />
        </h2>
        <p>{t.texte}</p>
        <ul>
          {t.liste.map((s, i) => (
            <li key={i}>
              <svg className="ico" aria-hidden="true" viewBox="0 0 24 24">
                {SECTEUR[s.icone]}
              </svg>
              <div>
                <h3>{s.titre}</h3>
                <p>{s.texte}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
function Accompagnement({ t }: Partie<'atouts'>) {
  return (
    <section className="pro-service wrap">
      <Image photo={t.photo} sizes="(max-width:760px) 90vw, 44vw" />
      <div>
        <div className="label">{t.label}</div>
        <h2>
          <Titre texte={t.titre} />
        </h2>
        <p>{t.texte}</p>
        <ul className="pro-assets">
          {t.liste.map((a, i) => (
            <li key={i}>
              <svg className="ico" aria-hidden="true" viewBox="0 0 24 24">
                {ATOUT[a.icone]}
              </svg>
              <div>
                <h3>{a.titre}</h3>
                <p>{a.texte}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
async function Devis({ t, secteurs, email }: Partie<'devis'> & { secteurs: Secteur[]; email: string }) {
  const { langue, ui } = await contexte()
  return (
    <section className="pro-quote" id="devis" tabIndex={-1} aria-labelledby="pro-title">
      <div className="wrap">
        <div>
          <div className="label">{t.label}</div>
          <h2 id="pro-title">
            <Titre texte={t.titre} />
          </h2>
          <p>{t.texte}</p>
          <a className="mail" href={`mailto:${email}`}>
            <Icone id="mail" />
            {email}
          </a>
        </div>
        <EnvoiForm id="pro-form" langue={langue} ui={ui.envoi}>
          <div className="pair">
            <label>
              {ui.champs.nom}
              <input name="nom" maxLength={100} autoComplete="name" required />
            </label>
            <label>
              {ui.champs.entreprise}
              <input name="societe" maxLength={120} autoComplete="organization" required />
            </label>
          </div>
          <label>
            {ui.champs.secteur}
            <span className="select">
              <select name="secteur" required>
                <option value="">{ui.champs.secteurChoisir}</option>
                {secteurs.map((s, i) => (
                  // « activité|libellé » : l'activité range la demande dans le back-office (voir EnvoiForm).
                  <option key={i} value={`${s.icone === 'magasin2' ? 'retail' : 'foodservice'}|${s.equipe}`}>
                    {s.titre}
                  </option>
                ))}
                <option value="other|Autre activité">{ui.champs.secteurAutre}</option>
              </select>
              <Icone id="chevron" />
            </span>
          </label>
          <div className="pair">
            <label>
              {ui.champs.telephone}
              <input type="tel" dir="ltr" name="telephone" maxLength={40} autoComplete="tel" />
            </label>
            <label>
              {ui.champs.email}
              <input type="email" dir="ltr" name="email" maxLength={150} autoComplete="email" required />
            </label>
          </div>
          <label>
            {ui.champs.message}
            <textarea
              name="message"
              rows={4}
              maxLength={2500}
              required
              placeholder={ui.champs.proEx}
            />
          </label>
        </EnvoiForm>
      </div>
    </section>
  )
}
