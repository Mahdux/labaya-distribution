import type { Media } from '@/payload-types'

type Size = 'thumbnail' | 'card' | 'petit' | 'moyen' | 'hero'

/** Une relation upload peut être un id (profondeur 0) ou le document complet. */
export const asMedia = (value: unknown): Media | null =>
  value && typeof value === 'object' && 'url' in value ? (value as Media) : null

/**
 * Payload renvoie des URLs absolues (il connaît l'URL du site). On garde le chemin relatif
 * pour que `next/image` traite l'image comme locale et l'optimise sans requête externe.
 */
const toRelative = (url: string): string => {
  try {
    const parsed = new URL(url)
    return parsed.pathname.startsWith('/api/media/') ? `${parsed.pathname}${parsed.search}` : url
  } catch {
    return url // déjà relative
  }
}

/** URL d'une taille générée, avec repli sur l'original. */
export function mediaUrl(value: unknown, size?: Size): string | null {
  const media = asMedia(value)
  if (!media) return null
  const url = (size && media.sizes?.[size]?.url) || media.url
  return url ? toRelative(url) : null
}

/** URL absolue (pour Open Graph et JSON-LD). */
export const absoluteUrl = (path: string | null | undefined): string | undefined => {
  if (!path) return undefined
  if (/^https?:\/\//.test(path)) return path
  return `${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'}${path}`
}
