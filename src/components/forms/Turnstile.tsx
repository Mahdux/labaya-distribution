'use client'

import Script from 'next/script'

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

/**
 * Widget Cloudflare Turnstile (anti-robot, sans puzzle pour l'utilisateur).
 * Il ajoute au formulaire un champ caché `cf-turnstile-response`, lu au moment de l'envoi.
 * Sans clé (développement), rien n'est affiché.
 */
export function Turnstile({ locale }: { locale: string }) {
  if (!SITE_KEY) return null
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" async defer />
      <div className="cf-turnstile" data-sitekey={SITE_KEY} data-language={locale} data-theme="light" />
    </>
  )
}

/** Lit le jeton Turnstile dans le formulaire, puis réinitialise le widget pour un éventuel nouvel envoi. */
export function readTurnstileToken(form: HTMLFormElement | null): string | undefined {
  if (!form) return undefined
  const token = new FormData(form).get('cf-turnstile-response')
  return typeof token === 'string' && token ? token : undefined
}

export function resetTurnstile() {
  ;(window as unknown as { turnstile?: { reset: () => void } }).turnstile?.reset()
}
