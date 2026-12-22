'use client'
import { useId, useState } from 'react'
import { Piege } from '../contact/Piege'
import { readTurnstileToken, resetTurnstile, Turnstile } from '@/components/forms/Turnstile'

type Status = 'idle' | 'sending' | 'success' | 'invalid' | 'error'

// Même envoi que la V1 (/forms/newsletter). Titre et texte : back-office, page Accueil.
export function Newsletter({ titre, texte }: { titre: string; texte: string }) {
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
          locale: 'fr',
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
      ? 'Merci, votre inscription est enregistrée.'
      : invalid
        ? 'Saisissez une adresse e-mail valide, par exemple nom@exemple.com.'
        : status === 'error'
          ? 'L’inscription n’a pas abouti. Réessayez dans un instant.'
          : 'Désinscription possible à tout moment.'

  return (
    <section className="newsletter wrap" aria-labelledby={`${id}-title`}>
      <div className="newsletter-panel">
        <div>
          <h2 id={`${id}-title`}>{titre}</h2>
          <p>{texte}</p>
        </div>
        <form className="newsletter-form" onSubmit={onSubmit} noValidate>
          <label htmlFor={`${id}-email`}>Votre adresse e-mail</label>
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
              {status === 'sending' ? 'Inscription…' : 'S’inscrire'}
            </button>
          </div>
          <Piege />
          <Turnstile locale="fr" />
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
