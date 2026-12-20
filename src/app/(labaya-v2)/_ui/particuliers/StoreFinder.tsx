'use client'
import { useMemo, useRef, useState } from 'react'
import { stores, zones } from './stores'

// Recherche sans accents ni majuscules : « menzeh », « Ménzah » et « MENZAH » se valent.
const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

export function StoreFinder() {
  const [query, setQuery] = useState('')
  const [zone, setZone] = useState<string>('Toutes')
  const input = useRef<HTMLInputElement>(null)

  const results = useMemo(() => {
    const q = norm(query)
    return stores.filter((s) => {
      if (zone !== 'Toutes' && s.zone !== zone) return false
      if (!q) return true
      return [s.name, s.city, s.district, s.zone].some((f) => norm(f).includes(q))
    })
  }, [query, zone])

  const count =
    results.length === 0
      ? 'Aucun magasin'
      : results.length === 1
        ? '1 magasin'
        : `${results.length} magasins`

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
          placeholder="Votre ville ou votre quartier"
          aria-label="Rechercher une ville ou un quartier"
          autoComplete="off"
          enterKeyHint="search"
        />
        {query && (
          <button
            type="button"
            className="sf-clear"
            aria-label="Effacer la recherche"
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

      <div className="sf-zones" role="group" aria-label="Filtrer par région">
        {['Toutes', ...zones].map((z) => (
          <button
            key={z}
            type="button"
            className="sf-chip"
            aria-pressed={zone === z}
            onClick={() => setZone(z)}
          >
            {z}
          </button>
        ))}
      </div>

      <p className="sf-count" aria-live="polite">
        {count}
        {query.trim() && results.length > 0 && <> pour « {query.trim()} »</>}
      </p>

      <div className="sf-results">
        {results.length > 0 ? (
          <ul className="sf-list">
            {results.map((s) => (
              <li key={s.id}>
                <div className="sf-store">
                  <span className="sf-name">{s.name}</span>
                  <span className="sf-place">
                    {s.district}, {s.city} · {s.address}
                  </span>
                </div>
                <ul className="sf-products" aria-label="Produits disponibles">
                  {s.products.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        ) : (
          <div className="sf-empty">
            <p>Pas encore de point de vente trouvé ici.</p>
            <a href="/labaya-v2.preview/contact">Demandez-nous le plus proche</a>
          </div>
        )}
      </div>
    </div>
  )
}
