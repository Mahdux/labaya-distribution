'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useLocale, useTranslations } from 'next-intl'
import { useFieldArray, useForm } from 'react-hook-form'
import type { z } from 'zod'

import { quoteSchema } from '@/lib/forms/schemas'

import { Field, Honeypot, Input, Select, Textarea } from './fields'
import { FormStatus } from './FormStatus'
import { Turnstile } from './Turnstile'
import { useLeadSubmit } from './useLeadSubmit'

type Input_ = z.input<typeof quoteSchema>
type Output = z.output<typeof quoteSchema>
type ProductOption = { id: number; name: string; slug: string }

const ACTIVITIES = ['foodservice', 'retail', 'wholesale', 'industry', 'other'] as const

export function QuoteForm({ products, initialProduct }: { products: ProductOption[]; initialProduct?: string }) {
  const t = useTranslations('form')
  const locale = useLocale() as 'fr' | 'ar'

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Input_, unknown, Output>({
    resolver: zodResolver(quoteSchema),
    defaultValues: { locale, items: [{ productName: initialProduct ?? '', quantity: '' }] },
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'items' })
  const { status, submit } = useLeadSubmit<Input_>('/forms/quote', setError)

  const onSubmit = handleSubmit(async (data, event) => {
    const form = event?.target instanceof HTMLFormElement ? event.target : null
    // Relie chaque ligne au produit du catalogue quand le nom correspond exactement.
    const byName = new Map(products.map((p) => [p.name.trim().toLowerCase(), p.id]))
    const items = data.items.map((i) => ({ ...i, productId: byName.get(i.productName.trim().toLowerCase()) }))
    if (await submit({ ...data, items }, form)) reset({ locale, items: [{ productName: '', quantity: '' }] })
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
        <Field label={t('city')} error={err(errors.city)}>
          {(id, errorId) => <Input id={id} errorId={errorId} invalid={!!errors.city} {...register('city')} />}
        </Field>
        <Field label={t('activityType')} error={err(errors.activityType)}>
          {(id, errorId) => (
            <Select
              id={id}
              errorId={errorId}
              invalid={!!errors.activityType}
              {...register('activityType', { setValueAs: (v) => v || undefined })}
            >
              <option value="">{t('choose')}</option>
              {ACTIVITIES.map((a) => (
                <option key={a} value={a}>
                  {t(`activity.${a}`)}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold">
          {t('items')} <span className="text-red-700">*</span>
        </legend>
        <datalist id="labaya-products">
          {products.map((p) => (
            <option key={p.id} value={p.name} />
          ))}
        </datalist>
        {fields.map((row, index) => (
          <div key={row.id} className="grid items-end gap-3 sm:grid-cols-[2fr_1fr_auto]">
            <Field label={`${t('productName')} ${index + 1}`} required error={err(errors.items?.[index]?.productName)}>
              {(id, errorId) => (
                <Input
                  id={id}
                  errorId={errorId}
                  invalid={!!errors.items?.[index]?.productName}
                  list="labaya-products"
                  {...register(`items.${index}.productName`)}
                />
              )}
            </Field>
            <Field label={t('quantity')} error={err(errors.items?.[index]?.quantity)}>
              {(id, errorId) => (
                <Input id={id} errorId={errorId} placeholder="ex. 200 kg" {...register(`items.${index}.quantity`)} />
              )}
            </Field>
            {fields.length > 1 ? (
              <button type="button" onClick={() => remove(index)} className="py-2 text-sm text-red-700 transition-colors duration-150 hover:text-red-900">
                {t('removeItem')}
              </button>
            ) : null}
          </div>
        ))}
        {fields.length < 25 ? (
          <button
            type="button"
            onClick={() => append({ productName: '', quantity: '' })}
            className="text-sm font-semibold text-brand transition-colors duration-150 hover:text-gold-700"
          >
            + {t('addItem')}
          </button>
        ) : null}
      </fieldset>

      <Field label={t('message')} error={err(errors.message)}>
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
