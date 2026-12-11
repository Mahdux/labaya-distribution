import type { Metadata, Viewport } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getTranslations } from 'next-intl/server'
import { Cairo, Inter } from 'next/font/google'
import type { ReactNode } from 'react'

import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { localeDir } from '@/i18n/routing'
import { resolveLocale, type LocaleParams } from '@/i18n/server'

import '../globals.css'

// Inter pour le latin, Cairo pour l'arabe (design system LaBaya).
const inter = Inter({
  subsets: ['latin'],
  display: 'optional',
  variable: '--font-inter',
})

// `optional` : si la police n'est pas là au premier affichage, la page garde la police de secours
// au lieu de sauter quand Cairo arrive (elle est en cache pour la page suivante).
const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  display: 'optional',
  variable: '--font-cairo',
})

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const t = await getTranslations({ locale, namespace: 'meta' })

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
    title: { default: t('defaultTitle'), template: `%s — ${t('siteName')}` },
    description: t('defaultDescription'),
    applicationName: t('siteName'),
    icons: { icon: '/brand/labaya-logo.svg' },
    openGraph: { siteName: t('siteName') },
  }
}

// Aucune page générée au build (pas de base pendant le build Docker) : chaque page est
// rendue à sa première visite puis mise en cache (ISR), et rafraîchie par les hooks Payload.
export function generateStaticParams() {
  return []
}

export const viewport: Viewport = { themeColor: '#123d32' }

export default async function LocaleLayout({ children, params }: LocaleParams & { children: ReactNode }) {
  const locale = await resolveLocale(params)
  const t = await getTranslations({ locale, namespace: 'nav' })

  return (
    <html lang={locale} dir={localeDir(locale)} data-scroll-behavior="smooth" className={`${inter.variable} ${cairo.variable}`}>
      <body className={`flex min-h-screen flex-col antialiased ${locale === 'ar' ? 'font-arabic' : 'font-sans'}`}>
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2"
        >
          {t('skipToContent')}
        </a>
        <NextIntlClientProvider>
          <Header />
          <main id="contenu" className="flex-1">
            {children}
          </main>
          <Footer locale={locale} />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
