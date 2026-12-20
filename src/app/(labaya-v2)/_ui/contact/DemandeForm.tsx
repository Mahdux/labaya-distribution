'use client'

// Formulaire « Demande » de la V2 : maquette d'interface à valider avec le client.
// Rien n'est envoyé ni enregistré : la validation affiche seulement un message de confirmation.
// Le branchement vers /forms/quote, /forms/partnership et /forms/contact viendra après validation.

import { useEffect, useId, useState, type FormEvent } from 'react'
import { frites, fruits, legumes } from '../catalogue/products'

type Mode = 'devis' | 'collaboration' | 'question'

const MODES: { id: Mode; label: string }[] = [
  { id: 'devis', label: 'Demande de devis' },
  { id: 'collaboration', label: 'Collaboration' },
  { id: 'question', label: 'Autre question' },
]

const FAMILLES = [
  { titre: 'Légumes', items: legumes },
  { titre: 'Fruits', items: fruits },
  { titre: 'Frites', items: frites },
]
const TOUS = FAMILLES.flatMap((f) => f.items)
const MAX_PRODUITS = 25

const ACTIVITES = [
  'Restauration / hôtellerie',
  'Commerce de détail / grande distribution',
  'Grossiste',
  'Industrie agroalimentaire',
  'Autre',
]

const COLLABORATIONS = [
  { id: 'revendeur', titre: 'Devenir revendeur', detail: 'Magasin, supérette, épicerie' },
  { id: 'distributeur', titre: 'Devenir distributeur', detail: 'Grossiste ou distributeur régional' },
  { id: 'fournisseur', titre: 'Fournisseur / producteur', detail: 'Proposer vos produits' },
  { id: 'export', titre: 'Export / import', detail: 'Partenariat international' },
  { id: 'autre', titre: 'Autre partenariat', detail: 'Dites-nous en plus' },
]

const MERCI: Record<Mode, string> = {
  devis: 'Merci ! Votre demande de devis est bien reçue. Nous revenons vers vous sous 48 h ouvrées.',
  collaboration: 'Merci ! Votre demande de collaboration est bien reçue. Notre équipe commerciale vous recontacte.',
  question: 'Merci ! Votre question est bien reçue. Nous vous répondons par e-mail.',
}

function lireAdresse(): { mode: Mode | null; produits: string[] } {
  const q = new URLSearchParams(window.location.search)
  const d = q.get('demande')
  let mode: Mode | null = d === 'devis' || d === 'collaboration' || d === 'question' ? d : null
  if (!mode && /devis/i.test(q.get('sujet') ?? '')) mode = 'devis'
  const ids = new Set(TOUS.map((p) => p.id))
  const produits = (q.get('produits') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => ids.has(s))
  return { mode: mode ?? (produits.length ? 'devis' : null), produits }
}

export function DemandeForm() {
  const uid = useId()
  const [mode, setMode] = useState<Mode>('devis')
  const [choix, setChoix] = useState<string[]>([])
  const [quantites, setQuantites] = useState<Record<string, string>>({})
  const [type, setType] = useState('revendeur')
  const [erreur, setErreur] = useState('')
  const [envoye, setEnvoye] = useState<Mode | null>(null)

  // Préremplissage depuis l'adresse : ?demande=devis&produits=wedges,petits-pois
  useEffect(() => {
    const { mode: m, produits } = lireAdresse()
    if (m) setMode(m)
    if (produits.length) setChoix([...new Set(produits)].slice(0, MAX_PRODUITS))
  }, [])

  // Liens de la même page : <a href="#formulaire" data-demande="devis">
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest<HTMLElement>('[data-demande]')
      const m = a?.dataset.demande
      if (m === 'devis' || m === 'collaboration' || m === 'question') {
        setMode(m)
        setEnvoye(null)
      }
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  const basculer = (id: string) => {
    setErreur('')
    setChoix((c) => {
      if (c.includes(id)) return c.filter((x) => x !== id)
      if (c.length >= MAX_PRODUITS) return c
      return [...c, id]
    })
  }

  const changerMode = (m: Mode) => {
    setMode(m)
    setErreur('')
    setEnvoye(null)
  }

  const valider = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (mode === 'devis' && choix.length === 0) {
      setErreur('Choisissez au moins un produit.')
      document.getElementById(`${uid}-produits`)?.scrollIntoView({ block: 'center' })
      return
    }
    setErreur('')
    setEnvoye(mode)
    e.currentTarget.reset()
    setChoix([])
    setQuantites({})
  }

  const produit = (id: string) => TOUS.find((p) => p.id === id)!

  return (
    <div className="demande">
      <div className="demande-tabs" role="tablist" aria-label="Type de demande">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            id={`${uid}-tab-${m.id}`}
            aria-selected={mode === m.id}
            aria-controls={`${uid}-panel`}
            tabIndex={mode === m.id ? 0 : -1}
            onClick={() => changerMode(m.id)}
            onKeyDown={(e) => {
              if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
              const i = MODES.findIndex((x) => x.id === mode)
              const n = MODES[(i + (e.key === 'ArrowRight' ? 1 : MODES.length - 1)) % MODES.length]
              changerMode(n.id)
              document.getElementById(`${uid}-tab-${n.id}`)?.focus()
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      <form
        id={`${uid}-panel`}
        className="demande-form"
        role="tabpanel"
        aria-labelledby={`${uid}-tab-${mode}`}
        onSubmit={valider}
      >
        {mode === 'collaboration' && (
          <fieldset className="demande-types">
            <legend>Vous souhaitez</legend>
            <div className="demande-type-grid">
              {COLLABORATIONS.map((c) => (
                <label key={c.id} className="demande-type">
                  <input
                    type="radio"
                    name="type"
                    value={c.id}
                    checked={type === c.id}
                    onChange={() => setType(c.id)}
                  />
                  <span>
                    <strong>{c.titre}</strong>
                    <small>{c.detail}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <div className="pair">
          {mode !== 'question' && (
            <label>
              Société
              <input required name="societe" maxLength={120} autoComplete="organization" placeholder="Nom de la société" />
            </label>
          )}
          <label>
            Nom et prénom
            <input required name="nom" maxLength={100} autoComplete="name" placeholder="Votre nom" />
          </label>
          <label>
            Adresse e-mail
            <input
              type="email"
              required
              name="email"
              maxLength={150}
              autoComplete="email"
              inputMode="email"
              placeholder="vous@exemple.tn"
            />
          </label>
          <label>
            Téléphone <span className="optional">(facultatif)</span>
            <input name="telephone" type="tel" maxLength={40} autoComplete="tel" dir="ltr" />
          </label>
          {mode === 'devis' && (
            <>
              <label>
                Ville <span className="optional">(facultatif)</span>
                <input name="ville" maxLength={80} autoComplete="address-level2" placeholder="Votre ville" />
              </label>
              <label>
                Type d’activité <span className="optional">(facultatif)</span>
                <span className="select">
                  <select name="activite" defaultValue="">
                    <option value="" disabled>
                      Choisir
                    </option>
                    {ACTIVITES.map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </select>
                  <svg className="ico" aria-hidden="true">
                    <use href="#chevron" />
                  </svg>
                </span>
              </label>
            </>
          )}
          {mode === 'collaboration' && (
            <label>
              Site web <span className="optional">(facultatif)</span>
              <input name="site" type="url" maxLength={200} dir="ltr" placeholder="https://" />
            </label>
          )}
        </div>

        {mode === 'devis' && (
          <fieldset className="demande-produits" id={`${uid}-produits`} aria-describedby={`${uid}-aide`}>
            <legend>Produits souhaités</legend>
            <p className="demande-aide" id={`${uid}-aide`}>
              Choisissez un ou plusieurs produits, puis indiquez les quantités.
            </p>
            {FAMILLES.map((f) => (
              <div key={f.titre} className="demande-famille">
                <span className="demande-famille-titre">{f.titre}</span>
                <div className="demande-chips">
                  {f.items.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className="demande-chip"
                      aria-pressed={choix.includes(p.id)}
                      onClick={() => basculer(p.id)}
                    >
                      <svg className="ico" aria-hidden="true">
                        <use href={choix.includes(p.id) ? '#ok' : '#cross'} />
                      </svg>
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {choix.length > 0 && (
              <div className="demande-selection">
                <p className="demande-compte" aria-live="polite">
                  {choix.length} produit{choix.length > 1 ? 's' : ''} sélectionné{choix.length > 1 ? 's' : ''}
                </p>
                <ul>
                  {choix.map((id) => {
                    const p = produit(id)
                    return (
                      <li key={id}>
                        <span className="demande-nom">
                          <strong>{p.name}</strong>
                          <small>
                            {p.brand} · {p.format}
                          </small>
                        </span>
                        <label className="demande-qte">
                          <span className="demande-sr">Quantité pour {p.name}</span>
                          <input
                            name={`quantite-${id}`}
                            maxLength={60}
                            placeholder="Quantité (ex. 10 cartons)"
                            value={quantites[id] ?? ''}
                            onChange={(e) => setQuantites((q) => ({ ...q, [id]: e.target.value }))}
                          />
                        </label>
                        <button
                          type="button"
                          className="demande-retirer"
                          aria-label={`Retirer ${p.name}`}
                          onClick={() => basculer(id)}
                        >
                          <svg className="ico" aria-hidden="true">
                            <use href="#cross" />
                          </svg>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
          </fieldset>
        )}

        <label>
          Message {mode === 'devis' && <span className="optional">(facultatif)</span>}
          <textarea
            required={mode !== 'devis'}
            rows={4}
            name="message"
            maxLength={3000}
            placeholder={
              mode === 'devis'
                ? 'Fréquence de livraison, conditionnement, délais…'
                : mode === 'collaboration'
                  ? 'Présentez votre activité et votre projet.'
                  : 'Votre question'
            }
          />
        </label>

        <p className="demande-erreur" role="alert">
          {erreur}
        </p>

        <button type="submit" className="btn primary">
          {mode === 'devis' ? 'Envoyer ma demande de devis' : mode === 'collaboration' ? 'Envoyer ma demande' : 'Envoyer ma question'}
        </button>

        <p className="demande-merci" role="status">
          {envoye ? MERCI[envoye] : ''}
        </p>
      </form>
    </div>
  )
}
