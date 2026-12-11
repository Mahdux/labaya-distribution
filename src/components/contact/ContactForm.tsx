'use client'

import { useTranslations } from 'next-intl'
import { useId, useRef, useState } from 'react'

import { readTurnstileToken, resetTurnstile, Turnstile } from '@/components/forms/Turnstile'

import s from './Contact.module.css'

type Status = 'idle' | 'sending' | 'success' | 'invalid' | 'error'

/** Formulaire de contact, ouvert à côté des canaux directs (téléphone, WhatsApp, email). */
export function ContactForm({ locale }: { locale: string }) {
  const t = useTranslations('contact')
  const tf = useTranslations('form')
  const id = useId()
  const [status, setStatus] = useState<Status>('idle')
  const [fields, setFields] = useState<Record<string, string[]>>({})
  const firstField = useRef<HTMLInputElement>(null)
  const successTitle = useRef<HTMLParagraphElement>(null)

  // Erreurs affichées sous chaque champ (pas de bulles du navigateur), effacées dès la saisie.
  const clearError = (e: React.FormEvent<HTMLFormElement>) => {
    const name = (e.target as HTMLInputElement).name
    if (fields[name]) setFields(({ [name]: _, ...rest }) => rest)
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const invalid = [...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[required], textarea[required], input[type=email]')].filter(
      (el) => !el.checkValidity(),
    )
    if (invalid.length) {
      setFields(Object.fromEntries(invalid.map((el) => [el.name, [el.validity.valueMissing ? 'required' : 'email']])))
      setStatus('idle')
      invalid[0].focus()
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
        requestAnimationFrame(() => successTitle.current?.focus())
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
        <p ref={successTitle} tabIndex={-1} className="mt-4 text-lg font-semibold text-brand outline-none">
          {t('successTitle')}
        </p>
        <p className="mt-1 text-muted">{t('successText')}</p>
        <button
          type="button"
          onClick={() => {
            setStatus('idle')
            requestAnimationFrame(() => firstField.current?.focus())
          }}
          className="mt-4 inline-flex min-h-11 items-center font-semibold text-brand transition-colors duration-150 ease-[ease] hover:text-gold-700 active:text-gold-700"
        >
          {t('another')}
        </button>
      </div>
    )
  }

  const err = (name: string) => (fields[name] ? `${id}-${name}-err` : undefined)
  const errMsg = (name: string) =>
    fields[name] ? (
      <p id={`${id}-${name}-err`} className={s.error}>
        {fields[name][0] === 'required' ? t('errRequired') : fields[name][0] === 'email' ? t('errEmail') : tf('errors.field')}
      </p>
    ) : null

  return (
    <form onSubmit={onSubmit} onInput={clearError} noValidate aria-busy={status === 'sending'} className={`${s.panel} ${s.enter} ${s.form}`} aria-labelledby={`${id}-title`}>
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
            {tf('phone')} <span className={s.optional}>({t('optional')})</span>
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
        <p role="alert" className="text-sm text-error">
          {status === 'invalid' ? tf('errors.invalid') : status === 'error' ? tf('errors.generic') : ''}
        </p>
      </div>
    </form>
  )
}
