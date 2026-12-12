'use client'

import Image from 'next/image'
import { useLocale } from 'next-intl'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'

import s from './HeroScenes.module.css'
import { scenes as allScenes } from './scenes'
import type { Language, Product, Scene } from './schema'

const dictionary = {
  fr: {
    carousel: 'Nos produits en cuisine',
    back: 'Visuel précédent',
    next: 'Visuel suivant',
    open: 'Voir le sachet',
    close: 'Fermer',
    error: 'Le visuel est indisponible.',
  },
  ar: {
    carousel: 'منتجاتنا في المطبخ',
    back: 'الصورة السابقة',
    next: 'الصورة التالية',
    open: 'عرض العبوة',
    close: 'إغلاق',
    error: 'الصورة غير متاحة.',
  },
}

/** `only` : restreint la liste des scènes (ex. les deux bols pour l'Accueil 2). */
type Props = { labels: { pause: string; play: string }; only?: Scene['id'][] }
type Variables = CSSProperties & { [name: `--${string}`]: string | number }

function Orbits({ portrait }: { portrait: boolean }) {
  return (
    <div className={s.orbits} aria-hidden="true">
      <div className={s.halo} />
      {(portrait ? [476, 582] : [326, 428, 518]).map((d, i) => (
        <div
          className={s.ring}
          key={d}
          style={{ '--diameter': d, '--period': 62 + 18 * i + 's', '--shift': -17 * i + 's' } as Variables}
        >
          {!portrait &&
            [0, 1, 2].map((j) => {
              const angle = 1.12 + i * 0.43 + (j * Math.PI * 2) / 3
              return (
                <i
                  key={j}
                  className={s.point}
                  style={
                    {
                      left: (50 + 50 * Math.cos(angle)).toFixed(4) + '%',
                      top: (50 + 50 * Math.sin(angle)).toFixed(4) + '%',
                      '--pulse': 4.2 + j * 0.66 + 's',
                      '--lag': -(i * 1.27 + j * 2.6) + 's',
                    } as Variables
                  }
                />
              )
            })}
        </div>
      ))}
    </div>
  )
}

function Arrow({ forward }: { forward: boolean }) {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
      <path
        d={forward ? 'M7 4l6 6-6 6' : 'M13 4l-6 6 6 6'}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function HeroScenes({ labels, only }: Props) {
  const filter = only?.join(',')
  const scenes = useMemo(
    () => (filter ? allScenes.filter((scene) => filter.split(',').includes(scene.id)) : allScenes),
    [filter],
  )
  const language: Language = useLocale().startsWith('ar') ? 'ar' : 'fr'
  const text = dictionary[language]
  const titleId = useId()
  const root = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const [index, setIndex] = useState(0)
  const [manual, setManual] = useState(false)
  const [offscreen, setOffscreen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [selected, setSelected] = useState<Product | null>(null)
  const [failed, setFailed] = useState<string[]>([])
  const [announcement, setAnnouncement] = useState('')
  const count = scenes.length
  const current = scenes[index]
  const paused = manual || offscreen || hidden || reduced || hovered || focused || !!selected

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const motion = () => setReduced(media.matches)
    const visibility = () => setHidden(document.hidden)
    motion()
    visibility()
    media.addEventListener('change', motion)
    document.addEventListener('visibilitychange', visibility)
    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(([entry]) => setOffscreen(!entry.isIntersecting))
        : null
    if (root.current) observer?.observe(root.current)
    return () => {
      observer?.disconnect()
      document.removeEventListener('visibilitychange', visibility)
      media.removeEventListener('change', motion)
    }
  }, [])

  useEffect(() => {
    if (selected && !dialog.current?.open) dialog.current?.showModal()
  }, [selected])

  const move = useCallback(
    (step: number, byUser = true) => {
      for (let d = 1; d < count; d++) {
        const n = (index + d * step + count) % count
        const scene = scenes[n]
        if (failed.includes(scene.main.src)) continue
        const image = root.current?.querySelector<HTMLImageElement>(
          '[data-scene="' + scene.id + '"] img[data-main]',
        )
        if (!byUser && (!image?.complete || !image.naturalWidth)) continue
        if (byUser) {
          setManual(true)
          setHovered(false)
          setAnnouncement(scene.title[language])
        }
        setIndex(n)
        return
      }
      if (byUser) setAnnouncement(text.error)
    },
    [count, failed, index, language, scenes, text.error],
  )

  useEffect(() => {
    if (paused || count < 2) return
    const id = window.setInterval(() => move(1, false), current.duration)
    return () => window.clearInterval(id)
  }, [count, current.duration, paused, move])

  function unavailable(src: string) {
    setFailed((prev) => (prev.includes(src) ? prev : [...prev, src]))
    if (current.main.src === src) {
      const next = scenes.findIndex((item) => item.main.src !== src && !failed.includes(item.main.src))
      if (next >= 0) setIndex(next)
    }
  }

  return (
    <div
      ref={root}
      className={s.root}
      data-single={count === 1 ? '' : undefined}
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      role="group"
      aria-label={text.carousel}
      data-paused={paused ? '' : undefined}
      data-manual={manual ? '' : undefined}
      onKeyDown={(event) => {
        if (selected || count < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
        event.preventDefault()
        const forward = (event.key === 'ArrowRight') !== (language === 'ar')
        move(forward ? 1 : -1)
        event.currentTarget
          .querySelector<HTMLButtonElement>(forward ? '[data-next]' : '[data-back]')
          ?.focus({ preventScroll: true })
      }}
    >
      {scenes.map((scene, i) => {
        const portrait = scene.id === 'mamie' || scene.id === 'chef' || scene.id === 'restaurateur'
        return (
          <div
            key={scene.id}
            data-scene={scene.id}
            className={s.scene}
            data-portrait={portrait ? '' : undefined}
            data-active={index === i ? '' : undefined}
            aria-hidden={index !== i}
            inert={index !== i}
            role="group"
            aria-label={scene.title[language]}
          >
            <Orbits portrait={portrait} />
            {!failed.includes(scene.main.src) && (
              <Image
                {...scene.main}
                alt=""
                data-main=""
                className={s.subject}
                unoptimized
                draggable={false}
                fetchPriority={i === 0 ? 'high' : 'low'}
                loading="eager"
                onError={() => unavailable(scene.main.src)}
              />
            )}
            {scene.products.map((product) =>
              failed.includes(product.image.src) ? null : (
                <button
                  key={product.slot}
                  data-slot={product.slot}
                  type="button"
                  className={s.chip}
                  aria-label={text.open + ' · ' + product.label[language] + ' · ' + (product.brand ?? 'The Nile')}
                  aria-haspopup="dialog"
                  onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse') setHovered(true)
                  }}
                  onPointerLeave={() => setHovered(false)}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  onClick={(event) => {
                    opener.current = event.currentTarget
                    setSelected(product)
                  }}
                >
                  <Image
                    {...product.image}
                    alt=""
                    unoptimized
                    loading="eager"
                    fetchPriority="low"
                    draggable={false}
                    onError={() => unavailable(product.image.src)}
                  />
                  <span>
                    <b dir="ltr">{(product.brand ?? 'The Nile').toUpperCase()}</b>
                    {product.label[language]}
                  </span>
                </button>
              ),
            )}
          </div>
        )
      })}
      <div className={s.controls}>
        {count > 1 && (
          <button type="button" data-back="" aria-label={text.back} onClick={() => move(-1)}>
            <Arrow forward={false} />
          </button>
        )}
        <button
          type="button"
          data-motion=""
          aria-label={manual ? labels.play : labels.pause}
          onClick={() => {
            setHovered(false)
            setManual(!manual)
          }}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d={manual ? 'M4 2.5v11l9-5.5-9-5.5Z' : 'M4 2h3v12H4zM9 2h3v12H9z'} />
          </svg>
        </button>
        {count > 1 && (
          <button type="button" data-next="" aria-label={text.next} onClick={() => move(1)}>
            <Arrow forward />
          </button>
        )}
      </div>
      <span className={s.sr} aria-live="polite">
        {announcement}
      </span>
      <dialog
        ref={dialog}
        className={s.dialog}
        aria-labelledby={titleId}
        onClose={() => {
          setSelected(null)
          opener.current?.focus({ preventScroll: true })
          setHovered(false)
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
      >
        {selected && (
          <div className={s.detail}>
            <button type="button" aria-label={text.close} onClick={() => dialog.current?.close()}>
              ×
            </button>
            <Image {...selected.image} alt={selected.label[language]} unoptimized loading="eager" />
            <small dir="ltr">{(selected.brand ?? 'The Nile').toUpperCase()}</small>
            <h2 id={titleId}>{selected.label[language]}</h2>
          </div>
        )}
      </dialog>
    </div>
  )
}
