/* eslint-disable @next/next/no-html-link-for-pages -- liens classiques voulus : chaque page recharge ses interactions */
import { Frame } from '../shared/Frame'
import { faq, filAriane, JsonLd, produit } from '../shared/seo'
import { Sheet } from '../shared/Sheet'
import { recipes } from '../recettes/recipes'
import {
  type Fiche,
  cookingTips,
  fallbackRecipe,
  familyLabel,
  fmt,
  packLabel,
  pdfHref,
  pron,
  productHref,
  produitsAssocies,
  storageTips,
} from './fiches'

const Icon = ({ id }: { id: string }) => (
  <svg className="ico" aria-hidden="true">
    <use href={'#' + id} />
  </svg>
)

export function ProductDetail({ fiche }: { fiche: Fiche }) {
  const questions = questionsProduit(fiche).map(([q, a]) => ({ q, a }))
  const fil = filAriane([
    ['Accueil', '/labaya-v2.preview'],
    ['Nos produits', '/labaya-v2.preview/produits'],
    [fiche.name, productHref(fiche.id)],
  ])
  return (
    <>
    <JsonLd graph={[produit(fiche), fil, faq(questions)]} />
    <Frame active="Catalogue" className="product-page">
      <main id="contenu" className="pdp">
        <Presentation f={fiche} />
        <Conservation f={fiche} />
        <Cuisson f={fiche} />
        <Nutrition f={fiche} />
        <IdeeRecette f={fiche} />
        <Questions f={fiche} />
        <Contact f={fiche} />
        <ProduitsAssocies f={fiche} />
      </main>
    </Frame>
    </>
  )
}

/** Tailles de la grande photo : recadrée en carré, une photo large doit être chargée plus grande. */
const photoSet = (f: Fiche) => {
  const large = Math.max(1, f.photoWidth / f.photoHeight)
  return {
    srcSet: f.srcSet.includes(`${f.photo} `) ? f.srcSet : `${f.srcSet}, ${f.photo} ${f.photoWidth}w`,
    sizes: `(max-width: 760px) ${Math.round(88 * large)}vw, ${Math.round(44 * large)}vw`,
  }
}

function gallery(f: Fiche) {
  const own = recipes.find((r) => r.id === f.recipe)
  return [
    { src: f.photo, mini: f.src, alt: f.alt, label: f.name, w: f.photoWidth, h: f.photoHeight },
    ...(f.sachet
      ? [{ src: f.sachet, mini: f.sachet, alt: `Le sachet ${f.name} ${f.brand}`, label: `Sachet ${f.brand}`, w: 800, h: 800 }]
      : []),
    ...(own ? [{ src: own.image, mini: own.image, alt: own.title, label: 'Suggestion de présentation', w: 950, h: 712 }] : []),
  ]
}

function Presentation({ f }: { f: Fiche }) {
  const photos = gallery(f)
  const pack = packLabel(f)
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
            <a href={`/labaya-v2.preview/produits#${f.family}`}>{familyLabel[f.family]}</a>
          </li>
          <li aria-current="page">{f.name}</li>
        </ol>
        <a
          className="pdf-link product-pdf"
          href={pdfHref(f.id)}
          download={`fiche-${f.id}-labaya.pdf`}
          aria-label={`Fiche produit PDF, ${f.name} (téléchargement)`}
        >
          <Icon id="dl" />
          <span className="pdf-title">Fiche produit</span>
          <span className="filetype">PDF</span>
        </a>
      </div>
      <div className="product-layout">
        <div className="gallery" role="group" aria-label={`Photos : ${f.name} ${f.brand}`}>
          <button className="photo" type="button" aria-haspopup="dialog" aria-label="Agrandir la photo">
            <img
              id="photo-main"
              src={photos[0].src}
              {...photoSet(f)}
              alt={photos[0].alt}
              width={photos[0].w}
              height={photos[0].h}
              fetchPriority="high"
            />
            <span className="lens">
              <Icon id="zoom" />
            </span>
          </button>
          <div className="gallery-bar">
            {photos.length > 1 && (
              <>
                <div className="thumbs" role="group" aria-label="Choisir une vue">
                  {photos.map((p, i) => (
                    <button
                      key={p.src}
                      type="button"
                      aria-label={p.label}
                      aria-pressed={i === 0}
                      data-src={p.src}
                      data-alt={p.alt}
                    >
                      <img src={p.mini} width={90} height={90} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
                <div className="gallery-nav">
                  <button type="button" className="circle back-photo" aria-label="Photo précédente">
                    <Icon id="go" />
                  </button>
                  <button type="button" className="circle next-photo" aria-label="Photo suivante">
                    <Icon id="go" />
                  </button>
                </div>
              </>
            )}
            <span className="sr" id="photo-status" aria-live="polite" />
          </div>
          <Sheet id="viewer" labelledBy="viewer-title" closeLabel="Fermer la photo" width={760}>
            <div className="viewer-photo">
              <img id="zoomed" loading="lazy" src={photos[0].src} alt={photos[0].alt} draggable={false} />
            </div>
            <div className="viewer-bar">
              {photos.length > 1 && (
                <button type="button" className="back-photo" aria-label="Photo précédente">
                  <Icon id="go" />
                </button>
              )}
              <p id="viewer-title">{photos[0].label}</p>
              {photos.length > 1 && (
                <button type="button" className="next-photo" aria-label="Photo suivante">
                  <Icon id="go" />
                </button>
              )}
            </div>
          </Sheet>
        </div>
        <div className="sheet-info">
          <div className="overview">
            <div className="label">{f.brand}</div>
            <h1 id="product-name">
              {f.name} <em>{f.frozen}</em>
            </h1>
            <p className="lead">{f.lead}</p>
            <ul className="features" role="list">
              {[
                ...(pack ? [['bag', 'Conditionnement', pack]] : []),
                ['snow', 'Conservation', '−18 °C'],
                ['pot', 'Préparation', f.prep],
                ['pin', 'Origine', 'Voir le sachet'],
              ].map(([icon, label, value]) => (
                <li key={label}>
                  <span className="feature-icon" aria-hidden="true">
                    <Icon id={icon} />
                  </span>
                  <span className="feature-copy">
                    <span className="feature-label">{label}</span>
                    <strong className="feature-value">{value}</strong>
                  </span>
                </li>
              ))}
            </ul>
            <div className="product-actions">
              <a href={`/labaya-v2.preview/contact?demande=devis&produits=${f.id}#formulaire`} className="btn quote">
                Demander un devis <Icon id="go" />
              </a>
              <a href="/labaya-v2.preview/particuliers#points-de-vente" className="btn where">
                <Icon id="pin" /> Où acheter ?
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Conservation({ f }: { f: Fiche }) {
  return (
    <section id="zone-3" className="product-zone storage-zone" aria-labelledby="storage-title">
      <div className="wrap">
        <div className="label">Le bon geste</div>
        <h2 id="storage-title">
          Conserver <em>{f.the}</em>
        </h2>
        <ul className="storage-tips" role="list">
          {storageTips.map((t) => (
            <li key={t.title}>
              <Icon id={t.icon} />
              <div>
                <h3>{t.title}</h3>
                <p>{t.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Cuisson({ f }: { f: Fiche }) {
  return (
    <section id="zone-4" className="product-zone cooking-zone" aria-labelledby="cooking-title">
      <div className="wrap">
        <div className="zone-heading">
          <div className="label">Préparation</div>
          <h2 id="cooking-title">
            Conseils <em>{f.family === 'fruits' ? 'd’utilisation' : 'de cuisson'}</em>
          </h2>
          <p>Suivez toujours les temps de cuisson indiqués sur le sachet.</p>
        </div>
        <div className="cook-cards">
          {cookingTips(f).map((t) => (
            <article key={t.title}>
              <span className="cook-icon">
                <Icon id={t.icon} />
              </span>
              <h3>{t.title}</h3>
              <p>{t.text}</p>
            </article>
          ))}
        </div>
        <a href="#recette" className="text-link recipe-link">
          Voir l’idée recette <Icon id="go" />
        </a>
      </div>
    </section>
  )
}

function Nutrition({ f }: { f: Fiche }) {
  const v = f.nutrition
  const rows: Array<[string, string, boolean?]> = [
    ['Énergie', `${v.kj} kJ / ${v.kcal} kcal`],
    ['Matières grasses', `${fmt(v.fat)} g`],
    ['dont acides gras saturés', `${fmt(v.sat)} g`, true],
    ['Glucides', `${fmt(v.carbs)} g`],
    ['dont sucres', `${fmt(v.sugars)} g`, true],
    ['Fibres alimentaires', `${fmt(v.fiber)} g`],
    ['Protéines', `${fmt(v.protein)} g`],
    ['Sel', `${fmt(v.salt)} g`],
  ]
  return (
    <section id="zone-5" className="product-zone nutrition-zone" aria-labelledby="nutrition-title">
      <div className="wrap nutrition-grid">
        <div className="ingredient-panel">
          <img loading="lazy" width={f.photoWidth} height={f.photoHeight} src={f.photo} {...photoSet(f)} alt={f.alt} />
        </div>
        <div className="nutrition-panel">
          <div className="label">Nutrition</div>
          <h2 id="nutrition-title">
            Ingrédients et <em>valeurs nutritionnelles</em>
          </h2>
          <p className="ingredient-copy">
            <strong>Ingrédients</strong> · {f.ingredient}
          </p>
          <table aria-label={`Valeurs moyennes pour 100 grammes : ${f.name}`}>
            <thead>
              <tr>
                <th scope="col">Valeurs moyennes</th>
                <th scope="col">Pour 100 g</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, value, sub]) => (
                <tr key={label} className={sub ? 'sub' : undefined}>
                  <th scope="row">{label}</th>
                  <td>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="nutrition-source">
            Valeurs indicatives, d’après la{' '}
            <a href="https://ciqual.anses.fr/" target="_blank" rel="noopener">
              table Ciqual
            </a>
            . Consultez l’étiquette pour la composition et les valeurs propres à {f.brand}.
          </p>
        </div>
      </div>
    </section>
  )
}

function IdeeRecette({ f }: { f: Fiche }) {
  const r = recipes.find((x) => x.id === f.recipe) ?? fallbackRecipe(f)
  return (
    <section className="kitchen product-zone" id="zone-6" aria-labelledby="recipe-name">
      <div id="recette" tabIndex={-1} className="wrap recipe-grid">
        <div className="recipe-heading">
          <div className="label">L’idée recette</div>
          <h2 id="recipe-name">{r.title}</h2>
          <div className="recipe-meta">
            <span>
              <Icon id="clock" />
              {r.time}
            </span>
            <span>
              <Icon id="people" />
              {r.portions}
            </span>
            <span>
              <Icon id="chef" />
              Facile
            </span>
          </div>
        </div>
        <figure>
          <img src={r.image} alt={r.title} width="1240" height="827" loading="lazy" />
        </figure>
        <div className="recipe-ingredients">
          <h3>Ingrédients</h3>
          <ul className="ingredients">
            {r.ingredients.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </div>
        <div className="recipe-method">
          <h3>Préparation</h3>
          <ol className="steps">
            {r.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

function questionsProduit(f: Fiche): Array<[string, string, string?, string?]> {
  const pack = packLabel(f)
  return [
    [
      `Faut-il décongeler ${f.the} avant utilisation ?`,
      f.family === 'fruits'
        ? `Pour un smoothie ou une cuisson, utilisez-les directement ${f.frozen}. Pour les déguster tels quels, laissez-les décongeler au réfrigérateur.`
        : `Non. Faites-${pron(f)} cuire sans décongélation préalable, en suivant les indications du sachet.`,
    ],
    ...(pack
      ? [['Quel est le conditionnement ?', `${f.name} ${f.brand} : ${pack.toLowerCase()}.`] as [string, string]]
      : []),
    [
      'Comment conserver le sachet après ouverture ?',
      'Refermez-le et replacez-le aussitôt au congélateur à −18 °C. Ne recongelez jamais un produit décongelé.',
    ],
    [
      `Où acheter ${f.the} ${f.brand} en Tunisie ?`,
      'Dans le rayon surgelés de nos enseignes partenaires : Carrefour, Géant, MG et Cash & Carry. Indiquez votre ville à notre équipe pour trouver le point de vente le plus proche.',
      'Trouver un revendeur',
      'Point de vente',
    ],
    [
      'Comment obtenir un devis professionnel ?',
      'Précisez la quantité souhaitée et vos coordonnées pour que notre équipe puisse vous répondre.',
      'Demander un devis',
      'Devis professionnel',
    ],
  ]
}

function Questions({ f }: { f: Fiche }) {
  return (
    <section id="zone-7" className="product-zone faq-zone" aria-labelledby="product-faq-title">
      <div className="wrap faq-layout">
        <div className="zone-heading">
          <div className="label">Questions fréquentes</div>
          <h2 id="product-faq-title">
            Tout savoir sur <em>{f.the}</em>
          </h2>
          <a className="text-link" href="#contact">
            Poser une autre question <Icon id="go" />
          </a>
        </div>
        <div className="folds">
          {questionsProduit(f).map(([q, a, link, subject], i) => (
            <details key={q} open={i === 0}>
              <summary>{q}</summary>
              <div>
                <p>{a}</p>
                {link && (
                  <a href="#contact" className="text-link" data-subject={subject}>
                    {link} <Icon id="go" />
                  </a>
                )}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

function Contact({ f }: { f: Fiche }) {
  const pack = packLabel(f)
  return (
    <section id="zone-8" className="product-zone contact-zone" aria-labelledby="contact-title">
      <div id="contact" className="contact">
        <div className="wrap space">
          <div>
            <div className="label">Contact</div>
            <h2 id="contact-title">
              Une question <em>sur ce produit ?</em>
            </h2>
            <p>
              Notre équipe vous renseigne sur les formats, les disponibilités et la distribution en
              Tunisie.
            </p>
            <div className="contact-product">
              <Icon id="bag" />
              <span id="contact-item">
                {f.name} {f.brand}
                {pack && ` · ${pack}`}
              </span>
            </div>
            <a className="mail" href="mailto:contact@labaya.tn">
              <Icon id="mail" />
              contact@labaya.tn
            </a>
          </div>
          <form id="request">
            <input type="hidden" name="produit" value={`${f.name} ${f.brand}${pack ? ` (${pack})` : ''}`} />
            <div className="pair">
              <label>
                Nom ou société
                <input required name="nom" maxLength={80} placeholder="Votre nom" autoComplete="name" />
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
                <Icon id="chevron" />
              </span>
            </label>
            <label>
              Message
              <textarea
                required
                rows={3}
                name="message"
                maxLength={1200}
                placeholder={`Votre question sur ${f.the}`}
              />
            </label>
            <button type="submit" className="btn primary">
              <Icon id="mail" />
              Préparer mon e-mail
            </button>
            <p className="help">Vous pourrez relire et envoyer la demande depuis votre messagerie.</p>
            <div id="draft" hidden>
              <p role="status">
                Votre e-mail est prêt. Si votre messagerie ne s’ouvre pas, copiez la demande et
                envoyez-la à contact@labaya.tn.
              </p>
              <button className="copy" type="button">
                <Icon id="copy" />
                <span>Copier la demande</span>
              </button>
              <textarea hidden readOnly id="copy-field" aria-label="Demande à copier" />
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}

function ProduitsAssocies({ f }: { f: Fiche }) {
  return (
    <section className="related wrap product-zone" id="zone-9" aria-labelledby="related-title">
      <div className="more-heading">
        <div>
          <div className="label">La sélection LaBaya</div>
          <h2 id="related-title">
            À découvrir <em>aussi</em>
          </h2>
          <p>
            D’autres {familyLabel[f.family].toLowerCase()}
            {f.family !== 'frites' && ' de la gamme The Nile'}.
          </p>
        </div>
        <a className="text-link" href="/labaya-v2.preview/produits">
          Voir tous les produits <Icon id="go" />
        </a>
      </div>
      <div className="more-products">
        {produitsAssocies(f).map((o) => (
          <a key={o.id} href={productHref(o.id)}>
            <span className="pack-art">
              <img
                loading="lazy"
                alt=""
                width={o.width}
                height={o.height}
                src={o.src}
                // Photo en largeur (haricots verts) : recadrée en hauteur, il lui faut un plus grand fichier.
                {...(o.width > o.height && { srcSet: o.srcSet, sizes: '(max-width: 760px) 110vw, 640px' })}
              />
            </span>
            <span className="pack-name">
              {o.name}
              <span className="plus">
                <Icon id="cross" />
              </span>
            </span>
            <span className="pack-format">{o.format}</span>
          </a>
        ))}
      </div>
    </section>
  )
}
