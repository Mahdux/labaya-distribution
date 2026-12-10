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

/** Contenu saisi dans le back-office (Page d'accueil › Gammes) ; tout champ vide garde le contenu d'origine. */
export type RangeContent = Partial<
  Record<RangeId, { image?: string; detailImage?: string; title?: string; text?: string; button?: string }>
>

/** Section « Nos produits surgelés » de l'accueil : modèle du client, avec fiche en fenêtre. */
export function RangeCatalogue({ content = {} }: { content?: RangeContent }) {
  const t = useTranslations('ranges')
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const [active, setActive] = useState<RangeId | null>(null)
  const range = RANGES.find((r) => r.id === active)
  type Range = (typeof RANGES)[number]
  const cardImage = (r: Range) => content[r.id]?.image ?? r.image
  const detailImage = (r: Range) =>
    content[r.id]?.detailImage ?? content[r.id]?.image ?? ('detailImage' in r ? r.detailImage : r.image)
  const plainTitle = (r: Range) =>
    content[r.id]?.title ?? String(t.raw(`${r.id}.title`)).replace(/<br><\/br>/g, ' ').replace(/\s+/g, ' ')
  const buttonText = (r: Range) => content[r.id]?.button ?? t(r.id === 'crispy' ? 'seeProduct' : 'seeRange')
  // Le nom accessible commence par le texte visible du bouton (WCAG 2.5.3).
  const buttonLabel = (r: Range) =>
    content[r.id]?.button || content[r.id]?.title ? `${buttonText(r)} : ${r.brand}, ${plainTitle(r)}` : t(`${r.id}.aria`)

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
                  <img src={cardImage(r)} alt="" width={600} height={600} loading="lazy" decoding="async" />
                </div>
                <div className={s.copy}>
                  <h3 id={`range-${r.id}`} className={`type-card-title ${s.cardTitle}`}>
                    {content[r.id]?.title ?? t.rich(`${r.id}.title`, { br: () => <br /> })}
                  </h3>
                  <p className="type-small">{content[r.id]?.text ?? t(`${r.id}.text`)}</p>
                </div>
                <button
                  className={s.action}
                  type="button"
                  aria-label={buttonLabel(r)}
                  onClick={(e) => open(r.id, e.currentTarget)}
                >
                  {buttonText(r)} <span aria-hidden="true">↗</span>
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
                src={detailImage(range)}
                alt={range.id === 'crispy' ? t('crispy.packshotAlt') : ''}
                width={600}
                height={600}
              />
            </figure>
            <div className={s.detailCopy}>
              <p className={s.brand}>{range.brand}</p>
              <h2 id="range-detail-title" className={`type-h2 ${s.detailTitle}`}>
                {plainTitle(range)}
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
