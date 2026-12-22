'use client'
import { useMemo, useRef, useState } from 'react'
import { contient, mots, norm } from '../shared/norm'
import { lienSite } from '@/v2/adresses'
import type { Magasin, Magasins } from '@/v2/catalogue'
import { compter, remplacer, type Langue } from '@/v2/langue'
import type { Ui } from '@/v2/ui'

type Props = Magasins & {
  langue: Langue
  ui: Ui['magasins'] & { familles: Ui['familles']; effacer: string; nombre: Ui['unites']['magasins']; pays: string }
}

/** Aucune région choisie. */
const TOUTES = ''

// Chaque mot doit se trouver dans l'un des champs : « Carrefour Tunis », « Sousse Khezama ».
const matches = (s: Magasin, q: readonly string[]) =>
  contient(norm([s.name, s.city, s.district, s.zone, s.alias].join(' ')), q)

// « Kef » trouve « Le Kef », « MG Bizerte » trouve « Bizerte ».
const correspond = (ville: string, q: readonly string[]) => {
  const v = mots(ville)
  return q.every((m) => v.some((w) => w.startsWith(m))) || v.every((w) => q.includes(w))
}

const itineraire = (s: Magasin, pays: string) =>
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent([s.name, s.address, s.city, pays].filter(Boolean).join(', '))

export function StoreFinder({ magasins, zones, villesProches, langue, ui }: Props) {
  const [query, setQuery] = useState('')
  const [zone, setZone] = useState(TOUTES)
  const input = useRef<HTMLInputElement>(null)

  const results = useMemo(() => {
    const q = mots(query)
    return magasins.filter((s) => (zone === TOUTES || s.zone === zone) && matches(s, q))
  }, [magasins, query, zone])

  // Ce qu'on propose quand la liste est vide.
  const suggestion = useMemo(() => {
    if (results.length > 0) return null
    const q = mots(query)
    const ailleurs = magasins.filter((s) => matches(s, q)).length
    if (zone !== TOUTES && ailleurs > 0) return { type: 'ailleurs' as const, n: ailleurs }
    const proche =
      q.join('').length >= 3 ? villesProches.find((v) => correspond(v.ville, q) || (v.alias && correspond(v.alias, q))) : undefined
    if (proche) {
      const n = magasins.filter((s) => s.zone === proche.zone).length
      return { type: 'proche' as const, ville: proche.ville, zone: proche.zone, n }
    }
    return { type: 'regions' as const }
  }, [magasins, villesProches, results.length, query, zone])

  const voirRegion = (z: string) => {
    setZone(z)
    setQuery('')
  }

  const nombre = results.length ? compter(langue, ui.nombre, results.length) : ui.aucun

  return (
    <div className="store-finder" id="recherche-magasin">
      <div className="sf-search">
        <svg className="sf-search-ico" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4.5 4.5" />
        </svg>
        <input
          ref={input}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={ui.placeholder}
          aria-label={ui.rechercher}
          autoComplete="off"
          enterKeyHint="search"
        />
        {query && (
          <button
            type="button"
            className="sf-clear"
            aria-label={ui.effacer}
            onClick={() => {
              setQuery('')
              input.current?.focus()
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 7l10 10M17 7 7 17" />
            </svg>
          </button>
        )}
      </div>

      <div className="sf-zones" role="group" aria-label={ui.filtrer}>
        {[TOUTES, ...zones].map((z) => (
          <button
            key={z}
            type="button"
            className="sf-chip"
            aria-pressed={zone === z}
            onClick={() => setZone(z)}
          >
            {z || ui.toutes}
          </button>
        ))}
      </div>

      <p className="sf-count" aria-live="polite">
        {query.trim() && results.length > 0
          ? remplacer(ui.pour, { magasins: nombre, saisie: query.trim() })
          : nombre}
      </p>

      <div className="sf-results">
        {results.length > 0 ? (
          <ul className="sf-list">
            {results.map((s) => (
              <li key={s.id}>
                <div className="sf-store">
                  <span className="sf-name">{s.name}</span>
                  <span className="sf-place">
                    {[[s.district, s.city].filter(Boolean).join(langue === 'ar' ? '، ' : ', '), s.address].filter(Boolean).join(' · ')}
                  </span>
                </div>
                <div className="sf-side">
                  <ul className="sf-products" aria-label={ui.produits}>
                    {s.products.map((p) => (
                      <li key={p}>{ui.familles[p]}</li>
                    ))}
                  </ul>
                  <a
                    className="sf-route"
                    href={itineraire(s, ui.pays)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={remplacer(ui.itineraireVers, { nom: s.name })}
                  >
                    {ui.itineraire}
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 17 17 7M9 7h8v8" />
                    </svg>
                  </a>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="sf-empty">
            {suggestion?.type === 'ailleurs' && (
              <>
                <p>{compter(langue, ui.ailleurs, suggestion.n, { zone, saisie: query.trim() })}</p>
                <div className="sf-suggest">
                  <button type="button" className="sf-chip" onClick={() => setZone(TOUTES)}>
                    {ui.chercherPartout}
                  </button>
                </div>
              </>
            )}
            {suggestion?.type === 'proche' && (
              <>
                <p>{remplacer(ui.proche, { ville: suggestion.ville, zone: suggestion.zone })}</p>
                {suggestion.n > 0 && (
                  <div className="sf-suggest">
                    <button type="button" className="sf-chip" onClick={() => voirRegion(suggestion.zone)}>
                      {compter(langue, ui.voirRegion, suggestion.n, { zone: suggestion.zone })}
                    </button>
                  </div>
                )}
              </>
            )}
            {suggestion?.type === 'regions' && (
              <>
                <p>{ui.regions}</p>
                <div className="sf-suggest">
                  {zones.filter((z) => magasins.some((s) => s.zone === z)).map((z) => (
                    <button key={z} type="button" className="sf-chip" onClick={() => voirRegion(z)}>
                      {z} · {magasins.filter((s) => s.zone === z).length}
                    </button>
                  ))}
                </div>
              </>
            )}
            <a href={lienSite('/contact?demande=question#formulaire', langue)}>{ui.demander}</a>
          </div>
        )}
      </div>
    </div>
  )
}
