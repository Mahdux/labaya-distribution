import { getTranslations } from 'next-intl/server'

import { Container } from '@/components/ui/Container'

import s from './WhyLabaya.module.css'

const POINTS = ['Since', 'Ready', 'Cold'] as const
type PointId = (typeof POINTS)[number]

const ICON = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

/** Pictogrammes au trait 1,75 px, comme ceux du trajet de l'accueil. */
function PointIcon({ id }: { id: PointId }) {
  return (
    <svg viewBox="0 0 24 24" className={s.icon} aria-hidden="true" {...ICON}>
      {id === 'Since' ? (
        <path d="M5.5 5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4" />
      ) : id === 'Ready' ? (
        <path d="M3 10h18M5 10v7a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-7M8 10a4 4 0 0 1 8 0M12 6V4" />
      ) : (
        <path d="M3 21V9l9-5 9 5v12M7 21v-8h10v8M7 17h10" />
      )}
    </svg>
  )
}

/** « Pourquoi choisir LaBaya ? » : titre et introduction, puis trois points séparés par des filets. */
export async function WhyLabaya() {
  const t = await getTranslations('home')

  return (
    <section className={`page-section is-plain ${s.section}`} aria-labelledby="home-why">
      <Container className={`split ${s.layout}`}>
        <p className={`type-eyebrow ${s.eyebrow}`}>{t('whyEyebrow')}</p>
        <div className={s.lead}>
          <h2 id="home-why" className={`type-h2 text-brand ${s.title}`}>
            {t('whyTitle')}
          </h2>
          <p className={s.intro}>{t('whyIntro')}</p>
        </div>
        {/* role="list" : Safari retire la sémantique de liste quand les puces sont masquées. */}
        <ul role="list" className={s.rows}>
          {POINTS.map((id) => (
            <li key={id} className={s.row}>
              {/* Boîte à la hauteur de ligne du titre : le pictogramme reste centré sur sa première ligne, en français comme en arabe. */}
              <span className={`${s.rowTitle} ${s.iconBox}`}>
                <PointIcon id={id} />
              </span>
              <div>
                <h3 className={s.rowTitle}>
                  {t(`why${id}Title`)}
                </h3>
                <p className={s.text}>
                  {/* La température reste lisible de gauche à droite dans une phrase arabe. */}
                  {t.rich(`why${id}Text`, { temp: (chunks) => <bdi dir="ltr">{chunks}</bdi> })}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
