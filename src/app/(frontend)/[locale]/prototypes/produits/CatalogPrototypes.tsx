'use client'

import Image from 'next/image'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

export type ProtoProduct = {
  id: number
  slug: string
  name: string
  short: string | null
  image: string | null
  alt: string
  packaging: string[]
  origin: string | null
  storage: string | null
  shelfLife: string | null
}
export type ProtoCategory = { key: string; name: string; slug: string | null; description: string | null; products: ProtoProduct[] }

const INTRO =
  'Fruits, légumes et frites surgelés, conditionnés pour les professionnels comme pour la maison. Chaque produit indique ses emballages et ses caractéristiques de conservation.'

const keepUnits = (v: string) => v.replace(/(\d) (?=\S)/g, '$1 ')

function Photo({ p, sizes, className = '' }: { p: ProtoProduct; sizes: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-sand ${className}`}>
      {p.image ? <Image src={p.image} alt={p.alt} fill sizes={sizes} className="object-cover" /> : null}
    </div>
  )
}

function Specs({ p, compact = false }: { p: ProtoProduct; compact?: boolean }) {
  const rows = [
    ['Origine', p.origin],
    ['Conservation', p.storage],
    ['Durée', p.shelfLife],
  ].filter(([, v]) => v) as [string, string][]
  return (
    <dl className={`grid grid-cols-[auto_1fr] gap-x-4 ${compact ? 'gap-y-1 text-sm' : 'gap-y-2 text-[0.9375rem]'}`}>
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-muted">{k}</dt>
          <dd className="font-semibold text-ink">{keepUnits(v)}</dd>
        </div>
      ))}
    </dl>
  )
}

function Packs({ p }: { p: ProtoProduct }) {
  if (!p.packaging.length) return null
  return (
    <ul role="list" aria-label="Emballages" className="flex flex-wrap gap-1.5">
      {p.packaging.map((x) => (
        <li key={x} className="inline-flex min-h-7 items-center gap-1.5 rounded-full bg-sand px-2.5 text-[0.8125rem] font-semibold text-brand">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5 text-gold-700" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10" />
          </svg>
          {keepUnits(x)}
        </li>
      ))}
    </ul>
  )
}

function Empty({ c }: { c: ProtoCategory }) {
  return (
    <p className="rounded-lg border border-dashed border-(--color-line) p-6 text-muted">
      Aucun produit dans « {c.name} » pour le moment{c.slug ? '' : ' (catégorie à créer dans le back-office)'}.
    </p>
  )
}

function Header() {
  return (
    <div className="section-head">
      <p className="type-eyebrow">Catalogue</p>
      <h1 className="type-h2 section-title text-brand">Nos produits</h1>
      <p className="section-intro">{INTRO}</p>
    </div>
  )
}

/* ─── 1. Rayons : une section par famille, cartes riches empilées ─── */
function Aisles({ categories }: { categories: ProtoCategory[] }) {
  return (
    <div className="page-container py-(--section-space)">
      <Header />
      <nav aria-label="Familles" className="mt-8 flex flex-wrap gap-2">
        {categories.map((c) => (
          <a key={c.key} href={`#rayon-${c.key}`} className="proto-chip inline-flex min-h-11 items-center gap-2 rounded-full border border-(--color-control) bg-white px-4 font-semibold text-brand">
            {c.name}
            <span className="text-sm font-normal text-muted">{c.products.length}</span>
          </a>
        ))}
      </nav>
      <div className="mt-(--section-space) space-y-(--section-space)">
        {categories.map((c) => (
          <section key={c.key} id={`rayon-${c.key}`} aria-labelledby={`h-${c.key}`} className="scroll-mt-24">
            <div className="section-head mb-(--space-head)">
              <h2 id={`h-${c.key}`} className="type-h2 section-title text-brand">{c.name}</h2>
              {c.description ? <p className="section-intro">{c.description}</p> : null}
            </div>
            {c.products.length ? (
              <ul role="list" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {c.products.map((p) => (
                  <li key={p.id}>
                    <article className="proto-card relative flex h-full flex-col overflow-hidden rounded-lg border border-(--color-line) bg-white">
                      <Photo p={p} className="aspect-[4/3]" sizes="(min-width:1024px) 400px, (min-width:640px) 50vw, 100vw" />
                      <div className="flex flex-1 flex-col gap-3 p-5">
                        <h3 className="type-card-title text-brand">
                          <a href={`/fr/produits/${p.slug}`} className="after:absolute after:inset-0">{p.name}</a>
                        </h3>
                        {p.short ? <p className="text-[0.9375rem] text-muted">{p.short}</p> : null}
                        <div className="mt-auto space-y-3 border-t border-(--color-line) pt-3">
                          <Specs p={p} compact />
                          <Packs p={p} />
                        </div>
                      </div>
                    </article>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty c={c} />
            )}
          </section>
        ))}
      </div>
    </div>
  )
}

/* ─── 2. Onglets : une famille à la fois, lignes comparables (fiche à côté de la photo) ─── */
function Tabs({ categories }: { categories: ProtoCategory[] }) {
  const [active, setActive] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const c = categories[active]
  const onKey = (e: React.KeyboardEvent) => {
    const dir = (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0) * (document.dir === 'rtl' ? -1 : 1)
    if (!dir) return
    e.preventDefault()
    e.stopPropagation()
    const n = (active + dir + categories.length) % categories.length
    setActive(n)
    tabs.current[n]?.focus()
  }
  return (
    <div className="page-container py-(--section-space)">
      <Header />
      <div role="tablist" aria-label="Familles" onKeyDown={onKey} className="mt-8 flex gap-1 overflow-x-auto border-b border-(--color-line)">
        {categories.map((cat, i) => (
          <button
            key={cat.key}
            ref={(el) => { tabs.current[i] = el }}
            role="tab"
            id={`tab-${cat.key}`}
            aria-selected={i === active}
            aria-controls={`panel-${cat.key}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={`proto-tab relative -mb-px inline-flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-4 font-semibold ${i === active ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-brand'}`}
          >
            {cat.name}
            <span className={`rounded-full px-2 text-xs ${i === active ? 'bg-brand text-white' : 'bg-sand text-muted'}`}>{cat.products.length}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${c.key}`} aria-labelledby={`tab-${c.key}`} key={c.key} className="proto-enter pt-8">
        {c.description ? <p className="section-intro mt-0! mb-8">{c.description}</p> : null}
        {c.products.length ? (
          <ul role="list" className="divide-y divide-(--color-line) border-y border-(--color-line)">
            {c.products.map((p) => (
              <li key={p.id} className="proto-row relative grid gap-5 py-5 sm:grid-cols-[12rem_1fr] lg:grid-cols-[14rem_1fr_18rem] lg:items-center">
                <Photo p={p} className="aspect-[4/3] rounded-lg" sizes="(min-width:1024px) 224px, (min-width:640px) 192px, 100vw" />
                <div>
                  <h2 className="text-xl font-bold text-brand">
                    <a href={`/fr/produits/${p.slug}`} className="after:absolute after:inset-0">{p.name}</a>
                  </h2>
                  {p.short ? <p className="mt-1 max-w-[52ch] text-muted">{p.short}</p> : null}
                  <div className="mt-3"><Packs p={p} /></div>
                </div>
                <div className="rounded-lg bg-cream p-4 sm:col-start-2 lg:col-start-auto">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gold-700">Fiche technique</p>
                  <Specs p={p} compact />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Empty c={c} />
        )}
      </div>
    </div>
  )
}

/* ─── 3. Fiche dépliable : grille d'images, la fiche technique s'ouvre sur la carte ─── */
function Expand({ categories }: { categories: ProtoCategory[] }) {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <div className="page-container py-(--section-space)">
      <Header />
      <div className="mt-(--section-space) space-y-(--section-space)">
        {categories.map((c) => (
          <section key={c.key} aria-labelledby={`x-${c.key}`}>
            <div className="mb-(--space-head) flex flex-wrap items-end justify-between gap-4">
              <div className="section-head">
                <h2 id={`x-${c.key}`} className="type-h2 section-title text-brand">{c.name}</h2>
                {c.description ? <p className="section-intro">{c.description}</p> : null}
              </div>
              <span className="text-sm text-muted">{c.products.length} produit{c.products.length > 1 ? 's' : ''}</span>
            </div>
            {c.products.length ? (
              <ul role="list" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {c.products.map((p) => {
                  const isOpen = open === p.id
                  return (
                    <li key={p.id} className="relative">
                      <article className="proto-card flex h-full flex-col overflow-hidden rounded-lg bg-white shadow-[0_0_0_1px_var(--color-line)]">
                        <Photo p={p} className="aspect-square" sizes="(min-width:1024px) 300px, 50vw" />
                        <div className="flex flex-1 flex-col p-4">
                          <h3 className="font-bold text-brand"><a href={`/fr/produits/${p.slug}`}>{p.name}</a></h3>
                          {p.short ? <p className="mt-1 line-clamp-2 text-sm text-muted">{p.short}</p> : null}
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            aria-controls={`spec-${p.id}`}
                            onClick={() => setOpen(isOpen ? null : p.id)}
                            className="mt-auto inline-flex min-h-11 items-center gap-1.5 pt-3 text-start text-sm font-semibold text-gold-700"
                          >
                            <span className="proto-plus" data-open={isOpen ? '' : undefined} aria-hidden="true">+</span>
                            {isOpen ? 'Masquer la fiche technique' : 'Fiche technique et emballages'}
                          </button>
                        </div>
                        <div id={`spec-${p.id}`} className="proto-collapse" data-open={isOpen ? '' : undefined}>
                          <div className="overflow-hidden">
                            <div className="space-y-3 border-t border-(--color-line) bg-cream p-4">
                              <Specs p={p} compact />
                              <Packs p={p} />
                            </div>
                          </div>
                        </div>
                      </article>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <Empty c={c} />
            )}
          </section>
        ))}
      </div>
    </div>
  )
}

/* ─── Harnais + sélecteur (spécification PICKER.md, verbatim) ─── */
const VARIANTS = [
  { name: 'Rayons', C: Aisles },
  { name: 'Onglets', C: Tabs },
  { name: 'Fiche dépliable', C: Expand },
]

export function CatalogPrototypes({ categories }: { categories: ProtoCategory[] }) {
  const [current, setCurrent] = useState(0)
  const [nonce, setNonce] = useState(0)
  const [ready, setReady] = useState(false)
  const items = useRef<(HTMLButtonElement | null)[]>([])
  const hl = useRef<HTMLSpanElement>(null)

  const move = useCallback(() => {
    const el = items.current[current]
    if (!el || !hl.current) return
    hl.current.style.width = el.offsetWidth + 'px'
    hl.current.style.transform = `translateX(${el.offsetLeft}px)`
  }, [current])

  const setActive = useCallback((i: number) => {
    if (i < 0 || i >= VARIANTS.length) return
    setCurrent(i)
    setNonce((n) => n + 1)
    const url = new URL(location.href)
    url.searchParams.set('v', String(i + 1))
    history.replaceState(null, '', url)
  }, [])

  useEffect(() => {
    const v = parseInt(new URLSearchParams(location.search).get('v') ?? '', 10)
    requestAnimationFrame(() => {
      if (v >= 1 && v <= VARIANTS.length) setCurrent(v - 1)
      requestAnimationFrame(() => setReady(true))
    })
  }, [])
  useLayoutEffect(() => {
    move()
    addEventListener('resize', move)
    return () => removeEventListener('resize', move)
  }, [move])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable || t.getAttribute('role') === 'tab') return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const n = parseInt(e.key, 10)
      if (n >= 1 && n <= VARIANTS.length) setActive(n - 1)
      else if (e.key === 'ArrowRight') setActive((current + 1) % VARIANTS.length)
      else if (e.key === 'ArrowLeft') setActive((current - 1 + VARIANTS.length) % VARIANTS.length)
      else if (e.key === 'r' || e.key === 'R') setNonce((x) => x + 1)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [current, setActive])

  const V = VARIANTS[current].C
  return (
    <>
      <style>{CSS}</style>
      <div className="pb-24"><V key={nonce} categories={categories} /></div>
      <nav className="proto-picker" aria-label="Prototype variants" data-ready={ready ? '' : undefined}>
        <span ref={hl} className="proto-picker-highlight" aria-hidden="true" />
        {VARIANTS.map((v, i) => (
          <button key={v.name} ref={(el) => { items.current[i] = el }} className="proto-picker-item" data-active={i === current ? '' : undefined} aria-current={i === current ? 'true' : undefined} onClick={() => setActive(i)}>
            {v.name}
          </button>
        ))}
        <span className="proto-picker-divider" aria-hidden="true" />
        <button className="proto-picker-item proto-picker-replay" aria-label="Replay animation (R)" onClick={() => setNonce((x) => x + 1)}>↻</button>
      </nav>
    </>
  )
}

const CSS = `
.proto-enter{animation:proto-in 240ms cubic-bezier(0.23,1,0.32,1) both}
@keyframes proto-in{from{opacity:0;transform:translateY(6px)}}
.proto-card{transition:border-color 150ms ease,box-shadow 150ms ease,transform 160ms cubic-bezier(0.23,1,0.32,1)}
.proto-card:active{transform:scale(0.985)}
.proto-chip,.proto-tab{transition:color 150ms ease,border-color 150ms ease,background-color 150ms ease}
@media (hover:hover) and (pointer:fine){.proto-card:hover{border-color:var(--color-control);box-shadow:0 0 0 1px var(--color-control)}.proto-chip:hover{border-color:var(--color-brand)}.proto-row:hover h2{text-decoration:underline;text-underline-offset:4px}}
.proto-collapse{display:grid;grid-template-rows:0fr;transition:grid-template-rows 240ms cubic-bezier(0.23,1,0.32,1)}
.proto-collapse[data-open]{grid-template-rows:1fr}
.proto-plus{display:inline-block;transition:transform 200ms cubic-bezier(0.23,1,0.32,1)}
.proto-plus[data-open]{transform:rotate(45deg)}
@media (prefers-reduced-motion:reduce){.proto-enter{animation:proto-fade 200ms ease both}.proto-card:active{transform:none}.proto-collapse,.proto-plus{transition:none}}
@keyframes proto-fade{from{opacity:0}}
.proto-picker{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:2147483647;display:flex;align-items:center;gap:2px;padding:4px;border-radius:999px;background:rgba(10,10,10,0.82);-webkit-backdrop-filter:blur(12px) saturate(1.4);backdrop-filter:blur(12px) saturate(1.4);box-shadow:0 0 0 1px rgba(255,255,255,0.08) inset,0 8px 24px rgba(0,0,0,0.24),0 2px 6px rgba(0,0,0,0.12);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:13px;line-height:1;-webkit-font-smoothing:antialiased;user-select:none;-webkit-user-select:none;direction:ltr}
.proto-picker-highlight{position:absolute;top:4px;left:0;height:28px;border-radius:999px;background:rgba(255,255,255,0.12)}
.proto-picker[data-ready] .proto-picker-highlight{transition:transform 250ms cubic-bezier(0.23,1,0.32,1),width 250ms cubic-bezier(0.23,1,0.32,1)}
@media (prefers-reduced-motion:reduce){.proto-picker[data-ready] .proto-picker-highlight{transition:none}}
.proto-picker-item{position:relative;display:flex;align-items:center;height:28px;padding:0 12px;border:0;border-radius:999px;background:transparent;color:rgba(255,255,255,0.55);font:inherit;cursor:pointer;transition:color 150ms ease-out,transform 160ms cubic-bezier(0.23,1,0.32,1)}
@media (hover:hover) and (pointer:fine){.proto-picker-item:hover{color:rgba(255,255,255,0.85)}}
.proto-picker-item:active{transform:scale(0.97)}
.proto-picker-item:focus-visible{outline:2px solid rgba(255,255,255,0.4);outline-offset:2px}
.proto-picker-item[data-active]{color:#fff}
.proto-picker-divider{width:1px;height:16px;margin:0 4px;background:rgba(255,255,255,0.12)}
.proto-picker-replay{padding:0 10px;font-size:14px}
`
