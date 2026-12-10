import { getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'

import { Container } from '../ui/Container'

/** Bandeau vert de fin de page catalogue : la porte des professionnels. Rejoint le pied de page. */
export async function QuoteBand() {
  const t = await getTranslations('products')
  return (
    <section className="mt-16 bg-brand text-white lg:mt-24" aria-labelledby="quote-band">
      <Container className="flex flex-col items-start gap-6 py-14 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 id="quote-band" className="text-[26px] font-bold lg:text-4xl">
            {t('quoteBandTitle')}
          </h2>
          <p className="mt-2 max-w-xl text-white/85">{t('quoteBandText')}</p>
        </div>
        <Link
          href="/espace-pro/devis"
          className="btn inline-flex min-h-12 shrink-0 items-center justify-center rounded-md py-3 text-center bg-gold px-6 font-semibold text-brand hover:bg-gold-300 active:bg-gold-300"
        >
          {t('requestQuote')}
        </Link>
      </Container>
    </section>
  )
}
