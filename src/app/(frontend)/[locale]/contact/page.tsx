import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { Link } from '@/i18n/navigation'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { getSiteSettings } from '@/lib/data'
import { pageMetadata } from '@/lib/seo'

export const revalidate = 3600

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const t = await getTranslations({ locale, namespace: 'contact' })
  return pageMetadata({ locale, path: '/contact', title: t('title'), description: t('intro') })
}

export default async function ContactPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const [t, settings] = await Promise.all([getTranslations('contact'), getSiteSettings(locale)])

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} />
      <Container className="py-10">
        <dl className="grid max-w-xl grid-cols-[auto_1fr] gap-x-6 gap-y-3">
          {settings.phone ? (
            <>
              <dt className="font-semibold">{t('phone')}</dt>
              <dd>
                <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} dir="ltr" className="text-brand underline">
                  {settings.phone}
                </a>
              </dd>
            </>
          ) : null}
          {settings.email ? (
            <>
              <dt className="font-semibold">{t('email')}</dt>
              <dd>
                <a href={`mailto:${settings.email}`} className="text-brand underline">
                  {settings.email}
                </a>
              </dd>
            </>
          ) : null}
          {settings.address ? (
            <>
              <dt className="font-semibold">{t('address')}</dt>
              <dd className="whitespace-pre-line">{settings.address}</dd>
            </>
          ) : null}
        </dl>

        <p className="mt-10">
          <Link href="/espace-pro" className="font-semibold text-brand underline">
            {t('proCta')}
          </Link>
        </p>
      </Container>
    </>
  )
}
