import type { CSSProperties } from 'react'
import { LaBayaHero, type FamilleHero } from '@/components/labaya-hero/LaBayaHero'
import { slugify } from '@/lib/slugify'
import { productHref } from '@/v2/adresses'
import type { Catalogue, Fiche } from '@/v2/catalogue'
import type { Contenu } from '@/v2/champs'
import { getCatalogue, getPage } from '@/v2/lire'
import type { pages } from '@/v2/pages'
import { remplacer } from '@/v2/langue'
import { Frame } from '../shared/Frame'
import { Icone } from '../shared/Icone'
import { Image } from '../shared/Image'
import { contexte } from '../shared/langue'
import { Riche, Titre } from '../shared/Texte'
import { Newsletter } from './Newsletter'

type Textes = Contenu<typeof pages.accueil>
type Partie<K extends keyof Textes> = { t: Textes[K] }

export async function Accueil({ plate = 0 }: { plate?: 0 | 1 | 2 }) {
  const { langue, ui, lien } = await contexte()
  const [t, { fiches }] = await Promise.all([getPage('accueil', langue), getCatalogue(langue)])
  return (
    <Frame
      active="Accueil"
      className="home"
      banner={
        <LaBayaHero
          embedded
          langue={langue}
          ui={ui.hero}
          initialPlate={plate}
          label={t.hero.label}
          titre={<Titre texte={t.hero.titre} />}
          texte={t.hero.texte}
          bouton={t.hero.bouton}
          familles={[t.heroFrites, t.heroLegumes, t.heroFruits].map((f) => familleHero(f, fiches))}
          productsHref={lien('/produits')}
          contactHref={lien('/contact')}
        />
      }
    >
      <main className="content">
        <PointsForts t={t.atouts} />
        <Gammes t={t.gammes} />
        <Publics t={t.publics} />
        <CollectionNile t={t.nile} fiches={fiches} />
        <Logistique t={t.logistique} />
        <Partenaires t={t.enseignes} />
        <Questions t={t.faq} questions={questionsAccueil(t, fiches)} />
        <Newsletter langue={langue} ui={ui.newsletter} titre={t.newsletter.titre} texte={t.newsletter.texte} />
      </main>
    </Frame>
  )
}

/** Points du hero : un produit retiré du catalogue n'a plus de point. */
const familleHero = (f: Textes['heroFrites'], fiches: Fiche[]): FamilleHero => ({
  nom: f.nom,
  photo: f.photo,
  points: f.points.flatMap((p) => {
    const fiche = fiches.find((x) => x.slug === p.produit)
    if (!fiche) return []
    return [{ x: p.x, y: p.y, slug: fiche.slug, nom: fiche.name, marque: fiche.brand, image: fiche.photo.src, texte: p.texte || fiche.lead, idee: p.idee }]
  }),
})

/** Compté dans le catalogue : la réponse reste juste quand un produit est ajouté ou retiré. */
export const questionsAccueil = (t: Textes, fiches: Catalogue['fiches']) => {
  const n = (famille: Fiche['family']) => fiches.filter((f) => f.family === famille).length
  const nombres = { produits: fiches.length, legumes: n('legumes'), fruits: n('fruits'), frites: n('frites') }
  return t.faq.liste.map((x) => ({ question: remplacer(x.question, nombres), reponse: remplacer(x.reponse, nombres) }))
}

function PointsForts({ t }: Partie<'atouts'>) {
  return (
    <section id="labaya" className="why">
      <div className="wrap why-inner">
        <h2>
          <Titre texte={t.titre} />
        </h2>
        {t.liste.map((a, i) => (
          <div key={i}>
            <svg className="engraving">
              <use href={'#' + a.icone} />
            </svg>
            <h3>{a.titre}</h3>
            <p>{a.texte}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
async function Gammes({ t }: Partie<'gammes'>) {
  const { lien } = await contexte()
  return (
    <section id="produits" className="products space wrap">
      <div className="heading">
        <div className="label">{t.label}</div>
        <h2>
          <Titre texte={t.titre} />
        </h2>
        <p className="range-intro-home">{t.texte}</p>
      </div>
      <div className="product-grid">
        {t.liste.map((g, i) => (
          <a key={i} className="tile" href={lien(g.lien)}>
            <span className="crop">
              <Image photo={g.photo} sizes="(max-width: 1000px) 50vw, 25vw" />
            </span>
            <span className="caption">
              <span className="kicker">{g.marque}</span>
              <span className="name">{g.nom}</span>
              <span className="plus" aria-hidden="true">
                <Icone id="go" />
              </span>
            </span>
          </a>
        ))}
      </div>
      <a className="explore-all" href={lien('/produits')}>
        {t.bouton} <Icone id="go" />
      </a>
    </section>
  )
}
async function Publics({ t }: Partie<'publics'>) {
  const { ui, lien } = await contexte()
  const sizes = '(max-width: 760px) 100vw, 50vw'
  return (
    <section id="profils" className="profiles wrap" aria-label={ui.accueil.publics}>
      <article>
        <Image photo={t.proPhoto} sizes={sizes} />
        <div>
          <h2>
            <Titre texte={t.proTitre} />
          </h2>
          <p>{t.proTexte}</p>
          <a className="btn light" href={lien('/professionnels')}>
            {t.proBouton}
          </a>
        </div>
      </article>
      <article>
        <Image photo={t.maisonPhoto} sizes={sizes} />
        <div>
          <h2>
            <Titre texte={t.maisonTitre} />
          </h2>
          <p>{t.maisonTexte}</p>
          <a className="btn light" href={lien('/particuliers')}>
            {t.maisonBouton} <Icone id="go" />
          </a>
        </div>
      </article>
    </section>
  )
}
async function CollectionNile({ t, fiches }: Partie<'nile'> & { fiches: Fiche[] }) {
  const { langue, ui } = await contexte()
  const sachets = t.produits.flatMap((x) => fiches.find((f) => f.slug === x.produit) ?? [])
  if (!sachets.length) return null
  return (
    <section
      id="the-nile"
      className="collection space wrap"
      aria-label={ui.accueil.sachets}
      aria-roledescription={ui.accueil.carrousel}
    >
      <div className="collection-top">
        <div>
          <div className="label">{t.label}</div>
          <h2>
            <Titre texte={t.titre} />
          </h2>
        </div>
        <div className="controls">
          <button
            className="circle shelf-play"
            aria-label={ui.accueil.suspendreSachets}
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
            aria-label={ui.accueil.precedents}
            aria-controls="catalogue"
            type="button"
          >
            <svg className="ico">
              <use href="#chevron" />
            </svg>
          </button>
          <button
            className="circle next"
            aria-label={ui.accueil.suivants}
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
        {t.texte}
      </p>
      <div className="shelf" id="catalogue">
        {sachets.map((f) => (
          <a key={f.slug} className="pack" href={productHref(f.slug, langue)}>
            <span className="pack-art">
              <img width={500} height={500} src={(f.sachet ?? f.photo).src} alt="" loading="lazy" />
            </span>
            <span>{f.name}</span>
          </a>
        ))}
      </div>
      <div className="meter" aria-hidden="true">
        <span />
      </div>
      <p className="note">{t.note}</p>
    </section>
  )
}
function Logistique({ t }: Partie<'logistique'>) {
  return (
    <section id="logistique" className="logistics">
      <div className="wrap">
        <div className="truck-photo">
          <Image photo={t.photo} sizes="(max-width: 760px) 90vw, 45vw" />
        </div>
        <div className="log-copy">
          <div className="label">{t.label}</div>
          <h2>
            <Titre texte={t.titre} />
          </h2>
          <p>{t.texte}</p>
          <ul>
            {t.liste.map((a, i) => (
              <li key={i}>
                <Icone id={a.icone} />
                {a.texte}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
async function Partenaires({ t }: Partie<'enseignes'>) {
  const { ui } = await contexte()
  // Les logos défilent à partir de 3 : en dessous, leurs copies ne remplissent pas la largeur.
  const defile = t.liste.length >= 3
  return (
    <section className={defile ? 'trust wrap running' : 'trust wrap'} id="partenaires" aria-labelledby="trust-title">
      <div className="label">{t.label}</div>
      <div className="trust-heading">
        <h2 id="trust-title">
          <Titre texte={t.titre} />
        </h2>
        {defile && <button type="button" aria-label={ui.accueil.suspendreLogos} aria-controls="logo-track">
          <svg viewBox="0 0 24 24" className="ico" aria-hidden="true">
            <path d="M9 6v12m6-12v12" />
            <path d="M8 5l11 7-11 7Z" />
          </svg>
        </button>}
      </div>
      <p className="trust-intro">{t.texte}</p>
      <div className="trust-window">
        <div id="logo-track" style={{ '--period': `${t.liste.length * 6}s` } as CSSProperties}>
          <Enseignes liste={t.liste} />
          {defile && (
            <>
              <Enseignes liste={t.liste} copie />
              <Enseignes liste={t.liste} copie />
            </>
          )}
        </div>
      </div>
    </section>
  )
}
/** Logos des enseignes, aussi affichés sur la page Particuliers. `copie` : répétés pour le défilement. */
export function Enseignes({ liste, copie = false }: { liste: Textes['enseignes']['liste']; copie?: boolean }) {
  return (
    <ul aria-hidden={copie || undefined}>
      {liste.map((e, i) => (
        <li key={i}>
          {e.logo ? (
            // La classe règle la taille des logos connus : « Géant » → geant.
            <Image className={slugify(e.nom)} photo={e.logo} alt={e.nom} />
          ) : (
            <span className="wordmark">{e.nom}</span>
          )}
        </li>
      ))}
    </ul>
  )
}
function Questions({ t, questions }: Partie<'faq'> & { questions: ReturnType<typeof questionsAccueil> }) {
  return (
    <section id="faq" className="faq wrap space">
      <div>
        <div className="label">{t.label}</div>
        <h2>
          <Titre texte={t.titre} />
        </h2>
        <p className="faq-intro">{t.texte}</p>
      </div>
      <div className="questions">
        {questions.map((x) => (
          <details key={x.question}>
            <summary>{x.question}</summary>
            <p>
              <Riche texte={x.reponse} />
            </p>
          </details>
        ))}
      </div>
    </section>
  )
}
