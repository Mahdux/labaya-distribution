'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useLocale, useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'

import { partnershipSchema } from '@/lib/forms/schemas'

import { Field, Honeypot, Input, Select, Textarea } from './fields'
import { FormStatus } from './FormStatus'
import { Turnstile } from './Turnstile'
import { useLeadSubmit } from './useLeadSubmit'

type Input_ = z.input<typeof partnershipSchema>
type Output = z.output<typeof partnershipSchema>

const TYPES = ['distribution', 'supplier', 'export', 'other'] as const

export function PartnershipForm() {
  const t = useTranslations('form')
  const locale = useLocale() as 'fr' | 'ar'

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Input_, unknown, Output>({
    resolver: zodResolver(partnershipSchema),
    defaultValues: { locale },
  })
  const { status, submit } = useLeadSubmit<Input_>('/forms/partnership', setError)

  const onSubmit = handleSubmit(async (data, event) => {
    const form = event?.target instanceof HTMLFormElement ? event.target : null
    if (await submit(data, form)) reset({ locale })
  })

  const err = (has: unknown) => (has ? t('errors.field') : undefined)

  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-6">
      <FormStatus status={status} />
      <Honeypot {...register('hp')} />
      <input type="hidden" {...register('locale')} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t('company')} required error={err(errors.company)}>
          {(id, errorId) => (
            <Input id={id} errorId={errorId} invalid={!!errors.company} autoComplete="organization" {...register('company')} />
          )}
        </Field>
        <Field label={t('contactName')} required error={err(errors.contactName)}>
          {(id, errorId) => (
            <Input id={id} errorId={errorId} invalid={!!errors.contactName} autoComplete="name" {...register('contactName')} />
          )}
        </Field>
        <Field label={t('email')} required error={err(errors.email)}>
          {(id, errorId) => (
            <Input id={id} errorId={errorId} invalid={!!errors.email} type="email" dir="ltr" autoComplete="email" {...register('email')} />
          )}
        </Field>
        <Field label={t('phone')} error={err(errors.phone)}>
          {(id, errorId) => (
            <Input id={id} errorId={errorId} invalid={!!errors.phone} type="tel" dir="ltr" autoComplete="tel" {...register('phone')} />
          )}
        </Field>
        <Field label={t('website')} error={err(errors.website)}>
          {(id, errorId) => (
            <Input id={id} errorId={errorId} invalid={!!errors.website} type="url" dir="ltr" autoComplete="url" {...register('website')} />
          )}
        </Field>
        <Field label={t('partnershipType')} required error={err(errors.partnershipType)}>
          {(id, errorId) => (
            <Select id={id} errorId={errorId} invalid={!!errors.partnershipType} defaultValue="" {...register('partnershipType')}>
              <option value="" disabled>
                {t('choose')}
              </option>
              {TYPES.map((type) => (
                <option key={type} value={type}>
                  {t(`partnership.${type}`)}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>

      <Field label={t('message')} required error={err(errors.message)}>
        {(id, errorId) => <Textarea id={id} errorId={errorId} invalid={!!errors.message} {...register('message')} />}
      </Field>

      <Turnstile locale={locale} />

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn rounded bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
      >
        {isSubmitting ? t('submitting') : t('submit')}
      </button>
    </form>
  )
}
