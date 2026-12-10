'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'

import { Link } from '@/i18n/navigation'

import s from './proto.module.css'
import type { VariantProps } from './types'

/** Toutes les… ms, le sachet suivant vient au centre (si rien ne retient l'attention). */
const STEP_EVERY = 3500

/**
 * Focale : un sachet au centre, les voisins en retrait. Défilement natif à crans (doigt, pavé),
 * avance d'un cran toutes les 3,5 s ; pause au survol, au focus, après un geste et via le bouton.
 */
export function Focale({ items, header, labels }: VariantProps) {
  const scroller = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [reduced, setReduced] = useState(true)
  const hold = useRef({ hover: false, focus: false, until: 0, visible: false })

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const up = () => setReduced(mq.matches)
    up()
    mq.addEventListener('change', up)
    return () => mq.removeEventListener('change', up)
  }, [])

  // Mise à l'échelle selon la distance au centre, à chaque défilement (une image par trame au plus).
  useEffect(() => {
    const sc = scroller.current
    if (!sc) return
    let raf = 0
    const paint = () => {
      raf = 0
      const box = sc.getBoundingClientRect()
      const mid = box.left + box.width / 2
      let best = 0
      let bestD = Infinity
      const kids = [...sc.children] as HTMLElement[]
      kids.forEach((li, i) => {
        const r = li.getBoundingClientRect()
        const d = Math.abs(r.left + r.width / 2 - mid)
        const k = Math.min(d / r.width, 1.5) / 1.5 // 0 au centre, 1 à un sachet et demi
        li.style.setProperty('--k', k.toFixed(3))
        if (d < bestD) {
          bestD = d
          best = i
        }
      })
      setActive(best)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint)
    }
    paint()
    sc.addEventListener('scroll', onScroll, { passive: true })
    const ro = new ResizeObserver(onScroll)
    ro.observe(sc)
    const io = new IntersectionObserver(([e]) => (hold.current.visible = e.isIntersecting), { threshold: 0.4 })
    io.observe(sc)
    return () => {
      sc.removeEventListener('scroll', onScroll)
      ro.disconnect()
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])

  const goTo = useCallback(
    (i: number) => {
      const sc = scroller.current
      if (!sc) return
      const n = items.length
      const li = sc.children[((i % n) + n) % n] as HTMLElement
      const box = sc.getBoundingClientRect()
      const r = li.getBoundingClientRect()
      // Défilement horizontal du seul cadre : la page ne bouge jamais.
      sc.scrollTo({ left: sc.scrollLeft + (r.left + r.width / 2 - (box.left + box.width / 2)), behavior: reduced ? 'auto' : 'smooth' })
    },
    [items.length, reduced],
  )

  useEffect(() => {
    if (!playing || reduced) return
    const id = setInterval(() => {
      const h = hold.current
      if (h.hover || h.focus || !h.visible || performance.now() < h.until || document.hidden) return
      goTo(active + 1)
    }, STEP_EVERY)
    return () => clearInterval(id)
  }, [active, goTo, playing, reduced])

  const touch = () => (hold.current.until = performance.now() + STEP_EVERY * 2)

  return (
    <div className={s.focale}>
      <div className={s.focaleHead}>{header}</div>
      <div
        className={s.focaleFrame}
        role="region"
        aria-roledescription="carrousel"
        aria-label={labels.region}
        data-proto-keys
        onPointerEnter={(e) => e.pointerType === 'mouse' && (hold.current.hover = true)}
        onPointerLeave={() => (hold.current.hover = false)}
        onFocus={() => (hold.current.focus = true)}
        onBlur={() => (hold.current.focus = false)}
      >
        <ul ref={scroller} className={s.snap} onPointerDown={touch} onWheel={touch}>
          {items.map((it, i) => (
            <li key={it.id} className={s.snapItem} data-active={i === active ? '' : undefined}>
              <Link href={it.href} className={s.snapLink} tabIndex={i === active ? 0 : -1} aria-label={it.name}>
                <Image src={it.src} alt="" fill sizes="(min-width: 64rem) 18rem, 55vw" className={s.pack} />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className={s.focaleBar}>
        <button type="button" className={`${s.ctl} ${s.flip}`} aria-label={labels.prev} onClick={() => (touch(), goTo(active - 1))}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <div className={s.dots} aria-hidden="true">
          {items.map((it, i) => (
            <span key={it.id} className={s.dot} data-active={i === active ? '' : undefined} />
          ))}
        </div>
        <button type="button" className={`${s.ctl} ${s.flip}`} aria-label={labels.next} onClick={() => (touch(), goTo(active + 1))}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        {reduced ? null : (
          <button type="button" className={s.ctl} aria-label={playing ? labels.pause : labels.play} onClick={() => setPlaying((p) => !p)}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              {playing ? <path d="M7 5v10M13 5v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /> : <path d="M7 5l8 5-8 5z" fill="currentColor" />}
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
