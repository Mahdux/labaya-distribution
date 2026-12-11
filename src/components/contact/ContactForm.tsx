'use client'

import { useTranslations } from 'next-intl'
import { useId, useRef, useState } from 'react'

import { readTurnstileToken, resetTurnstile, Turnstile } from '@/components/forms/Turnstile'

import s from './Contact.module.css'

type Status = 'idle' | 'sending' | 'success' | 'invalid' | 'error'

/** Formulaire replié par défaut : le téléphone et WhatsApp restent les canaux mis en avant. */
export function ContactForm({ locale }: { locale: string }) {
  const t = useTranslations('contact')
  const tf = useTranslations('form')
  const id = useId()
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const [fields, setFields] = useState<Record<string, string[]>>({})
  const firstField = useRef<HTMLInputElement>(null)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (!form.checkValidity()) {
      form.reportValidity()
      return
    }
    const data = new FormData(form)
    setStatus('sending')
    try {
      const res = await fetch('/forms/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactName: data.get('contactName'),
          email: data.get('email'),
          phone: data.get('phone') || undefined,
          message: data.get('message'),
          hp: data.get('hp') || undefined,
          locale,
          turnstileToken: readTurnstileToken(form),
        }),
      })
      const result = (await res.json()) as { ok: boolean; code?: string; fields?: Record<string, string[]> }
      if (result.ok) {
        setStatus('success')
        setFields({})
      } else {
        setFields(result.fields ?? {})
        setStatus(result.code === 'invalid' ? 'invalid' : 'error')
      }
    } catch {
      setStatus('error')
    }
    resetTurnstile()
  }

  if (status === 'success') {
    return (
      <div role="status" className={`${s.panel} ${s.enter}`}>
        <span className={s.check} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12l5 5 9-10" />
          </svg>
        </span>
        <p className="mt-4 text-lg font-semibold text-brand">{t('successTitle')}</p>
        <p className="mt-1 text-muted">{t('successText')}</p>
        <button
          type="button"
          onClick={() => {
            setStatus('idle')
            requestAnimationFrame(() => firstField.current?.focus())
          }}
          className="mt-4 inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4 hover:decoration-2"
        >
          {t('another')}
        </button>
      </div>
    )
  }

  if (!open) {
    return (
      <div className={`${s.panel} ${s.prompt}`}>
        <p className="text-ink">{t('formPrompt')}</p>
        <button
          type="button"
          aria-expanded="false"
          aria-controls={`${id}-form`}
          onClick={() => {
            setOpen(true)
            requestAnimationFrame(() => firstField.current?.focus())
          }}
          className="btn inline-flex min-h-12 items-center justify-center rounded-md border border-brand bg-white px-5 font-semibold text-brand hover:bg-cream"
        >
          {t('formOpen')}
        </button>
      </div>
    )
  }

  const err = (name: string) => (fields[name] ? `${id}-${name}-err` : undefined)
  const errMsg = (name: string) =>
    fields[name] ? (
      <p id={`${id}-${name}-err`} className="mt-1 text-sm text-error">
        {tf('errors.field')}
      </p>
    ) : null

  return (
    <form id={`${id}-form`} onSubmit={onSubmit} noValidate className={`${s.panel} ${s.enter} ${s.form}`} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="text-lg font-semibold text-brand">
        {t('formTitle')}
      </h2>
      <div className={s.grid}>
        <div>
          <label htmlFor={`${id}-name`} className={s.label}>{tf('contactName')}</label>
          <input ref={firstField} id={`${id}-name`} name="contactName" required maxLength={100} autoComplete="name" className={s.input} aria-invalid={Boolean(fields.contactName) || undefined} aria-describedby={err('contactName')} />
          {errMsg('contactName')}
        </div>
        <div>
          <label htmlFor={`${id}-phone`} className={s.label}>
            {tf('phone')}
          </label>
          <input id={`${id}-phone`} name="phone" type="tel" maxLength={40} autoComplete="tel" dir="ltr" className={s.input} />
        </div>
        <div className={s.full}>
          <label htmlFor={`${id}-email`} className={s.label}>{tf('email')}</label>
          <input id={`${id}-email`} name="email" type="email" required maxLength={160} autoComplete="email" inputMode="email" dir="ltr" className={s.input} aria-invalid={Boolean(fields.email) || undefined} aria-describedby={err('email')} />
          {errMsg('email')}
        </div>
        <div className={s.full}>
          <label htmlFor={`${id}-msg`} className={s.label}>{tf('message')}</label>
          <textarea id={`${id}-msg`} name="message" required maxLength={3000} rows={5} className={s.input} aria-invalid={Boolean(fields.message) || undefined} aria-describedby={err('message')} />
          {errMsg('message')}
        </div>
      </div>
      <div aria-hidden="true" className={s.hp}>
        <input name="hp" tabIndex={-1} autoComplete="off" />
      </div>
      <Turnstile locale={locale} />
      <div className={s.actions}>
        <button type="submit" disabled={status === 'sending'} className="btn inline-flex min-h-12 items-center justify-center rounded-md bg-brand px-6 font-semibold text-white hover:bg-brand-700 disabled:opacity-70">
          {status === 'sending' ? t('sending') : t('submit')}
        </button>
        <p role="status" className="text-sm text-error">
          {status === 'invalid' ? tf('errors.invalid') : status === 'error' ? tf('errors.generic') : ''}
        </p>
      </div>
    </form>
  )
}
