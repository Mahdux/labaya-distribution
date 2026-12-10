'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'

import s from './AudienceDoors.module.css'

/**
 * Photo d'une carte d'accès. Si elle charge encore quand la page devient interactive, elle apparaît
 * en fondu au lieu de surgir ; déjà en cache (ou sans JavaScript), elle s'affiche tout de suite.
 */
export function DoorPhoto({ src }: { src: string }) {
  const img = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const el = img.current
    if (!el || el.complete) return
    el.dataset.state = 'loading'
    const done = () => {
      el.dataset.state = 'loaded'
    }
    el.addEventListener('load', done, { once: true })
    el.addEventListener('error', done, { once: true })
    return () => {
      el.removeEventListener('load', done)
      el.removeEventListener('error', done)
    }
  }, [])

  return (
    <Image
      ref={img}
      src={src}
      alt=""
      fill
      sizes="(min-width: 64rem) 14rem, (min-width: 48rem) 34vw, 100vw"
      className={s.photo}
    />
  )
}
