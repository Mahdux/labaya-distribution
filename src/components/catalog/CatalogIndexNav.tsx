'use client'

import { useEffect, useRef, useState } from 'react'

import s from './Catalog.module.css'

export type CatalogIndexItem = {
  /** id de la section visée (ancre). */
  id: string
  label: string
  /** Nombre affiché, et sa forme lue par les lecteurs d'écran (« 4 produits »). */
  count: number
  countLabel: string
}

/**
 * Sommaire des rayons, collé sous l'en-tête du site pendant le défilement.
 * Ce sont de vrais liens d'ancre (retour arrière, lien partageable) ; le rayon lu est signalé
 * par aria-current et par un trait sous son nom (pas par la couleur seule).
 * Sur téléphone, la liste défile horizontalement et garde le rayon lu en vue.
 */
export function CatalogIndexNav({ items, label }: { items: CatalogIndexItem[]; label: string }) {
  const [active, setActive] = useState(items[0]?.id)
  const listRef = useRef<HTMLOListElement>(null)
  // Après un clic, la page défile vers le rayon choisi : on ignore les rayons traversés en chemin.
  const lock = useRef(false)

  // Hauteur réelle du menu du site (texte agrandi, menu sur deux lignes) : le sommaire se colle juste dessous.
  useEffect(() => {
    const header = document.querySelector<HTMLElement>('.site-header')
    if (!header) return
    const root = document.documentElement
    const ro = new ResizeObserver(() => root.style.setProperty('--catalog-sticky-top', `${header.offsetHeight - 1}px`))
    ro.observe(header)
    return () => {
      ro.disconnect()
      root.style.removeProperty('--catalog-sticky-top')
    }
  }, [])

  // Rayon lu : celui qui traverse la bande située vers le tiers haut de l'écran.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        if (lock.current) return
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id)
      },
      { rootMargin: '-30% 0px -60% 0px' },
    )
    for (const item of items) {
      const el = document.getElementById(item.id)
      if (el) io.observe(el)
    }
    return () => io.disconnect()
  }, [items])

  // Liste plus large que l'écran : on ramène le rayon lu au centre, sans toucher au défilement de la page.
  useEffect(() => {
    const list = listRef.current
    const link = list?.querySelector<HTMLElement>('[aria-current="true"]')
    if (!list || !link || list.scrollWidth <= list.clientWidth) return
    const a = link.getBoundingClientRect()
    const b = list.getBoundingClientRect()
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    list.scrollBy({ left: a.left + a.width / 2 - (b.left + b.width / 2), behavior: reduce ? 'auto' : 'smooth' })
  }, [active])

  if (items.length < 2) return null

  return (
    <nav aria-label={label} className={s.nav}>
      <ol ref={listRef} className={`page-container ${s.list}`}>
        {items.map((item) => {
          const on = active === item.id
          return (
            <li key={item.id} className={s.item}>
              <a
                href={`#${item.id}`}
                aria-current={on ? 'true' : undefined}
                onClick={() => {
                  lock.current = true
                  setActive(item.id)
                  const release = () => {
                    lock.current = false
                  }
                  addEventListener('scrollend', release, { once: true })
                  setTimeout(release, 1000) // navigateurs sans « scrollend »
                }}
                className={s.link}
              >
                <span className={s.name}>{item.label}</span>
                <span aria-hidden="true" className={s.count}>
                  ({item.count})
                </span>
                <span className="sr-only">({item.countLabel})</span>
                <span aria-hidden="true" className={s.bar} />
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
