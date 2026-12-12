'use client'

import Image from 'next/image'
import { useState } from 'react'

import s from './HeroBowls.module.css'

const BOWLS = ['/images/hero/bol-legumes.webp', '/images/hero/bol-fruits.webp'] as const

/** Deux bols en fondu enchaîné (légumes puis fruits), en boucle ; pause possible, fixe en mouvement réduit. */
export function HeroBowls({ labels }: { labels: { pause: string; play: string } }) {
  const [paused, setPaused] = useState(false)

  return (
    <div className={s.root} data-paused={paused || undefined}>
      {BOWLS.map((src, i) => (
        <Image
          key={src}
          src={src}
          alt=""
          width={961}
          height={887}
          priority={i === 0}
          fetchPriority={i === 0 ? 'high' : 'low'}
          sizes="(min-width: 64rem) 46vw, min(92vw, 34rem)"
          className={s.bowl}
          data-index={i}
        />
      ))}
      <button type="button" className={s.toggle} onClick={() => setPaused((p) => !p)} aria-label={paused ? labels.play : labels.pause}>
        <svg viewBox="0 0 16 16" aria-hidden="true" width="14" height="14" fill="currentColor">
          {paused ? <path d="M4 2.5v11l9-5.5-9-5.5Z" /> : <path d="M4 2h3v12H4zM9 2h3v12H9z" />}
        </svg>
      </button>
    </div>
  )
}
