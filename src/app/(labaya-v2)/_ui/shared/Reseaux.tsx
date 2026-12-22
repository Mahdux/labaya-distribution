import type { Reglages } from '@/v2/catalogue'
import { remplacer } from '@/v2/langue'

const ICONES = {
  facebook: (
    <path d="M14 22V13h3.1l.48-3.6H14V7.1c0-1.1.3-1.8 1.82-1.8h1.95V2.12A24 24 0 0 0 14.94 2c-3.05 0-5.12 1.86-5.12 5.25V9.4H6.5V13h3.32v9Z" />
  ),
  instagram: (
    <>
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2.8" y="2.8" width="18.4" height="18.4" rx="5.4" />
        <circle cx="12" cy="12" r="4.35" />
      </g>
      <circle cx="17.65" cy="6.4" r="1.25" />
    </>
  ),
  tiktok: (
    <path d="M13 2h3.5A5.55 5.55 0 0 0 22 7.5V11a9 9 0 0 1-5.5-1.86v6.25a6.65 6.65 0 1 1-7.7-6.56v3.63a3.12 3.12 0 1 0 4.2 2.93Z" />
  ),
}
const RESEAUX = [
  { id: 'facebook', nom: 'Facebook' },
  { id: 'instagram', nom: 'Instagram' },
  { id: 'tiktok', nom: 'TikTok' },
] as const

/** Icônes Facebook, Instagram et TikTok. Sans adresse dans « Réglages du site », l'icône ne s'ouvre pas.
 * `libelle` : « LaBaya sur {reseau} ». */
export const Reseaux = ({ reglages, libelle = '{reseau}' }: { reglages: Reglages; libelle?: string }) =>
  RESEAUX.map(({ id, nom }) => {
    const href = reglages[id]
    return (
      <a
        key={id}
        aria-label={remplacer(libelle, { reseau: nom })}
        {...(href ? { href, target: '_blank', rel: 'noopener' } : { role: 'link', 'aria-disabled': true })}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {ICONES[id]}
        </svg>
      </a>
    )
  })
