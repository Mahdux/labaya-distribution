'use client'

// Formulaire « Demande » de la page Contact : devis, collaboration ou question.
// Les demandes arrivent dans le back-office (/forms/quote, /forms/partnership, /forms/contact).
//
// Composants Base UI (accessibles, sans style) : onglets, formulaire avec erreurs par champ
// et listes déroulantes.

import { DirectionProvider } from '@base-ui/react/direction-provider'
import { Field } from '@base-ui/react/field'
import { Form } from '@base-ui/react/form'
import { Select } from '@base-ui/react/select'
import { Tabs } from '@base-ui/react/tabs'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Turnstile } from '@/components/forms/Turnstile'
import { adresses } from '@/v2/adresses'
import { FAMILLES, type Fiche } from '@/v2/catalogue'
import { compter, remplacer, sens, type Langue } from '@/v2/langue'
import type { Ui } from '@/v2/ui'
import { envoyer, estErreur, texteOuRien, type Etat, type Refus } from './envoi'
import { Piege } from './Piege'

/** Produit proposé dans le formulaire : `id` est son adresse (slug), `equipe` son nom français, lu dans le back-office. */
export type ProduitDemande = { id: string; equipe: string } & Pick<
  Fiche,
  'dbId' | 'name' | 'brand' | 'family' | 'format'
>

type Mode = 'devis' | 'collaboration' | 'question'

const MODES = ['devis', 'collaboration', 'question'] as const satisfies readonly Mode[]

const parFamille = (produits: ProduitDemande[]) =>
  FAMILLES.map((id) => ({ id, items: produits.filter((p) => p.family === id) })).filter((f) => f.items.length)

// Valeurs du back-office (Demandes de devis › Type d'activité, Demandes de partenariat › Type).
const ACTIVITES = ['foodservice', 'retail', 'wholesale', 'industry', 'other'] as const
const COLLABORATIONS = ['reseller', 'distribution', 'supplier', 'export', 'other'] as const
type Collaboration = (typeof COLLABORATIONS)[number]

/** Textes du formulaire, reçus de la page dans sa langue. */
type Textes = Ui['demande'] & Pick<Ui, 'envoi' | 'champs' | 'familles'>
type Props = { produits: ProduitDemande[]; langue: Langue; ui: Textes }
const Contexte = createContext<{ facultatif: string; refus: Refus }>({ facultatif: '', refus: {} })

// Texte du bouton de la liste : rien, un ou deux noms, ou le nombre de produits.
const resumeChoix = ({ produits, langue, ui }: Props) => (ids: string[]) => {
  if (!ids.length) return ui.produitsChoisir
  const noms = ids.map((id) => produits.find((p) => p.id === id)?.name ?? id)
  return noms.length <= 2 ? noms.join(langue === 'ar' ? '، ' : ', ') : compter(langue, ui.produitsChoisis, noms.length)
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
  return <span className="optional">{useContext(Contexte).facultatif}</span>
}

type ChampProps = {
  name: string
  label: ReactNode
  required?: boolean
  manquant?: string
  format?: string
  children: ReactNode
}

// Un champ : libellé, contrôle et messages d'erreur du site (pas ceux du navigateur).
function Champ({ name, label, required, manquant, format, children }: ChampProps) {
  const refus = useContext(Contexte).refus[name]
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

export function DemandeForm(props: Props) {
  return (
    <DirectionProvider direction={sens(props.langue)}>
      <Formulaire {...props} />
    </DirectionProvider>
  )
}

function Formulaire({ produits, langue, ui }: Props) {
  const [mode, setMode] = useState<Mode>('devis')
  const [choix, setChoix] = useState<string[]>([])
  const [quantites, setQuantites] = useState<Record<string, string>>({})
  const [type, setType] = useState<Collaboration>('reseller')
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
    const options = { langue, ui: ui.envoi, surRefus: setRefus }
    const envoyerVers = {
      question: () => envoyer(form, 'contact', personne, options),
      collaboration: () =>
        envoyer(
          form,
          'partnership',
          { ...societe, website: champ('site'), partnershipType: type },
          options,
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
              productName: p.equipe,
              quantity: texteOuRien(quantites[p.id]),
            })),
          },
          options,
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
      <Tabs.List className="demande-tabs" aria-label={ui.type}>
        {MODES.map((m) => (
          <Tabs.Tab key={m} value={m} className="demande-tab">
            {ui.modes[m]}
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
            <strong>{ui.envoi.merci[mode].titre}</strong>
            <p>{ui.envoi.merci[mode].texte}</p>
            <button type="button" className="demande-encore" onClick={recommencer}>
              {ui.envoi.encore}
            </button>
          </div>
        ) : (
          <Contexte value={{ facultatif: ui.facultatif, refus }}>
            <Form className="demande-form" onFormSubmit={envoi} errors={refus}>
              {mode === 'collaboration' && (
                <Field.Root name="type" className="demande-field">
                  <Field.Label className="demande-label">{ui.souhaitez}</Field.Label>
                  <Select.Root value={type} onValueChange={(v) => v && setType(v)}>
                    <Select.Trigger className="demande-input demande-select">
                      <Select.Value className="demande-select-value">
                        {(v: Collaboration) => ui.collaborations[v].titre}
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
                                key={c}
                                value={c}
                                className="demande-option demande-option-type"
                              >
                                <span className="demande-radio" aria-hidden="true" />
                                <span className="demande-option-stack">
                                  <Select.ItemText className="demande-option-text">
                                    {ui.collaborations[c].titre}
                                  </Select.ItemText>
                                  <span className="demande-option-meta">{ui.collaborations[c].detail}</span>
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
                    label={ui.societe}
                    required
                    manquant={ui.societeManque}
                  >
                    <Field.Control
                      required
                      maxLength={120}
                      autoComplete="organization"
                      placeholder={ui.societeEx}
                      className="demande-input"
                    />
                  </Champ>
                )}
                <Champ name="nom" label={ui.champs.nom} required manquant={ui.nomManque}>
                  <Field.Control
                    required
                    maxLength={100}
                    autoComplete="name"
                    placeholder={ui.champs.nomPlaceholder}
                    className="demande-input"
                  />
                </Champ>
                <Champ
                  name="email"
                  label={ui.champs.email}
                  required
                  manquant={ui.emailManque}
                  format={ui.envoi.refus.email}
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
                <Champ name="telephone" label={ui.telephone}>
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
                    <Champ name="ville" label={ui.ville}>
                      <Field.Control
                        maxLength={80}
                        autoComplete="address-level2"
                        placeholder={ui.champs.ville}
                        className="demande-input"
                      />
                    </Champ>
                    <Field.Root name="activite" className="demande-field">
                      <Field.Label className="demande-label">
                        {ui.activite} <Optionnel />
                      </Field.Label>
                      <Select.Root<(typeof ACTIVITES)[number] | null> defaultValue={null}>
                        <Select.Trigger className="demande-input demande-select">
                          <Select.Value className="demande-select-value">
                            {(v: (typeof ACTIVITES)[number] | null) => (v ? ui.activites[v] : ui.choisir)}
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
                                    key={a}
                                    value={a}
                                    className="demande-option demande-option-type demande-option-one"
                                  >
                                    <span className="demande-radio" aria-hidden="true" />
                                    <Select.ItemText className="demande-option-text">
                                      {ui.activites[a]}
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
                    label={ui.site}
                    format={ui.siteFormat}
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
                    Array.isArray(v) && v.length ? null : ui.produitsManque
                  }
                >
                  <Field.Label className="demande-label">{ui.produits}</Field.Label>
                  <Select.Root
                    multiple
                    value={choix}
                    onValueChange={(v) => setChoix(v as string[])}
                  >
                    <Select.Trigger className="demande-input demande-select">
                      <Select.Value className="demande-select-value">
                        {resumeChoix({ produits, langue, ui })}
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
                              <Select.Group key={f.id} className="demande-group">
                                <Select.GroupLabel className="demande-group-label">
                                  {ui.familles[f.id]}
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
                    {ui.produitsAide}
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
                                  <bdi>{p.brand}</bdi> · {p.format}
                                </small>
                              </span>
                              <input
                                className="demande-input demande-qte"
                                name={`quantite-${id}`}
                                maxLength={60}
                                aria-label={remplacer(ui.quantitePour, { nom: p.name })}
                                placeholder={ui.quantiteEx}
                                value={quantites[id] ?? ''}
                                onChange={(e) =>
                                  setQuantites((q) => ({ ...q, [id]: e.target.value }))
                                }
                              />
                              <button
                                type="button"
                                className="demande-retirer"
                                aria-label={remplacer(ui.retirer, { nom: p.name })}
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
                label={ui.champs.message}
                required={mode !== 'devis'}
                manquant={
                  ui.messageManque[mode === 'collaboration' ? 'collaboration' : 'question']
                }
              >
                <Field.Control
                  required={mode !== 'devis'}
                  maxLength={3000}
                  className="demande-input demande-textarea"
                  placeholder={
                    ui.messageEx[mode]
                  }
                  render={<textarea rows={4} />}
                />
              </Champ>

              <Piege />
              <Turnstile locale={langue} />
              <button
                type="submit"
                className="btn primary demande-envoyer"
                aria-disabled={etat === 'envoi' || undefined}
              >
                {etat === 'envoi' ? ui.envoi.enCours : ui.envoyer[mode]}
              </button>
              {estErreur(etat) && (
                <div className="demande-field-error" role="alert">
                  {ui.envoi.erreurs[etat]}
                </div>
              )}
            </Form>
          </Contexte>
        )}
      </Tabs.Panel>
    </Tabs.Root>
  )
}
