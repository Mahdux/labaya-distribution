'use client'

// Formulaire « Demande » de la V2 : envoie vers /forms/quote, /forms/partnership ou /forms/contact
// (mêmes traitements que la V1 : enregistrement dans le back-office et e-mail d'alerte).
// La confirmation ne s'affiche qu'après une réponse positive du serveur.
//
// Composants Base UI (accessibles, sans style) : onglets, formulaire avec erreurs par champ,
// cases à cocher pour les produits et boutons radio pour le type de collaboration.

import { Field } from '@base-ui/react/field'
import { Form } from '@base-ui/react/form'
import { Select } from '@base-ui/react/select'
import { Tabs } from '@base-ui/react/tabs'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { readTurnstileToken, resetTurnstile, Turnstile } from '@/components/forms/Turnstile'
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

// `id` : la valeur attendue par le back-office.
const ACTIVITES = [
  { id: 'foodservice', titre: 'Restauration / hôtellerie' },
  { id: 'retail', titre: 'Commerce de détail / grande distribution' },
  { id: 'wholesale', titre: 'Grossiste' },
  { id: 'industry', titre: 'Industrie agroalimentaire' },
  { id: 'other', titre: 'Autre' },
]

const COLLABORATIONS = [
  { id: 'revendeur', type: 'distribution', titre: 'Devenir revendeur', detail: 'Magasin, supérette, épicerie' },
  { id: 'distributeur', type: 'distribution', titre: 'Devenir distributeur', detail: 'Grossiste ou distributeur régional' },
  { id: 'fournisseur', type: 'supplier', titre: 'Fournisseur / producteur', detail: 'Proposer vos produits' },
  { id: 'export', type: 'export', titre: 'Export / import', detail: 'Partenariat international' },
  { id: 'autre', type: 'other', titre: 'Autre partenariat', detail: 'Dites-nous en plus' },
]

const MERCI: Record<Mode, { titre: string; texte: string }> = {
  devis: {
    titre: 'Demande de devis reçue',
    texte: 'Merci ! Nous revenons vers vous sous 48 h ouvrées avec nos prix et nos délais.',
  },
  collaboration: {
    titre: 'Demande de collaboration reçue',
    texte: 'Merci ! Notre équipe commerciale étudie votre demande et vous recontacte.',
  },
  question: {
    titre: 'Question reçue',
    texte: 'Merci ! Nous vous répondons par e-mail.',
  },
}

const ENVOYER: Record<Mode, string> = {
  devis: 'Envoyer ma demande de devis',
  collaboration: 'Envoyer ma demande',
  question: 'Envoyer ma question',
}

// Texte du bouton de la liste : rien, un ou deux noms, ou le nombre de produits.
function resumeChoix(ids: string[]) {
  if (!ids.length) return 'Choisir des produits'
  const noms = ids.map((id) => TOUS.find((p) => p.id === id)?.name ?? id)
  return noms.length <= 2 ? noms.join(', ') : `${noms.length} produits choisis`
}

const estMode = (v: unknown): v is Mode => v === 'devis' || v === 'collaboration' || v === 'question'

function lireAdresse(): { mode: Mode | null; produits: string[] } {
  const q = new URLSearchParams(window.location.search)
  const d = q.get('demande')
  let mode: Mode | null = estMode(d) ? d : null
  if (!mode && /devis/i.test(q.get('sujet') ?? '')) mode = 'devis'
  const ids = new Set(TOUS.map((p) => p.id))
  const produits = [
    ...new Set(
      (q.get('produits') ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter((s) => ids.has(s)),
    ),
  ]
  return { mode: mode ?? (produits.length ? 'devis' : null), produits }
}

/* ---------- Envoi ---------- */

const ENDPOINT: Record<Mode, string> = {
  devis: '/forms/quote',
  collaboration: '/forms/partnership',
  question: '/forms/contact',
}

// Nom du champ côté serveur → nom du champ dans ce formulaire.
const CHAMP: Record<string, string> = {
  company: 'societe',
  contactName: 'nom',
  email: 'email',
  phone: 'telephone',
  city: 'ville',
  website: 'site',
  message: 'message',
  items: 'produits',
}

const REFUS: Record<string, string> = {
  societe: 'Vérifiez le nom de la société.',
  nom: 'Vérifiez votre nom.',
  email: 'Vérifiez l’adresse e-mail, par exemple nom@societe.tn.',
  telephone: 'Vérifiez le numéro de téléphone.',
  ville: 'Vérifiez le nom de la ville.',
  site: 'Vérifiez l’adresse du site web.',
  message: 'Vérifiez votre message.',
  produits: 'Vérifiez les produits et les quantités.',
}

const ECHEC: Record<string, string> = {
  invalid: 'Votre demande n’a pas été envoyée. Vérifiez les champs signalés.',
  rate_limited: 'Trop de demandes envoyées. Réessayez dans quelques minutes.',
  captcha_failed: 'La vérification anti-robot a échoué. Réessayez.',
  autre: 'Votre demande n’a pas été envoyée. Réessayez, ou écrivez-nous à contact@labaya.tn.',
}

type Reponse = { ok: boolean; code?: string; fields?: Record<string, string[]> }

async function poster(url: string, corps: object): Promise<Reponse> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corps),
      signal: AbortSignal.timeout(30_000),
    })
    return (await res.json()) as Reponse
  } catch {
    return { ok: false }
  }
}

// Champs refusés par le serveur, affichés sous chaque champ.
const Refus = createContext<Record<string, string>>({})

/* ---------- Petits blocs réutilisés ---------- */

function Optionnel() {
  return <span className="optional">(facultatif)</span>
}

type ChampProps = {
  name: string
  label: ReactNode
  required?: boolean
  manquant?: string
  format?: string
  children: ReactNode
}

// Un champ : libellé, contrôle et messages d'erreur en français (pas ceux du navigateur).
function Champ({ name, label, required, manquant, format, children }: ChampProps) {
  const refus = useContext(Refus)[name]
  return (
    <Field.Root name={name} className="demande-field">
      <Field.Label className="demande-label">
        {label} {!required && <Optionnel />}
      </Field.Label>
      {children}
      {manquant && (
        <Field.Error className="demande-field-error" match="valueMissing">
          {manquant}
        </Field.Error>
      )}
      {format && (
        <Field.Error className="demande-field-error" match="typeMismatch">
          {format}
        </Field.Error>
      )}
      {refus && <Field.Error className="demande-field-error">{refus}</Field.Error>}
    </Field.Root>
  )
}

/* ---------- Formulaire ---------- */

export function DemandeForm() {
  const [mode, setMode] = useState<Mode>('devis')
  const [choix, setChoix] = useState<string[]>([])
  const [quantites, setQuantites] = useState<Record<string, string>>({})
  const [type, setType] = useState('revendeur')
  const [activite, setActivite] = useState<string | null>(null)
  const [envoye, setEnvoye] = useState<Mode | null>(null)
  const [envoi, setEnvoi] = useState(false)
  const [echec, setEchec] = useState<string | null>(null)
  const [refus, setRefus] = useState<Record<string, string>>({})
  // Compteur d'envois réussis : repart d'un champ « Produits » neuf, sans ancienne erreur.
  const [serie, setSerie] = useState(0)
  const enCours = useRef(false)
  const aViser = useRef(false)
  const formRef = useRef<HTMLFormElement>(null)
  const merciRef = useRef<HTMLDivElement>(null)
  const racineRef = useRef<HTMLDivElement>(null)

  // Préremplissage depuis l'adresse : ?demande=devis&produits=wedges,petits-pois
  useEffect(() => {
    const { mode: m, produits } = lireAdresse()
    if (m) setMode(m)
    if (produits.length) setChoix(produits)
  }, [])

  // Liens de la même page : <a href="#formulaire" data-demande="devis">
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const m = (e.target as Element | null)?.closest<HTMLElement>('[data-demande]')?.dataset.demande
      if (estMode(m) && !enCours.current) {
        setMode(m)
        setEnvoye(null)
        setEchec(null)
        setRefus({})
      }
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  // Après l'envoi, le focus va sur la confirmation pour que tout le monde la voie (et l'entende).
  useEffect(() => {
    if (envoye) merciRef.current?.focus()
  }, [envoye])

  // Champ refusé par le serveur : on y amène le curseur.
  useEffect(() => {
    const premier = Object.keys(refus)[0]
    if (!premier || !aViser.current) return
    aViser.current = false
    formRef.current?.querySelector<HTMLElement>(`:is(input, textarea)[name="${premier}"]`)?.focus()
  }, [refus])

  const recommencer = () => {
    // Le bouton va disparaître : le focus passe à l'onglet actif, juste au-dessus du formulaire.
    racineRef.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus()
    setEnvoye(null)
  }

  const produit = (id: string) => TOUS.find((p) => p.id === id)!

  const envoyer = async () => {
    const form = formRef.current
    if (!form || enCours.current) return
    enCours.current = true
    setEnvoi(true)
    setEchec(null)
    setRefus({})

    const data = new FormData(form)
    const lire = (nom: string) => String(data.get(nom) ?? '').trim()
    const collaboration = COLLABORATIONS.find((c) => c.id === type)!
    const commun = {
      locale: 'fr',
      contactName: lire('nom'),
      email: lire('email'),
      phone: lire('telephone') || undefined,
      hp: lire('hp') || undefined,
      turnstileToken: readTurnstileToken(form),
    }
    const corps =
      mode === 'devis'
        ? {
            ...commun,
            company: lire('societe'),
            city: lire('ville') || undefined,
            activityType: activite ?? undefined,
            items: choix.map((id) => {
              const p = produit(id)
              return {
                productName: `${p.name} (${p.brand}, ${p.format})`,
                quantity: quantites[id]?.trim() || undefined,
              }
            }),
            message: lire('message') || undefined,
          }
        : mode === 'collaboration'
          ? {
              ...commun,
              company: lire('societe'),
              website: lire('site') || undefined,
              partnershipType: collaboration.type,
              // Le back-office ne distingue pas revendeur et distributeur : on le dit dans le message.
              message: lire('message') && `Souhait : ${collaboration.titre}\n\n${lire('message')}`,
            }
          : { ...commun, message: lire('message') }

    const reponse = await poster(ENDPOINT[mode], corps)
    resetTurnstile()
    enCours.current = false
    setEnvoi(false)

    if (reponse.ok) {
      form.reset()
      setChoix([])
      setQuantites({})
      setActivite(null)
      setSerie((n) => n + 1)
      setEnvoye(mode)
      return
    }
    const champs: Record<string, string> = {}
    for (const cle of Object.keys(reponse.fields ?? {})) {
      const nom = CHAMP[cle.split('.')[0]]
      if (nom) champs[nom] = REFUS[nom]
    }
    aViser.current = true
    setRefus(champs)
    setEchec(ECHEC[reponse.code ?? ''] ?? ECHEC.autre)
  }

  return (
    <Tabs.Root
      ref={racineRef}
      className="demande"
      value={mode}
      onValueChange={(v) => {
        if (!estMode(v) || enCours.current) return
        setMode(v)
        setEnvoye(null)
        setEchec(null)
        setRefus({})
      }}
    >
      <Tabs.List className="demande-tabs" aria-label="Type de demande">
        {MODES.map((m) => (
          <Tabs.Tab key={m.id} value={m.id} className="demande-tab" disabled={envoi && m.id !== mode}>
            {m.label}
          </Tabs.Tab>
        ))}
        <Tabs.Indicator className="demande-tab-indicator" />
      </Tabs.List>

      <Tabs.Panel value={mode} className="demande-panel">
        {envoye && (
          <div className="demande-merci" ref={merciRef} tabIndex={-1} role="status">
            <span className="demande-merci-ico" aria-hidden="true">
              <svg className="ico">
                <use href="#ok" />
              </svg>
            </span>
            <strong>{MERCI[envoye].titre}</strong>
            <p>{MERCI[envoye].texte}</p>
            <button type="button" className="demande-encore" onClick={recommencer}>
              Faire une autre demande
            </button>
          </div>
        )}
        {/* Masqué et non retiré après l’envoi : le contrôle anti-robot reste en place. */}
        <div hidden={!!envoye}>
          <Refus.Provider value={refus}>
            <Form
              ref={formRef}
              className="demande-form"
              errors={refus}
              onFormSubmit={envoyer}
              // Champ corrigé : son refus du serveur ne doit plus revenir.
              onInput={(e) => {
                const nom = (e.target as HTMLInputElement).name
                if (refus[nom])
                  setRefus((r) => Object.fromEntries(Object.entries(r).filter(([k]) => k !== nom)))
              }}
            >
              {mode === 'collaboration' && (
                <Field.Root name="type" className="demande-field">
                  <Field.Label className="demande-label">Vous souhaitez</Field.Label>
                  <Select.Root readOnly={envoi} value={type} onValueChange={(v) => setType(String(v))}>
                    <Select.Trigger className="demande-input demande-select">
                      <Select.Value className="demande-select-value">
                        {(v: string) => COLLABORATIONS.find((c) => c.id === v)?.titre ?? 'Choisir'}
                      </Select.Value>
                      <Select.Icon className="demande-select-icon">
                        <svg className="ico" aria-hidden="true">
                          <use href="#chevron" />
                        </svg>
                      </Select.Icon>
                    </Select.Trigger>
                    <Select.Portal>
                      <Select.Positioner className="demande-positioner" sideOffset={6} alignItemWithTrigger={false}>
                        <Select.Popup className="demande-popup">
                          <Select.List className="demande-list">
                            {COLLABORATIONS.map((c) => (
                              <Select.Item key={c.id} value={c.id} className="demande-option demande-option-type">
                                <span className="demande-radio" aria-hidden="true" />
                                <span className="demande-option-stack">
                                  <Select.ItemText className="demande-option-text">{c.titre}</Select.ItemText>
                                  <span className="demande-option-meta">{c.detail}</span>
                                </span>
                              </Select.Item>
                            ))}
                          </Select.List>
                        </Select.Popup>
                      </Select.Positioner>
                    </Select.Portal>
                  </Select.Root>
                </Field.Root>
              )}

              <div className="pair">
                {mode !== 'question' && (
                  <Champ name="societe" label="Société" required manquant="Indiquez le nom de votre société.">
                    <Field.Control readOnly={envoi}
                      required
                      maxLength={120}
                      autoComplete="organization"
                      placeholder="Nom de la société"
                      className="demande-input"
                    />
                  </Champ>
                )}
                <Champ name="nom" label="Nom et prénom" required manquant="Indiquez votre nom.">
                  <Field.Control readOnly={envoi} required maxLength={100} autoComplete="name" placeholder="Votre nom" className="demande-input" />
                </Champ>
                <Champ
                  name="email"
                  label="Adresse e-mail"
                  required
                  manquant="Indiquez votre adresse e-mail."
                  format="Vérifiez l’adresse e-mail, par exemple nom@societe.tn."
                >
                  <Field.Control readOnly={envoi}
                    type="email"
                    required
                    maxLength={150}
                    autoComplete="email"
                    inputMode="email"
                    spellCheck={false}
                    dir="ltr"
                    placeholder="vous@exemple.tn"
                    className="demande-input"
                  />
                </Champ>
                <Champ name="telephone" label="Téléphone">
                  <Field.Control readOnly={envoi} type="tel" maxLength={40} autoComplete="tel" dir="ltr" className="demande-input" />
                </Champ>
                {mode === 'devis' && (
                  <>
                    <Champ name="ville" label="Ville">
                      <Field.Control readOnly={envoi}
                        maxLength={80}
                        autoComplete="address-level2"
                        placeholder="Votre ville"
                        className="demande-input"
                      />
                    </Champ>
                    <Field.Root name="activite" className="demande-field">
                      <Field.Label className="demande-label">
                        Type d’activité <Optionnel />
                      </Field.Label>
                      <Select.Root<string | null> readOnly={envoi} value={activite} onValueChange={setActivite}>
                        <Select.Trigger className="demande-input demande-select">
                          <Select.Value className="demande-select-value">
                            {(v: string | null) => ACTIVITES.find((a) => a.id === v)?.titre ?? 'Choisir'}
                          </Select.Value>
                          <Select.Icon className="demande-select-icon">
                            <svg className="ico" aria-hidden="true">
                              <use href="#chevron" />
                            </svg>
                          </Select.Icon>
                        </Select.Trigger>
                        <Select.Portal>
                          <Select.Positioner className="demande-positioner" sideOffset={6} alignItemWithTrigger={false}>
                            <Select.Popup className="demande-popup demande-popup-fit">
                              <Select.List className="demande-list">
                                {ACTIVITES.map((a) => (
                                  <Select.Item key={a.id} value={a.id} className="demande-option demande-option-type demande-option-one">
                                    <span className="demande-radio" aria-hidden="true" />
                                    <Select.ItemText className="demande-option-text">{a.titre}</Select.ItemText>
                                  </Select.Item>
                                ))}
                              </Select.List>
                            </Select.Popup>
                          </Select.Positioner>
                        </Select.Portal>
                      </Select.Root>
                    </Field.Root>
                  </>
                )}
                {mode === 'collaboration' && (
                  <Champ name="site" label="Site web" format="Indiquez une adresse complète, par exemple https://societe.tn.">
                    <Field.Control readOnly={envoi} type="url" maxLength={200} dir="ltr" placeholder="https://" className="demande-input" />
                  </Champ>
                )}
              </div>

              {mode === 'devis' && (
                <Field.Root
                  key={serie}
                  name="produits"
                  className="demande-produits"
                  validate={(v) => (Array.isArray(v) && v.length ? null : 'Choisissez au moins un produit.')}
                >
                  <Field.Label className="demande-label">Produits souhaités</Field.Label>
                  <Select.Root readOnly={envoi} multiple value={choix} onValueChange={(v) => setChoix(v as string[])}>
                    <Select.Trigger className="demande-input demande-select">
                      <Select.Value className="demande-select-value">{resumeChoix}</Select.Value>
                      <Select.Icon className="demande-select-icon">
                        <svg className="ico" aria-hidden="true">
                          <use href="#chevron" />
                        </svg>
                      </Select.Icon>
                    </Select.Trigger>
                    <Select.Portal>
                      <Select.Positioner className="demande-positioner" sideOffset={6} alignItemWithTrigger={false}>
                        <Select.Popup className="demande-popup">
                          <Select.List className="demande-list">
                            {FAMILLES.map((f) => (
                              <Select.Group key={f.titre} className="demande-group">
                                <Select.GroupLabel className="demande-group-label">{f.titre}</Select.GroupLabel>
                                {f.items.map((p) => (
                                  <Select.Item key={p.id} value={p.id} className="demande-option">
                                    <span className="demande-box" aria-hidden="true">
                                      <Select.ItemIndicator className="demande-box-check" keepMounted>
                                        <svg className="ico">
                                          <use href="#ok" />
                                        </svg>
                                      </Select.ItemIndicator>
                                    </span>
                                    <Select.ItemText className="demande-option-text">{p.name}</Select.ItemText>
                                    <span className="demande-option-meta">{p.format}</span>
                                  </Select.Item>
                                ))}
                              </Select.Group>
                            ))}
                          </Select.List>
                        </Select.Popup>
                      </Select.Positioner>
                    </Select.Portal>
                  </Select.Root>
                  <Field.Description className="demande-aide">
                    Plusieurs choix possibles. Indiquez ensuite les quantités.
                  </Field.Description>
                  <Field.Error className="demande-field-error" />

                  {choix.length > 0 && (
                    <div className="demande-selection">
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
                              <input
                                className="demande-input demande-qte"
                                name={`quantite-${id}`}
                                maxLength={60}
                                aria-label={`Quantité pour ${p.name}`}
                                placeholder="Quantité (ex. 10 cartons)"
                                value={quantites[id] ?? ''}
                                readOnly={envoi}
                              onChange={(e) => setQuantites((q) => ({ ...q, [id]: e.target.value }))}
                              />
                              <button
                                type="button"
                                className="demande-retirer"
                                aria-label={`Retirer ${p.name}`}
                                onClick={() => !envoi && setChoix((c) => c.filter((x) => x !== id))}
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
                </Field.Root>
              )}

              <Champ
                name="message"
                label="Message"
                required={mode !== 'devis'}
                manquant={mode === 'collaboration' ? 'Présentez votre activité en quelques mots.' : 'Écrivez votre question.'}
              >
                <Field.Control readOnly={envoi}
                  required={mode !== 'devis'}
                  maxLength={mode === 'devis' ? 2000 : mode === 'collaboration' ? 2900 : 3000}
                  className="demande-input demande-textarea"
                  placeholder={
                    mode === 'devis'
                      ? 'Fréquence de livraison, conditionnement, délais…'
                      : mode === 'collaboration'
                        ? 'Présentez votre activité et votre projet.'
                        : 'Votre question'
                  }
                  render={<textarea rows={4} />}
                />
              </Champ>

              <input type="text" name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" className="demande-hp" />
              <Turnstile locale="fr" theme="dark" size="compact" />

              {/* aria-disabled et non disabled : le focus reste sur le bouton pendant l’envoi.
                  Les deux libellés sont superposés pour que le bouton garde sa largeur. */}
              <button type="submit" className="btn primary demande-envoyer" aria-disabled={envoi || undefined}>
                <span data-off={envoi || undefined}>{ENVOYER[mode]}</span>
                <span data-off={!envoi || undefined}>Envoi…</span>
              </button>
              <span className="demande-hp" role="status">
                {envoi ? 'Envoi en cours' : ''}
              </span>
              {/* Sous le bouton : il ne bouge pas quand le message apparaît ou disparaît. */}
              {echec && (
                <p className="demande-field-error demande-echec" role="alert">
                  {echec}
                </p>
              )}
            </Form>
          </Refus.Provider>
        </div>
      </Tabs.Panel>
    </Tabs.Root>
  )
}
