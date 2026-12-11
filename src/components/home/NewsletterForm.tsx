'use client'

import { useTranslations } from 'next-intl'
import { useId, useRef, useState } from 'react'

import { readTurnstileToken, resetTurnstile, Turnstile } from '@/components/forms/Turnstile'

import s from './Newsletter.module.css'

type Status = 'idle' | 'sending' | 'success' | 'invalid' | 'error'

/** Inscription newsletter : un champ email, réponse annoncée aux lecteurs d'écran. */
export function NewsletterForm({ locale }: { locale: string }) {
  const t = useTranslations('newsletter')
  const id = useId()
  const formRef = useRef<HTMLFormElement>(null)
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
          locale,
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
    resetTurnstile()
  }

  const invalid = status === 'invalid'

  return (
    <form ref={formRef} onSubmit={onSubmit} className={s.form} noValidate>
      <label htmlFor={`${id}-email`} className={s.label}>
        {t('label')}
      </label>
      <div className={s.row}>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          dir="ltr"
          placeholder={t('placeholder')}
          aria-invalid={invalid || undefined}
          aria-describedby={`${id}-msg`}
          className={s.input}
        />
        <button type="submit" className={`btn ${s.button}`} disabled={status === 'sending'}>
          {status === 'sending' ? t('sending') : t('submit')}
        </button>
      </div>
      {/* Honeypot : invisible pour un humain. */}
      <input type="text" name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" className={s.hp} />
      <Turnstile locale={locale} />
      <p id={`${id}-msg`} role={status === 'success' ? 'status' : invalid || status === 'error' ? 'alert' : undefined} aria-live="polite" className={s.message}>
        {status === 'success' ? t('success') : invalid ? t('invalid') : status === 'error' ? t('error') : t('note')}
      </p>
    </form>
  )
}
