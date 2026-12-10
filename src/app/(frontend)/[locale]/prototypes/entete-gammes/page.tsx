// PROTOTYPE : /prototypes/entete-gammes, non indexé, à supprimer après le choix.
import type { Metadata } from 'next'

import { RangeCatalogue } from '@/components/home/RangeCatalogue'
import { resolveLocale, type LocaleParams } from '@/i18n/server'

import { Picker } from './Picker'
import s from './variants.module.css'

export const metadata: Metadata = { robots: { index: false, follow: false } }

const COPY = {
  fr: {
    label: 'Nos trois marques distribuées',
    heading: '4 gammes complémentaires, un même niveau d’exigence.',
    text: 'Chaque marque couvre un usage précis en cuisine, du légume prêt à mijoter aux fruits surgelés et pommes de terre calibrées.',
  },
  ar: {
    label: 'علاماتنا الثلاث الموزَّعة',
    heading: '4 تشكيلات متكاملة، بنفس مستوى الجودة.',
    text: 'كل علامة تلبي استعمالاً محدداً في المطبخ، من الخضر الجاهزة للطهي على نار هادئة إلى الفواكه المجمدة والبطاطا المعايَرة.',
  },
}

const LAYOUTS = [
  ['Empilé', s.stacked],
  ['Deux colonnes', s.split],
  ['Centré', s.centered],
] as const

export default async function Prototype({
  params,
  searchParams,
}: LocaleParams & { searchParams: Promise<{ v?: string }> }) {
  const locale = await resolveLocale(params)
  const c = COPY[locale === 'ar' ? 'ar' : 'fr']
  const v = parseInt((await searchParams).v ?? '', 10)

  return (
    <Picker initial={v >= 1 && v <= 3 ? v - 1 : 0} names={LAYOUTS.map(([n]) => n)}>
      {LAYOUTS.map(([name, cls]) => (
        <div key={name}>
          <header className={`${s.wrap} ${cls}`}>
            <div>
              <p className={s.label}>{c.label}</p>
              <h2 className={s.heading}>{c.heading}</h2>
            </div>
            <p className={s.text}>{c.text}</p>
          </header>
          <div className={s.cards}>
            <RangeCatalogue />
          </div>
        </div>
      ))}
    </Picker>
  )
}
