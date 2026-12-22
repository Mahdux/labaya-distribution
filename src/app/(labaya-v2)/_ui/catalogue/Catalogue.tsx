/* eslint-disable @next/next/no-html-link-for-pages -- liens classiques voulus : chaque page recharge ses interactions */
import type { Famille, Fiche } from '@/v2/catalogue'
import { CATEGORIE } from '@/v2/catalogue'
import type { Contenu } from '@/v2/champs'
import { getCatalogue, getPage, getReglages } from '@/v2/lire'
import type { pages } from '@/v2/pages'
import { EnvoiForm } from '../contact/EnvoiForm'
import { Frame } from '../shared/Frame'
import { Icone } from '../shared/Icone'
import { Image } from '../shared/Image'
import { Sheet } from '../shared/Sheet'
import { Titre } from '../shared/Texte'
import { ProductCard } from './ProductCard'

type Textes = Contenu<typeof pages.produits>
type Partie<K extends keyof Textes> = { t: Textes[K] }

const ICONE: Record<Famille, string> = { legumes: 'carotte', fruits: 'fruit', frites: 'pomme' }

export async function Catalogue() {
  const [t, { fiches }, { email }] = await Promise.all([getPage('produits'), getCatalogue(), getReglages()])
  return (
    <Frame active="Catalogue" className="catalog-page" banner={<Banner t={t.intro} />}>
      <main id="contenu">
        <CatalogueProduits t={t.familles} fiches={fiches} />
        <Contact t={t.contact} email={email} />
      </main>
    </Frame>
  )
}
function CatalogueProduits({ t, fiches }: Partie<'familles'> & { fiches: Fiche[] }) {
  // Une famille sans produit publié n'est pas affichée.
  const familles = (['legumes', 'fruits', 'frites'] as const)
    .map((id) => ({ id, produits: fiches.filter((f) => f.family === id) }))
    .filter((f) => f.produits.length)
  return (
    <section aria-label="Catalogue LaBaya" className="range-list">
      <div className="filters">
        <div className="wrap filters-inner">
          <div
            className="series"
            role="navigation"
            aria-label="Accès aux gammes"
          >
            {familles.map(({ id }) => (
              <a key={id} href={`#${id}`}>
                <Icone id={ICONE[id]} />
                {CATEGORIE[id]}
              </a>
            ))}
          </div>
          <div className="find">
            <svg className="ico" aria-hidden="true">
              <use href="#loupe" />
            </svg>
            <input
              type="search"
              placeholder="Rechercher un produit"
              id="recherche"
              aria-label="Rechercher un produit ou une marque"
              aria-controls="resultats"
              autoComplete="off"
              maxLength={80}
            />
            <button
              type="button"
              aria-label="Effacer la recherche"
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
            aria-label="Ma sélection, 0 produit"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#favori" />
            </svg>
            <span>Ma sélection</span>
            <b>0</b>
          </button>
        </div>
      </div>
      <div className="wrap results-zone">
        <p id="annonce" className="annonce" role="status" />
        <div className="result-meta" hidden>
          <p id="total" />
          <a id="devis-selection" className="meta-devis" href="/labaya-v2.preview/contact?demande=devis#formulaire" hidden>
            Demander un devis
          </a>
          <button className="unfilter" type="button">
            Tout afficher{' '}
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
                  <ProductCard key={f.slug} fiche={f} eager={k === 0 && i < 6} />
                ))}
              </div>
            </section>
          ))}
        </div>
        <div className="nothing" hidden>
          <h2>Aucun produit trouvé</h2>
          <p>Essayez un autre nom de produit ou de marque.</p>
          <button className="btn unfilter" type="button">
            Voir tous les produits{' '}
            <svg className="ico" aria-hidden="true">
              <use href="#go" />
            </svg>
          </button>
        </div>
        <div className="ref-bottom">
          <p>{t.note}</p>
          <a href="#accueil" className="top-link">
            Haut de page{' '}
            <svg className="ico" aria-hidden="true">
              <use href="#go" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  )
}
function Contact({ t, email }: Partie<'contact'> & { email: string }) {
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
      <Sheet id="contact-dialog" labelledBy="contact-dialog-title" width={620}>
        <div className="lb-sheet-body">
        <h2 id="contact-dialog-title">
          Nous <em>contacter</em>
        </h2>
        <a className="mail" href={`mailto:${email}`}>
          {email}
        </a>
        <EnvoiForm id="request">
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
          <div className="locality" hidden>
            <label>
              <span className="city-label">Votre ville</span>
              <input
                name="ville"
                autoComplete="address-level2"
                maxLength={80}
                placeholder="Votre ville"
              />
            </label>
            <label className="quantities">
              Quantités souhaitées
              <input
                maxLength={140}
                name="volumes"
                placeholder="Ex. 5 cartons de chaque"
              />
            </label>
          </div>
          <label>
            Message
            <textarea
              required
              rows={3}
              name="message"
              maxLength={2500}
              placeholder="Quels produits vous intéressent ?"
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
