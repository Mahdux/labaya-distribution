'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'

import { Link } from '@/i18n/navigation'

import s from './proto.module.css'
import type { VariantProps } from './types'

/** Étagère : les six sachets visibles d'un coup, posés sur une ligne ; entrée en cascade à l'arrivée. */
export function Etagere({ items, header }: VariantProps) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.setAttribute('data-in', '')
          io.disconnect()
        }
      },
      { threshold: 0.25 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={root} className={s.etagere}>
      <div className={s.etagereHead}>{header}</div>
      <ul className={s.shelf}>
        {items.map((it, i) => (
          <li key={it.id} className={s.shelfItem} style={{ '--i': i } as React.CSSProperties}>
            <Link href={it.href} className={s.shelfLink}>
              <span className={s.shelfLift}>
                <Image src={it.src} alt={it.alt} fill sizes="(min-width: 64rem) 11rem, (min-width: 40rem) 30vw, 42vw" className={s.pack} />
              </span>
              <span className={s.shelfShadow} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
