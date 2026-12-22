'use client'
import { useId, useState } from 'react'
import type { Langue } from '@/v2/langue'
import type { Ui } from '@/v2/ui'
import { Piege } from '../contact/Piege'
import { readTurnstileToken, resetTurnstile, Turnstile } from '@/components/forms/Turnstile'

type Status = 'idle' | 'sending' | 'success' | 'invalid' | 'error'

// Même envoi que la V1 (/forms/newsletter). Titre et texte : back-office, page Accueil.
type Props = { langue: Langue; ui: Ui['newsletter']; titre: string; texte: string }

export function Newsletter({ langue, ui, titre, texte }: Props) {
  const id = useId()
  const [status, setStatus] = useState<Status>('idle')

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setStatus('sending')
    try {
      const res = await fetch('/forms/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: data.get('email'),
          hp: data.get('hp') || undefined,
          locale: langue,
          turnstileToken: readTurnstileToken(form),
        }),
      })
      const result = (await res.json()) as { ok: boolean; code?: string }
      if (result.ok) {
        setStatus('success')
        form.reset()
      } else setStatus(result.code === 'invalid' ? 'invalid' : 'error')
    } catch {
      setStatus('error')
    }
    resetTurnstile(form)
  }

  const invalid = status === 'invalid'
  const message =
    status === 'success'
      ? ui.merci
      : invalid
        ? ui.invalide
        : status === 'error'
          ? ui.erreur
          : ui.note

  return (
    <section className="newsletter wrap" aria-labelledby={`${id}-title`}>
      <div className="newsletter-panel">
        <div>
          <h2 id={`${id}-title`}>{titre}</h2>
          <p>{texte}</p>
        </div>
        <form className="newsletter-form" onSubmit={onSubmit} noValidate>
          <label htmlFor={`${id}-email`}>{ui.email}</label>
          <div className="newsletter-row">
            <input
              id={`${id}-email`}
              name="email"
              type="email"
              required
              autoComplete="email"
              inputMode="email"
              dir="ltr"
              placeholder="nom@exemple.com"
              aria-invalid={invalid || undefined}
              aria-describedby={`${id}-msg`}
            />
            <button type="submit" className="btn primary" disabled={status === 'sending'}>
              {status === 'sending' ? ui.envoi : ui.inscrire}
            </button>
          </div>
          <Piege />
          <Turnstile locale={langue} />
          <p
            id={`${id}-msg`}
            className="newsletter-msg"
            role={status === 'success' ? 'status' : invalid || status === 'error' ? 'alert' : undefined}
            aria-live="polite"
          >
            {message}
          </p>
        </form>
      </div>
    </section>
  )
}
