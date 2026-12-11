'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'

/* Coordonnées : le back-office (Réglages du site) est vide en développement.
   Valeurs volontairement marquées « à renseigner » — rien d'inventé. */
const PHONE = '+216 •• ••• •••'
const EMAIL = 'contact@…'
const ADDRESS = 'Adresse à renseigner (Réglages du site)'
const HOURS = 'Horaires à renseigner'

const input =
  'block w-full min-h-12 rounded-md border border-(--color-control) bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-muted/70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--color-focus)'
const label = 'mb-1.5 block text-sm font-semibold text-ink'
const btnPrimary =
  'btn inline-flex min-h-12 items-center justify-center rounded-md bg-brand px-6 font-semibold text-white hover:bg-brand-700'

function Icon({ d, className = 'size-5' }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  )
}
const I = {
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  pin: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  truck: 'M3 6h11v10H3zM14 9h4l3 3v4h-7M7.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3M17.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3',
  hand: 'M7 11l3-3a2 2 0 0 1 3 0l1 1M3 12l4-4 4 1 3-2 4 4 3 1M8 15l2 2M11 14l2 2',
  pot: 'M4 10h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6zM2 10h20M9 6c0-1 1-1 1-2M14 6c0-1 1-1 1-2',
  chat: 'M4 5h16v11H8l-4 4z',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  check: 'M5 12l5 5 9-10',
}

/** Formulaire simulé (prototype) : validation réelle, envoi fictif. */
function useFakeSubmit() {
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle')
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!e.currentTarget.reportValidity()) return
    setState('sending')
    setTimeout(() => setState('done'), 700)
  }
  return { state, submit, reset: () => setState('idle') }
}

function Success({ onReset, children }: { onReset: () => void; children: ReactNode }) {
  return (
    <div role="status" className="proto-enter rounded-lg bg-cream p-6">
      <span className="grid size-10 place-items-center rounded-full bg-brand text-white"><Icon d={I.check} /></span>
      <p className="mt-4 text-lg font-semibold text-brand">Message envoyé</p>
      <p className="mt-1 text-muted">{children}</p>
      <button type="button" onClick={onReset} className="mt-4 min-h-11 font-semibold text-brand underline underline-offset-4">
        Envoyer un autre message
      </button>
    </div>
  )
}

/* ─── 1. Aiguillage : on choisit son profil, le bon formulaire s'ouvre ─── */
const PROFILES = [
  { id: 'pro', icon: I.truck, title: 'Je suis professionnel', text: 'Restaurant, hôtel, traiteur, commerce : un devis selon vos volumes.', cta: 'Demander un devis' },
  { id: 'partner', icon: I.hand, title: 'Je veux devenir partenaire', text: 'Revendeur, grossiste ou distributeur dans votre région.', cta: 'Proposer un partenariat' },
  { id: 'home', icon: I.pot, title: 'Je cuisine chez moi', text: 'Où trouver nos produits, une question sur un sachet ou une recette.', cta: 'Poser une question' },
] as const

function Routing() {
  const [pick, setPick] = useState<(typeof PROFILES)[number]['id'] | null>(null)
  const f = useFakeSubmit()
  const chosen = PROFILES.find((p) => p.id === pick)
  return (
    <div className="page-container py-(--section-space)">
      <div className="section-head">
        <p className="type-eyebrow">Contact</p>
        <h1 className="type-h2 section-title text-brand">Parlons de vos besoins</h1>
        <p className="section-intro">Dites-nous qui vous êtes : nous vous orientons vers la bonne personne et la bonne réponse.</p>
      </div>

      <div role="radiogroup" aria-label="Votre profil" className="mt-(--space-head) grid gap-4 md:grid-cols-3">
        {PROFILES.map((p) => {
          const on = pick === p.id
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => { setPick(p.id); f.reset() }}
              className={`proto-card group flex flex-col items-start rounded-lg border p-6 text-start ${on ? 'border-brand bg-cream shadow-[inset_0_0_0_1px_var(--color-brand)]' : 'border-(--color-line) bg-white'}`}
            >
              <span className={`grid size-11 place-items-center rounded-full ${on ? 'bg-brand text-white' : 'bg-cream text-gold-700'}`}><Icon d={p.icon} /></span>
              <span className="mt-4 text-lg font-semibold text-brand">{p.title}</span>
              <span className="mt-1 text-muted">{p.text}</span>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-700">
                {p.cta} <Icon d={I.arrow} className="size-4 rtl:-scale-x-100" />
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <div>
          {chosen ? (
            f.state === 'done' ? (
              <Success onReset={f.reset}>Nous vous répondons sous 24 h ouvrées.</Success>
            ) : (
              <form key={chosen.id} onSubmit={f.submit} noValidate className="proto-enter grid gap-5 sm:grid-cols-2">
                <p className="sm:col-span-2 text-lg font-semibold text-brand">{chosen.cta}</p>
                {chosen.id !== 'home' ? (
                  <div className="sm:col-span-2"><label className={label} htmlFor="r-co">Société</label><input id="r-co" required className={input} autoComplete="organization" /></div>
                ) : null}
                <div><label className={label} htmlFor="r-n">Nom et prénom</label><input id="r-n" required className={input} autoComplete="name" /></div>
                <div><label className={label} htmlFor="r-t">Téléphone</label><input id="r-t" type="tel" className={input} autoComplete="tel" dir="ltr" /></div>
                <div className="sm:col-span-2"><label className={label} htmlFor="r-e">Email</label><input id="r-e" type="email" required className={input} autoComplete="email" /></div>
                {chosen.id === 'pro' ? (
                  <div className="sm:col-span-2"><label className={label} htmlFor="r-v">Produits et volumes estimés</label><input id="r-v" className={input} placeholder="ex. petits pois 200 kg / mois" /></div>
                ) : null}
                <div className="sm:col-span-2"><label className={label} htmlFor="r-m">Message</label><textarea id="r-m" required rows={4} className={input} /></div>
                <div className="sm:col-span-2"><button className={btnPrimary} disabled={f.state === 'sending'}>{f.state === 'sending' ? 'Envoi…' : 'Envoyer'}</button></div>
              </form>
            )
          ) : (
            <p className="rounded-lg border border-dashed border-(--color-line) p-6 text-muted">Choisissez votre profil ci-dessus pour afficher le formulaire adapté.</p>
          )}
        </div>
        <aside className="h-fit rounded-lg bg-cream p-6">
          <p className="font-semibold text-brand">Coordonnées</p>
          <ul className="mt-4 space-y-3 text-ink">
            <li className="flex gap-3"><Icon d={I.phone} className="mt-0.5 size-5 shrink-0 text-gold-700" /><span dir="ltr">{PHONE}</span></li>
            <li className="flex gap-3"><Icon d={I.mail} className="mt-0.5 size-5 shrink-0 text-gold-700" />{EMAIL}</li>
            <li className="flex gap-3"><Icon d={I.pin} className="mt-0.5 size-5 shrink-0 text-gold-700" />{ADDRESS}</li>
            <li className="flex gap-3"><Icon d={I.clock} className="mt-0.5 size-5 shrink-0 text-gold-700" />{HOURS}</li>
          </ul>
        </aside>
      </div>
    </div>
  )
}

/* ─── 2. Éditorial : panneau vert de marque + un seul formulaire à sujets ─── */
const TOPICS = ['Devis professionnel', 'Partenariat', 'Où acheter', 'Question produit', 'Autre']

function Editorial() {
  const [topic, setTopic] = useState(TOPICS[0])
  const f = useFakeSubmit()
  return (
    <div className="page-container py-(--section-space)">
      <div className="grid overflow-hidden rounded-lg lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="relative flex flex-col bg-brand p-8 text-white lg:p-12">
          <p className="type-eyebrow text-gold!">Contact</p>
          <h1 className="type-h2 section-title mt-(--space-sub-text) text-white">Du congélateur à votre cuisine, on vous répond.</h1>
          <p className="section-intro is-on-dark">Une seule adresse pour toutes vos demandes : devis, partenariat ou question sur nos fruits et légumes surgelés.</p>
          <dl className="mt-10 grid gap-6 border-t border-white/15 pt-8">
            {[[I.phone, 'Téléphone', PHONE, true], [I.mail, 'Email', EMAIL, false], [I.pin, 'Dépôt et bureaux', ADDRESS, false], [I.clock, 'Horaires', HOURS, false]].map(([ic, k, v, ltr]) => (
              <div key={k as string} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10 text-gold"><Icon d={ic as string} /></span>
                <div><dt className="text-sm text-white/70">{k as string}</dt><dd className="font-semibold" dir={ltr ? 'ltr' : undefined}>{v as string}</dd></div>
              </div>
            ))}
          </dl>
          <p className="mt-auto pt-10 text-sm text-white/70">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-white"><span aria-hidden="true">❄</span> Livraison en camion frigorifique à −18 °C</span>
          </p>
        </div>
        <div className="bg-cream p-8 lg:p-12">
          {f.state === 'done' ? (
            <Success onReset={f.reset}>Sujet « {topic} » : nous revenons vers vous sous 24 h ouvrées.</Success>
          ) : (
            <form onSubmit={f.submit} noValidate className="grid gap-5 sm:grid-cols-2">
              <fieldset className="sm:col-span-2">
                <legend className={label}>Sujet</legend>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((tp) => (
                    <label key={tp} className={`proto-chip inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-sm font-semibold has-focus-visible:outline-2 has-focus-visible:outline-(--color-focus) ${topic === tp ? 'border-brand bg-brand text-white' : 'border-(--color-control) bg-white text-brand'}`}>
                      <input type="radio" name="topic" className="sr-only" checked={topic === tp} onChange={() => setTopic(tp)} />
                      {tp}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div><label className={label} htmlFor="e-n">Nom et prénom</label><input id="e-n" required className={input} autoComplete="name" /></div>
              <div><label className={label} htmlFor="e-c">Société <span className="font-normal text-muted">(facultatif)</span></label><input id="e-c" className={input} autoComplete="organization" /></div>
              <div><label className={label} htmlFor="e-e">Email</label><input id="e-e" type="email" required className={input} autoComplete="email" /></div>
              <div><label className={label} htmlFor="e-t">Téléphone</label><input id="e-t" type="tel" className={input} autoComplete="tel" dir="ltr" /></div>
              <div className="sm:col-span-2"><label className={label} htmlFor="e-m">Message</label><textarea id="e-m" required rows={5} className={input} /></div>
              <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
                <button className={btnPrimary} disabled={f.state === 'sending'}>{f.state === 'sending' ? 'Envoi…' : 'Envoyer le message'}</button>
                <span className="text-sm text-muted">Réponse sous 24 h ouvrées.</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

/* ─── 3. Direct : les canaux d'abord (mobile), le formulaire en dernier recours ─── */
const FAQ = [
  ['Livrez-vous partout en Tunisie ?', 'Réponse à valider avec LaBaya : zones et jours de livraison.'],
  ['Quelle quantité minimum pour un professionnel ?', 'Réponse à valider avec LaBaya : minimum de commande et conditionnements.'],
  ['Où acheter vos produits en tant que particulier ?', 'Réponse à valider avec LaBaya : points de vente partenaires.'],
]

function Direct() {
  const [open, setOpen] = useState(false)
  const f = useFakeSubmit()
  const channels = [
    { icon: I.phone, k: 'Appeler', v: PHONE, note: HOURS, ltr: true },
    { icon: I.chat, k: 'WhatsApp', v: 'Écrire sur WhatsApp', note: 'Réponse rapide en journée' },
    { icon: I.mail, k: 'Email', v: EMAIL, note: 'Réponse sous 24 h ouvrées' },
  ]
  return (
    <div className="page-container py-(--section-space)">
      <div className="section-head mx-auto text-center">
        <p className="type-eyebrow">Contact</p>
        <h1 className="type-h2 section-title mx-auto text-brand">Un échange, en direct</h1>
        <p className="section-intro mx-auto">Le plus rapide est de nous appeler ou de nous écrire. Choisissez le canal qui vous convient.</p>
      </div>
      <ul role="list" className="mx-auto mt-(--space-head) grid max-w-4xl gap-4 md:grid-cols-3">
        {channels.map((c) => (
          <li key={c.k}>
            <a href="#" onClick={(e) => e.preventDefault()} className="proto-card flex h-full flex-col items-center rounded-lg border border-(--color-line) bg-white p-6 text-center">
              <span className="grid size-14 place-items-center rounded-full bg-brand text-gold"><Icon d={c.icon} className="size-6" /></span>
              <span className="mt-4 text-sm font-semibold uppercase tracking-wide text-gold-700">{c.k}</span>
              <span className="mt-1 text-lg font-semibold text-brand" dir={c.ltr ? 'ltr' : undefined}>{c.v}</span>
              <span className="mt-1 text-sm text-muted">{c.note}</span>
            </a>
          </li>
        ))}
      </ul>

      <div className="mx-auto mt-12 max-w-2xl">
        <h2 className="text-lg font-semibold text-brand">Questions fréquentes</h2>
        <div className="mt-4 divide-y divide-(--color-line) border-y border-(--color-line)">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink">
                {q}<span aria-hidden="true" className="proto-plus text-xl text-gold-700">+</span>
              </summary>
              <p className="pb-4 text-muted">{a}</p>
            </details>
          ))}
        </div>

        <div className="mt-10 rounded-lg bg-cream p-6">
          {!open ? (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-ink">Vous préférez écrire un message détaillé ?</p>
              <button type="button" onClick={() => setOpen(true)} aria-expanded={open} className="btn min-h-11 rounded-md border border-brand px-5 font-semibold text-brand hover:bg-white">Ouvrir le formulaire</button>
            </div>
          ) : f.state === 'done' ? (
            <Success onReset={() => { f.reset(); setOpen(false) }}>Nous vous répondons sous 24 h ouvrées.</Success>
          ) : (
            <form onSubmit={f.submit} noValidate className="proto-enter grid gap-4">
              <div><label className={label} htmlFor="d-n">Nom</label><input id="d-n" required className={input} autoComplete="name" autoFocus /></div>
              <div><label className={label} htmlFor="d-e">Email ou téléphone</label><input id="d-e" required className={input} /></div>
              <div><label className={label} htmlFor="d-m">Message</label><textarea id="d-m" required rows={4} className={input} /></div>
              <button className={`${btnPrimary} justify-self-start`} disabled={f.state === 'sending'}>{f.state === 'sending' ? 'Envoi…' : 'Envoyer'}</button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

/* ─── Harnais + sélecteur (spécification PICKER.md, verbatim) ─── */
const VARIANTS = [
  { name: 'Aiguillage', C: Routing },
  { name: 'Éditorial', C: Editorial },
  { name: 'Direct', C: Direct },
]

export function ContactPrototypes() {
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
  useLayoutEffect(() => { move(); addEventListener('resize', move); return () => removeEventListener('resize', move) }, [move])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable) return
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
      <div className="pb-24"><V key={nonce} /></div>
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
.proto-enter{animation:proto-in 260ms cubic-bezier(0.23,1,0.32,1) both}
@keyframes proto-in{from{opacity:0;transform:translateY(6px)}}
.proto-card{transition:border-color 150ms ease,background-color 150ms ease,transform 160ms cubic-bezier(0.23,1,0.32,1)}
.proto-card:active{transform:scale(0.98)}
@media (hover:hover) and (pointer:fine){.proto-card:hover{border-color:var(--color-control)}}
.proto-chip{transition:background-color 150ms ease,color 150ms ease,border-color 150ms ease}
.proto-plus{transition:transform 200ms cubic-bezier(0.23,1,0.32,1)}
details[open] .proto-plus{transform:rotate(45deg)}
@media (prefers-reduced-motion:reduce){.proto-enter{animation:proto-fade 200ms ease both}.proto-card:active{transform:none}.proto-plus{transition:none}}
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
