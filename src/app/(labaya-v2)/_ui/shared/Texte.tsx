import { Fragment, type ReactNode } from 'react'
import { lienSite } from '@/v2/adresses'

/*
 * Textes saisis dans le back-office, avec quatre écritures simples :
 * *italique* (titres), **gras**, [texte](/page) et le retour à la ligne.
 * Le texte passe toujours par React : aucun HTML saisi n'est interprété.
 */
const MARQUES = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g

const LIEN_SUR = /^(https?:\/\/|\/(?!\/)|#|mailto:|tel:)/i

function Lien({ href, page, children }: { href: string; page?: string; children: string }) {
  if (!LIEN_SUR.test(href)) return children
  // Lien vers le formulaire de la page affichée : on y descend sans recharger (voir DemandeForm).
  if (page && href.startsWith(`${page}?demande=`)) {
    const [recherche, ancre] = href.slice(page.length + 1).split('#')
    const demande = new URLSearchParams(recherche).get('demande') ?? undefined
    return (
      <a href={`#${ancre ?? 'formulaire'}`} data-demande={demande}>
        {children}
      </a>
    )
  }
  return (
    <a href={lienSite(href)} {...(/^http/i.test(href) ? { target: '_blank', rel: 'noopener' } : {})}>
      {children}
    </a>
  )
}

function morceaux(texte: string, page?: string): ReactNode[] {
  const out: ReactNode[] = []
  let fin = 0
  for (const m of texte.matchAll(MARQUES)) {
    if (m.index > fin) out.push(texte.slice(fin, m.index))
    const [tout, gras, italique, lien, href] = m
    if (gras) out.push(<strong key={m.index}>{gras}</strong>)
    else if (italique) out.push(<em key={m.index}>{italique}</em>)
    else
      out.push(
        <Lien key={m.index} href={href} page={page}>
          {lien}
        </Lien>,
      )
    fin = m.index + tout.length
  }
  if (fin < texte.length) out.push(texte.slice(fin))
  return out
}

const enLignes = (t: string) => t.split('\n').map((l) => l.trim()).filter(Boolean)

/** Titre : « Nos *points forts* ». `blocs` : chaque ligne saisie reste entière à l'écran. */
export function Titre({ texte, blocs = false }: { texte: string; blocs?: boolean }) {
  return enLignes(texte).map((ligne, i) =>
    blocs ? (
      <Fragment key={i}>
        {i > 0 && ' '}
        <span className="h1-line">{morceaux(ligne)}</span>
      </Fragment>
    ) : (
      <Fragment key={i}>
        {i > 0 && <br />}
        {morceaux(ligne)}
      </Fragment>
    ),
  )
}

/** Texte sur une ligne ou un paragraphe, avec liens et gras. `page` : page où il est affiché. */
export const Riche = ({ texte, page }: { texte: string; page?: '/contact' }) => <>{morceaux(texte, page)}</>

/** Plusieurs paragraphes, séparés par une ligne vide. */
export const Paragraphes = ({ texte }: { texte: string }) =>
  texte
    .split(/\n\s*\n/)
    .filter((p) => p.trim())
    .map((p, i) => <p key={i}>{morceaux(p.trim())}</p>)

/** Le même texte, sans les écritures : pour Google, les PDF et les libellés. */
export const sansMarques = (texte: string) =>
  texte
    .replace(MARQUES, (_, gras, italique, lien) => gras ?? italique ?? lien)
    .replace(/\s+/g, ' ')
    .trim()
