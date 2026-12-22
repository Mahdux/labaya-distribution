/* eslint-disable @next/next/no-html-link-for-pages -- liens classiques voulus : chaque page recharge ses interactions */
import { Frame } from '../shared/Frame'
import { Sheet } from '../shared/Sheet'
import { ProductCard } from './ProductCard'
import { legumes, fruits, frites } from './products'
export function Catalogue() {
  return (
    <Frame active="Catalogue" className="catalog-page" banner={<Banner />}>
      <main id="contenu">
        <CatalogueProduits />
        <Contact />
      </main>
    </Frame>
  )
}
function CatalogueProduits() {
  return (
    <section aria-label="Catalogue LaBaya" className="range-list">
      <div className="filters">
        <div className="wrap filters-inner">
          <div
            className="series"
            role="navigation"
            aria-label="Accès aux gammes"
          >
            <a href="#legumes">
              <svg className="ico" aria-hidden="true">
                <use href="#carotte" />
              </svg>
              Légumes
            </a>
            <a href="#fruits">
              <svg className="ico" aria-hidden="true">
                <use href="#fruit" />
              </svg>
              Fruits
            </a>
            <a href="#frites">
              <svg className="ico" aria-hidden="true">
                <use href="#pomme" />
              </svg>
              Frites
            </a>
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
          <section
            id="legumes"
            className="family"
            aria-labelledby="legumes-title"
          >
            <div className="family-heading">
              <h2 id="legumes-title">
                Nos légumes <em>surgelés</em>
              </h2>
              <p>Des légumes toute l’année dans vos cuisines.</p>
            </div>
            <div className="references">
              {legumes.map((product, i) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  family="legumes"
                  eager={i < 6}
                />
              ))}
            </div>
          </section>
          <section
            id="fruits"
            className="family"
            aria-labelledby="fruits-title"
          >
            <div className="family-heading">
              <h2 id="fruits-title">
                Nos fruits <em>surgelés</em>
              </h2>
              <p>Des fruits pour vos smoothies, coulis et desserts.</p>
            </div>
            <div className="references">
              {fruits.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  family="fruits"
                />
              ))}
            </div>
          </section>
          <section
            id="frites"
            className="family"
            aria-labelledby="frites-title"
          >
            <div className="family-heading">
              <h2 id="frites-title">
                Nos frites <em>surgelées</em>
              </h2>
              <p>Des allumettes aux quartiers, une coupe pour chaque envie.</p>
            </div>
            <div className="references">
              {frites.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  family="frites"
                />
              ))}
            </div>
          </section>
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
          <p>Les formats indiqués correspondent aux sachets présentés.</p>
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
function Contact() {
  return (
    <section
      id="contact"
      className="catalog-contact"
      aria-labelledby="contact-title"
    >
      <div className="wrap">
        <div>
          <h2 id="contact-title">
            À la recherche d’un <em>produit particulier ?</em>
          </h2>
          <p>
            Notre équipe est à votre disposition pour vous renseigner sur les
            formats et les disponibilités.
          </p>
        </div>
        <button type="button" className="btn" id="contact-open">
          <svg className="ico" aria-hidden="true">
            <use href="#mail" />
          </svg>
          Nous contacter
        </button>
      </div>
      <Sheet id="contact-dialog" labelledBy="contact-dialog-title" width={620}>
        <div className="lb-sheet-body">
        <h2 id="contact-dialog-title">
          Nous <em>contacter</em>
        </h2>
        <a className="mail" href="mailto:contact@labaya.tn">
          contact@labaya.tn
        </a>
        <form id="request">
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
          <button type="submit" className="btn primary">
            <svg className="ico">
              <use href="#mail" />
            </svg>
            Préparer mon e-mail
          </button>
          <p className="help">
            Vous pourrez relire et envoyer la demande depuis votre messagerie.
          </p>
          <div id="draft" hidden>
            <p role="status">
              Votre e-mail est prêt. Si votre messagerie ne s’ouvre pas, copiez
              la demande et envoyez-la à contact@labaya.tn.
            </p>
            <button className="copy" type="button">
              <svg className="ico">
                <use href="#copy" />
              </svg>
              <span>Copier la demande</span>
            </button>
            <textarea
              hidden
              readOnly
              id="copy-field"
              aria-label="Demande à copier"
            />
          </div>
        </form>
      </div>
      </Sheet>
    </section>
  )
}
function Banner() {
  return (
    <div className="range-head">
      <div className="wrap">
        <div className="range-intro">
          <h1>
            Nos <em>produits</em>
          </h1>
          <p>
            Frites, légumes et fruits surgelés pour les professionnels et les
            familles.
          </p>
        </div>
        <div className="dishes" aria-hidden="true">
          <img
            src="/labaya-v2/assets/frites-sm.webp"
            alt=""
            width="720"
            height="720"
          />
          <img
            src="/labaya-v2/assets/legumes-sm.webp"
            alt=""
            width="720"
            height="720"
          />
          <img
            src="/labaya-v2/assets/fruits-sm.webp"
            alt=""
            width="720"
            height="720"
          />
        </div>
      </div>
    </div>
  )
}
