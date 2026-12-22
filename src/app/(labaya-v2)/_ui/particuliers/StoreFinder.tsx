/* eslint-disable @next/next/no-html-link-for-pages -- liens classiques voulus : chaque page recharge ses interactions */
'use client'
import { useMemo, useRef, useState } from 'react'
import { contient, mots, norm } from '../shared/norm'
import { stores, zones, type Store } from './stores'

// Villes sans magasin pour l'instant : on oriente vers la région la plus proche.
// EXEMPLE à reprendre dans le back-office avec les vraies zones.
const villesProches: { ville: string; zone: string }[] = [
  { ville: 'Bizerte', zone: 'Grand Tunis' },
  { ville: 'Zaghouan', zone: 'Grand Tunis' },
  { ville: 'Manouba', zone: 'Grand Tunis' },
  { ville: 'Béja', zone: 'Grand Tunis' },
  { ville: 'Jendouba', zone: 'Grand Tunis' },
  { ville: 'Le Kef', zone: 'Grand Tunis' },
  { ville: 'Siliana', zone: 'Grand Tunis' },
  { ville: 'Kélibia', zone: 'Cap Bon' },
  { ville: 'Korba', zone: 'Cap Bon' },
  { ville: 'Menzel Temime', zone: 'Cap Bon' },
  { ville: 'Kairouan', zone: 'Sahel' },
  { ville: 'Mahdia', zone: 'Sahel' },
  { ville: 'Msaken', zone: 'Sahel' },
  { ville: 'Gabès', zone: 'Sfax' },
  { ville: 'Gafsa', zone: 'Sfax' },
  { ville: 'Djerba', zone: 'Sfax' },
  { ville: 'Médenine', zone: 'Sfax' },
  { ville: 'Sidi Bouzid', zone: 'Sfax' },
  { ville: 'Tozeur', zone: 'Sfax' },
  { ville: 'Tataouine', zone: 'Sfax' },
  { ville: 'Kébili', zone: 'Sfax' },
  { ville: 'Kasserine', zone: 'Sfax' },
]

// Chaque mot doit se trouver dans l'un des champs : « Carrefour Tunis », « Sousse Khezama ».
const matches = (s: Store, q: readonly string[]) =>
  contient(norm([s.name, s.city, s.district, s.zone].join(' ')), q)

// « Kef » trouve « Le Kef », « MG Bizerte » trouve « Bizerte ».
const correspond = (ville: string, q: readonly string[]) => {
  const v = mots(ville)
  return q.every((m) => v.some((w) => w.startsWith(m))) || v.every((w) => q.includes(w))
}

const plural = (n: number) => (n === 1 ? '1 magasin' : `${n} magasins`)

const itineraire = (s: Store) =>
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent(`${s.name}, ${s.address}, ${s.city}, Tunisie`)

export function StoreFinder() {
  const [query, setQuery] = useState('')
  const [zone, setZone] = useState<string>('Toutes')
  const input = useRef<HTMLInputElement>(null)

  const results = useMemo(() => {
    const q = mots(query)
    return stores.filter((s) => (zone === 'Toutes' || s.zone === zone) && matches(s, q))
  }, [query, zone])

  // Ce qu'on propose quand la liste est vide.
  const suggestion = useMemo(() => {
    if (results.length > 0) return null
    const q = mots(query)
    const ailleurs = stores.filter((s) => matches(s, q)).length
    if (zone !== 'Toutes' && ailleurs > 0) return { type: 'ailleurs' as const, n: ailleurs }
    const proche =
      q.join('').length >= 3 ? villesProches.find((v) => correspond(v.ville, q)) : undefined
    if (proche) {
      const n = stores.filter((s) => s.zone === proche.zone).length
      return { type: 'proche' as const, ville: proche.ville, zone: proche.zone, n }
    }
    return { type: 'regions' as const }
  }, [results.length, query, zone])

  const voirRegion = (z: string) => {
    setZone(z)
    setQuery('')
  }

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
                <div className="sf-side">
                  <ul className="sf-products" aria-label="Produits disponibles">
                    {s.products.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                  <a
                    className="sf-route"
                    href={itineraire(s)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Itinéraire vers ${s.name} (nouvel onglet)`}
                  >
                    Itinéraire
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
                <p>
                  Aucun magasin dans la région {zone} pour « {query.trim()} », mais {plural(suggestion.n)}{' '}
                  {suggestion.n === 1 ? 'correspond' : 'correspondent'} dans une autre région.
                </p>
                <div className="sf-suggest">
                  <button type="button" className="sf-chip" onClick={() => setZone('Toutes')}>
                    Chercher dans toutes les régions
                  </button>
                </div>
              </>
            )}
            {suggestion?.type === 'proche' && (
              <>
                <p>
                  Pas encore de point de vente à {suggestion.ville}. La région la plus proche&nbsp;:{' '}
                  {suggestion.zone}.
                </p>
                <div className="sf-suggest">
                  <button type="button" className="sf-chip" onClick={() => voirRegion(suggestion.zone)}>
                    Voir les {plural(suggestion.n)} de {suggestion.zone}
                  </button>
                </div>
              </>
            )}
            {suggestion?.type === 'regions' && (
              <>
                <p>Pas encore de point de vente trouvé ici. Essayez une région&nbsp;:</p>
                <div className="sf-suggest">
                  {zones.map((z) => (
                    <button key={z} type="button" className="sf-chip" onClick={() => voirRegion(z)}>
                      {z} · {stores.filter((s) => s.zone === z).length}
                    </button>
                  ))}
                </div>
              </>
            )}
            <a href="/labaya-v2.preview/contact?demande=question#formulaire">Demandez-nous le plus proche</a>
          </div>
        )}
      </div>
    </div>
  )
}
