'use client'

import Script from 'next/script'
import { useRef } from 'react'

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

type Api = {
  render: (el: HTMLElement, options: { sitekey: string; language: string; theme: 'light'; size: 'normal' | 'compact' }) => void
  reset: (el?: HTMLElement) => void
}
const api = () => (window as unknown as { turnstile?: Api }).turnstile

/**
 * Widget Cloudflare Turnstile (anti-robot, sans puzzle pour l'utilisateur).
 * Il ajoute au formulaire un champ caché `cf-turnstile-response`, lu au moment de l'envoi.
 * Sans clé (développement), rien n'est affiché.
 *
 * Affichage explicite : un formulaire remonté (« Faire une autre demande », changement d'onglet)
 * retrouve son widget, ce que l'affichage automatique du script ne fait qu'une fois.
 */
export function Turnstile({ locale }: { locale: string }) {
  const ref = useRef<HTMLDivElement>(null)
  if (!SITE_KEY) return null
  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => {
          const el = ref.current
          if (el && !el.hasChildNodes()) 
            api()?.render(el, {
              sitekey: SITE_KEY,
              language: locale,
              theme: 'light',
              // Le format normal demande 300 px.
              size: el.clientWidth < 300 ? 'compact' : 'normal',
            })
        }}
      />
      <div ref={ref} className="cf-turnstile" />
    </>
  )
}

/** Lit le jeton Turnstile dans le formulaire. */
export function readTurnstileToken(form: HTMLFormElement | null): string | undefined {
  if (!form) return undefined
  const token = new FormData(form).get('cf-turnstile-response')
  return typeof token === 'string' && token ? token : undefined
}

/** Réinitialise le widget du formulaire pour un éventuel nouvel envoi. */
export function resetTurnstile(form?: HTMLFormElement | null) {
  const el = form?.querySelector<HTMLElement>('.cf-turnstile')
  if (el || !form) api()?.reset(el ?? undefined)
}
