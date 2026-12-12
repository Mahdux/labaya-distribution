'use client'

import Image from 'next/image'
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react'

import s from './HeroArc.module.css'

/**
 * Visuel « Arc » du hero : fruits → légumes → frites, en boucle de 21 s (7 s par gamme).
 * - Pendant les 900 dernières ms d'une période, l'image suivante apparaît AU-DESSUS de la précédente,
 *   encore opaque ; la précédente n'est retirée qu'à la fin du fondu : jamais de vide ni de flash.
 * - Le groupe flotte (translateY, CSS) ; deux reflets champagne suivent l'arc doré de chaque image.
 * - Une image pas encore décodée n'est pas affichée : la précédente reste visible un tour de plus.
 * - Arrêt hors écran, onglet masqué, bouton pause ; « réduire les animations » : fruits fixes.
 */

const PERIOD = 7000
const FADE = 900

type Spot = [number, number, number, number] // x1, y1, x2, y2 en % de la boîte 20/11
const RANGES: { id: string; src: string; glints: [Spot, Spot] }[] = [
  { id: 'fruits', src: '/images/hero/arc-fruits.webp', glints: [[20.6, 41.1, 25.3, 36.6], [62.8, 23.9, 67.4, 26.8]] },
  { id: 'legumes', src: '/images/hero/arc-legumes.webp', glints: [[23.1, 36.1, 30.6, 29.8], [65.3, 21.6, 70.8, 25.0]] },
  { id: 'frites', src: '/images/hero/arc-frites.webp', glints: [[30.0, 32.0, 36.5, 27.5], [42.6, 23.4, 50.0, 20.0]] },
]

const glintStyle = ([x1, y1, x2, y2]: Spot) =>
  ({
    '--x': `${x1}%`,
    '--y': `${y1}%`,
    '--dx': `${x2 - x1}%`,
    '--dy': `${y2 - y1}%`,
  }) as CSSProperties

type Layers = { top: number; under: number | null; cycle: number }

export function HeroArc({ labels }: { labels: { pause: string; play: string } }) {
  const root = useRef<HTMLDivElement>(null)
  const imgs = useRef<(HTMLImageElement | null)[]>([])
  const ready = useRef<boolean[]>([false, false, false])
  const [layers, setLayers] = useState<Layers>({ top: 0, under: null, cycle: 0 })
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(true) // rien ne bouge avant d'avoir lu le réglage
  const [visible, setVisible] = useState(true)
  const [tabHidden, setTabHidden] = useState(false)
  const running = !paused && !reduced && visible && !tabHidden

  // Réglage « réduire les animations ».
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  // Hors écran / onglet masqué : en suspens.
  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(el)
    const onVis = () => setTabHidden(document.visibilityState === 'hidden')
    onVis()
    document.addEventListener('visibilitychange', onVis)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  // Décodage : les fruits d'abord (prioritaires), les autres en arrière-plan.
  const markReady = useCallback((i: number) => {
    const img = imgs.current[i]
    if (!img) return
    const done = () => (ready.current[i] = true)
    if (typeof img.decode === 'function') img.decode().then(done, () => {})
    else if (img.complete && img.naturalWidth > 0) done()
  }, [])

  // Images déjà chargées avant l'hydratation (cache) : onLoad ne viendra pas, on vérifie ici.
  useEffect(() => {
    RANGES.forEach((_, i) => {
      if (imgs.current[i]?.complete) markReady(i)
    })
  }, [markReady])

  // Horloge : temps écoulé dans la période en cours, conservé pendant les pauses.
  const elapsed = useRef(0)
  useEffect(() => {
    if (!running) return
    let start = performance.now() - elapsed.current
    let fadeTimer = 0
    let endTimer = 0
    const schedule = () => {
      const now = performance.now() - start
      const toFade = PERIOD - FADE - now
      fadeTimer = window.setTimeout(() => {
        setLayers((l) => {
          const next = (l.top + 1) % RANGES.length
          // Image suivante pas prête (lente ou en erreur) : la précédente reste un tour de plus.
          if (!ready.current[next]) return l
          return { top: next, under: l.top, cycle: l.cycle + 1 }
        })
      }, Math.max(0, toFade))
      endTimer = window.setTimeout(() => {
        setLayers((l) => (l.under === null ? l : { ...l, under: null }))
        start = performance.now()
        elapsed.current = 0
        schedule()
      }, Math.max(0, PERIOD - now))
    }
    schedule()
    return () => {
      window.clearTimeout(fadeTimer)
      window.clearTimeout(endTimer)
      elapsed.current = Math.min(performance.now() - start, PERIOD - 1)
    }
  }, [running])

  return (
    <div ref={root} className={s.root} data-running={running || undefined} data-reduced={reduced || undefined} data-first={layers.cycle === 0 || undefined}>
      <div className={s.float}>
        {RANGES.map((r, i) => {
          const state = i === layers.top ? 'top' : i === layers.under ? 'under' : 'off'
          return (
            <div key={r.id} className={s.layer} data-state={state} data-range={r.id}>
              <Image
                ref={(el) => {
                  imgs.current[i] = el
                }}
                src={r.src}
                alt=""
                fill
                sizes="(min-width: 64rem) 45vw, min(92vw, 36rem)"
                priority={i === 0}
                fetchPriority={i === 0 ? 'high' : 'low'}
                loading={i === 0 ? undefined : 'eager'}
                className={s.img}
                onLoad={() => markReady(i)}
              />
              {/* Reflets : redémarrent à chaque passage de la gamme au premier plan. */}
              {state === 'top' ? (
                <span
                  key={layers.cycle}
                  className={s.glints}
                  aria-hidden="true"
                  // Après un fondu, la période de la gamme commence à la fin du fondu (900 ms).
                  style={{ '--lead': layers.cycle === 0 ? '0ms' : `${FADE}ms` } as CSSProperties}
                >
                  <span className={`${s.glint} ${s.g1}`} style={glintStyle(r.glints[0])} />
                  <span className={`${s.glint} ${s.g2}`} style={glintStyle(r.glints[1])} />
                </span>
              ) : null}
            </div>
          )
        })}
      </div>
      <button
        type="button"
        className={s.toggle}
        aria-label={paused ? labels.play : labels.pause}
        onClick={() => setPaused((p) => !p)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" width="16" height="16" fill="currentColor">
          {paused ? <path d="M8 5.5v13l11-6.5z" /> : <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />}
        </svg>
      </button>
    </div>
  )
}
