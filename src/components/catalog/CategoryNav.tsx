import { getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'
import type { Category } from '@/payload-types'

type Props = {
  categories: Category[]
  /** Nombre de produits publiés par catégorie (id → nombre). */
  counts: Map<number, number>
  total: number
  /** Slug de la catégorie affichée ; null sur « Toute la gamme ». */
  current: string | null
}

/**
 * Navigation entre la gamme complète et chaque catégorie. Ce sont de vrais liens (une page
 * par catégorie, partageable et indexable), pas des filtres : la page courante porte aria-current.
 * Les puces passent à la ligne plutôt que d'être coupées (texte agrandi, noms arabes longs).
 */
export async function CategoryNav({ categories, counts, total, current }: Props) {
  const t = await getTranslations('products')
  const items = [
    { key: 'all', href: '/produits', label: t('all'), count: total, active: current === null },
    ...categories
      .filter((c) => (counts.get(c.id) ?? 0) > 0)
      .map((c) => ({
        key: String(c.id),
        href: `/categories/${c.slug}`,
        label: c.name,
        count: counts.get(c.id) ?? 0,
        active: current === c.slug,
      })),
  ]
  if (items.length < 2) return null

  return (
    <nav aria-label={t('categoriesNav')}>
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item.key}>
            <Link
              href={item.href}
              aria-current={item.active ? 'page' : undefined}
              className="btn inline-flex min-h-11 items-center gap-2 rounded-md border border-line bg-white px-4 text-[15px] font-semibold text-brand hover:border-brand aria-[current=page]:border-brand aria-[current=page]:bg-brand aria-[current=page]:text-white forced-colors:aria-[current=page]:border-[3px] forced-colors:aria-[current=page]:bg-[Highlight] forced-colors:aria-[current=page]:text-[HighlightText]"
            >
              {item.label}
              <span aria-hidden="true" className="text-sm font-medium tabular-nums opacity-75 contrast-more:opacity-100">
                {item.count}
              </span>
              <span className="sr-only">({t('count', { count: item.count })})</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
