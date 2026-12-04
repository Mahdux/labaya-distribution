'use client'

import { useTranslations } from 'next-intl'
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { forwardRef, useId } from 'react'

const inputClass =
  'mt-1 block w-full rounded border border-black/20 bg-white px-3 py-2 text-ink focus:border-brand aria-[invalid=true]:border-red-600'

type FieldWrapperProps = { label: string; error?: string; required?: boolean; children: (id: string, errorId: string) => ReactNode }

/** Libellé + champ + message d'erreur, reliés pour l'accessibilité. */
export function Field({ label, error, required, children }: FieldWrapperProps) {
  const t = useTranslations('form')
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
        {required ? <span className="text-red-700"> * <span className="sr-only">({t('required')})</span></span> : null}
      </label>
      {children(id, errorId)}
      {error ? (
        <p id={errorId} role="alert" className="mt-1 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  )
}

type Common = { invalid?: boolean; errorId?: string }

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & Common>(
  function Input({ invalid, errorId, className = '', ...props }, ref) {
    return (
      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
        className={`${inputClass} ${className}`}
        {...props}
      />
    )
  },
)

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & Common>(
  function Textarea({ invalid, errorId, className = '', ...props }, ref) {
    return (
      <textarea
        ref={ref}
        rows={5}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
        className={`${inputClass} ${className}`}
        {...props}
      />
    )
  },
)

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & Common>(
  function Select({ invalid, errorId, className = '', ...props }, ref) {
    return (
      <select
        ref={ref}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
        className={`${inputClass} ${className}`}
        {...props}
      />
    )
  },
)

/**
 * Champ piège invisible pour les humains (et les lecteurs d'écran), rempli par les robots.
 * Le serveur ignore silencieusement toute demande où il est rempli.
 */
export const Honeypot = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Honeypot(props, ref) {
    return (
      <div aria-hidden="true" className="absolute -start-[9999px] h-px w-px overflow-hidden">
        <label>
          Ne pas remplir
          <input ref={ref} type="text" tabIndex={-1} autoComplete="off" {...props} />
        </label>
      </div>
    )
  },
)
