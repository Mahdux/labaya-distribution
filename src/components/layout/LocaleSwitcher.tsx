'use client'

import { useLocale, useTranslations } from 'next-intl'

import { Link, usePathname } from '@/i18n/navigation'

/** Bascule FR ↔ AR en restant sur la même page (les slugs sont identiques dans les deux langues). */
export function LocaleSwitcher() {
  const t = useTranslations('nav')
  const locale = useLocale()
  const pathname = usePathname()
  const target = locale === 'ar' ? 'fr' : 'ar'

  return (
    <Link
      href={pathname}
      locale={target}
      hrefLang={target}
      lang={target}
      aria-label={t('switchLocaleLabel')}
      className="btn rounded border border-brand/20 px-3 py-1 text-sm font-semibold text-brand hover:bg-brand/5"
    >
      {t('switchLocale')}
    </Link>
  )
}
