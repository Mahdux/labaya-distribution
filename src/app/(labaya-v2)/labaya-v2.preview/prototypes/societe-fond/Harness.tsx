'use client'
// PROTOTYPE — sélecteur de fonds pour la section « Qui sommes-nous ? ».
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const VARIANTS = [{ name: 'Actuel' }, { name: 'Fondu court' }, { name: 'Fondu long' }, { name: 'Halo' }]

export function Harness() {
  const [current, setCurrent] = useState(0)
  const [ready, setReady] = useState(false)
  const nav = useRef<HTMLElement>(null)
  const hl = useRef<HTMLSpanElement>(null)
  const items = useRef<(HTMLButtonElement | null)[]>([])
  const inited = useRef(false)

  useEffect(() => {
    if (!inited.current) {
      inited.current = true
      const v = parseInt(new URLSearchParams(location.search).get('v') ?? '', 10)
      if (v >= 1 && v <= VARIANTS.length) setCurrent(v - 1)
    }
    requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)))
  }, [])

  useEffect(() => {
    if (!inited.current) return
    document.documentElement.setAttribute('data-pf', String(current + 1))
    const url = new URL(location.href)
    url.searchParams.set('v', String(current + 1))
    history.replaceState(null, '', url)
  }, [current])

  useLayoutEffect(() => {
    const move = () => {
      const el = items.current[current]
      if (!el || !hl.current) return
      hl.current.style.width = el.offsetWidth + 'px'
      hl.current.style.transform = `translateX(${el.offsetLeft}px)`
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
      const n = parseInt(e.key, 10)
      if (n >= 1 && n <= VARIANTS.length) setCurrent(n - 1)
      else if (e.key === 'ArrowRight') setCurrent((c) => (c + 1) % VARIANTS.length)
      else if (e.key === 'ArrowLeft') setCurrent((c) => (c - 1 + VARIANTS.length) % VARIANTS.length)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <nav className="proto-picker" aria-label="Prototype variants" ref={nav} {...(ready ? { 'data-ready': '' } : {})}>
        <span className="proto-picker-highlight" aria-hidden="true" ref={hl} />
        {VARIANTS.map((v, i) => (
          <button
            key={v.name}
            ref={(el) => {
              items.current[i] = el
            }}
            className="proto-picker-item"
            {...(i === current ? { 'data-active': '', 'aria-current': 'true' as const } : {})}
            onClick={() => {
              setCurrent(i)
            }}
          >
            {v.name}
          </button>
        ))}
      </nav>
    </>
  )
}
