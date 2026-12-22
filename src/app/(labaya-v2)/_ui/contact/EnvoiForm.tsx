'use client'

import { flushSync } from 'react-dom'
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { Turnstile } from '@/components/forms/Turnstile'
import { Icone } from '../shared/Icone'
import { envoyer, ERREURS, estErreur, MERCI, texteOuRien, type Etat } from './envoi'
import { Piege } from './Piege'

/**
 * Formulaires courts (Professionnels, Produits, fiche produit). Les champs sont dans la page ;
 * ce composant les envoie. Avec un champ « societe », la demande est un devis, sinon un message.
 */
export function EnvoiForm({ id, children }: { id: string; children: ReactNode }) {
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

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (etat === 'envoi') return
    const form = event.currentTarget
    const champ = (nom: string) => texteOuRien(new FormData(form).get(nom))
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
          })
        : await envoyer(form, 'contact', {
            ...commun,
            subject: champ('sujet'),
            message: message(
              ['Produit', champ('produit')],
              ['Ville', champ('ville')],
              ['Quantités', champ('volumes')],
            ),
          }),
    )
  }

  if (etat === 'recu') {
    const texte = id === 'pro-form' ? MERCI.devis : MERCI.demande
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
          Faire une autre demande
        </button>
      </div>
    )
  }
  return (
    <form ref={formulaire} id={id} className="envoi-form" onSubmit={onSubmit} aria-busy={etat === 'envoi'}>
      {children}
      <Piege />
      <Turnstile locale="fr" />
      <button type="submit" className="btn primary" aria-disabled={etat === 'envoi' || undefined}>
        <Icone id="mail" />
        {etat === 'envoi' ? 'Envoi en cours…' : 'Envoyer ma demande'}
      </button>
      <p className="envoi-erreur" ref={erreur} role="alert">
        {estErreur(etat) ? ERREURS[etat] : null}
      </p>
    </form>
  )
}
