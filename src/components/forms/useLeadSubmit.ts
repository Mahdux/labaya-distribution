'use client'

import { useState } from 'react'
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'

import { readTurnstileToken, resetTurnstile } from './Turnstile'

export type SubmitStatus = 'idle' | 'success' | 'invalid' | 'rate_limited' | 'captcha_failed' | 'generic'

type ApiResult = { ok: true } | { ok: false; code: string; fields?: Record<string, string[]> }

/** Envoie le formulaire au endpoint `/forms/*` et traduit la réponse en état d'interface. */
export function useLeadSubmit<T extends FieldValues>(endpoint: string, setError: UseFormSetError<T>) {
  const [status, setStatus] = useState<SubmitStatus>('idle')

  async function submit(data: T, form: HTMLFormElement | null): Promise<boolean> {
    setStatus('idle')
    let result: ApiResult
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, turnstileToken: readTurnstileToken(form) }),
      })
      result = (await res.json()) as ApiResult
    } catch {
      result = { ok: false, code: 'generic' }
    }

    resetTurnstile()

    if (result.ok) {
      setStatus('success')
      return true
    }
    // Erreurs de champs renvoyées par le serveur → affichées sous les champs concernés.
    for (const field of Object.keys(result.fields ?? {})) {
      setError(field as Path<T>, { type: 'server' })
    }
    const known: SubmitStatus[] = ['invalid', 'rate_limited', 'captcha_failed']
    setStatus(known.includes(result.code as SubmitStatus) ? (result.code as SubmitStatus) : 'generic')
    return false
  }

  return { status, submit }
}
