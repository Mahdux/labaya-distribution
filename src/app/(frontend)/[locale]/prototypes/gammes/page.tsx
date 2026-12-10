// PROTOTYPE : /prototypes/gammes, non indexé, à supprimer après le choix.
import type { Metadata } from 'next'

import { resolveLocale, type LocaleParams } from '@/i18n/server'

import { COPY } from './data'
import { Picker } from './Picker'
import { VariantEditorial, VariantGreen, VariantGrid } from './variants'

export const metadata: Metadata = { robots: { index: false, follow: false } }

export default async function PrototypeRanges({
  params,
  searchParams,
}: LocaleParams & { searchParams: Promise<{ v?: string }> }) {
  const locale = await resolveLocale(params)
  const v = parseInt((await searchParams).v ?? '', 10)
  const initial = v >= 1 && v <= 3 ? v - 1 : 0
  const c = COPY[locale === 'ar' ? 'ar' : 'fr']
  return (
    <Picker initial={initial} names={['Grille', 'Éditorial', 'Champ vert']}>
      {[<VariantGrid key="1" c={c} />, <VariantEditorial key="2" c={c} />, <VariantGreen key="3" c={c} />]}
    </Picker>
  )
}
