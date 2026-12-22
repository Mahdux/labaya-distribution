import type { Famille, Fiche } from '@/v2/catalogue'
import { FAMILLES } from '@/v2/catalogue'
import type { Contenu } from '@/v2/champs'
import { compter, remplacer } from '@/v2/langue'
import { getCatalogue, getPage, getReglages } from '@/v2/lire'
import type { pages } from '@/v2/pages'
import { SUJETS } from '@/v2/produit'
import { EnvoiForm } from '../contact/EnvoiForm'
import { Frame } from '../shared/Frame'
import { Icone } from '../shared/Icone'
import { Image } from '../shared/Image'
import { contexte } from '../shared/langue'
import { Sheet } from '../shared/Sheet'
import { Titre } from '../shared/Texte'
import { ProductCard } from './ProductCard'

type Textes = Contenu<typeof pages.produits>
type Partie<K extends keyof Textes> = { t: Textes[K] }

const ICONE: Record<Famille, string> = { legumes: 'carotte', fruits: 'fruit', frites: 'pomme' }

export async function Catalogue() {
  const { langue } = await contexte()
  const [t, { fiches }, { email }] = await Promise.all([getPage('produits', langue), getCatalogue(langue), getReglages(langue)])
  return (
    <Frame active="Catalogue" chemin="/produits" className="catalog-page" banner={<Banner t={t.intro} />}>
      <main id="contenu">
        <CatalogueProduits t={t.familles} fiches={fiches} />
        <Contact t={t.contact} email={email} />
      </main>
    </Frame>
  )
}
async function CatalogueProduits({ t, fiches }: Partie<'familles'> & { fiches: Fiche[] }) {
  const { langue, ui, lien } = await contexte()
  // Sur le site arabe, on trouve aussi un produit par son nom français.
  const francais = langue === 'ar' ? (await getCatalogue('fr')).fiches : []
  // Une famille sans produit publié n'est pas affichée.
  const familles = FAMILLES.map((id) => ({ id, produits: fiches.filter((f) => f.family === id) }))
    .filter((f) => f.produits.length)
  return (
    <section aria-label={ui.catalogue.titre} className="range-list">
      <div className="filters">
        <div className="wrap filters-inner">
          <div
            className="series"
            role="navigation"
            aria-label={ui.catalogue.acces}
          >
            {familles.map(({ id }) => (
              <a key={id} href={`#${id}`}>
                <Icone id={ICONE[id]} />
                {ui.familles[id]}
              </a>
            ))}
          </div>
          <div className="find">
            <svg className="ico" aria-hidden="true">
              <use href="#loupe" />
            </svg>
            <input
              type="search"
              placeholder={ui.catalogue.rechercher}
              id="recherche"
              aria-label={ui.catalogue.rechercherAide}
              aria-controls="resultats"
              autoComplete="off"
              maxLength={80}
            />
            <button
              type="button"
              aria-label={ui.commun.effacer}
              id="effacer"
              hidden
            >
              <svg className="ico" aria-hidden="true">
                <use href="#cross" />
              </svg>
            </button>
          </div>
          <button
            id="voir-selection"
            className="selection-btn"
            type="button"
            aria-pressed="false"
            aria-label={remplacer(ui.recherche.selectionCompte, { produits: compter(langue, ui.unites.produits, 0) })}
          >
            <svg className="ico" aria-hidden="true">
              <use href="#favori" />
            </svg>
            <span>{ui.catalogue.selection}</span>
            <b>0</b>
          </button>
        </div>
      </div>
      <div className="wrap results-zone">
        <p id="annonce" className="annonce" role="status" />
        <div className="result-meta" hidden>
          <p id="total" />
          <a id="devis-selection" className="meta-devis" href={lien('/contact?demande=devis#formulaire')} hidden>
            {ui.commun.devis}
          </a>
          <button className="unfilter" type="button">
            {ui.catalogue.afficher}{' '}
            <svg className="ico" aria-hidden="true">
              <use href="#cross" />
            </svg>
          </button>
        </div>
        <div id="resultats">
          {familles.map(({ id, produits }, k) => (
            <section key={id} id={id} className="family" aria-labelledby={`${id}-title`}>
              <div className="family-heading">
                <h2 id={`${id}-title`}>
                  <Titre texte={t[`${id}Titre`]} />
                </h2>
                <p>{t[`${id}Texte`]}</p>
              </div>
              <div className="references">
                {produits.map((f, i) => (
                  <ProductCard key={f.slug} fiche={f} alias={francais.find((x) => x.slug === f.slug)?.name} eager={k === 0 && i < 6} />
                ))}
              </div>
            </section>
          ))}
        </div>
        <div className="nothing" hidden>
          <h2>{ui.catalogue.aucun}</h2>
          <p>{ui.catalogue.essayez}</p>
          <button className="btn unfilter" type="button">
            {ui.catalogue.voirTous}{' '}
            <svg className="ico" aria-hidden="true">
              <use href="#go" />
            </svg>
          </button>
        </div>
        <div className="ref-bottom">
          <p>{t.note}</p>
          <a href="#accueil" className="top-link">
            {ui.catalogue.haut}{' '}
            <svg className="ico" aria-hidden="true">
              <use href="#go" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  )
}
async function Contact({ t, email }: Partie<'contact'> & { email: string }) {
  const { langue, ui } = await contexte()
  return (
    <section
      id="contact"
      className="catalog-contact"
      aria-labelledby="contact-title"
    >
      <div className="wrap">
        <div>
          <h2 id="contact-title">
            <Titre texte={t.titre} />
          </h2>
          <p>{t.texte}</p>
        </div>
        <button type="button" className="btn" id="contact-open">
          <svg className="ico" aria-hidden="true">
            <use href="#mail" />
          </svg>
          {t.bouton}
        </button>
      </div>
      <Sheet id="contact-dialog" labelledBy="contact-dialog-title" closeLabel={ui.commun.fermer} width={620}>
        <div className="lb-sheet-body">
        <h2 id="contact-dialog-title">
          <Titre texte={ui.contact.nous} />
        </h2>
        <a className="mail" href={`mailto:${email}`}>
          {email}
        </a>
        <EnvoiForm id="request" langue={langue} ui={ui.envoi}>
          <div className="pair">
            <label>
              {ui.champs.nomSociete}
              <input
                required
                name="nom"
                maxLength={80}
                placeholder={ui.champs.nomPlaceholder}
                autoComplete="name"
              />
            </label>
            <label>
              {ui.champs.email}
              <input
                type="email"
                dir="ltr"
                required
                name="email"
                maxLength={150}
                autoComplete="email"
                placeholder="vous@exemple.tn"
              />
            </label>
          </div>
          <label>
            {ui.champs.objet}
            <span className="select">
              <select name="sujet">
                {(['renseignement', 'devis', 'magasin', 'autre'] as const).map((s) => (
                  <option key={s} value={SUJETS[s]}>
                    {ui.sujets[s]}
                  </option>
                ))}
              </select>
              <svg className="ico">
                <use href="#chevron" />
              </svg>
            </span>
          </label>
          <div className="locality" hidden>
            <label>
              <span className="city-label">{ui.champs.ville}</span>
              <input
                name="ville"
                autoComplete="address-level2"
                maxLength={80}
                placeholder={ui.champs.ville}
              />
            </label>
            <label className="quantities">
              {ui.champs.quantites}
              <input
                maxLength={140}
                name="volumes"
                placeholder={ui.champs.quantitesEx}
              />
            </label>
          </div>
          <label>
            {ui.champs.message}
            <textarea
              required
              rows={3}
              name="message"
              maxLength={2500}
              placeholder={ui.champs.interessent}
            />
          </label>
        </EnvoiForm>
      </div>
      </Sheet>
    </section>
  )
}
function Banner({ t }: Partie<'intro'>) {
  return (
    <div className="range-head">
      <div className="wrap">
        <div className="range-intro">
          <h1>
            <Titre texte={t.titre} />
          </h1>
          <p>{t.texte}</p>
        </div>
        <div className="dishes" aria-hidden="true">
          {[t.photo1, t.photo2, t.photo3].map((p, i) => (
            <Image key={i} photo={p} alt="" loading="eager" sizes="(max-width: 760px) 40vw, 20vw" />
          ))}
        </div>
      </div>
    </div>
  )
}
