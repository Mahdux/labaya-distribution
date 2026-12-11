'use client'

import Image from 'next/image'
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'

import { Link } from '@/i18n/navigation'

import s from './NileCarousel.module.css'

export type NileItem = { id: string; name: string; href: string; src: string; alt: string }

type Labels = { region: string; roledescription: string; pause: string; play: string; prev: string; next: string }

/** Vitesse du défilement automatique (px/s) : lent et régulier. */
const SPEED = 28
/** Temps pour passer de l'arrêt à la vitesse de croisière (et inversement), en s. */
const EASE_TIME = 0.35
/** Après un balayage ou un passage au clavier, reprise du défilement au bout de… (ms). */
const RESUME_DELAY = 2500
/** Seuil avant de traiter un appui comme un balayage (et non un clic). */
const DRAG_THRESHOLD = 6

type Sample = { x: number; t: number }

/**
 * Carrousel en boucle des sachets The Nile (packaging seul, sans carte ni texte).
 * - Défile seul, lentement ; ralentit puis s'arrête au survol (souris), au focus clavier et via le bouton.
 * - Balayage au doigt (et glisser à la souris) suivi 1:1, avec élan au lâcher.
 * - « Réduire les animations » : pas de défilement automatique, le balayage reste possible.
 * Les copies qui servent à boucler sont masquées aux lecteurs d’écran et sorties de la tabulation.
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
    dir: 1, // 1 en français, -1 en arabe (lu une fois, pas à chaque image)
    speed: 0, // vitesse courante, px/s : élan puis défilement automatique, sans rupture
    hovering: false,
    focused: false,
    pressed: false,
    dragging: false,
    flinging: false,
    visible: true,
    holdUntil: 0,
    pitch: 0, // distance d'un sachet au suivant
    tween: null as null | { from: number; to: number; start: number }, // boutons précédent / suivant
  })
  // Faux tant que le réglage « réduire les animations » n'est pas lu : rien ne bouge avant.
  const playingRef = useRef(false)
  const reducedRef = useRef(true)
  useEffect(() => {
    playingRef.current = playing && !reduced
  }, [playing, reduced])

  // Le jeu réel est la 2e copie : une copie avant et plusieurs après couvrent toujours le cadre.
  const REAL = 1
  const copies = Math.max(3, Math.ceil(10 / Math.max(items.length, 1)) + 2)

  const apply = useCallback(() => {
    const m = motion.current
    const w = m.setWidth
    if (w > 0) {
      while (m.offset >= w) m.offset -= w
      while (m.offset < -w) m.offset += w
    }
    const moving = m.dragging || m.flinging || m.tween !== null
    if (viewport.current) viewport.current.toggleAttribute('data-moving', moving)
    if (track.current) track.current.style.transform = `translate3d(${-(m.offset + w) * m.dir}px, 0, 0)`
  }, [])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      reducedRef.current = mq.matches
      setReduced(mq.matches)
    }
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  // Largeur d'un jeu de produits = distance entre le 1er produit et sa 1re copie ; sens de lecture.
  useEffect(() => {
    const el = track.current
    const vp = viewport.current
    if (!el || !vp) return
    const measure = () => {
      motion.current.dir = getComputedStyle(vp).direction === 'rtl' ? -1 : 1
      const first = el.children[0] as HTMLElement | undefined
      const second = el.children[1] as HTMLElement | undefined
      const copy = el.children[items.length] as HTMLElement | undefined
      if (first && copy) motion.current.setWidth = Math.abs(copy.offsetLeft - first.offsetLeft)
      if (first && second) motion.current.pitch = Math.abs(second.offsetLeft - first.offsetLeft)
      apply()
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    // Hors écran : on ne calcule rien (batterie).
    const io = new IntersectionObserver(([entry]) => {
      motion.current.visible = entry.isIntersecting
    })
    io.observe(vp)
    return () => {
      ro.disconnect()
      io.disconnect()
    }
  }, [items.length, apply])

  // Boucle d'animation : une seule vitesse, qui freine après un lancer puis rejoint le défilement automatique.
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const m = motion.current
      if (m.tween) {
        // Précédent / suivant : glissement court, ease-out.
        const k = Math.min((now - m.tween.start) / 300, 1)
        const eased = 1 - Math.pow(1 - k, 3)
        m.offset = m.tween.from + (m.tween.to - m.tween.from) * eased
        if (k >= 1) m.tween = null
        apply()
      } else if (m.visible && !m.dragging && document.visibilityState === 'visible') {
        const paused = m.hovering || m.focused || m.pressed || now < m.holdUntil || !playingRef.current
        const target = paused ? 0 : SPEED
        if (m.flinging && Math.abs(m.speed) > SPEED) {
          m.speed *= Math.pow(0.04, dt) // freinage du lancer
        } else {
          m.flinging = false
          m.speed += (target - m.speed) * (1 - Math.exp(-dt / EASE_TIME))
          if (target === 0 && Math.abs(m.speed) < 0.5) m.speed = 0 // arrêt net une fois presque arrêté
        }
        if (Math.abs(m.speed) > 0.01 || m.flinging) {
          m.offset += m.speed * dt
          apply()
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [apply])

  // Balayage au doigt / glisser à la souris.
  const drag = useRef({ id: -1, startX: 0, startOffset: 0, moved: false, caught: false, samples: [] as Sample[] })

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || drag.current.id !== -1) return // un seul doigt mène
    const m = motion.current
    drag.current = {
      id: e.pointerId,
      startX: e.clientX,
      startOffset: m.offset,
      moved: false,
      // Toucher un carrousel lancé l'arrête, sans ouvrir le produit sous le doigt.
      caught: m.flinging,
      samples: [{ x: e.clientX, t: e.timeStamp }],
    }
    m.pressed = true
    m.flinging = false
    m.tween = null
    m.speed = 0
  }

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (d.id !== e.pointerId) return
    if (e.pointerType === 'mouse' && e.buttons === 0) {
      // Bouton relâché hors du carrousel avant le seuil : on oublie l'appui.
      d.id = -1
      motion.current.pressed = false
      return
    }
    const m = motion.current
    if (!d.moved) {
      if (Math.abs(e.clientX - d.startX) < DRAG_THRESHOLD) return
      // Le balayage commence ici : le contenu suit le doigt 1:1 à partir de ce point.
      d.moved = true
      d.startX = e.clientX
      d.startOffset = m.offset
      m.dragging = true
      viewport.current?.setPointerCapture(e.pointerId)
    }
    d.samples.push({ x: e.clientX, t: e.timeStamp })
    while (d.samples.length > 2 && e.timeStamp - d.samples[0].t > 100) d.samples.shift()
    m.offset = d.startOffset - (e.clientX - d.startX) * m.dir
    apply()
  }

  const endDrag = (e: React.PointerEvent) => {
    const d = drag.current
    if (d.id !== e.pointerId) return
    const m = motion.current
    m.pressed = false
    if (d.moved) {
      m.dragging = false
      // Vitesse de lâcher sur les 100 dernières ms ; doigt immobile avant de lever = pas d'élan.
      const first = d.samples[0]
      const last = d.samples[d.samples.length - 1]
      const span = (last.t - first.t) / 1000
      const still = e.timeStamp - last.t > 60
      // Pas d'élan avec « réduire les animations » : le contenu s'arrête sous le doigt.
      const v = !still && span > 0 && !reducedRef.current ? (-(last.x - first.x) / span) * m.dir : 0
      m.speed = Math.max(-2500, Math.min(2500, v))
      m.flinging = Math.abs(m.speed) > SPEED
      m.holdUntil = performance.now() + RESUME_DELAY
      apply()
    }
    d.id = -1
  }

  // Précédent / suivant : un sachet de plus ou de moins (instantané avec « réduire les animations »).
  const step = (sign: 1 | -1) => {
    const m = motion.current
    m.speed = 0
    m.flinging = false
    m.holdUntil = performance.now() + RESUME_DELAY
    const base = m.tween ? m.tween.to : m.offset
    const to = base + sign * m.pitch
    if (reducedRef.current) {
      m.tween = null
      m.offset = to
      apply()
    } else {
      m.tween = { from: m.offset, to, start: performance.now() }
    }
  }

  // Pavé tactile : un glissement horizontal fait défiler.
  const onWheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
    const m = motion.current
    m.tween = null
    m.speed = 0
    m.flinging = false
    m.offset += e.deltaX * m.dir
    m.holdUntil = performance.now() + RESUME_DELAY
    apply()
  }

  // Un balayage (ou l'arrêt d'un lancer) ne doit pas ouvrir le produit sous le doigt.
  const onClickCapture = (e: React.MouseEvent) => {
    const d = drag.current
    if (d.moved || d.caught) {
      e.preventDefault()
      e.stopPropagation()
    }
    d.moved = false
    d.caught = false
  }

  // Focus clavier : pause, et le sachet atteint est ramené dans le cadre.
  const onFocus = (e: React.FocusEvent) => {
    // Seulement le focus clavier : un clic de souris ne doit ni figer ni déplacer la piste.
    if (!(e.target as HTMLElement).matches(':focus-visible')) return
    const m = motion.current
    m.focused = true
    const item = (e.target as HTMLElement).closest('li')
    const vp = viewport.current
    if (!item || !vp) return
    vp.scrollLeft = 0 // le navigateur ne doit pas faire défiler le cadre en plus de la piste
    const r = item.getBoundingClientRect()
    const v = vp.getBoundingClientRect()
    // 40 px : au-delà du fondu des bords (32 px), anneau de focus compris.
    if (r.right > v.right - 40) m.offset += (r.right - v.right + 40) * m.dir
    else if (r.left < v.left + 40) m.offset -= (v.left - r.left + 40) * m.dir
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

  const packs = (copy: number) =>
    items.map((item) => (
      // Copies : hors lecteurs d'écran et hors tabulation, mais survolables et cliquables comme le vrai jeu
      // (« inert » bloquait aussi la souris : seuls les sachets de gauche réagissaient).
      <li key={`${copy}-${item.id}`} className={s.item} aria-hidden={copy !== REAL || undefined}>
        {/* Le nom du produit est porté par le texte alternatif du sachet : le lien reste nommé. */}
        <Link href={item.href} className={s.link} draggable={false} tabIndex={copy !== REAL ? -1 : undefined}>
          <Image
            src={item.src}
            alt={item.alt}
            fill
            sizes="min(12rem, 70vw)"
            className={s.pack}
            draggable={false}
          />
        </Link>
      </li>
    ))

  return (
    <div className={s.root}>
      {/* En-tête de section et bouton pause sur la même ligne. */}
      <div className={s.head}>
        <div>{header}</div>
        <div className={s.controls}>
          <button type="button" className={`${s.control} ${s.arrow}`} aria-label={labels.prev} onClick={() => step(-1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          {/* Pause : masquée par CSS avec « réduire les animations » (rien ne défile seul). */}
          <button
            type="button"
            className={`${s.control} ${s.toggle}`}
            aria-label={playing ? labels.pause : labels.play}
            onClick={() => setPlaying((p) => !p)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="currentColor">
              {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5.5v13l11-6.5z" />}
            </svg>
          </button>
          <button type="button" className={`${s.control} ${s.arrow}`} aria-label={labels.next} onClick={() => step(1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      <div
        ref={viewport}
        className={s.viewport}
        role="region"
        aria-roledescription={labels.roledescription}
        aria-label={labels.region}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onClickCapture={onClickCapture}
        onWheel={onWheel}
        onFocus={onFocus}
        onBlur={onBlur}
      >
        <ul ref={track} className={s.track}>
          {Array.from({ length: copies }, (_, copy) => packs(copy))}
        </ul>
      </div>
    </div>
  )
}
