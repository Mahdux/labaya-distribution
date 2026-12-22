import type { Contenu } from '@/v2/champs'
import { getPage } from '@/v2/lire'
import type { pages } from '@/v2/pages'
import { Frame } from '../shared/Frame'
import { Icone } from '../shared/Icone'
import { Image } from '../shared/Image'
import { Sheet } from '../shared/Sheet'
import { contexte } from '../shared/langue'
import { Paragraphes, Titre } from '../shared/Texte'

type Textes = Contenu<typeof pages.societe>
type Partie<K extends keyof Textes> = { t: Textes[K] }

export async function Societe() {
  const { langue } = await contexte()
  const t = await getPage('societe', langue)
  return (
    <Frame active="Societe" chemin="/societe" className="company">
      <main id="contenu">
        <Introduction t={t.intro} />
        <Histoire t={t.histoire} />
        <Metier t={t.metier} />
        <Evolution t={t.evolution} />
        <Engagements t={t.engagements} />
        <Certifications t={t.certifications} />
        <Contact t={t.contact} />
      </main>
    </Frame>
  )
}
function Introduction({ t }: Partie<'intro'>) {
  return (
    <section className="intro wrap" aria-labelledby="titre">
      <div>
        <div className="label">{t.label}</div>
        <h1 id="titre">
          <Titre texte={t.titre} blocs />
        </h1>
        <p>{t.texte}</p>
        <a className="story-link" href="#qui-sommes-nous">
          <span>
            <Icone id="go" />
          </span>
          {t.lien}
        </a>
      </div>
      <div className="fleet">
        <Image photo={t.photo} prioritaire sizes="(max-width: 740px) 90vw, (max-width: 1632px) 49vw, 788px" />
      </div>
    </section>
  )
}
function Histoire({ t }: Partie<'histoire'>) {
  return (
    <section className="story" id="qui-sommes-nous" aria-labelledby="histoire">
      <div className="wrap pair-grid">
        <div>
          <div className="label">{t.label}</div>
          <h2 id="histoire">
            <Titre texte={t.titre} />
          </h2>
        </div>
        <div className="company-copy">
          <Paragraphes texte={t.texte} />
        </div>
      </div>
    </section>
  )
}
const METIER = {
  magasin: (<path d="M6 18v16h28V18M4 14l3-8h26l3 8a4 4 0 0 1-8 0 4 4 0 0 1-8 0 4 4 0 0 1-8 0 4 4 0 0 1-8 0ZM12 14l1.5-8M20 14V6m8 8-1.5-8M11 34V23h8v11m4-11h7v6h-7z" />),
  cloche: (<path d="M4 28h32l-4 5H8zM6 24a14 14 0 0 1 28 0ZM20 10V8m-3-2h6M11 20q1.7-4.4 6-5.5" />),
  maison: (<path d="M4 17 20 4l16 13M8 14v20h24V14M20 29s-7-4.2-7-8a3.8 3.8 0 0 1 7-2 3.8 3.8 0 0 1 7 2c0 3.8-7 8-7 8Z" />),
}
const VALEUR = {
  feuille: (<path d="M11 36C5 13 23 14 39 6c1 20-4 36-24 30M6 42l24-24m-11 11V19m5 5h9" />),
  bouclier: (<><path d="M24 4c5 4 11 6 17 7 0 17-4 25-17 33C11 36 7 28 7 11c6-1 12-3 17-7Z" /> <path d="m16 23 6 6 11-12" /></>),
  horloge: (<path d="M8 27a18 18 0 1 1 7 10M25 13v11l8 4M3 22h9m-7 7h9m-6 7h9" />),
  equipe: (<><circle cx="17" cy="16" r="7" /> <path d="M4 39v-2c0-7 5-11 13-11s13 4 13 11v2ZM29 10a7 7 0 0 1 0 13m4 4q11 1 11 12h-9" /></>),
}

function Metier({ t }: Partie<'metier'>) {
  return (
    <section className="clients pair-grid wrap" aria-labelledby="metier">
      <Image className="kitchen" photo={t.photo} sizes="(max-width: 760px) 90vw, 44vw" />
      <div className="company-copy">
        <div className="label">{t.label}</div>
        <h2 id="metier">
          <Titre texte={t.titre} />
        </h2>
        <p>{t.texte}</p>
        <ul className="audiences">
          {t.liste.map((c, i) => (
            <li key={i}>
              <svg className="ico" viewBox="0 0 40 40" aria-hidden="true">
                {METIER[c.icone]}
              </svg>
              <div>
                <h3>{c.titre}</h3>
                <p>{c.texte}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
async function Evolution({ t }: Partie<'evolution'>) {
  const { lien } = await contexte()
  return (
    <section className="growth pair-grid wrap" aria-labelledby="evolution">
      <div className="company-copy">
        <div className="label">{t.label}</div>
        <h2 id="evolution">
          <Titre texte={t.titre} />
        </h2>
        <Paragraphes texte={t.texte} />
        <a className="range-cta" href={lien('/produits#frites')}>
          {t.lien} <Icone id="go" />
        </a>
      </div>
      <div className="brand-photo" aria-hidden="true">
        <Image className="crown" photo={t.photo1} alt="" sizes="(max-width: 760px) 54vw, 27vw" />
        <Image className="crispy" photo={t.photo2} alt="" sizes="(max-width: 760px) 54vw, 27vw" />
      </div>
    </section>
  )
}
function Engagements({ t }: Partie<'engagements'>) {
  return (
    <section className="values" aria-labelledby="vision">
      <div className="wrap">
        <div className="belief">
          <div className="label">{t.label}</div>
          <h2 id="vision">
            <Titre texte={t.titre} />
          </h2>
          <p>{t.texte}</p>
        </div>
        <ul className="principles">
          {t.liste.map((v, i) => (
            <li key={i}>
              <svg className="ico" viewBox="0 0 48 48" aria-hidden="true">
                {VALEUR[v.icone]}
              </svg>
              <h3>{v.titre}</h3>
              <p>{v.texte}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
async function Certifications({ t }: Partie<'certifications'>) {
  const { ui } = await contexte()
  return (
    <section className="quality pair-grid wrap" id="certifications" aria-labelledby="qualite">
      <div className="company-copy">
        <div className="label">{t.label}</div>
        <h2 id="qualite">
          <Titre texte={t.titre} />
        </h2>
        <Paragraphes texte={t.texte} />
      </div>
      <div className="documents">
        {t.liste.map((c, i) => (
          <a key={i} href={c.image.src} className="certificate">
            <Image photo={c.image} alt="" sizes="(max-width: 760px) 30vw, 12vw" />
            <span>
              <strong>{c.nom}</strong>
              {c.texte}
              <small>{t.lien}</small>
            </span>
            <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6M7 10h6m-3-3v6" />
            </svg>
          </a>
        ))}
      </div>
      <Sheet id="certificate-view" labelledBy="certificate-title" closeLabel={ui.societe.fermer} width={760}>
        <div className="doc-bar">
          <strong id="certificate-title">{ui.societe.certificat}</strong>
          <a href={t.liste[0].image.src} download aria-label={ui.societe.telecharger}>
            <Icone id="dl" />
          </a>
        </div>
        <div className="doc-scroll">
          <img src={t.liste[0].image.src} alt="" />
        </div>
      </Sheet>
    </section>
  )
}
async function Contact({ t }: Partie<'contact'>) {
  const { lien } = await contexte()
  return (
    <section id="contact" className="connect" aria-labelledby="contact-title">
      <Image photo={t.photo} alt="" sizes="100vw" />
      <div className="wrap">
        <h2 id="contact-title">
          <Titre texte={t.titre} />
        </h2>
        <p>{t.texte}</p>
        <a href={lien('/contact')} className="btn light">
          <Icone id="mail" />
          {t.bouton}
        </a>
      </div>
    </section>
  )
}
