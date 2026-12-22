import { pdfHref, productHref } from '@/v2/adresses'
import type { Catalogue, Fiche } from '@/v2/catalogue'
import type { Contenu, Photo } from '@/v2/champs'
import { remplacer } from '@/v2/langue'
import { getCatalogue, getPage, getReglages } from '@/v2/lire'
import type { pages } from '@/v2/pages'
import type { Ui } from '@/v2/ui'
import {
  conseilsDuProduit,
  ideeDuProduit,
  packLabel,
  produitsAssocies,
  questionsProduit,
  recetteDuProduit,
  SUJETS,
  valeursProduit,
  type QuestionProduit,
} from '@/v2/produit'
import { EnvoiForm } from '../contact/EnvoiForm'
import { Frame } from '../shared/Frame'
import { Icone } from '../shared/Icone'
import { taillesRecadrees } from '../shared/Image'
import { contexte } from '../shared/langue'
import { faq, filAriane, JsonLd, produit } from '../shared/seo'
import { Sheet } from '../shared/Sheet'
import { Riche, Titre } from '../shared/Texte'

type Textes = Contenu<typeof pages.ficheProduit>
type Partie<K extends keyof Textes> = { f: Fiche; t: Textes[K] }

export async function ProductDetail({ fiche }: { fiche: Fiche }) {
  const { langue, ui, lien } = await contexte()
  const [t, catalogue, { email }] = await Promise.all([
    getPage('ficheProduit', langue),
    getCatalogue(langue),
    getReglages(langue),
  ])
  const questions = questionsProduit(fiche, t)
  const idee = ideeDuProduit(fiche, catalogue, langue)
  const fil = filAriane([
    [ui.nav.accueil, lien('/')],
    [ui.nav.produits, lien('/produits')],
    [fiche.name, productHref(fiche.slug, langue)],
  ])
  return (
    <>
      <JsonLd graph={[await produit(fiche), fil, faq(questions)]} />
      <Frame active="Catalogue" chemin={`/produits/${fiche.slug}`} className="product-page">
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
function gallery(f: Fiche, catalogue: Catalogue, ui: Ui['produit']) {
  const recette = recetteDuProduit(f, catalogue)
  return [
    { ...f.photo, label: f.name },
    ...(f.sachet ? [{ ...f.sachet, alt: remplacer(ui.leSachet, { nom: `${f.name} ${f.brand}` }), label: remplacer(ui.sachetMarque, { marque: f.brand }) }] : []),
    ...f.galerie.map((p) => ({ ...p, label: p.alt || f.name })),
    ...(recette ? [{ ...recette.image, label: ui.suggestion }] : []),
  ]
}

async function Presentation({ f, catalogue }: { f: Fiche; catalogue: Catalogue }) {
  const { langue, ui, lien } = await contexte()
  const photos = gallery(f, catalogue, ui.produit)
  const pack = packLabel(f)
  return (
    <section className="intro wrap" aria-labelledby="product-name">
      <div className="trail">
        <ol aria-label={ui.nav.fil}>
          <li>
            <a href={lien('/#accueil')}>{ui.nav.accueil}</a>
          </li>
          <li>
            <a href={lien('/produits')}>{ui.nav.produits}</a>
          </li>
          <li>
            <a href={lien(`/produits#${f.family}`)}>{(langue === 'ar' ? ui.familles : ui.famillesSurgelees)[f.family]}</a>
          </li>
          <li aria-current="page">{f.name}</li>
        </ol>
        <a
          className="pdf-link product-pdf"
          href={f.pdf ?? pdfHref(f.slug, langue)}
          download={`fiche-${f.slug}-labaya${langue === 'fr' ? '' : `-${langue}`}.pdf`}
          aria-label={remplacer(ui.produit.pdfAide, { nom: f.name })}
        >
          <Icone id="dl" />
          <span className="pdf-title">{ui.produit.pdf}</span>
          <span className="filetype">PDF</span>
        </a>
      </div>
      <div className="product-layout">
        <div className="gallery" role="group" aria-label={remplacer(ui.produit.photos, { nom: `${f.name} ${f.brand}` })}>
          <button className="photo" type="button" aria-haspopup="dialog" aria-label={ui.produit.agrandir}>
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
                <div className="thumbs" role="group" aria-label={ui.produit.vue}>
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
                  <button type="button" className="circle back-photo" aria-label={ui.produit.photoPrecedente}>
                    <Icone id="go" />
                  </button>
                  <button type="button" className="circle next-photo" aria-label={ui.produit.photoSuivante}>
                    <Icone id="go" />
                  </button>
                </div>
              </>
            )}
            <span className="sr" id="photo-status" aria-live="polite" />
          </div>
          <Sheet id="viewer" labelledBy="viewer-title" closeLabel={ui.produit.fermerPhoto} width={760}>
            <div className="viewer-photo">
              <img id="zoomed" loading="lazy" src={photos[0].src} alt={photos[0].alt} draggable={false} />
            </div>
            <div className="viewer-bar">
              {photos.length > 1 && (
                <button type="button" className="back-photo" aria-label={ui.produit.photoPrecedente}>
                  <Icone id="go" />
                </button>
              )}
              <p id="viewer-title">{photos[0].label}</p>
              {photos.length > 1 && (
                <button type="button" className="next-photo" aria-label={ui.produit.photoSuivante}>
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
                ...(pack ? [['bag', ui.produit.conditionnement, pack]] : []),
                ['snow', ui.produit.conservation, f.conservation],
                ...(f.prep ? [['pot', ui.commun.preparation, f.prep]] : []),
                ['pin', ui.produit.origine, f.origine],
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
              <a href={lien(`/contact?demande=devis&produits=${f.slug}#formulaire`)} className="btn quote">
                {ui.commun.devis} <Icone id="go" />
              </a>
              <a href={lien('/particuliers#points-de-vente')} className="btn where">
                <Icone id="pin" /> {ui.produit.ou}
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

async function Cuisson({
  f,
  t,
  conseils,
  avecIdee,
}: Partie<'cuisson'> & { conseils: ReturnType<typeof conseilsDuProduit>; avecIdee: boolean }) {
  const { ui } = await contexte()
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
            {ui.produit.voirIdee} <Icone id="go" />
          </a>
        )}
      </div>
    </section>
  )
}

async function Nutrition({ f, t }: Partie<'nutrition'>) {
  const { ui } = await contexte()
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
              <strong>{ui.commun.ingredients}</strong> · {f.ingredient}
            </p>
          )}
          {f.nutrition.length > 0 && (
            <>
              <table aria-label={remplacer(ui.produit.tableau, { nom: f.name })}>
                <thead>
                  <tr>
                    <th scope="col">{ui.produit.valeurs}</th>
                    <th scope="col">{ui.produit.pour100}</th>
                  </tr>
                </thead>
                <tbody>
                  {f.nutrition.map((n, i) => (
                    <tr key={i} className={n.detail ? 'sub' : undefined}>
                      <th scope="row">{n.label}</th>
                      <td>
                        <bdi>{n.value}</bdi>
                      </td>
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

async function IdeeRecette({ idee: r }: { idee: NonNullable<ReturnType<typeof ideeDuProduit>> }) {
  const { ui } = await contexte()
  return (
    <section className="kitchen product-zone" id="zone-6" aria-labelledby="recipe-name">
      <div id="recette" tabIndex={-1} className="wrap recipe-grid">
        <div className="recipe-heading">
          <div className="label">{ui.produit.idee}</div>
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
          <h3>{ui.commun.ingredients}</h3>
          <ul className="ingredients">
            {r.ingredients.map((ingredient, i) => (
              <li key={i}>{ingredient}</li>
            ))}
          </ul>
        </div>
        <div className="recipe-method">
          <h3>{ui.commun.preparation}</h3>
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

async function Contact({ f, t, email }: Partie<'contact'> & { email: string }) {
  const { langue, ui } = await contexte()
  const pack = packLabel(f)
  // L'équipe lit la demande en français.
  const fr = (await getCatalogue('fr')).fiches.find((x) => x.slug === f.slug) ?? f
  const packFr = packLabel(fr)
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
                {f.name} <bdi>{f.brand}</bdi>
                {pack && ` · ${pack}`}
              </span>
            </div>
            <a className="mail" href={`mailto:${email}`}>
              <Icone id="mail" />
              {email}
            </a>
          </div>
          <EnvoiForm id="request" langue={langue} ui={ui.envoi}>
            <input type="hidden" name="produit" value={`${fr.name} ${fr.brand}${packFr ? ` (${packFr})` : ''}`} />
            <div className="pair">
              <label>
                {ui.champs.nomSociete}
                <input required name="nom" maxLength={80} placeholder={ui.champs.nomPlaceholder} autoComplete="name" />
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
                  {(['renseignement', 'devis', 'magasin', 'technique', 'autre'] as const).map((x) => (
                    <option key={x} value={SUJETS[x]}>
                      {ui.sujets[x]}
                    </option>
                  ))}
                </select>
                <Icone id="chevron" />
              </span>
            </label>
            <label>
              {ui.champs.message}
              <textarea
                required
                rows={3}
                name="message"
                maxLength={1200}
                placeholder={remplacer(ui.produit.question, { produit: f.the })}
              />
            </label>
          </EnvoiForm>
        </div>
      </div>
    </section>
  )
}

async function ProduitsAssocies({ f, t, produits }: Partie<'associes'> & { produits: Fiche[] }) {
  const { langue, ui, lien } = await contexte()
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
            {marques.size === 1 && produits[0].brand
              ? remplacer(ui.produit.deLaGamme, { autres: ui.autres[f.family], marque: produits[0].brand })
              : `${ui.autres[f.family]}.`}
          </p>
        </div>
        <a className="text-link" href={lien('/produits')}>
          {t.lien} <Icone id="go" />
        </a>
      </div>
      <div className="more-products">
        {produits.map((o) => {
          const mini = o.photo.mini ?? o.photo
          return (
            <a key={o.slug} href={productHref(o.slug, langue)}>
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
