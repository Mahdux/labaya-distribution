/* eslint-disable @next/next/no-html-link-for-pages -- liens classiques voulus : chaque page recharge ses interactions */
import { pdfHref, productHref } from '@/v2/adresses'
import type { Catalogue, Fiche } from '@/v2/catalogue'
import type { Contenu, Photo } from '@/v2/champs'
import { getCatalogue, getPage, getReglages } from '@/v2/lire'
import type { pages } from '@/v2/pages'
import {
  conseilsDuProduit,
  FAMILLE,
  ideeDuProduit,
  packLabel,
  produitsAssocies,
  questionsProduit,
  recetteDuProduit,
  remplacer,
  valeursProduit,
  type QuestionProduit,
} from '@/v2/produit'
import { EnvoiForm } from '../contact/EnvoiForm'
import { Frame } from '../shared/Frame'
import { Icone } from '../shared/Icone'
import { taillesRecadrees } from '../shared/Image'
import { faq, filAriane, JsonLd, produit } from '../shared/seo'
import { Sheet } from '../shared/Sheet'
import { Riche, Titre } from '../shared/Texte'

type Textes = Contenu<typeof pages.ficheProduit>
type Partie<K extends keyof Textes> = { f: Fiche; t: Textes[K] }

export async function ProductDetail({ fiche }: { fiche: Fiche }) {
  const [t, catalogue, { email }] = await Promise.all([getPage('ficheProduit'), getCatalogue(), getReglages()])
  const questions = questionsProduit(fiche, t)
  const idee = ideeDuProduit(fiche, catalogue)
  const fil = filAriane([
    ['Accueil', '/labaya-v2.preview'],
    ['Nos produits', '/labaya-v2.preview/produits'],
    [fiche.name, productHref(fiche.slug)],
  ])
  return (
    <>
      <JsonLd graph={[produit(fiche), fil, faq(questions)]} />
      <Frame active="Catalogue" className="product-page">
        <main id="contenu" className="pdp">
          <Presentation f={fiche} catalogue={catalogue} />
          <Conservation f={fiche} t={t.conservation} />
          <Cuisson f={fiche} t={t.cuisson} conseils={conseilsDuProduit(fiche, t)} avecIdee={Boolean(idee)} />
          <Nutrition f={fiche} t={t.nutrition} />
          {idee && <IdeeRecette idee={idee} />}
          <Questions f={fiche} t={t.faq} questions={questions} />
          <Contact f={fiche} t={t.contact} email={email} />
          <ProduitsAssocies t={t.associes} f={fiche} produits={produitsAssocies(fiche, catalogue)} />
        </main>
      </Frame>
    </>
  )
}

/** Tailles de la grande photo, recadrée en carré. */
const photoSet = (photo: Photo) => ({
  srcSet: photo.srcSet,
  sizes: photo.srcSet && taillesRecadrees(photo, [['max-width: 760px', 88, 'vw'], ['', 44, 'vw']]),
})

/** La photo du produit, son sachet, les photos ajoutées dans le back-office, puis le plat cuisiné. */
function gallery(f: Fiche, catalogue: Catalogue) {
  const recette = recetteDuProduit(f, catalogue)
  return [
    { ...f.photo, label: f.name },
    ...(f.sachet ? [{ ...f.sachet, alt: `Le sachet ${f.name} ${f.brand}`, label: `Sachet ${f.brand}` }] : []),
    ...f.galerie.map((p) => ({ ...p, label: p.alt || f.name })),
    ...(recette ? [{ ...recette.image, label: 'Suggestion de présentation' }] : []),
  ]
}

function Presentation({ f, catalogue }: { f: Fiche; catalogue: Catalogue }) {
  const photos = gallery(f, catalogue)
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
            <a href={`/labaya-v2.preview/produits#${f.family}`}>{FAMILLE[f.family]}</a>
          </li>
          <li aria-current="page">{f.name}</li>
        </ol>
        <a
          className="pdf-link product-pdf"
          href={f.pdf ?? pdfHref(f.slug)}
          download={`fiche-${f.slug}-labaya.pdf`}
          aria-label={`Fiche produit PDF, ${f.name} (téléchargement)`}
        >
          <Icone id="dl" />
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
              {...photoSet(f.photo)}
              alt={photos[0].alt}
              width={photos[0].width}
              height={photos[0].height}
              fetchPriority="high"
            />
            <span className="lens">
              <Icone id="zoom" />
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
                      <img src={(p.mini ?? p).src} width={90} height={90} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
                <div className="gallery-nav">
                  <button type="button" className="circle back-photo" aria-label="Photo précédente">
                    <Icone id="go" />
                  </button>
                  <button type="button" className="circle next-photo" aria-label="Photo suivante">
                    <Icone id="go" />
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
                  <Icone id="go" />
                </button>
              )}
              <p id="viewer-title">{photos[0].label}</p>
              {photos.length > 1 && (
                <button type="button" className="next-photo" aria-label="Photo suivante">
                  <Icone id="go" />
                </button>
              )}
            </div>
          </Sheet>
        </div>
        <div className="sheet-info">
          <div className="overview">
            <div className="label">{f.brand}</div>
            <h1 id="product-name">
              {f.name} {f.frozen && <em>{f.frozen}</em>}
            </h1>
            <p className="lead">{f.lead}</p>
            <ul className="features" role="list">
              {[
                ...(pack ? [['bag', 'Conditionnement', pack]] : []),
                ['snow', 'Conservation', f.conservation],
                ...(f.prep ? [['pot', 'Préparation', f.prep]] : []),
                ['pin', 'Origine', f.origine],
              ].map(([icon, label, value]) => (
                <li key={label}>
                  <span className="feature-icon" aria-hidden="true">
                    <Icone id={icon} />
                  </span>
                  <span className="feature-copy">
                    <span className="feature-label">{label}</span>
                    <strong className="feature-value">{value}</strong>
                  </span>
                </li>
              ))}
            </ul>
            <div className="product-actions">
              <a href={`/labaya-v2.preview/contact?demande=devis&produits=${f.slug}#formulaire`} className="btn quote">
                Demander un devis <Icone id="go" />
              </a>
              <a href="/labaya-v2.preview/particuliers#points-de-vente" className="btn where">
                <Icone id="pin" /> Où acheter ?
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Conservation({ f, t }: Partie<'conservation'>) {
  return (
    <section id="zone-3" className="product-zone storage-zone" aria-labelledby="storage-title">
      <div className="wrap">
        <div className="label">{t.label}</div>
        <h2 id="storage-title">
          <Titre texte={remplacer(t.titre, valeursProduit(f))} />
        </h2>
        <ul className="storage-tips" role="list">
          {t.liste.map((c, i) => (
            <li key={i}>
              <Icone id={c.icone} />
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

function Cuisson({
  f,
  t,
  conseils,
  avecIdee,
}: Partie<'cuisson'> & { conseils: ReturnType<typeof conseilsDuProduit>; avecIdee: boolean }) {
  return (
    <section id="zone-4" className="product-zone cooking-zone" aria-labelledby="cooking-title">
      <div className="wrap">
        <div className="zone-heading">
          <div className="label">{t.label}</div>
          <h2 id="cooking-title">
            <Titre texte={f.family === 'fruits' ? t.titreFruits : t.titre} />
          </h2>
          <p>{t.texte}</p>
        </div>
        <div className="cook-cards">
          {conseils.map((c, i) => (
            <article key={i}>
              <span className="cook-icon">
                <Icone id={c.icone} />
              </span>
              <h3>{c.titre}</h3>
              <p>{c.texte}</p>
            </article>
          ))}
        </div>
        {avecIdee && (
          <a href="#recette" className="text-link recipe-link">
            Voir l’idée recette <Icone id="go" />
          </a>
        )}
      </div>
    </section>
  )
}

function Nutrition({ f, t }: Partie<'nutrition'>) {
  if (!f.ingredient && !f.nutrition.length) return null
  return (
    <section id="zone-5" className="product-zone nutrition-zone" aria-labelledby="nutrition-title">
      <div className="wrap nutrition-grid">
        <div className="ingredient-panel">
          <img
            loading="lazy"
            width={f.photo.width}
            height={f.photo.height}
            src={f.photo.src}
            {...photoSet(f.photo)}
            alt={f.photo.alt}
          />
        </div>
        <div className="nutrition-panel">
          <div className="label">{t.label}</div>
          <h2 id="nutrition-title">
            <Titre texte={t.titre} />
          </h2>
          {f.ingredient && (
            <p className="ingredient-copy">
              <strong>Ingrédients</strong> · {f.ingredient}
            </p>
          )}
          {f.nutrition.length > 0 && (
            <>
              <table aria-label={`Valeurs moyennes pour 100 grammes : ${f.name}`}>
                <thead>
                  <tr>
                    <th scope="col">Valeurs moyennes</th>
                    <th scope="col">Pour 100 g</th>
                  </tr>
                </thead>
                <tbody>
                  {f.nutrition.map((n, i) => (
                    <tr key={i} className={n.detail ? 'sub' : undefined}>
                      <th scope="row">{n.label}</th>
                      <td>{n.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="nutrition-source">
                <Riche texte={remplacer(t.source, valeursProduit(f))} />
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  )
}

function IdeeRecette({ idee: r }: { idee: NonNullable<ReturnType<typeof ideeDuProduit>> }) {
  return (
    <section className="kitchen product-zone" id="zone-6" aria-labelledby="recipe-name">
      <div id="recette" tabIndex={-1} className="wrap recipe-grid">
        <div className="recipe-heading">
          <div className="label">L’idée recette</div>
          <h2 id="recipe-name">{r.title}</h2>
          <div className="recipe-meta">
            <span>
              <Icone id="clock" />
              {r.time}
            </span>
            <span>
              <Icone id="people" />
              {r.portions}
            </span>
            <span>
              <Icone id="chef" />
              {r.difficulte}
            </span>
          </div>
        </div>
        <figure>
          <img src={r.image.src} alt={r.title} width={1240} height={827} loading="lazy" />
        </figure>
        <div className="recipe-ingredients">
          <h3>Ingrédients</h3>
          <ul className="ingredients">
            {r.ingredients.map((ingredient, i) => (
              <li key={i}>{ingredient}</li>
            ))}
          </ul>
        </div>
        <div className="recipe-method">
          <h3>Préparation</h3>
          <ol className="steps">
            {r.steps.map((etape, i) => (
              <li key={i}>{etape}</li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

function Questions({ f, t, questions }: Partie<'faq'> & { questions: QuestionProduit[] }) {
  return (
    <section id="zone-7" className="product-zone faq-zone" aria-labelledby="product-faq-title">
      <div className="wrap faq-layout">
        <div className="zone-heading">
          <div className="label">{t.label}</div>
          <h2 id="product-faq-title">
            <Titre texte={remplacer(t.titre, valeursProduit(f))} />
          </h2>
          <a className="text-link" href="#contact">
            {t.lien} <Icone id="go" />
          </a>
        </div>
        <div className="folds">
          {questions.map((x, i) => (
            <details key={i} open={i === 0}>
              <summary>{x.question}</summary>
              <div>
                <p>
                  <Riche texte={x.reponse} />
                </p>
                {x.bouton && (
                  <a href="#contact" className="text-link" data-subject={x.sujet}>
                    {x.bouton} <Icone id="go" />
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

function Contact({ f, t, email }: Partie<'contact'> & { email: string }) {
  const pack = packLabel(f)
  return (
    <section id="zone-8" className="product-zone contact-zone" aria-labelledby="contact-title">
      <div id="contact" className="contact">
        <div className="wrap space">
          <div>
            <div className="label">{t.label}</div>
            <h2 id="contact-title">
              <Titre texte={t.titre} />
            </h2>
            <p>{t.texte}</p>
            <div className="contact-product">
              <Icone id="bag" />
              <span id="contact-item">
                {f.name} {f.brand}
                {pack && ` · ${pack}`}
              </span>
            </div>
            <a className="mail" href={`mailto:${email}`}>
              <Icone id="mail" />
              {email}
            </a>
          </div>
          <EnvoiForm id="request">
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
                <Icone id="chevron" />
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
          </EnvoiForm>
        </div>
      </div>
    </section>
  )
}

function ProduitsAssocies({ f, t, produits }: Partie<'associes'> & { produits: Fiche[] }) {
  if (!produits.length) return null
  const marques = new Set(produits.map((p) => p.brand))
  return (
    <section className="related wrap product-zone" id="zone-9" aria-labelledby="related-title">
      <div className="more-heading">
        <div>
          <div className="label">{t.label}</div>
          <h2 id="related-title">
            <Titre texte={t.titre} />
          </h2>
          <p>
            D’autres {FAMILLE[f.family].toLowerCase()}
            {marques.size === 1 && produits[0].brand && ` de la gamme ${produits[0].brand}`}.
          </p>
        </div>
        <a className="text-link" href="/labaya-v2.preview/produits">
          {t.lien} <Icone id="go" />
        </a>
      </div>
      <div className="more-products">
        {produits.map((o) => {
          const mini = o.photo.mini ?? o.photo
          return (
            <a key={o.slug} href={productHref(o.slug)}>
              <span className="pack-art">
                <img
                  loading="lazy"
                  alt=""
                  width={mini.width}
                  height={mini.height}
                  src={mini.src}
                  // Photo en largeur (haricots verts) : recadrée en hauteur, il lui faut un plus grand fichier.
                  {...(mini.width > mini.height &&
                    o.photo.srcSet && { srcSet: o.photo.srcSet, sizes: '(max-width: 760px) 110vw, 640px' })}
                />
              </span>
              <span className="pack-name">
                {o.name}
                <span className="plus">
                  <Icone id="cross" />
                </span>
              </span>
              <span className="pack-format">{o.format}</span>
            </a>
          )
        })}
      </div>
    </section>
  )
}
