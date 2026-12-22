import { readTurnstileToken, resetTurnstile } from '@/components/forms/Turnstile'

/* Envoi des formulaires de la V2 vers le back-office : mêmes adresses et mêmes contrôles que la V1. */

export type Etat = 'pret' | 'envoi' | 'recu' | Erreur
type Erreur = 'invalid' | 'rate_limited' | 'captcha_failed' | 'generic'

export const ERREURS: Record<Erreur, string> = {
  invalid: 'Certains champs sont invalides.',
  rate_limited: 'Trop de demandes envoyées. Réessayez dans quelques minutes.',
  captcha_failed: 'La vérification anti-robot a échoué. Rechargez la page et réessayez.',
  generic: 'Une erreur est survenue. Réessayez ou contactez-nous par téléphone.',
}
export const estErreur = (e: Etat): e is Erreur => e in ERREURS

export const MERCI = {
  devis: {
    titre: 'Demande de devis reçue',
    texte: 'Merci ! Nous revenons vers vous sous 48 h ouvrées avec nos prix et nos délais.',
  },
  collaboration: {
    titre: 'Demande de collaboration reçue',
    texte: 'Merci ! Notre équipe commerciale étudie votre demande et vous recontacte.',
  },
  /** Formulaires courts : devis, question ou point de vente, selon l'objet choisi. */
  demande: {
    titre: 'Demande reçue',
    texte: 'Merci ! Nous vous répondons par e-mail.',
  },
  question: {
    titre: 'Question reçue',
    texte: 'Merci ! Nous vous répondons par e-mail.',
  },
}

/** Champ refusé par le serveur → nom du champ dans le formulaire, et message affiché dessous. */
const REFUS: Record<string, [champ: string, message: string]> = {
  company: ['societe', 'Vérifiez le nom de la société.'],
  contactName: ['nom', 'Vérifiez votre nom.'],
  email: ['email', 'Vérifiez l’adresse e-mail, par exemple nom@societe.tn.'],
  phone: ['telephone', 'Vérifiez le numéro de téléphone.'],
  city: ['ville', 'Vérifiez le nom de la ville.'],
  website: ['site', 'Vérifiez l’adresse du site web.'],
  message: ['message', 'Vérifiez votre message.'],
}
export type Refus = Record<string, string>

/** Champ vide : absent de l'envoi. */
export const texteOuRien = (v: unknown) => String(v ?? '').trim() || undefined

/** Envoie la demande. Le résultat est l'état à afficher : reçu, ou la raison de l'échec. */
export async function envoyer(
  form: HTMLFormElement,
  chemin: 'quote' | 'partnership' | 'contact',
  corps: Record<string, unknown>,
  surRefus?: (refus: Refus) => void,
): Promise<'recu' | Erreur> {
  try {
    const res = await fetch(`/forms/${chemin}`, {
      method: 'POST',
      signal: AbortSignal.timeout(30_000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...corps,
        locale: 'fr',
        hp: texteOuRien(new FormData(form).get('hp')),
        turnstileToken: readTurnstileToken(form),
      }),
    })
    const { ok, code, fields } = (await res.json()) as { ok: boolean; code?: string; fields?: Record<string, unknown> }
    if (ok) return 'recu'
    surRefus?.(Object.fromEntries(Object.keys(fields ?? {}).flatMap((f) => (REFUS[f] ? [REFUS[f]] : []))))
    return code && code in ERREURS ? (code as Erreur) : 'generic'
  } catch {
    return 'generic'
  } finally {
    // Un jeton anti-robot ne sert qu'une fois.
    resetTurnstile(form)
  }
}
