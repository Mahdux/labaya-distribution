'use client'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { mountHero } from './controller'
import type { Photo } from '@/v2/champs'
import './hero.css'

export type PointHero = {
  /** Position sur la photo, en %. */
  x: number
  y: number
  slug: string
  nom: string
  marque: string
  image: string
  texte: string
  idee: string
}
export type FamilleHero = { nom: string; photo: Photo; points: PointHero[] }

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
/** Sur mobile : le plus petit fichier d'au moins 720 px de large, à défaut le plus grand. */
const pourMobile = (srcSet: string) => {
  const fichiers = srcSet
    .split(', ')
    .map((f) => f.split(' '))
    .sort((a, b) => parseInt(a[1], 10) - parseInt(b[1], 10))
  return (fichiers.find((f) => parseInt(f[1], 10) >= 720) ?? fichiers[fichiers.length - 1])[0]
}
export type LaBayaHeroProps = {
  initialPlate?: 0 | 1 | 2
  embedded?: boolean
  label: string
  titre: ReactNode
  texte: string
  bouton: string
  /** Trois familles : une photo, un onglet et des points cliquables chacune. */
  familles: FamilleHero[]
  productsHref: string
  contactHref?: string
  id?: string
}
export function LaBayaHero({
  initialPlate = 0,
  embedded = false,
  label,
  titre,
  texte,
  bouton,
  familles,
  productsHref,
  contactHref = '#contact',
  id = 'contenu',
}: LaBayaHeroProps) {
  const ref = useRef<HTMLDivElement>(null)
  const uid = useId()
  useEffect(() => mountHero(ref.current!, initialPlate), [initialPlate])
  return (
    <div
      ref={ref}
      id={id}
      className={embedded ? 'lbh-root' : 'lbh-root lbh-bg'}
    >
      <section className="lbh-hero lbh-wrap" aria-label="Les surgelés LaBaya">
        <div className="lbh-hero-copy">
          <div className="lbh-label">{label}</div>
          <h1>{titre}</h1>
          <p>{texte}</p>
          <a className="lbh-btn lbh-primary" href={productsHref}>
            {bouton}
          </a>
        </div>
        <div
          className="lbh-showcase"
          role="group"
          aria-label="Explorer les produits sur la photo"
        >
          <div className="lbh-photos">
            {familles.map(({ photo }, i) => (
              <picture
                key={i}
                className={
                  i === initialPlate ? 'lbh-plate lbh-current' : 'lbh-plate'
                }
                aria-hidden={i !== initialPlate}
              >
                {/* Seule la première photo est chargée tout de suite ; le contrôleur
                    demande les autres (data-*) une fois la page affichée. */}
                {photo.srcSet && (
                  <source
                    media="(max-width: 720px)"
                    {...later(i !== initialPlate, 'srcSet', pourMobile(photo.srcSet))}
                  />
                )}
                <img
                  sizes="50vw"
                  {...(photo.srcSet && later(i !== initialPlate, 'srcSet', photo.srcSet))}
                  {...later(i !== initialPlate, 'src', photo.src)}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  fetchPriority={i === initialPlate ? 'high' : 'low'}
                />
              </picture>
            ))}
          </div>
          <div className="lbh-spots">
            {familles.map(({ points }, i) => (
              <div key={i} data-layer="" hidden={i !== initialPlate}>
                {points.map((p, k) => (
                  <button
                    type="button"
                    key={k}
                    className="lbh-spot"
                    data-slug={p.slug}
                    data-nom={p.nom}
                    data-marque={p.marque}
                    data-image={p.image}
                    data-texte={p.texte}
                    data-idee={p.idee}
                    aria-label={'Voir la fiche · ' + p.nom}
                    aria-haspopup="dialog"
                    aria-controls={uid}
                    style={{ left: p.x + '%', top: p.y + '%' }}
                  >
                    <Cross />
                    <span className="lbh-tooltip">{p.nom}</span>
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
          {familles.map(({ nom, photo }, i) => (
            <button
              type="button"
              key={i}
              data-slide={i}
              aria-pressed={i === initialPlate}
            >
              <span>
                <img src={(photo.mini ?? photo).src} alt="" />
              </span>
              {nom}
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
              <h3 className="lbh-idea-title">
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
              <a className="lbh-link-product" href={productsHref}>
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
