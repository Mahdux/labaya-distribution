import { recipeHref } from '@/v2/adresses'
import { FAMILLES, type Catalogue, type Reglages } from '@/v2/catalogue'
import type { Contenu } from '@/v2/champs'
import { compter } from '@/v2/langue'
import { getCatalogue, getMagasins, getPage, getReglages } from '@/v2/lire'
import type { pages } from '@/v2/pages'
import { Enseignes } from '../accueil/Accueil'
import { Frame } from '../shared/Frame'
import { Icone } from '../shared/Icone'
import { Image } from '../shared/Image'
import { contexte } from '../shared/langue'
import { Reseaux } from '../shared/Reseaux'
import { Titre } from '../shared/Texte'
import { StoreFinder } from './StoreFinder'

type Textes = Contenu<typeof pages.particuliers>
type Partie<K extends keyof Textes> = { t: Textes[K] }

export async function Particuliers() {
  const { langue, ui } = await contexte()
  const [t, accueil, catalogue, magasins, reglages] = await Promise.all([
    getPage('particuliers', langue),
    getPage('accueil', langue),
    getCatalogue(langue),
    getMagasins(langue),
    getReglages(langue),
  ])
  return (
    <Frame active="Particuliers" chemin="/particuliers" className="company families">
      <main id="contenu">
        <Introduction t={t.intro} />
        <Familles t={t.familles} fiches={catalogue.fiches} />
        <Idees t={t.idees} recettes={catalogue.recettes} />
        <section className="retail" id="points-de-vente">
          <div className="wrap">
            <div>
              <div className="label">{t.magasins.label}</div>
              <h2>
                <Titre texte={t.magasins.titre} />
              </h2>
              <p>{t.magasins.texte}</p>
              <Enseignes liste={accueil.enseignes.liste} />
            </div>
            <StoreFinder
              {...magasins}
              langue={langue}
              ui={{ ...ui.magasins, familles: ui.familles, effacer: ui.commun.effacer, nombre: ui.unites.magasins, pays: ui.seo.pays }}
            />
          </div>
        </section>
        <Actualites t={t.reseaux} reglages={reglages} />
      </main>
    </Frame>
  )
}
async function Introduction({ t }: Partie<'intro'>) {
  const { lien } = await contexte()
  return (
    <section className="family-intro wrap">
      <div>
        <div className="label">{t.label}</div>
        <h1>
          <Titre texte={t.titre} />
        </h1>
        <p>{t.texte}</p>
        <a className="btn" href={lien('/produits')}>
          {t.bouton} <Icone id="go" />
        </a>
      </div>
      <Image photo={t.photo} prioritaire sizes="(max-width: 760px) 90vw, 44vw" />
    </section>
  )
}
async function Familles({ t, fiches }: Partie<'familles'> & Pick<Catalogue, 'fiches'>) {
  const { langue, ui, lien } = await contexte()
  return (
    <section className="home-range">
      <div className="wrap">
        <div>
          <div className="label">{t.label}</div>
          <h2>
            <Titre texte={t.titre} />
          </h2>
          <p>{t.texte}</p>
        </div>
        <div className="food-links">
          {FAMILLES.map((id) => {
            const n = fiches.filter((f) => f.family === id).length
            if (!n) return null
            return (
              <a key={id} href={lien(`/produits#${id}`)}>
                <Image photo={t[id]} alt="" sizes="(max-width: 760px) 26vw, 14vw" />
                <span className="food-name">{ui.familles[id]}</span>{' '}
                <span className="food-count">
                  {compter(langue, ui.unites.produits, n)}
                </span>
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
async function Idees({ t, recettes }: Partie<'idees'> & Pick<Catalogue, 'recettes'>) {
  const { langue, ui, lien } = await contexte()
  const choisies = t.recettes.flatMap((x) => recettes.find((r) => r.slug === x.recette) ?? [])
  if (!choisies.length) return null
  return (
    <section className="ideas wrap">
      <div className="label">{t.label}</div>
      <h2>
        <Titre texte={t.titre} />
      </h2>
      <p>{t.texte}</p>
      <div className="idea-cards">
        {choisies.map((r) => (
          <a key={r.slug} className="idea-card" href={recipeHref(r, langue)}>
            <span className="idea-photo">
              <Image photo={r.image} alt="" sizes="(max-width: 760px) 46vw, 23vw" />
            </span>
            <span className="idea-meta">
              <span>
                <Icone id="clock" />
                {r.time}
              </span>
              <span>{ui.familles[r.category]}</span>
            </span>
            <span className="idea-name">{r.title}</span>
          </a>
        ))}
      </div>
      <a className="btn" href={lien('/recettes')}>
        {t.bouton} <Icone id="go" />
      </a>
    </section>
  )
}
async function Actualites({ t, reglages }: Partie<'reseaux'> & { reglages: Reglages }) {
  const { ui } = await contexte()
  return (
    <section className="updates wrap">
      <div>
        <div className="label">{t.label}</div>
        <h2>
          <Titre texte={t.titre} />
        </h2>
        <p>{t.texte}</p>
      </div>
      <div className="social-icons">
        <Reseaux reglages={reglages} libelle={ui.magasins.laBayaSur} />
      </div>
    </section>
  )
}
