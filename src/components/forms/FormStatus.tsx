'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useRef } from 'react'

import type { SubmitStatus } from './useLeadSubmit'

/** Message global après envoi, annoncé aux lecteurs d'écran et ramené dans le champ de vision. */
export function FormStatus({ status }: { status: SubmitStatus }) {
  const t = useTranslations('form')
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (status === 'idle') return
    // Défilement instantané si l'utilisateur a demandé moins d'animations.
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ref.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
  }, [status])

  if (status === 'idle') return <div ref={ref} aria-live="polite" />

  const success = status === 'success'
  return (
    <div
      ref={ref}
      role={success ? 'status' : 'alert'}
      aria-live="polite"
      className={`rounded border p-4 ${success ? 'border-green-700 bg-green-50 text-green-900' : 'border-red-700 bg-red-50 text-red-900'}`}
    >
      {success ? t('success') : t(`errors.${status}`)}
    </div>
  )
}
