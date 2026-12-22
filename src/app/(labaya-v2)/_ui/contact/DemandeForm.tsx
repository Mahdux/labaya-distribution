'use client'

// Formulaire « Demande » de la page Contact : devis, collaboration ou question.
// Les demandes arrivent dans le back-office (/forms/quote, /forms/partnership, /forms/contact).
//
// Composants Base UI (accessibles, sans style) : onglets, formulaire avec erreurs par champ
// et listes déroulantes.

import { Field } from '@base-ui/react/field'
import { Form } from '@base-ui/react/form'
import { Select } from '@base-ui/react/select'
import { Tabs } from '@base-ui/react/tabs'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Turnstile } from '@/components/forms/Turnstile'
import { adresses } from '@/v2/adresses'
import { CATEGORIE, type Fiche } from '@/v2/catalogue'
import { envoyer, ERREURS, estErreur, MERCI, texteOuRien, type Etat, type Refus } from './envoi'
import { Piege } from './Piege'

/** Produit proposé dans le formulaire : `id` est son adresse (slug). */
export type ProduitDemande = { id: string } & Pick<
  Fiche,
  'dbId' | 'name' | 'brand' | 'family' | 'format'
>

type Mode = 'devis' | 'collaboration' | 'question'

const MODES: { id: Mode; label: string }[] = [
  { id: 'devis', label: 'Demande de devis' },
  { id: 'collaboration', label: 'Collaboration' },
  { id: 'question', label: 'Autre question' },
]

const parFamille = (produits: ProduitDemande[]) =>
  (['legumes', 'fruits', 'frites'] as const)
    .map((id) => ({ titre: CATEGORIE[id], items: produits.filter((p) => p.family === id) }))
    .filter((f) => f.items.length)

// `id` : valeur du back-office (Demandes de devis › Type d'activité).
const ACTIVITES = [
  { id: 'foodservice', titre: 'Restauration / hôtellerie' },
  { id: 'retail', titre: 'Commerce de détail / grande distribution' },
  { id: 'wholesale', titre: 'Grossiste' },
  { id: 'industry', titre: 'Industrie agroalimentaire' },
  { id: 'other', titre: 'Autre' },
]

// `id` : valeur du back-office (Demandes de partenariat › Type).
const COLLABORATIONS = [
  { id: 'reseller', titre: 'Devenir revendeur', detail: 'Magasin, supérette, épicerie' },
  {
    id: 'distribution',
    titre: 'Devenir distributeur',
    detail: 'Grossiste ou distributeur régional',
  },
  { id: 'supplier', titre: 'Fournisseur / producteur', detail: 'Proposer vos produits' },
  { id: 'export', titre: 'Export / import', detail: 'Partenariat international' },
  { id: 'other', titre: 'Autre partenariat', detail: 'Dites-nous en plus' },
]

const ENVOYER: Record<Mode, string> = {
  devis: 'Envoyer ma demande de devis',
  collaboration: 'Envoyer ma demande',
  question: 'Envoyer ma question',
}

// Texte du bouton de la liste : rien, un ou deux noms, ou le nombre de produits.
const resumeChoix = (produits: ProduitDemande[]) => (ids: string[]) => {
  if (!ids.length) return 'Choisir des produits'
  const noms = ids.map((id) => produits.find((p) => p.id === id)?.name ?? id)
  return noms.length <= 2 ? noms.join(', ') : `${noms.length} produits choisis`
}

const estMode = (v: unknown): v is Mode =>
  v === 'devis' || v === 'collaboration' || v === 'question'

function lireAdresse(connus: ProduitDemande[]): { mode: Mode | null; produits: string[] } {
  const q = new URLSearchParams(window.location.search)
  const d = q.get('demande')
  let mode: Mode | null = estMode(d) ? d : null
  if (!mode && /devis/i.test(q.get('sujet') ?? '')) mode = 'devis'
  const ids = new Set(connus.map((p) => p.id))
  const produits = [
    ...new Set(
      (q.get('produits') ?? '')
        .split(',')
        // Anciens liens : ?produits=brocolis au lieu de brocolis-surgeles.
        .map((s) => adresses[s.trim()] ?? s.trim())
        .filter((s) => ids.has(s)),
    ),
  ]
  return { mode: mode ?? (produits.length ? 'devis' : null), produits }
}

/* ---------- Petits blocs réutilisés ---------- */

function Optionnel() {
  return <span className="optional">(facultatif)</span>
}

/** Champs refusés par le serveur, signalés sous chacun d'eux. */
const ChampsRefuses = createContext<Refus>({})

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
  const refus = useContext(ChampsRefuses)[name]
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
      {refus && (
        <Field.Error className="demande-field-error" match>
          {refus}
        </Field.Error>
      )}
    </Field.Root>
  )
}

/* ---------- Formulaire ---------- */

export function DemandeForm({ produits }: { produits: ProduitDemande[] }) {
  const [mode, setMode] = useState<Mode>('devis')
  const [choix, setChoix] = useState<string[]>([])
  const [quantites, setQuantites] = useState<Record<string, string>>({})
  const [type, setType] = useState('reseller')
  const [etat, setEtat] = useState<Etat>('pret')
  const [refus, setRefus] = useState<Refus>({})
  const enCours = useRef(false)
  const envoye = etat === 'recu'
  const merciRef = useRef<HTMLDivElement>(null)
  const racineRef = useRef<HTMLDivElement>(null)

  // Préremplissage depuis l'adresse : ?demande=devis&produits=wedges,petits-pois
  useEffect(() => {
    const { mode: m, produits: demandes } = lireAdresse(produits)
    if (m) setMode(m)
    if (demandes.length) setChoix(demandes)
  }, [produits])

  // Liens de la même page : <a href="#formulaire" data-demande="devis">
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const m = (e.target as Element | null)?.closest<HTMLElement>('[data-demande]')?.dataset
        .demande
      if (estMode(m) && !enCours.current) {
        setMode(m)
        setRefus({})
        setEtat('pret')
      }
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  // Après l'envoi, le focus va sur la confirmation pour que tout le monde la voie (et l'entende).
  useEffect(() => {
    if (envoye) merciRef.current?.focus()
  }, [envoye])

  // Champ refusé par le serveur : le curseur y va.
  useEffect(() => {
    const [premier] = Object.keys(refus)
    if (premier) racineRef.current?.querySelector<HTMLElement>(`:is(input, textarea)[name="${premier}"]`)?.focus()
  }, [refus])

  const recommencer = () => {
    // Le bouton va disparaître : le focus passe à l'onglet actif, juste au-dessus du formulaire.
    racineRef.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus()
    setEtat('pret')
    setChoix([])
    setQuantites({})
  }

  const produit = (id: string) => produits.find((p) => p.id === id)!

  async function envoi(valeurs: Record<string, unknown>) {
    const form = racineRef.current?.querySelector('form')
    if (!form || enCours.current) return
    const champ = (nom: string) => texteOuRien(valeurs[nom])
    const personne = {
      contactName: champ('nom'),
      email: champ('email'),
      phone: champ('telephone'),
      message: champ('message'),
    }
    const societe = { ...personne, company: champ('societe') }
    const envoyerVers = {
      question: () => envoyer(form, 'contact', personne, setRefus),
      collaboration: () =>
        envoyer(
          form,
          'partnership',
          { ...societe, website: champ('site'), partnershipType: type },
          setRefus,
        ),
      devis: () =>
        envoyer(
          form,
          'quote',
          {
            ...societe,
            city: champ('ville'),
            activityType: champ('activite'),
            items: choix.map(produit).map((p) => ({
              productId: p.dbId,
              productName: `${p.name} ${p.brand} (${p.format})`,
              quantity: texteOuRien(quantites[p.id]),
            })),
          },
          setRefus,
        ),
    }
    enCours.current = true
    setRefus({})
    setEtat('envoi')
    const resultat = await envoyerVers[mode]()
    enCours.current = false
    setEtat(resultat)
  }

  return (
    <Tabs.Root
      ref={racineRef}
      className="demande"
      value={mode}
      onValueChange={(v) => {
        if (!estMode(v) || enCours.current) return
        setMode(v)
        setRefus({})
        setEtat('pret')
      }}
    >
      <Tabs.List className="demande-tabs" aria-label="Type de demande">
        {MODES.map((m) => (
          <Tabs.Tab key={m.id} value={m.id} className="demande-tab">
            {m.label}
          </Tabs.Tab>
        ))}
        <Tabs.Indicator className="demande-tab-indicator" />
      </Tabs.List>

      <Tabs.Panel value={mode} className="demande-panel">
        {envoye ? (
          <div className="demande-merci" ref={merciRef} tabIndex={-1} role="status">
            <span className="demande-merci-ico" aria-hidden="true">
              <svg className="ico">
                <use href="#ok" />
              </svg>
            </span>
            <strong>{MERCI[mode].titre}</strong>
            <p>{MERCI[mode].texte}</p>
            <button type="button" className="demande-encore" onClick={recommencer}>
              Faire une autre demande
            </button>
          </div>
        ) : (
          <ChampsRefuses value={refus}>
            <Form className="demande-form" onFormSubmit={envoi} errors={refus}>
              {mode === 'collaboration' && (
                <Field.Root name="type" className="demande-field">
                  <Field.Label className="demande-label">Vous souhaitez</Field.Label>
                  <Select.Root value={type} onValueChange={(v) => setType(String(v))}>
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
                      <Select.Positioner
                        className="demande-positioner"
                        sideOffset={6}
                        alignItemWithTrigger={false}
                      >
                        <Select.Popup className="demande-popup">
                          <Select.List className="demande-list">
                            {COLLABORATIONS.map((c) => (
                              <Select.Item
                                key={c.id}
                                value={c.id}
                                className="demande-option demande-option-type"
                              >
                                <span className="demande-radio" aria-hidden="true" />
                                <span className="demande-option-stack">
                                  <Select.ItemText className="demande-option-text">
                                    {c.titre}
                                  </Select.ItemText>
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
                  <Champ
                    name="societe"
                    label="Société"
                    required
                    manquant="Indiquez le nom de votre société."
                  >
                    <Field.Control
                      required
                      maxLength={120}
                      autoComplete="organization"
                      placeholder="Nom de la société"
                      className="demande-input"
                    />
                  </Champ>
                )}
                <Champ name="nom" label="Nom et prénom" required manquant="Indiquez votre nom.">
                  <Field.Control
                    required
                    maxLength={100}
                    autoComplete="name"
                    placeholder="Votre nom"
                    className="demande-input"
                  />
                </Champ>
                <Champ
                  name="email"
                  label="Adresse e-mail"
                  required
                  manquant="Indiquez votre adresse e-mail."
                  format="Vérifiez l’adresse e-mail, par exemple nom@societe.tn."
                >
                  <Field.Control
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
                  <Field.Control
                    type="tel"
                    maxLength={40}
                    autoComplete="tel"
                    dir="ltr"
                    className="demande-input"
                  />
                </Champ>
                {mode === 'devis' && (
                  <>
                    <Champ name="ville" label="Ville">
                      <Field.Control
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
                      <Select.Root<string | null> defaultValue={null}>
                        <Select.Trigger className="demande-input demande-select">
                          <Select.Value className="demande-select-value">
                            {(v: string | null) =>
                              ACTIVITES.find((a) => a.id === v)?.titre ?? 'Choisir'
                            }
                          </Select.Value>
                          <Select.Icon className="demande-select-icon">
                            <svg className="ico" aria-hidden="true">
                              <use href="#chevron" />
                            </svg>
                          </Select.Icon>
                        </Select.Trigger>
                        <Select.Portal>
                          <Select.Positioner
                            className="demande-positioner"
                            sideOffset={6}
                            alignItemWithTrigger={false}
                          >
                            <Select.Popup className="demande-popup demande-popup-fit">
                              <Select.List className="demande-list">
                                {ACTIVITES.map((a) => (
                                  <Select.Item
                                    key={a.id}
                                    value={a.id}
                                    className="demande-option demande-option-type demande-option-one"
                                  >
                                    <span className="demande-radio" aria-hidden="true" />
                                    <Select.ItemText className="demande-option-text">
                                      {a.titre}
                                    </Select.ItemText>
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
                  <Champ
                    name="site"
                    label="Site web"
                    format="Indiquez une adresse complète, par exemple https://societe.tn."
                  >
                    <Field.Control
                      type="url"
                      maxLength={200}
                      dir="ltr"
                      placeholder="https://"
                      className="demande-input"
                    />
                  </Champ>
                )}
              </div>

              {mode === 'devis' && (
                <Field.Root
                  name="produits"
                  className="demande-produits"
                  validate={(v) =>
                    Array.isArray(v) && v.length ? null : 'Choisissez au moins un produit.'
                  }
                >
                  <Field.Label className="demande-label">Produits souhaités</Field.Label>
                  <Select.Root
                    multiple
                    value={choix}
                    onValueChange={(v) => setChoix(v as string[])}
                  >
                    <Select.Trigger className="demande-input demande-select">
                      <Select.Value className="demande-select-value">
                        {resumeChoix(produits)}
                      </Select.Value>
                      <Select.Icon className="demande-select-icon">
                        <svg className="ico" aria-hidden="true">
                          <use href="#chevron" />
                        </svg>
                      </Select.Icon>
                    </Select.Trigger>
                    <Select.Portal>
                      <Select.Positioner
                        className="demande-positioner"
                        sideOffset={6}
                        alignItemWithTrigger={false}
                      >
                        <Select.Popup className="demande-popup">
                          <Select.List className="demande-list">
                            {parFamille(produits).map((f) => (
                              <Select.Group key={f.titre} className="demande-group">
                                <Select.GroupLabel className="demande-group-label">
                                  {f.titre}
                                </Select.GroupLabel>
                                {f.items.map((p) => (
                                  <Select.Item key={p.id} value={p.id} className="demande-option">
                                    <span className="demande-box" aria-hidden="true">
                                      <Select.ItemIndicator
                                        className="demande-box-check"
                                        keepMounted
                                      >
                                        <svg className="ico">
                                          <use href="#ok" />
                                        </svg>
                                      </Select.ItemIndicator>
                                    </span>
                                    <Select.ItemText className="demande-option-text">
                                      {p.name}
                                    </Select.ItemText>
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
                                onChange={(e) =>
                                  setQuantites((q) => ({ ...q, [id]: e.target.value }))
                                }
                              />
                              <button
                                type="button"
                                className="demande-retirer"
                                aria-label={`Retirer ${p.name}`}
                                onClick={() => setChoix((c) => c.filter((x) => x !== id))}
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
                manquant={
                  mode === 'collaboration'
                    ? 'Présentez votre activité en quelques mots.'
                    : 'Écrivez votre question.'
                }
              >
                <Field.Control
                  required={mode !== 'devis'}
                  maxLength={3000}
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

              <Piege />
              <Turnstile locale="fr" />
              <button
                type="submit"
                className="btn primary demande-envoyer"
                aria-disabled={etat === 'envoi' || undefined}
              >
                {etat === 'envoi' ? 'Envoi en cours…' : ENVOYER[mode]}
              </button>
              {estErreur(etat) && (
                <div className="demande-field-error" role="alert">
                  {ERREURS[etat]}
                </div>
              )}
            </Form>
          </ChampsRefuses>
        )}
      </Tabs.Panel>
    </Tabs.Root>
  )
}
