import { getTranslations } from 'next-intl/server'

import { Container } from '@/components/ui/Container'
import { Link } from '@/i18n/navigation'

export default async function NotFound() {
  const t = await getTranslations('notFound')
  return (
    <Container className="py-24 text-center">
      <h1 className="type-h2 section-title text-brand">{t('title')}</h1>
      <p className="mt-3 text-ink/80">{t('text')}</p>
      <Link href="/" className="mt-8 inline-block rounded bg-brand px-5 py-3 font-semibold text-white">
        {t('back')}
      </Link>
    </Container>
  )
}
