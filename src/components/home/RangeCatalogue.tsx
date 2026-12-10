'use client'

import { useTranslations } from 'next-intl'
import { useRef, useState } from 'react'

import s from './RangeCatalogue.module.css'

const RANGES = [
  { id: 'crown', brand: 'The Crown', image: '/gammes/crown.webp' },
  { id: 'crispy', brand: 'Crispy', image: '/gammes/crispy.webp', detailImage: '/gammes/crispy-sachet.jpg' },
  { id: 'fruit', brand: 'The Nile', image: '/gammes/fruit.webp' },
  { id: 'veg', brand: 'The Nile', image: '/gammes/veg.webp' },
] as const

type RangeId = (typeof RANGES)[number]['id']

/** Section « Nos produits surgelés » de l'accueil : modèle du client, avec fiche en fenêtre. */
export function RangeCatalogue() {
  const t = useTranslations('ranges')
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const [active, setActive] = useState<RangeId | null>(null)
  const range = RANGES.find((r) => r.id === active)

  const open = (id: RangeId, button: HTMLButtonElement) => {
    opener.current = button
    setActive(id)
    dialog.current?.showModal()
  }

  return (
    <section className={`${s.section} page-section is-plain`} aria-labelledby="ranges-title">
      <div className="page-container">
        <header className={s.head}>
          <div>
            <p className="type-eyebrow">{t('eyebrow')}</p>
            <h2 id="ranges-title" className={`type-h2 ${s.title}`}>
              {t('title')}
            </h2>
          </div>
          <p className={`type-body ${s.intro}`}>{t('intro')}</p>
        </header>

        <ul className={s.grid}>
          {RANGES.map((r) => (
            <li key={r.id}>
              <article className={`${s.card} ${s[r.id]}`} aria-labelledby={`range-${r.id}`}>
                <p className={s.brand}>{r.brand}</p>
                <div className={s.visual}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- visuels détourés, rendus tels quels */}
                  <img src={r.image} alt="" width={600} height={600} loading="lazy" decoding="async" />
                </div>
                <div className={s.copy}>
                  <h3 id={`range-${r.id}`} className={`type-card-title ${s.cardTitle}`}>
                    {t.rich(`${r.id}.title`, { br: () => <br /> })}
                  </h3>
                  <p className="type-small">{t(`${r.id}.text`)}</p>
                </div>
                <button
                  className={s.action}
                  type="button"
                  aria-label={t(`${r.id}.aria`)}
                  onClick={(e) => open(r.id, e.currentTarget)}
                >
                  {t(r.id === 'crispy' ? 'seeProduct' : 'seeRange')} <span aria-hidden="true">↗</span>
                </button>
              </article>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={dialog}
        className={s.detail}
        aria-labelledby="range-detail-title"
        onClose={() => opener.current?.focus()}
        onClick={(e) => {
          // Clic sur le fond assombri : ferme la fenêtre.
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        {range ? (
          <div className={`${s.detailContent} ${s[range.id]}`}>
            <figure className={s.detailVisual}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={'detailImage' in range ? range.detailImage : range.image}
                alt={range.id === 'crispy' ? t('crispy.packshotAlt') : ''}
                width={600}
                height={600}
              />
            </figure>
            <div className={s.detailCopy}>
              <p className={s.brand}>{range.brand}</p>
              <h2 id="range-detail-title" className={`type-h2 ${s.detailTitle}`}>
                {String(t.raw(`${range.id}.title`)).replace(/<br><\/br>/g, ' ').replace(/\s+/g, ' ')}
              </h2>
              <ul>
                {t(`${range.id}.items`)
                  .split('|')
                  .map((item) => (
                    <li key={item}>
                      <bdi>{item}</bdi>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        ) : null}
        <form method="dialog">
          <button type="submit" className={s.close} aria-label={t('close')} autoFocus>
            ×
          </button>
        </form>
      </dialog>
    </section>
  )
}
