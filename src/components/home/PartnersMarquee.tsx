import s from './PartnersMarquee.module.css'

export type Partner = { id: string; name: string; src: string; url?: string | null }

/**
 * Bande de logos qui défile lentement et en continu. La liste est doublée pour boucler sans saut ;
 * la copie est masquée aux lecteurs d'écran. Survol ou focus : pause. Mouvement réduit : grille fixe.
 */
export function PartnersMarquee({ partners, label }: { partners: Partner[]; label: string }) {
  // Assez de logos pour remplir largement la bande, même avec deux partenaires seulement.
  const reps = Math.max(1, Math.ceil(8 / partners.length))
  const row = Array.from({ length: reps }, () => partners).flat()

  const item = (p: Partner, key: string, hidden: boolean) => {
    // eslint-disable-next-line @next/next/no-img-element -- logos légers, déjà optimisés
    const img = <img src={p.src} alt={hidden ? '' : p.name} className={s.logo} loading="lazy" decoding="async" />
    return (
      <li key={key} className={s.item} aria-hidden={hidden || undefined}>
        {p.url && !hidden ? (
          <a href={p.url} className={s.link} target="_blank" rel="noopener noreferrer">
            {img}
          </a>
        ) : (
          img
        )}
      </li>
    )
  }

  return (
    <div className={s.viewport} role="region" aria-label={label}>
      <ul role="list" className={s.track} style={{ '--count': row.length } as React.CSSProperties}>
        {row.map((p, i) => item(p, `a${i}`, i >= partners.length))}
        {row.map((p, i) => item(p, `b${i}`, true))}
      </ul>
    </div>
  )
}
