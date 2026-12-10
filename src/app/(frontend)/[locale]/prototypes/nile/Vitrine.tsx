'use client'

import Image from 'next/image'
import { useState } from 'react'

import { Link } from '@/i18n/navigation'

import s from './proto.module.css'
import type { VariantProps } from './types'

/** Vitrine : un sachet en vedette, choisi parmi les six vignettes. Rien ne bouge seul. */
export function Vitrine({ items, header, labels }: VariantProps) {
  const [active, setActive] = useState(0)
  const item = items[active]

  return (
    <div className={s.vitrine}>
      <div className={s.vitrineText}>
        {header}
        <ul className={s.thumbs} aria-label={labels.pick}>
          {items.map((it, i) => (
            <li key={it.id}>
              <button
                type="button"
                className={s.thumb}
                aria-pressed={i === active}
                aria-label={it.name}
                onClick={() => setActive(i)}
              >
                <Image src={it.src} alt="" fill sizes="96px" className={s.pack} />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className={s.stage}>
        <div className={s.spot}>
          {items.map((it, i) => (
            <Image
              key={it.id}
              src={it.src}
              alt={i === active ? it.name : ''}
              aria-hidden={i !== active}
              fill
              sizes="(min-width: 64rem) 28rem, 70vw"
              className={s.spotPack}
              data-active={i === active ? '' : undefined}
              priority={i === 0}
            />
          ))}
          <span className={s.ground} aria-hidden="true" />
        </div>
        <p className="type-card-title text-brand" aria-live="polite">
          {item.name}
        </p>
        <Link href={item.href} className={s.viewLink}>
          {labels.view}
          <svg viewBox="0 0 20 20" aria-hidden="true" className={s.viewArrow}>
            <path d="M4 10h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </div>
    </div>
  )
}
