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
      className="btn inline-flex h-11 items-center rounded-md px-2 text-[15px] sm:px-3 font-semibold text-white hover:bg-white/10"
    >
      {t('switchLocale')}
    </Link>
  )
}
