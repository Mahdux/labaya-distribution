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

const ARROW = 'M5 12h14M13 6l6 6-6 6'
const FAMILY_ICON: Record<string, string> = {
  legumes: 'M12 21c-4-3-7-7-7-11a7 7 0 0 1 14 0c0 4-3 8-7 11zM12 21V9M12 13l-3-3M12 11l3-3',
  fruits: 'M12 7c-4-1-7 2-7 6s3 8 7 8 7-4 7-8-3-7-7-6zM12 7c0-2 1-4 3-4',
  frites: 'M7 21l-1-11h12l-1 11zM8 10V4M11 10V3M14 10V4M17 10V6',
}

function Arrow({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`${className} rtl:-scale-x-100`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={ARROW} />
    </svg>
  )
}

const count = (n: number) => `${n} produit${n > 1 ? 's' : ''}`

/* Les rayons (choisis au tour précédent) : identiques sous les trois en-têtes. */
function Sections({ categories }: { categories: ProtoCategory[] }) {
  return (
    <div className="page-container space-y-(--section-space) pb-(--section-space)">
      {categories.map((c) => (
        <section key={c.key} id={`rayon-${c.key}`} aria-labelledby={`h-${c.key}`} className="scroll-mt-40">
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
  )
}

/* ─── 1. Vitrine : texte à gauche, les trois familles en tuiles photo à droite ─── */
function Showcase({ categories }: { categories: ProtoCategory[] }) {
  return (
    <>
      <div className="page-container py-(--section-space)">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center">
          <div className="section-head">
            <p className="type-eyebrow">Catalogue</p>
            <h1 className="type-h2 section-title text-brand">Nos produits</h1>
            <p className="section-intro">{INTRO}</p>
          </div>
          <nav aria-label="Familles de produits">
            <ul role="list" className="grid gap-3 sm:grid-cols-3">
              {categories.map((c) => {
                const pics = c.products.filter((p) => p.image).slice(0, 1)
                return (
                  <li key={c.key}>
                    <a href={`#rayon-${c.key}`} className="proto-tile group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-lg bg-brand p-4 text-white sm:aspect-[3/4]">
                      {pics[0] ? (
                        <Image src={pics[0].image!} alt="" fill sizes="(min-width:1024px) 240px, 33vw" className="proto-tile-img object-cover" />
                      ) : null}
                      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[rgb(13_46_37/0.92)] via-[rgb(13_46_37/0.35)] to-transparent" />
                      <span className="relative grid size-10 place-items-center rounded-full bg-white/15 text-gold backdrop-blur-sm">
                        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d={FAMILY_ICON[c.key]} /></svg>
                      </span>
                      <span className="relative mt-3 text-lg font-bold leading-tight">{c.name}</span>
                      <span className="relative mt-1 flex items-center justify-between text-sm text-white/80">
                        {count(c.products.length)}
                        <Arrow className="proto-arrow size-4 text-gold" />
                      </span>
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>
        </div>
      </div>
      <Sections categories={categories} />
    </>
  )
}

/* ─── 2. Bandeau : en-tête vert plein, mosaïque produits, barre de familles à cheval ─── */
function Band({ categories }: { categories: ProtoCategory[] }) {
  const pics = categories.flatMap((c) => c.products).filter((p) => p.image).slice(0, 3)
  const total = categories.reduce((n, c) => n + c.products.length, 0)
  return (
    <>
      <div className="bg-brand text-white">
        <div className="page-container grid gap-10 pb-24 pt-(--section-space) lg:grid-cols-2 lg:items-center lg:pb-28">
          <div className="section-head">
            <p className="type-eyebrow text-gold!">Catalogue · {count(total)}</p>
            <h1 className="type-h2 section-title text-white">Nos produits</h1>
            <p className="section-intro is-on-dark">{INTRO}</p>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-sm">
              <span aria-hidden="true" className="text-gold">❄</span> Conservés à −18 °C, de l’entrepôt à la livraison
            </p>
          </div>
          {pics.length ? (
            <div aria-hidden="true" className="relative hidden h-72 lg:block">
              {pics.map((p, i) => (
                <div
                  key={p.id}
                  className="proto-float absolute overflow-hidden rounded-lg shadow-[0_18px_40px_rgb(0_0_0/0.25)] ring-4 ring-white/10"
                  style={{
                    insetInlineStart: ['8%', '38%', '64%'][i],
                    top: ['18%', '0%', '26%'][i],
                    width: ['34%', '36%', '30%'][i],
                    aspectRatio: '4/5',
                    rotate: ['-4deg', '2deg', '5deg'][i],
                    zIndex: [1, 3, 2][i],
                  }}
                >
                  <Image src={p.image!} alt="" fill sizes="240px" className="object-cover" />
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
      <div className="page-container relative z-10 -mt-12 mb-(--section-space)">
        <nav aria-label="Familles de produits" className="grid overflow-hidden rounded-lg bg-white shadow-[0_0_0_1px_rgb(18_61_50/0.08),0_14px_36px_rgb(18_61_50/0.14)] sm:grid-cols-3">
          {categories.map((c, i) => (
            <a key={c.key} href={`#rayon-${c.key}`} className={`proto-seg group flex min-h-24 items-center gap-4 px-6 py-5 ${i ? 'border-t border-(--color-line) sm:border-s sm:border-t-0' : ''}`}>
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-cream text-gold-700">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d={FAMILY_ICON[c.key]} /></svg>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-brand">{c.name}</span>
                <span className="block text-sm text-muted">{count(c.products.length)}</span>
              </span>
              <Arrow className="proto-arrow size-5 text-gold-700" />
            </a>
          ))}
        </nav>
      </div>
      <Sections categories={categories} />
    </>
  )
}

/* ─── 3. Index : typographie seule, titre et texte équilibrés, sommaire numéroté collant ─── */
function Index({ categories }: { categories: ProtoCategory[] }) {
  const [active, setActive] = useState(categories[0]?.key)
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id.replace('rayon-', ''))),
      { rootMargin: '-30% 0px -60% 0px' },
    )
    categories.forEach((c) => {
      const el = document.getElementById(`rayon-${c.key}`)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [categories])
  return (
    <>
      <div className="page-container pt-(--section-space)">
        <div className="grid gap-6 border-b border-(--color-line) pb-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
          <div>
            <p className="type-eyebrow">Catalogue</p>
            <h1 className="mt-(--space-sub-text) font-bold leading-[0.95] tracking-[-0.03em] text-brand text-[clamp(3rem,8vw,6.5rem)] rtl:tracking-normal rtl:leading-[1.2]">
              Nos produits
            </h1>
          </div>
          <p className="section-intro mt-0! lg:pb-3">{INTRO}</p>
        </div>
      </div>
      <nav aria-label="Familles de produits" className="sticky top-[4.5rem] z-20 mb-(--section-space) border-b border-(--color-line) bg-white/90 backdrop-blur-md">
        <ol className="page-container grid grid-cols-3">
          {categories.map((c, i) => {
            const on = active === c.key
            return (
              <li key={c.key}>
                <a href={`#rayon-${c.key}`} aria-current={on ? 'true' : undefined} className={`proto-index relative flex min-h-16 items-baseline gap-3 py-4 ${on ? 'text-brand' : 'text-muted hover:text-brand'}`}>
                  <span className="font-mono text-sm text-gold-700">{String(i + 1).padStart(2, '0')}</span>
                  <span className="font-bold sm:text-lg">{c.name}</span>
                  <span className="hidden text-sm sm:inline">({c.products.length})</span>
                  <span aria-hidden="true" className="proto-bar absolute inset-x-0 -bottom-px h-0.5 bg-brand" data-on={on ? '' : undefined} />
                </a>
              </li>
            )
          })}
        </ol>
      </nav>
      <Sections categories={categories} />
    </>
  )
}

/* ─── Harnais + sélecteur (spécification PICKER.md, verbatim) ─── */
const VARIANTS = [
  { name: 'Vitrine', C: Showcase },
  { name: 'Bandeau', C: Band },
  { name: 'Index', C: Index },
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
.proto-plus{display:inline-block;transition:transform 200ms cubic-bezier(0.23,1,0.32,1)}
.proto-plus[data-open]{transform:rotate(45deg)}
.proto-tile-img{transition:transform 400ms cubic-bezier(0.23,1,0.32,1)}
.proto-arrow{transition:transform 200ms cubic-bezier(0.23,1,0.32,1)}
.proto-tile,.proto-seg{transition:transform 160ms cubic-bezier(0.23,1,0.32,1),background-color 150ms ease}
.proto-tile:active,.proto-seg:active{transform:scale(0.985)}
@media (hover:hover) and (pointer:fine){.proto-tile:hover .proto-tile-img{transform:scale(1.04)}.group:hover .proto-arrow{transform:translateX(3px)}[dir=rtl] .group:hover .proto-arrow{transform:translateX(-3px) scaleX(-1)}.proto-seg:hover{background:var(--color-cream)}}
.proto-bar{transform:scaleX(0);transition:transform 220ms cubic-bezier(0.23,1,0.32,1)}
.proto-bar[data-on]{transform:scaleX(1)}
.proto-index{transition:color 150ms ease}
html{scroll-behavior:smooth}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.proto-enter{animation:proto-fade 200ms ease both}.proto-card:active,.proto-tile:active,.proto-seg:active{transform:none}.proto-plus,.proto-tile-img,.proto-arrow,.proto-bar{transition:none}.proto-tile:hover .proto-tile-img{transform:none}}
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
