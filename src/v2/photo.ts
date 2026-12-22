import { asMedia, mediaUrl } from '../lib/media'
import type { Photo } from './champs'

/**
 * Photo choisie dans le back-office. Une photo d'origine du site garde ses fichiers déjà optimisés
 * (champ masqué `origine`) ; une photo envoyée par l'équipe utilise les tailles créées par Payload.
 */
export function photoDeMedia(valeur: unknown): Photo | null {
  const m = asMedia(valeur)
  const src = m && mediaUrl(m, 'hero')
  if (!m || !src) return null
  const alt = m.alt ?? ''
  if (m.origine && typeof m.origine === 'object' && 'src' in m.origine) return { ...(m.origine as Photo), alt }

  const width = m.width ?? 1200
  const height = m.height ?? 1200
  const tailles = (['petit', 'moyen', 'hero'] as const).flatMap((t) => {
    const s = m.sizes?.[t]
    const url = s?.url && mediaUrl(m, t)
    return url && s.width && s.height ? [{ url, width: s.width, height: s.height }] : []
  })
  const srcSet = tailles.map((t) => `${t.url} ${t.width}w`)
  if (!tailles.some((t) => t.url === src)) srcSet.push(`${src} ${width}w`)
  const grande = tailles.find((t) => t.url === src)
  const petite = tailles[0]
  return {
    src,
    srcSet: srcSet.length > 1 ? srcSet.join(', ') : undefined,
    width: grande?.width ?? width,
    height: grande?.height ?? height,
    alt,
    mini: petite ? { src: petite.url, width: petite.width, height: petite.height } : undefined,
  }
}
