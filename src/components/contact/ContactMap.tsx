'use client'

import { useEffect, useRef, useState } from 'react'

import s from './Contact.module.css'

type Props = {
  lat: number
  lng: number
  zoom: number
  label: string
  locale: string
  texts: { region: string; zoomIn: string; zoomOut: string; windows: string; mac: string; mobile: string }
}

// Fond OpenFreeMap (données OpenStreetMap) : libre, sans clé ni quota.
const STYLE = 'https://tiles.openfreemap.org/styles/positron'

/** Le repère reste visible à côté de la carte d'adresse (grand écran) ou au-dessus (mobile). */
function pinPadding(el: HTMLElement, locale: string) {
  const w = el.clientWidth
  if (w < 960) return { top: 0, bottom: 40, left: 0, right: 0 }
  const card = Math.min(448, w * 0.42) + 32
  return locale === 'ar' ? { top: 0, bottom: 0, left: 0, right: card } : { top: 0, bottom: 0, left: card, right: 0 }
}

/**
 * Carte MapLibre chargée à la demande (uniquement sur la page Contact).
 * Molette et glisser à un doigt laissent défiler la page (gestes coopératifs).
 */
export function ContactMap({ lat, lng, zoom, label, locale, texts }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let map: import('maplibre-gl').Map | undefined
    let cancelled = false

    ;(async () => {
      const maplibre = await import('maplibre-gl')
      await import('maplibre-gl/dist/maplibre-gl.css')
      if (cancelled) return
      maplibre.setWorkerUrl('/vendor/maplibre-gl-worker.mjs')
      map = new maplibre.Map({
        container: el,
        style: STYLE,
        center: [lng, lat],
        zoom,
        attributionControl: { compact: true },
        cooperativeGestures: true,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        locale: {
          'NavigationControl.ZoomIn': texts.zoomIn,
          'NavigationControl.ZoomOut': texts.zoomOut,
          'CooperativeGesturesHandler.WindowsHelpText': texts.windows,
          'CooperativeGesturesHandler.MacHelpText': texts.mac,
          'CooperativeGesturesHandler.MobileHelpText': texts.mobile,
        },
      })
      map.touchZoomRotate.disableRotation()
      map.setPadding(pinPadding(el, locale))
      map.addControl(new maplibre.NavigationControl({ showCompass: false }), locale === 'ar' ? 'top-left' : 'top-right')

      // MapLibre positionne le marqueur avec `transform` : la forme pivotée est un enfant.
      const pin = document.createElement('div')
      pin.className = s.pin
      pin.setAttribute('role', 'img')
      pin.setAttribute('aria-label', label)
      pin.appendChild(document.createElement('span')).className = s.pinShape
      new maplibre.Marker({ element: pin, anchor: 'bottom' }).setLngLat([lng, lat]).addTo(map)

      // Fond indisponible (réseau) : on garde le fond ivoire sans bruit dans la console.
      map.on('error', () => {})
      map.once('load', () => !cancelled && setReady(true))
    })().catch(() => {
      // Hors ligne ou fond indisponible : le fond ivoire reste, l'adresse est lisible à côté.
    })

    return () => {
      cancelled = true
      map?.remove()
    }
  }, [lat, lng, zoom, label, locale, texts])

  return (
    <div
      ref={ref}
      className={s.map}
      data-ready={ready ? '' : undefined}
      role="region"
      aria-label={texts.region}
      dir="ltr"
    />
  )
}
