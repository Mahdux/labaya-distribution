'use client'

import { flushSync } from 'react-dom'
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { Turnstile } from '@/components/forms/Turnstile'
import type { Langue } from '@/v2/langue'
import type { Ui } from '@/v2/ui'
import { Icone } from '../shared/Icone'
import { envoyer, estErreur, texteOuRien, type Etat } from './envoi'
import { Piege } from './Piege'

/**
 * Formulaires courts (Professionnels, Produits, fiche produit). Les champs sont dans la page ;
 * ce composant les envoie. Avec un champ « societe », la demande est un devis, sinon un message.
 */
type Props = { id: string; langue: Langue; ui: Ui['envoi']; children: ReactNode }

export function EnvoiForm({ id, langue, ui, children }: Props) {
  const [etat, setEtat] = useState<Etat>('pret')
  const merci = useRef<HTMLDivElement>(null)
  const erreur = useRef<HTMLParagraphElement>(null)
  const formulaire = useRef<HTMLFormElement>(null)
  const encore = useRef(false)
  const [hauteur, setHauteur] = useState(0)

  useEffect(() => {
    if (estErreur(etat)) erreur.current?.scrollIntoView({ block: 'nearest' })
    if (etat === 'recu') merci.current?.focus()
    if (etat === 'pret' && encore.current) {
      encore.current = false
      formulaire.current?.querySelector<HTMLElement>('input:not([type=hidden]), select, textarea')?.focus()
    }
  }, [etat])

  // « Demander un devis » cliqué après un envoi : le formulaire revient d'abord, pour que Behaviors y choisisse l'objet.
  useEffect(() => {
    if (etat !== 'recu') return
    const rouvrir = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest('[data-subject]')) flushSync(() => setEtat('pret'))
    }
    document.addEventListener('click', rouvrir, true)
    return () => document.removeEventListener('click', rouvrir, true)
  }, [etat])

  // Le navigateur parle sa propre langue : on lui donne nos messages, dans celle de la page.
  function onInvalid(event: FormEvent<HTMLFormElement>) {
    const champ = event.target as HTMLInputElement
    if (champ.validity.valueMissing) champ.setCustomValidity(ui.obligatoire)
    else if (champ.validity.typeMismatch) champ.setCustomValidity(ui.refus.email)
  }
  const oublier = (champ: Element) => (champ as HTMLInputElement).setCustomValidity?.('')

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (etat === 'envoi') return
    const form = event.currentTarget
    const champ = (nom: string) => texteOuRien(new FormData(form).get(nom))
    // Les titres restent en français : l'équipe lit ce message dans le back-office.
    const message = (...lignes: Array<[string, string | undefined]>) =>
      [
        ...lignes.flatMap(([titre, v]) => (v ? [`${titre} : ${v}`] : [])),
        '',
        champ('message') ?? '',
      ]
        .join('\n')
        .trim()
    const commun = { contactName: champ('nom'), email: champ('email'), phone: champ('telephone') }
    const societe = champ('societe')
    // « foodservice|Hôtels » : activité du back-office, puis libellé affiché.
    const [activityType, secteur] = (champ('secteur') ?? '').split('|')
    setHauteur(form.offsetHeight)
    setEtat('envoi')
    setEtat(
      societe
        ? await envoyer(form, 'quote', {
            ...commun,
            company: societe,
            activityType: activityType || undefined,
            items: [],
            message: message(['Secteur', secteur]),
          }, { langue, ui })
        : await envoyer(form, 'contact', {
            ...commun,
            subject: champ('sujet'),
            message: message(
              ['Produit', champ('produit')],
              ['Ville', champ('ville')],
              ['Quantités', champ('volumes')],
            ),
          }, { langue, ui }),
    )
  }

  if (etat === 'recu') {
    const texte = id === 'pro-form' ? ui.merci.devis : ui.merci.demande
    return (
      <div
        className="envoi-merci"
        ref={merci}
        tabIndex={-1}
        role="status"
        style={{ '--hauteur-formulaire': `${hauteur}px` } as CSSProperties}
      >
        <Icone id="ok" />
        <strong>{texte.titre}</strong>
        <p>{texte.texte}</p>
        <button
          type="button"
          className="demande-encore"
          onClick={() => {
            encore.current = true
            setEtat('pret')
          }}
        >
          {ui.encore}
        </button>
      </div>
    )
  }
  return (
    <form
      ref={formulaire}
      id={id}
      className="envoi-form"
      onSubmit={onSubmit}
      onInvalidCapture={onInvalid}
      onInput={(e) => oublier(e.target as Element)}
      aria-busy={etat === 'envoi'}
    >
      {children}
      <Piege />
      <Turnstile locale={langue} />
      <button
        type="submit"
        className="btn primary"
        aria-disabled={etat === 'envoi' || undefined}
        // Un champ rempli par la page elle-même (objet, message) n'envoie pas d'événement « input ».
        onClick={(e) => Array.from(e.currentTarget.form?.elements ?? []).forEach(oublier)}
      >
        <Icone id="mail" />
        {etat === 'envoi' ? ui.enCours : ui.envoyer}
      </button>
      <p className="envoi-erreur" ref={erreur} role="alert">
        {estErreur(etat) ? ui.erreurs[etat] : null}
      </p>
    </form>
  )
}
