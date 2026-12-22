'use client'
import { useEffect, useId, useRef } from 'react'
import { mountHero } from './controller'
import { products, slides } from './products'
import './hero.css'

const families = [
  [
    'frites',
    'Frites',
    'Frites allumettes et quartiers de pommes de terre après cuisson',
  ],
  [
    'legumes',
    'Légumes',
    'Bol de légumes surgelés aux brocolis, petits pois et haricots verts',
  ],
  ['fruits', 'Fruits', 'Fruits surgelés, fraises, framboises et myrtilles'],
]
function Cross() {
  return (
    <svg className="lbh-ico" aria-hidden="true" viewBox="0 0 24 24">
      <path d="M4 12h16M12 4v16" />
    </svg>
  )
}
/** Attribut d'image normal, ou mis de côté dans data-* pour un chargement différé. */
const later = (wait: boolean, name: 'src' | 'srcSet', value: string) =>
  wait ? { ['data-' + name.toLowerCase()]: value } : { [name]: value }
export type LaBayaHeroProps = {
  initialPlate?: 0 | 1 | 2
  embedded?: boolean
  productsHref: string
  broccoliHref: string
  /** Base des fiches produits : active le lien « fiche complète » pour chaque produit. */
  productBaseHref?: string
  contactHref?: string
  id?: string
}
export function LaBayaHero({
  initialPlate = 0,
  embedded = false,
  productsHref,
  broccoliHref,
  productBaseHref,
  contactHref = '#contact',
  id = 'contenu',
}: LaBayaHeroProps) {
  const ref = useRef<HTMLDivElement>(null)
  const uid = useId()
  const base = '/labaya-hero'
  useEffect(() => mountHero(ref.current!, initialPlate, base), [initialPlate])
  return (
    <div
      ref={ref}
      id={id}
      className={embedded ? 'lbh-root' : 'lbh-root lbh-bg'}
    >
      <section className="lbh-hero lbh-wrap" aria-label="Les surgelés LaBaya">
        <div className="lbh-hero-copy">
          <div className="lbh-label">Distributeur de surgelés</div>
          <h1>
            Le goût du frais,
            <br />
            <em>toute l’année.</em>
          </h1>
          <p>
            Des légumes, des fruits et des frites surgelés pour les
            professionnels et les familles en Tunisie.
          </p>
          <a className="lbh-btn lbh-primary" href={productsHref}>
            Découvrir nos produits
          </a>
        </div>
        <div
          className="lbh-showcase"
          role="group"
          aria-label="Explorer les produits sur la photo"
        >
          <div className="lbh-photos">
            {families.map(([slug, , alt], i) => (
              <picture
                key={slug}
                className={
                  i === initialPlate ? 'lbh-plate lbh-current' : 'lbh-plate'
                }
                aria-hidden={i !== initialPlate}
              >
                {/* Seule la première photo est chargée tout de suite ; le contrôleur
                    demande les autres (data-*) une fois la page affichée. */}
                <source
                  media="(max-width: 720px)"
                  {...later(i !== initialPlate, 'srcSet', `${base}/${slug}-sm.webp`)}
                />
                <img
                  sizes="50vw"
                  {...later(
                    i !== initialPlate,
                    'srcSet',
                    `${base}/${slug}-sm.webp 720w, ${base}/${slug}.webp 1254w`,
                  )}
                  {...later(i !== initialPlate, 'src', `${base}/${slug}.webp`)}
                  alt={alt}
                  width={1254}
                  height={1254}
                  fetchPriority={i === initialPlate ? 'high' : 'low'}
                />
              </picture>
            ))}
          </div>
          <div className="lbh-spots">
            {slides.map((items, i) => (
              <div key={i} data-layer="" hidden={i !== initialPlate}>
                {items.map(([key, x, y]) => (
                  <button
                    type="button"
                    key={key}
                    className="lbh-spot"
                    data-product={key}
                    aria-label={'Voir la fiche · ' + products[key].title}
                    aria-haspopup="dialog"
                    aria-controls={uid}
                    style={{ left: x + '%', top: y + '%' }}
                  >
                    <Cross />
                    <span className="lbh-tooltip">{products[key].title}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
          <div className="lbh-sr" aria-live="off" />
          <button
            type="button"
            className="lbh-play"
            aria-label="Suspendre la rotation des photos"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M9 6v12m6-12v12" />
              <path d="M8 5l11 7-11 7Z" />
            </svg>
          </button>
        </div>
        <div
          className="lbh-tabs"
          role="group"
          aria-label="Choisir une famille de produits"
        >
          {families.map(([slug, label], i) => (
            <button
              type="button"
              key={slug}
              data-slide={i}
              aria-pressed={i === initialPlate}
            >
              <span>
                <img src={base + '/' + slug + '-mini.webp'} alt="" />
              </span>
              {label}
            </button>
          ))}
        </div>
      </section>
      <dialog
        className="lbh-is-sheet"
        id={uid}
        aria-labelledby={uid + '-title'}
        aria-describedby={uid + '-intro'}
      >
        <div className="lbh-sheet-shade" aria-hidden="true"></div>
        <div className="lbh-sheet-panel">
          <div className="lbh-sheet-grip" aria-hidden="true"></div>
          <button
            type="button"
            className="lbh-close lbh-circle"
            aria-label="Fermer la fiche"
          >
            <Cross />
          </button>
          <div className="lbh-sheet-scroll">
            <div className="lbh-fiche-photo">
              <img alt="" draggable="false" />
            </div>
            <div className="lbh-fiche-body">
              <div className="lbh-label"></div>
              <h2 className="lbh-title" id={uid + '-title'}></h2>
              <p className="lbh-intro" id={uid + '-intro'}></p>
              <h3>
                <svg
                  className="lbh-ico lbh-idea-icon"
                  aria-hidden="true"
                  viewBox="0 0 64 64"
                >
                  <path d="M4 43h56m-54 0 6 7h40l6-7M9 38a23 23 0 0 1 46 0ZM32 15V9m-4-1h8" />
                  <path
                    stroke="var(--gold)"
                    d="M16 32a16 16 0 0 1 10-10M20 56h24"
                  />
                </svg>
                Idée en cuisine
              </h3>
              <p className="lbh-idea"></p>
              <a className="lbh-link-product" hidden href={broccoliHref} data-base={productBaseHref}>
                Voir la fiche complète →
              </a>
              <a href={contactHref} className="lbh-formats lbh-btn lbh-primary">
                Demander les formats
                <svg
                  className="lbh-ico lbh-formats-icon"
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                >
                  <path d="M4 12h16m-7-7 7 7-7 7" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  )
}
