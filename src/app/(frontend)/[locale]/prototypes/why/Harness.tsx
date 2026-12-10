'use client'

import { type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import './picker.css'

/** Harnais du prototype : une variante à la fois, en taille réelle ; bascule instantanée. */
export function Harness({
  names,
  initial,
  replay = false,
  children,
}: {
  names: string[]
  initial: number
  /** Bouton « rejouer » : seulement si une variante a une animation d'entrée. */
  replay?: boolean
  children: ReactNode[]
}) {
  const [current, setCurrent] = useState(initial)
  const [nonce, setNonce] = useState(0)
  const nav = useRef<HTMLElement>(null)
  const highlight = useRef<HTMLSpanElement>(null)
  const items = useRef<(HTMLButtonElement | null)[]>([])

  const select = useCallback(
    (i: number) => {
      if (i < 0 || i >= names.length) return
      setCurrent(i)
      setNonce((n) => n + 1)
      const url = new URL(location.href)
      url.searchParams.set('v', String(i + 1))
      history.replaceState(null, '', url)
    },
    [names.length],
  )

  // Le surlignage ne glisse qu'après le premier affichage.
  useEffect(() => {
    requestAnimationFrame(() => requestAnimationFrame(() => nav.current?.setAttribute('data-ready', '')))
  }, [])

  useLayoutEffect(() => {
    const move = () => {
      const el = items.current[current]
      if (!el || !highlight.current) return
      highlight.current.style.width = `${el.offsetWidth}px`
      highlight.current.style.transform = `translateX(${el.offsetLeft}px)`
    }
    move()
    window.addEventListener('resize', move)
    return () => window.removeEventListener('resize', move)
  }, [current])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const num = parseInt(e.key, 10)
      if (num >= 1 && num <= names.length) select(num - 1)
      else if (e.key === 'ArrowRight' && !t.closest('[data-proto-keys]')) select((current + 1) % names.length)
      else if (e.key === 'ArrowLeft' && !t.closest('[data-proto-keys]'))
        select((current - 1 + names.length) % names.length)
      else if (e.key === 'r' || e.key === 'R') setNonce((n) => n + 1)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [current, names.length, select])

  return (
    <>
      <div key={`${current}-${nonce}`}>{children[current]}</div>
      <nav ref={nav} className="proto-picker" aria-label="Prototype variants" dir="ltr">
        <span ref={highlight} className="proto-picker-highlight" aria-hidden="true" />
        {names.map((name, i) => (
          <button
            key={name}
            ref={(el) => {
              items.current[i] = el
            }}
            type="button"
            className="proto-picker-item"
            data-active={i === current ? '' : undefined}
            aria-current={i === current ? 'true' : undefined}
            onClick={() => select(i)}
          >
            {name}
          </button>
        ))}
        {replay && (
          <>
            <span className="proto-picker-divider" aria-hidden="true" />
            <button
              type="button"
              className="proto-picker-item proto-picker-replay"
              aria-label="Replay animation (R)"
              onClick={() => setNonce((n) => n + 1)}
            >
              ↻
            </button>
          </>
        )}
      </nav>
    </>
  )
}
