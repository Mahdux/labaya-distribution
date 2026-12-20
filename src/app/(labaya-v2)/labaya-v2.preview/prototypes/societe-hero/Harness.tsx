'use client'
// PROTOTYPE — sélecteur de variantes du Hero de la page Société.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const IMG = '/labaya-v2/assets/entrepot-quais-1536.webp'
const SRCSET =
  '/labaya-v2/assets/entrepot-quais-768.webp 768w, /labaya-v2/assets/entrepot-quais-1536.webp 1536w'
const ALT = 'Camions frigorifiques LaBaya Distribution devant les quais de l’entrepôt'

function Copy({ centered = false }: { centered?: boolean }) {
  return (
    <div className={centered ? 'ph-copy ph-centered' : 'ph-copy'}>
      <div className="label">LaBaya Distribution</div>
      <h1>
        <span className="ph-line">Distributeur de</span>{' '}
        <span className="ph-line">
          surgelés <em>en&nbsp;Tunisie</em>
        </span>
      </h1>
      <p>
        Depuis 2015, nous distribuons des frites, des fruits et des légumes surgelés aux
        particuliers comme aux professionnels.
      </p>
      <a className="story-link" href="#qui-sommes-nous">
        <span>
          <svg className="ico" aria-hidden="true">
            <use href="#go" />
          </svg>
        </span>
        Découvrir LaBaya
      </a>
    </div>
  )
}

const VARIANTS = [
  { name: 'Actuel', render: () => null },
  {
    name: 'Vert accueil',
    render: () => (
      <section className="ph ph-green" >
        <div className="wrap ph-grid">
          <Copy />
          <img className="ph-img" src={IMG} srcSet={SRCSET} sizes="(max-width: 760px) 100vw, 55vw" alt={ALT} width={1536} height={711} />
        </div>
      </section>
    ),
  },
  {
    name: 'Bandeau vert',
    render: () => (
      <section className="ph ph-band" >
        <div className="ph-band-top">
          <div className="wrap">
            <Copy centered />
          </div>
        </div>
        <div className="wrap ph-band-img">
          <img src={IMG} srcSet={SRCSET} sizes="(max-width: 760px) 100vw, 80vw" alt={ALT} width={1536} height={711} />
        </div>
      </section>
    ),
  },
  {
    name: 'Centré',
    render: () => (
      <section className="ph ph-center" >
        <div className="wrap">
          <Copy centered />
          <img className="ph-img" src={IMG} srcSet={SRCSET} sizes="(max-width: 760px) 100vw, 80vw" alt={ALT} width={1536} height={711} />
        </div>
      </section>
    ),
  },
]

export function Harness() {
  const [current, setCurrent] = useState(0)
  const [key, setKey] = useState(0)
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  const [ready, setReady] = useState(false)
  const nav = useRef<HTMLElement>(null)
  const hl = useRef<HTMLSpanElement>(null)
  const items = useRef<(HTMLButtonElement | null)[]>([])
  const inited = useRef(false)

  useEffect(() => {
    const main = document.querySelector('main')
    if (!main) return
    const el = document.createElement('div')
    el.className = 'ph-slot'
    main.prepend(el)
    setSlot(el)
    if (!inited.current) {
      inited.current = true
      const v = parseInt(new URLSearchParams(location.search).get('v') ?? '', 10)
      if (v >= 1 && v <= VARIANTS.length) setCurrent(v - 1)
    }
    requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)))
    return () => el.remove()
  }, [])

  useEffect(() => {
    if (!inited.current) return
    document.documentElement.toggleAttribute('data-ph-swap', current !== 0)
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
      {slot && createPortal(<div key={`${current}-${key}`}>{VARIANTS[current].render()}</div>, slot)}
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
              setKey((k) => k + 1)
            }}
          >
            {v.name}
          </button>
        ))}
      </nav>
    </>
  )
}
