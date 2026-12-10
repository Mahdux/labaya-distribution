'use client'

import Image from 'next/image'
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'

import { Link } from '@/i18n/navigation'

import s from './NileCarousel.module.css'

export type NileItem = { id: string; name: string; href: string; src: string; alt: string }

type Labels = { region: string; pause: string; play: string }

/** Vitesse du défilement automatique (px/s) : lent, pour qu'on puisse lire les noms. */
const SPEED = 28
/** Après un balayage ou un passage au clavier, reprise du défilement au bout de… (ms). */
const RESUME_DELAY = 2500
/** Seuil avant de traiter un appui comme un balayage (et non un clic). */
const DRAG_THRESHOLD = 6

/**
 * Carrousel en boucle des produits The Nile.
 * - Défile seul, lentement ; pause au survol (souris), au focus clavier et via le bouton.
 * - Balayage au doigt (et glisser à la souris), avec élan au lâcher.
 * - « Réduire les animations » : pas de défilement automatique, le balayage reste possible.
 * Les copies qui servent à boucler sont masquées aux lecteurs d'écran et au clavier.
 */
export function NileCarousel({ items, labels, header }: { items: NileItem[]; labels: Labels; header: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLUListElement>(null)
  const [playing, setPlaying] = useState(true)
  const [reduced, setReduced] = useState(false)

  // État du mouvement, hors React : mis à jour à chaque image.
  const motion = useRef({
    offset: 0,
    setWidth: 0,
    hovering: false,
    focused: false,
    dragging: false,
    velocity: 0, // px/s, élan après un balayage
    holdUntil: 0, // reprise différée après une interaction
  })
  const playingRef = useRef(true)
  useEffect(() => {
    playingRef.current = playing && !reduced
  }, [playing, reduced])

  // Assez de copies pour qu'aucun vide n'apparaisse, même avec peu de produits.
  const copies = Math.max(2, Math.ceil(10 / Math.max(items.length, 1)) + 1)

  const dir = useCallback(() => (getComputedStyle(viewport.current!).direction === 'rtl' ? -1 : 1), [])

  const apply = useCallback(() => {
    const m = motion.current
    if (m.setWidth > 0) m.offset = ((m.offset % m.setWidth) + m.setWidth) % m.setWidth
    if (track.current) track.current.style.transform = `translate3d(${-m.offset * dir()}px, 0, 0)`
  }, [dir])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  // Largeur d'un jeu de produits = distance entre le 1er produit et sa 1re copie.
  useEffect(() => {
    const el = track.current
    if (!el) return
    const measure = () => {
      const first = el.children[0] as HTMLElement | undefined
      const copy = el.children[items.length] as HTMLElement | undefined
      if (first && copy) motion.current.setWidth = Math.abs(copy.offsetLeft - first.offsetLeft)
      apply()
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [items.length, apply])

  // Boucle d'animation : défilement automatique et élan après balayage.
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const m = motion.current
      if (!m.dragging) {
        if (Math.abs(m.velocity) > 5) {
          m.offset += m.velocity * dt
          m.velocity *= Math.pow(0.04, dt) // freinage progressif
          apply()
        } else {
          m.velocity = 0
          const paused = m.hovering || m.focused || now < m.holdUntil || !playingRef.current
          if (!paused) {
            m.offset += SPEED * dt
            apply()
          }
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [apply])

  // Balayage au doigt / glisser à la souris.
  const drag = useRef({ id: -1, startX: 0, startOffset: 0, lastX: 0, lastT: 0, moved: false })

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    const m = motion.current
    drag.current = { id: e.pointerId, startX: e.clientX, startOffset: m.offset, lastX: e.clientX, lastT: e.timeStamp, moved: false }
    m.velocity = 0
  }

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (d.id !== e.pointerId) return
    const dx = e.clientX - d.startX
    if (!d.moved && Math.abs(dx) < DRAG_THRESHOLD) return
    const m = motion.current
    if (!d.moved) {
      d.moved = true
      m.dragging = true
      viewport.current?.setPointerCapture(e.pointerId)
    }
    const dt = Math.max(e.timeStamp - d.lastT, 1) / 1000
    m.velocity = (-(e.clientX - d.lastX) * dir()) / dt
    d.lastX = e.clientX
    d.lastT = e.timeStamp
    m.offset = d.startOffset - dx * dir()
    apply()
  }

  const endDrag = (e: React.PointerEvent) => {
    const d = drag.current
    if (d.id !== e.pointerId) return
    const m = motion.current
    if (d.moved) {
      m.dragging = false
      m.velocity = Math.max(-2500, Math.min(2500, m.velocity))
      m.holdUntil = performance.now() + RESUME_DELAY
    }
    d.id = -1
  }

  // Un balayage ne doit pas ouvrir le produit sous le doigt.
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current.moved) {
      e.preventDefault()
      e.stopPropagation()
      drag.current.moved = false
    }
  }

  // Focus clavier : pause, et le produit atteint est ramené dans le cadre.
  const onFocus = (e: React.FocusEvent) => {
    const m = motion.current
    m.focused = true
    const item = (e.target as HTMLElement).closest('li')
    const vp = viewport.current
    if (!item || !vp) return
    const r = item.getBoundingClientRect()
    const v = vp.getBoundingClientRect()
    if (r.right > v.right) m.offset += (r.right - v.right + 24) * dir()
    else if (r.left < v.left) m.offset -= (v.left - r.left + 24) * dir()
    apply()
  }

  const onBlur = (e: React.FocusEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      motion.current.focused = false
      motion.current.holdUntil = performance.now() + RESUME_DELAY
    }
  }

  const onPointerEnter = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') motion.current.hovering = true
  }
  const onPointerLeave = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') motion.current.hovering = false
  }

  const cards = (copy: number) =>
    items.map((item) => (
      <li key={`${copy}-${item.id}`} className={s.item} aria-hidden={copy > 0 || undefined} inert={copy > 0}>
        <Link href={item.href} className={s.link} draggable={false}>
          <span className={s.visual}>
            <Image src={item.src} alt={item.alt} fill sizes="(min-width: 64rem) 240px, 200px" className={s.image} draggable={false} />
          </span>
          <span className={`type-small ${s.name}`}>{item.name}</span>
        </Link>
      </li>
    ))

  return (
    <div className={s.root}>
      {/* En-tête de section et bouton pause sur la même ligne. */}
      <div className={s.head}>
        <div>{header}</div>
        {!reduced ? (
          <button
            type="button"
            className={s.toggle}
            aria-label={playing ? labels.pause : labels.play}
            onClick={() => setPlaying((p) => !p)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="currentColor">
              {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5.5v13l11-6.5z" />}
            </svg>
          </button>
        ) : null}
      </div>

      <div
        ref={viewport}
        role="region"
        aria-roledescription="carrousel"
        aria-label={labels.region}
        className={s.viewport}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onClickCapture={onClickCapture}
        onFocus={onFocus}
        onBlur={onBlur}
      >
        <ul ref={track} className={s.track}>
          {Array.from({ length: copies }, (_, copy) => cards(copy))}
        </ul>
      </div>
    </div>
  )
}
