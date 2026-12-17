import { Frame } from '../shared/Frame'
export function Brocolis() {
  return (
    <Frame active="Brocolis" className="product-page">
      <main id="contenu" className="pdp">
        <Presentation />
        <Conservation />
        <Cuisson />
        <Nutrition />
        <IdeeRecette />
        <Questions />
        <Contact />
        <ProduitsAssocies />
      </main>
    </Frame>
  )
}
function Presentation() {
  return (
    <section className="intro wrap" aria-labelledby="product-name">
      <div className="trail">
        <ol aria-label="Fil d’Ariane">
          <li>
            <a href="/labaya-v2.preview#accueil">Accueil</a>
          </li>
          <li>
            <a href="/labaya-v2.preview/produits">Nos produits</a>
          </li>
          <li>
            <a href="/labaya-v2.preview/produits#legumes">Légumes surgelés</a>
          </li>
          <li aria-current="page">Brocolis</li>
        </ol>
        <a
          className="pdf-link product-pdf"
          aria-disabled="true"
          title="Fiche PDF bientôt disponible"
          aria-label="Consulter la fiche produit PDF"
        >
          <svg className="ico" aria-hidden="true">
            <use href="#dl" />
          </svg>
          <span className="pdf-title">Fiche produit</span>
          <span className="filetype">PDF</span>
        </a>
      </div>
      <div className="product-layout">
        <div
          className="gallery"
          role="group"
          aria-label="Photos des brocolis The Nile"
        >
          <button
            className="photo"
            type="button"
            aria-haspopup="dialog"
            aria-label="Agrandir la photo"
          >
            <img
              id="photo-main"
              src="/labaya-v2/assets/details/brocolis-1024.webp"
              alt="Les fleurettes de brocoli surgelées en gros plan"
              width="1024"
              height="1536"
              fetchPriority="high"
            />
            <span className="lens">
              <svg className="ico" aria-hidden="true">
                <use href="#zoom" />
              </svg>
            </span>
          </button>
          <div className="gallery-bar">
            <div className="thumbs" role="group" aria-label="Choisir une vue">
              <button
                type="button"
                aria-label="Fleurettes surgelées"
                data-src="/labaya-v2/assets/details/brocolis-1024.webp"
                data-alt="Les fleurettes de brocoli surgelées en gros plan"
                aria-pressed="true"
              >
                <img
                  src="/labaya-v2/assets/details/brocolis-180.webp"
                  width="180"
                  height="270"
                  alt=""
                />
              </button>
              <button
                type="button"
                aria-label="Sachet The Nile"
                data-src="/labaya-v2/assets/brocolis.webp"
                data-alt="Le sachet de brocolis The Nile"
                aria-pressed="false"
              >
                <img
                  src="/labaya-v2/assets/details/brocolis-en-cuisine-180.webp"
                  width="180"
                  height="180"
                  alt=""
                />
              </button>
              <button
                type="button"
                aria-label="Suggestion de présentation"
                data-src="/labaya-v2/assets/brocolis-citron.webp"
                data-alt="Brocolis poêlés au citron et aux amandes"
                aria-pressed="false"
              >
                <img
                  src="/labaya-v2/assets/brocolis-citron-mini.webp"
                  width="90"
                  height="90"
                  alt=""
                />
              </button>
            </div>
            <div className="gallery-nav">
              <button
                type="button"
                className="circle back-photo"
                aria-label="Photo précédente"
              >
                <svg className="ico" aria-hidden="true">
                  <use href="#go" />
                </svg>
              </button>
              <button
                type="button"
                className="circle next-photo"
                aria-label="Photo suivante"
              >
                <svg className="ico" aria-hidden="true">
                  <use href="#go" />
                </svg>
              </button>
            </div>
            <span className="sr" id="photo-status" aria-live="polite" />
          </div>
          <dialog id="viewer" aria-labelledby="viewer-title">
            <img id="zoomed" src="/labaya-v2/assets/details/brocolis-1024.webp" alt="" />
            <p id="viewer-title">Fleurettes surgelées</p>
            <button type="button" className="circle back-photo" aria-label="Photo précédente">
              <svg className="ico" aria-hidden="true">
                <use href="#go" />
              </svg>
            </button>
            <button type="button" className="circle next-photo" aria-label="Photo suivante">
              <svg className="ico" aria-hidden="true">
                <use href="#go" />
              </svg>
            </button>
            <button type="button" className="circle exit-photo" aria-label="Fermer" data-close>
              <svg className="ico" aria-hidden="true">
                <use href="#cross" />
              </svg>
            </button>
          </dialog>
        </div>
        <div className="sheet-info">
          <div className="overview">
            <div className="label">The Nile</div>
            <h1 id="product-name">
              Brocolis <em>surgelés</em>
            </h1>
            <p className="lead">
              Des fleurettes prêtes à cuire. Prélevez la quantité qu’il vous
              faut pour une poêlée, un gratin ou un velouté.
            </p>
            <ul className="features" role="list">
              <li>
                <span className="feature-icon" aria-hidden="true">
                  <svg className="ico">
                    <use href="#bag" />
                  </svg>
                </span>
                <span className="feature-copy">
                  <span className="feature-label">Conditionnement</span>
                  <strong className="feature-value pack-sizes">
                    <span>Sachet 400 g</span>
                  </strong>
                </span>
              </li>
              <li>
                <span className="feature-icon" aria-hidden="true">
                  <svg className="ico">
                    <use href="#snow" />
                  </svg>
                </span>
                <span className="feature-copy">
                  <span className="feature-label">Conservation</span>
                  <strong className="feature-value">−18 °C</strong>
                </span>
              </li>
              <li>
                <span className="feature-icon" aria-hidden="true">
                  <svg className="ico">
                    <use href="#pot" />
                  </svg>
                </span>
                <span className="feature-copy">
                  <span className="feature-label">Préparation</span>
                  <strong className="feature-value">À cuire</strong>
                </span>
              </li>
              <li>
                <span className="feature-icon" aria-hidden="true">
                  <svg className="ico">
                    <use href="#pin" />
                  </svg>
                </span>
                <span className="feature-copy">
                  <span className="feature-label">Origine</span>
                  <strong className="feature-value">Voir le sachet</strong>
                </span>
              </li>
            </ul>
            <div className="product-actions">
              <a href="#contact" className="btn quote">
                Demander un devis{' '}
                <svg className="ico" aria-hidden="true">
                  <use href="#go" />
                </svg>
              </a>
              <a href="#contact" className="btn where">
                <svg className="ico" aria-hidden="true">
                  <use href="#pin" />
                </svg>{' '}
                Où acheter ?
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
function Conservation() {
  return (
    <section
      id="zone-3"
      className="product-zone storage-zone"
      aria-labelledby="storage-title"
    >
      <div className="wrap">
        <div className="label">Le bon geste</div>
        <h2 id="storage-title">
          Conserver les <em>brocolis</em>
        </h2>
        <ul className="storage-tips" role="list">
          <li>
            <svg className="ico" aria-hidden="true">
              <use href="#storage-date" />
            </svg>
            <div>
              <h3>Sur le sachet</h3>
              <p>Respectez la date indiquée.</p>
            </div>
          </li>
          <li>
            <svg className="ico" aria-hidden="true">
              <use href="#cold" />
            </svg>
            <div>
              <h3>Au congélateur</h3>
              <p>
                Conservez à <strong>−18 °C</strong>.
              </p>
            </div>
          </li>
          <li>
            <svg className="ico" aria-hidden="true">
              <use href="#storage-bag" />
            </svg>
            <div>
              <h3>Après ouverture</h3>
              <p>Refermez le sachet et remettez-le aussitôt au congélateur.</p>
            </div>
          </li>
        </ul>
      </div>
    </section>
  )
}
function Cuisson() {
  return (
    <section
      id="zone-4"
      className="product-zone cooking-zone"
      aria-labelledby="cooking-title"
    >
      <div className="wrap">
        <div className="zone-heading">
          <div className="label">Préparation</div>
          <h2 id="cooking-title">
            Conseils de <em>cuisson</em>
          </h2>
          <p>
            Utilisez les fleurettes encore surgelées et suivez les temps de
            cuisson indiqués sur le sachet.
          </p>
        </div>
        <div className="cook-cards">
          <article>
            <span className="cook-icon">
              <svg className="ico" aria-hidden="true">
                <use href="#pot" />
              </svg>
            </span>
            <h3>À l’eau</h3>
            <p>
              Plongez les fleurettes dans l’eau bouillante. Une fois cuites,
              égouttez-les soigneusement.
            </p>
          </article>
          <article>
            <span className="cook-icon">
              <svg className="ico" aria-hidden="true">
                <use href="#steam" />
              </svg>
            </span>
            <h3>À la vapeur</h3>
            <p>
              Répartissez les fleurettes dans le panier vapeur, couvrez et
              laissez cuire à cœur.
            </p>
          </article>
          <article>
            <span className="cook-icon">
              <svg className="ico" aria-hidden="true">
                <use href="#pan" />
              </svg>
            </span>
            <h3>À la poêle</h3>
            <p>
              Après cuisson à l’eau ou à la vapeur, faites dorer les fleurettes
              égouttées dans un filet d’huile d’olive.
            </p>
          </article>
        </div>
        <a href="#recette" className="text-link recipe-link">
          Voir la recette au citron et aux amandes{' '}
          <svg className="ico" aria-hidden="true">
            <use href="#go" />
          </svg>
        </a>
      </div>
    </section>
  )
}
function Nutrition() {
  return (
    <section
      id="zone-5"
      className="product-zone nutrition-zone"
      aria-labelledby="nutrition-title"
    >
      <div className="wrap nutrition-grid">
        <div className="ingredient-panel">
          <img
            loading="lazy"
            width="800"
            height="1200"
            src="/labaya-v2/assets/details/brocolis-800.webp"
            alt="Gros plan sur les fleurettes de brocoli surgelées"
          />
        </div>
        <div className="nutrition-panel">
          <div className="label">Nutrition</div>
          <h2 id="nutrition-title">
            Ingrédients et <em>valeurs nutritionnelles</em>
          </h2>
          <p className="ingredient-copy">
            <strong>Ingrédient</strong> · Brocoli en fleurettes.
          </p>
          <table aria-label="Valeurs moyennes du brocoli surgelé cru pour 100 grammes">
            <thead>
              <tr>
                <th scope="col">Valeurs moyennes</th>
                <th scope="col">Pour 100 g</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Énergie</th>
                <td>110 kJ / 26,4 kcal</td>
              </tr>
              <tr>
                <th scope="row">Matières grasses</th>
                <td>0,42 g</td>
              </tr>
              <tr className="sub">
                <th scope="row">dont acides gras saturés</th>
                <td>0,076 g</td>
              </tr>
              <tr>
                <th scope="row">Glucides</th>
                <td>1,5 g</td>
              </tr>
              <tr className="sub">
                <th scope="row">dont sucres</th>
                <td>1,24 g</td>
              </tr>
              <tr>
                <th scope="row">Fibres alimentaires</th>
                <td>2,75 g</td>
              </tr>
              <tr>
                <th scope="row">Protéines</th>
                <td>2,78 g</td>
              </tr>
              <tr>
                <th scope="row">Sel</th>
                <td>0,046 g</td>
              </tr>
            </tbody>
          </table>
          <p className="nutrition-source">
            Moyennes pour le brocoli surgelé cru, d’après la{' '}
            <a href="https://ciqual.anses.fr/" target="_blank" rel="noopener">
              table Ciqual
            </a>
            . Consultez l’étiquette pour la composition et les valeurs propres à
            The Nile.
          </p>
        </div>
      </div>
    </section>
  )
}
function IdeeRecette() {
  return (
    <section
      className="kitchen product-zone"
      id="zone-6"
      aria-labelledby="recipe-name"
    >
      <div id="recette" tabIndex={-1} className="wrap recipe-grid">
        <div className="recipe-heading">
          <div className="label">L’idée recette</div>
          <h2 id="recipe-name">
            Brocolis poêlés <em>au citron et aux amandes</em>
          </h2>
          <div className="recipe-meta">
            <span>
              <svg className="ico" aria-hidden="true">
                <use href="#clock" />
              </svg>
              20 min
            </span>
            <span>
              <svg className="ico" aria-hidden="true">
                <use href="#people" />
              </svg>
              4 personnes
            </span>
            <span>
              <svg className="ico" aria-hidden="true">
                <use href="#chef" />
              </svg>
              Facile
            </span>
          </div>
        </div>
        <figure>
          <img
            src="/labaya-v2/assets/brocolis-citron.webp"
            alt="Brocolis dorés à l’huile d’olive avec des amandes effilées et un quartier de citron"
            width="1240"
            height="827"
            loading="lazy"
          />
        </figure>
        <div className="recipe-ingredients">
          <h3>Ingrédients</h3>
          <ul className="ingredients">
            <li>600 g de brocolis The Nile</li>
            <li>40 g d’amandes effilées</li>
            <li>1 citron</li>
            <li>2 gousses d’ail</li>
            <li>2 c. à soupe d’huile d’olive</li>
            <li>Sel et poivre</li>
          </ul>
        </div>
        <div className="recipe-method">
          <h3>Préparation</h3>
          <ol className="steps">
            <li>
              Faites cuire les brocolis à cœur selon les indications du sachet.
              Égouttez-les.
            </li>
            <li>
              Faites dorer les brocolis et l’ail émincé dans l’huile d’olive.
            </li>
            <li>
              Hors du feu, ajoutez le zeste, un filet de jus de citron et les
              amandes. Salez et poivrez.
            </li>
          </ol>
        </div>
      </div>
    </section>
  )
}
function Questions() {
  return (
    <section
      id="zone-7"
      className="product-zone faq-zone"
      aria-labelledby="product-faq-title"
    >
      <div className="wrap faq-layout">
        <div className="zone-heading">
          <div className="label">Questions fréquentes</div>
          <h2 id="product-faq-title">
            Tout savoir sur les <em>brocolis The Nile</em>
          </h2>
          <a className="text-link" href="#contact">
            Poser une autre question{' '}
            <svg className="ico" aria-hidden="true">
              <use href="#go" />
            </svg>
          </a>
        </div>
        <div className="folds">
          <details open>
            <summary>
              Faut-il décongeler les brocolis avant la cuisson ?
            </summary>
            <div>
              <p>
                Non. Faites cuire les fleurettes encore surgelées en suivant les
                indications du sachet.
              </p>
            </div>
          </details>
          <details>
            <summary>Quel est le poids d’un sachet ?</summary>
            <div>
              <p>
                Un sachet de brocolis The Nile contient 400 g. Pour la recette
                au citron et aux amandes, comptez un sachet et demi pour quatre
                personnes.
              </p>
            </div>
          </details>
          <details>
            <summary>Comment conserver le sachet après ouverture ?</summary>
            <div>
              <p>
                Refermez-le et replacez-le aussitôt au congélateur à −18 °C. Ne
                recongelez jamais un produit décongelé.
              </p>
            </div>
          </details>
          <details>
            <summary>Où acheter les brocolis The Nile en Tunisie ?</summary>
            <div>
              <p>
                Indiquez votre ville ou votre quartier à notre équipe pour
                trouver un revendeur près de chez vous.
              </p>
              <a href="#contact" className="text-link">
                Trouver un revendeur{' '}
                <svg className="ico" aria-hidden="true">
                  <use href="#go" />
                </svg>
              </a>
            </div>
          </details>
          <details>
            <summary>Comment obtenir un devis professionnel ?</summary>
            <div>
              <p>
                Précisez la quantité souhaitée et vos coordonnées pour que notre
                équipe puisse vous répondre.
              </p>
              <a href="#contact" className="text-link">
                Demander un devis{' '}
                <svg className="ico" aria-hidden="true">
                  <use href="#go" />
                </svg>
              </a>
            </div>
          </details>
        </div>
      </div>
    </section>
  )
}
function Contact() {
  return (
    <section
      id="zone-8"
      className="product-zone contact-zone"
      aria-labelledby="contact-title"
    >
      <div id="contact" className="contact">
        <div className="wrap space">
          <div>
            <div className="label">Contact</div>
            <h2 id="contact-title">
              Une question <em>sur ce produit ?</em>
            </h2>
            <p>
              Notre équipe vous renseigne sur les formats, les disponibilités et
              la distribution en Tunisie.
            </p>
            <div className="contact-product">
              <svg className="ico" aria-hidden="true">
                <use href="#bag" />
              </svg>
              <span id="contact-item">Brocolis The Nile · Sachet 400 g</span>
            </div>
            <a className="mail" href="mailto:contact@labaya.tn">
              <svg className="ico">
                <use href="#mail" />
              </svg>
              contact@labaya.tn
            </a>
          </div>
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
                  <option>Fiche technique</option>
                  <option>Autre demande</option>
                </select>
                <svg className="ico">
                  <use href="#chevron" />
                </svg>
              </span>
            </label>
            <label>
              Message
              <textarea
                required
                rows={3}
                name="message"
                maxLength={1200}
                placeholder="Quels produits vous intéressent ?"
              />
            </label>
            <button type="button" className="btn primary">
              <svg className="ico">
                <use href="#mail" />
              </svg>
              Préparer mon e‑mail
            </button>
            <p className="help">
              Vous pourrez relire et envoyer la demande depuis votre messagerie.
            </p>
            <div id="draft" hidden>
              <p role="status">
                Votre e-mail est prêt. Si votre messagerie ne s’ouvre pas,
                copiez la demande et envoyez-la à contact@labaya.tn.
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
      </div>
    </section>
  )
}
function ProduitsAssocies() {
  return (
    <section
      className="related wrap product-zone"
      id="zone-9"
      aria-labelledby="related-title"
    >
      <div className="more-heading">
        <div>
          <div className="label">La sélection LaBaya</div>
          <h2 id="related-title">
            À découvrir <em>aussi</em>
          </h2>
          <p>Les autres légumes surgelés de la gamme The Nile.</p>
        </div>
        <a className="text-link" href="/labaya-v2.preview/produits">
          Toute la collection{' '}
          <svg className="ico" aria-hidden="true">
            <use href="#go" />
          </svg>
        </a>
      </div>
      <div className="more-products">
        <button type="button">
          <span className="pack-art">
            <img
              loading="lazy"
              alt=""
              width="400"
              height="600"
              src="/labaya-v2/assets/details/petits-pois-400.webp"
            />
          </span>
          <span className="pack-name">
            Petits pois
            <span className="plus">
              <svg className="ico" aria-hidden="true">
                <use href="#cross" />
              </svg>
            </span>
          </span>
          <span className="pack-format">400 g</span>
        </button>
        <button type="button">
          <span className="pack-art">
            <img
              loading="lazy"
              alt=""
              width="800"
              height="337"
              src="/labaya-v2/assets/details/haricots-800.webp"
            />
          </span>
          <span className="pack-name">
            Haricots verts
            <span className="plus">
              <svg className="ico" aria-hidden="true">
                <use href="#cross" />
              </svg>
            </span>
          </span>
          <span className="pack-format">En sachet</span>
        </button>
        <button type="button">
          <span className="pack-art">
            <img
              loading="lazy"
              alt=""
              width="400"
              height="600"
              src="/labaya-v2/assets/details/carottes-400.webp"
            />
          </span>
          <span className="pack-name">
            Carottes
            <span className="plus">
              <svg className="ico" aria-hidden="true">
                <use href="#cross" />
              </svg>
            </span>
          </span>
          <span className="pack-format">400 g</span>
        </button>
        <button type="button">
          <span className="pack-art">
            <img
              loading="lazy"
              alt=""
              width="400"
              height="600"
              src="/labaya-v2/assets/details/gombos-400.webp"
            />
          </span>
          <span className="pack-name">
            Gombos
            <span className="plus">
              <svg className="ico" aria-hidden="true">
                <use href="#cross" />
              </svg>
            </span>
          </span>
          <span className="pack-format">400 g</span>
        </button>
      </div>
      <p className="note">
        Visuels non contractuels. Suggestions de présentation.
      </p>
    </section>
  )
}
