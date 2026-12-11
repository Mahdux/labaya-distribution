'use client'

import { useTranslations } from 'next-intl'
import { useEffect } from 'react'

import { Container } from '@/components/ui/Container'

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations('error')

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <Container className="py-24 text-center">
      <h1 className="type-h2 section-title text-brand">{t('title')}</h1>
      <button type="button" onClick={reset} className="mt-8 rounded bg-brand px-5 py-3 font-semibold text-white">
        {t('retry')}
      </button>
    </Container>
  )
}
