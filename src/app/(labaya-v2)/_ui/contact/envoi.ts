import { readTurnstileToken, resetTurnstile } from '@/components/forms/Turnstile'
import type { Langue } from '@/v2/langue'
import type { Ui } from '@/v2/ui'

/* Envoi des formulaires de la V2 vers le back-office : mêmes adresses et mêmes contrôles que la V1. */

export type Etat = 'pret' | 'envoi' | 'recu' | Erreur
type Erreur = 'invalid' | 'rate_limited' | 'captcha_failed' | 'generic'

export const estErreur = (e: Etat): e is Erreur => e !== 'pret' && e !== 'envoi' && e !== 'recu'
const CODES: readonly string[] = ['invalid', 'rate_limited', 'captcha_failed'] satisfies Erreur[]

/** Champ refusé par le serveur → nom du champ dans le formulaire. Le message affiché est dans `ui.envoi.refus`. */
const CHAMP_REFUSE = {
  company: 'societe',
  contactName: 'nom',
  email: 'email',
  phone: 'telephone',
  city: 'ville',
  website: 'site',
  message: 'message',
} satisfies Record<keyof Ui['envoi']['refus'], string>
const estRefus = (f: string): f is keyof typeof CHAMP_REFUSE => f in CHAMP_REFUSE
export type Refus = Record<string, string>

/** Champ vide : absent de l'envoi. */
export const texteOuRien = (v: unknown) => String(v ?? '').trim() || undefined

/** Envoie la demande. Le résultat est l'état à afficher : reçu, ou la raison de l'échec. */
export async function envoyer(
  form: HTMLFormElement,
  chemin: 'quote' | 'partnership' | 'contact',
  corps: Record<string, unknown>,
  { langue, ui, surRefus }: { langue: Langue; ui: Ui['envoi']; surRefus?: (refus: Refus) => void },
): Promise<'recu' | Erreur> {
  try {
    const res = await fetch(`/forms/${chemin}`, {
      method: 'POST',
      signal: AbortSignal.timeout(30_000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...corps,
        locale: langue,
        hp: texteOuRien(new FormData(form).get('hp')),
        turnstileToken: readTurnstileToken(form),
      }),
    })
    const { ok, code, fields } = (await res.json()) as { ok: boolean; code?: string; fields?: Record<string, unknown> }
    if (ok) return 'recu'
    surRefus?.(Object.fromEntries(Object.keys(fields ?? {}).filter(estRefus).map((f) => [CHAMP_REFUSE[f], ui.refus[f]])))
    return code && CODES.includes(code) ? (code as Erreur) : 'generic'
  } catch {
    return 'generic'
  } finally {
    // Un jeton anti-robot ne sert qu'une fois.
    resetTurnstile(form)
  }
}
