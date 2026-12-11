import config from '@payload-config'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { getPayload } from 'payload'

import { Container } from '@/components/ui/Container'
import { Link } from '@/i18n/navigation'
import { resolveLocale, type LocaleParams } from '@/i18n/server'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { robots: { index: false, follow: false } }

/** Lien de désinscription des e-mails : passe l'adresse au statut « Désinscrit ». */
export default async function UnsubscribePage({
  params,
  searchParams,
}: LocaleParams & { searchParams: Promise<{ t?: string }> }) {
  const locale = await resolveLocale(params)
  const t = await getTranslations({ locale, namespace: 'newsletter' })
  const token = (await searchParams).t?.trim()

  let done = false
  if (token && /^[\w-]{10,64}$/.test(token)) {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({ collection: 'newsletter-subscribers', where: { token: { equals: token } }, limit: 1 })
    const sub = docs[0]
    if (sub) {
      if (sub.status !== 'unsubscribed') {
        await payload.update({
          collection: 'newsletter-subscribers',
          id: sub.id,
          data: { status: 'unsubscribed', unsubscribedAt: new Date().toISOString() },
        })
      }
      done = true
    }
  }

  return (
    <section className="page-section">
      <Container>
        <h1 className="type-h2 text-brand">{t(done ? 'unsubscribedTitle' : 'unsubscribeInvalidTitle')}</h1>
        <p className="type-body mt-(--space-title-text) max-w-[60ch] text-muted">
          {t(done ? 'unsubscribedText' : 'unsubscribeInvalidText')}
        </p>
        <Link href="/" className="btn mt-(--space-text-action) inline-flex min-h-12 items-center rounded-md bg-brand px-6 py-2 font-semibold text-white hover:bg-brand-700">
          {t('backHome')}
        </Link>
      </Container>
    </section>
  )
}
