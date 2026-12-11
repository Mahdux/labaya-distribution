import type { Metadata } from 'next'

import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { categoryId } from '@/lib/catalog'
import { getCategories, getProducts } from '@/lib/data'
import { asMedia, mediaUrl } from '@/lib/media'

import { CatalogPrototypes, type ProtoCategory } from './CatalogPrototypes'

// Prototype de travail (à supprimer après le choix) : hors index.
export const metadata: Metadata = { title: 'Prototype — Nos produits', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

// Ordre demandé : légumes, fruits, frites. Une famille absente du back-office reste visible (vide).
const WANTED = [
  { key: 'legumes', label: 'Légumes surgelés', match: (n: string, t?: string | null) => t === 'legumes' || /l[ée]gume/i.test(n) },
  { key: 'fruits', label: 'Fruits surgelés', match: (n: string, t?: string | null) => t === 'fruits' || /fruit/i.test(n) },
  { key: 'frites', label: 'Frites surgelées', match: (n: string) => /frite|pomme/i.test(n) },
]

export default async function Page({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const [categories, products] = await Promise.all([getCategories(locale), getProducts(locale)])

  const data: ProtoCategory[] = WANTED.map((w) => {
    const cat = categories.find((c) => w.match(c.name, c.type))
    const items = cat ? products.filter((p) => categoryId(p) === cat.id) : []
    return {
      key: w.key,
      name: cat?.name ?? w.label,
      slug: cat?.slug ?? null,
      description: cat?.description ?? null,
      products: items.map((p) => ({
        id: p.id,
        slug: p.slug ?? '',
        name: p.name,
        short: p.shortDescription ?? null,
        image: mediaUrl(p.image, 'card') ?? null,
        alt: asMedia(p.image)?.alt ?? '',
        packaging: [...new Set((p.packaging ?? []).map((x) => x.label).filter(Boolean))] as string[],
        origin: p.origin ?? null,
        storage: p.storage ?? null,
        shelfLife: p.shelfLife ?? null,
      })),
    }
  })

  return <CatalogPrototypes categories={data} />
}
