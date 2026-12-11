import { getTranslations } from 'next-intl/server'
import type { ReactNode } from 'react'

import { Container } from '@/components/ui/Container'
import type { HomePage } from '@/payload-types'

import s from './WhyLabaya.module.css'

type IconId = 'calendar' | 'pot' | 'warehouse' | 'truck' | 'snowflake' | 'handshake'
type Why = NonNullable<HomePage['why']>

const ICON = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const PATHS: Record<IconId, string> = {
  calendar: 'M5.5 5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4',
  pot: 'M3 10h18M5 10v7a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-7M8 10a4 4 0 0 1 8 0M12 6V4',
  warehouse: 'M3 21V9l9-5 9 5v12M7 21v-8h10v8M7 17h10',
  truck: 'M2 6h11v10H2zM13 9h4l4 4v3h-8M6.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM17.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
  snowflake: 'M12 2v20M4.2 7l15.6 10M4.2 17l15.6-10M9 4l3 2 3-2M9 20l3-2 3 2',
  handshake: 'M2 11l4-4 4 2 3-2 4 1 5 3M2 11l5 5 2-1 2 2 2-1 2 1 4-4M10 9l-2 3a1.5 1.5 0 0 0 2 2l3-2',
}

/** Pictogrammes au trait 1,75 px, comme ceux du trajet de l'accueil. */
function PointIcon({ id }: { id: IconId }) {
  return (
    <svg viewBox="0 0 24 24" className={s.icon} aria-hidden="true" {...ICON}>
      <path d={PATHS[id] ?? PATHS.calendar} />
    </svg>
  )
}

/** Une température (« −18 °C ») reste lisible de gauche à droite dans une phrase arabe. */
function withTemperatures(text: string): ReactNode[] {
  return text.split(/([−-]?\d+\s?°\s?C)/).map((part, i) => (i % 2 ? <bdi key={i} dir="ltr">{part}</bdi> : part))
}

/**
 * « LaBaya en bref » : surtitre, titre et introduction, puis les atouts séparés par des filets.
 * Textes saisis au back-office (Page d'accueil › LaBaya en bref) ; champ vide : texte d'origine du site.
 */
export async function WhyLabaya({ content }: { content?: Why | null }) {
  const t = await getTranslations('home')
  const temp = (chunks: ReactNode) => <bdi dir="ltr">{chunks}</bdi>

  const defaults = [
    { id: 'Since', icon: 'calendar', title: t('whySinceTitle'), text: t.rich('whySinceText', { temp }) },
    { id: 'Ready', icon: 'pot', title: t('whyReadyTitle'), text: t.rich('whyReadyText', { temp }) },
    { id: 'Cold', icon: 'warehouse', title: t('whyColdTitle'), text: t.rich('whyColdText', { temp }) },
  ] as const
  const chosen = (content?.points ?? []).flatMap((p, i) =>
    p.title?.trim()
      ? [{ id: p.id ?? `${i}`, icon: p.icon as IconId, title: p.title, text: p.text?.trim() ? withTemperatures(p.text) : null }]
      : [],
  )
  const points = chosen.length ? chosen : defaults

  return (
    <section className={`page-section is-plain ${s.section}`} aria-labelledby="home-why">
      <Container className={`split ${s.layout}`}>
        <p className={`type-eyebrow ${s.eyebrow}`}>{content?.eyebrow?.trim() || t('whyEyebrow')}</p>
        <div className={s.lead}>
          <h2 id="home-why" className={`type-h2 text-brand ${s.title}`}>
            {content?.title?.trim() || t('whyTitle')}
          </h2>
          <p className={s.intro}>{content?.intro?.trim() || t('whyIntro')}</p>
        </div>
        {/* role="list" : Safari retire la sémantique de liste quand les puces sont masquées. */}
        <ul role="list" className={s.rows}>
          {points.map((point) => (
            <li key={point.id} className={s.row}>
              {/* Boîte à la hauteur de ligne du titre : le pictogramme reste centré sur sa première ligne, en français comme en arabe. */}
              <span className={`${s.rowTitle} ${s.iconBox}`}>
                <PointIcon id={point.icon} />
              </span>
              <div>
                <h3 className={s.rowTitle}>{point.title}</h3>
                {point.text ? <p className={s.text}>{point.text}</p> : null}
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
