import type { Payload } from 'payload'

import { nf, plural } from './format'

/**
 * « Chiffres clés » du tableau de bord : tendances sur 30 jours et points d'action.
 * Le détail complet est sur la page Statistiques.
 */

const DAY = 24 * 60 * 60 * 1000
const WEEKS = 12

export async function KeyStats({ payload, admin }: { payload: Payload; admin: string }) {
  // Composant serveur rendu à chaque visite : lire l'heure ici est voulu.
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now()
  const d30 = new Date(now - 30 * DAY).toISOString()
  const d60 = new Date(now - 60 * DAY).toISOString()
  const h48 = new Date(now - 2 * DAY).toISOString()
  const weeksStart = new Date(now - WEEKS * 7 * DAY)
  const yearStart = new Date(now - 365 * DAY).toISOString()

  const count = async (collection: 'quote-requests' | 'partnership-requests', where: object) =>
    (await payload.count({ collection, where: where as never, overrideAccess: true })).totalDocs

  const [quotes30, quotesPrev, partners30, partnersPrev, waiting, won, lost, recent] = await Promise.all([
    count('quote-requests', { createdAt: { greater_than_equal: d30 } }),
    count('quote-requests', { createdAt: { greater_than_equal: d60, less_than: d30 } }),
    count('partnership-requests', { createdAt: { greater_than_equal: d30 } }),
    count('partnership-requests', { createdAt: { greater_than_equal: d60, less_than: d30 } }),
    count('quote-requests', { and: [{ status: { equals: 'new' } }, { createdAt: { less_than: h48 } }] }),
    count('quote-requests', { and: [{ status: { equals: 'won' } }, { createdAt: { greater_than_equal: yearStart } }] }),
    count('quote-requests', { and: [{ status: { equals: 'lost' } }, { createdAt: { greater_than_equal: yearStart } }] }),
    payload.find({
      collection: 'quote-requests',
      where: { createdAt: { greater_than_equal: weeksStart.toISOString() } },
      pagination: false,
      depth: 0,
      overrideAccess: true,
      select: { createdAt: true },
    }),
  ])

  // Devis par semaine (12 semaines) pour la mini-courbe.
  const perWeek = Array.from({ length: WEEKS }, () => 0)
  for (const d of recent.docs) {
    const i = Math.floor((new Date(d.createdAt).getTime() - weeksStart.getTime()) / (7 * DAY))
    if (i >= 0 && i < WEEKS) perWeek[i] += 1
  }

  const closed = won + lost
  const list = (slug: string, query = '') => `${admin}/collections/${slug}${query}`
  const waitingUrl = list(
    'quote-requests',
    `?where[and][0][status][equals]=new&where[and][1][createdAt][less_than]=${encodeURIComponent(h48)}`,
  )

  return (
    <div>
      <div className="labaya-dash__section-head">
        <h2 className="labaya-dash__section-title">Chiffres clés · 30 derniers jours</h2>
        <a href={`${admin}/statistiques`}>Toutes les statistiques →</a>
      </div>
      <div className="labaya-dash__kpis labaya-dash__kpis--key">
        <a className="labaya-dash__kpi labaya-key" href={list('quote-requests')}>
          <span className="labaya-dash__kpi-value">{nf(quotes30)}</span>
          <span className="labaya-dash__kpi-label">Demandes de devis</span>
          <Trend now={quotes30} before={quotesPrev} />
          <Spark weeks={perWeek} />
        </a>
        <a className="labaya-dash__kpi labaya-key" href={list('partnership-requests')}>
          <span className="labaya-dash__kpi-value">{nf(partners30)}</span>
          <span className="labaya-dash__kpi-label">Demandes de partenariat</span>
          <Trend now={partners30} before={partnersPrev} />
        </a>
        <a className="labaya-dash__kpi labaya-key" href={`${admin}/statistiques`}>
          <span className="labaya-dash__kpi-value">{closed ? `${Math.round((won / closed) * 100)} %` : '—'}</span>
          <span className="labaya-dash__kpi-label">Taux de devis gagnés</span>
          <span className="labaya-key__note">
            {closed ? `${plural(won, 'devis gagné', 'devis gagnés')} sur ${nf(closed)} conclus, sur 12 mois` : 'Aucun devis conclu pour le moment'}
          </span>
        </a>
        <a
          className={`labaya-dash__kpi labaya-key${waiting > 0 ? ' labaya-dash__kpi--alert' : ''}`}
          href={waitingUrl}
        >
          <span className="labaya-dash__kpi-value">{nf(waiting)}</span>
          <span className="labaya-dash__kpi-label">Devis sans réponse depuis plus de 48 h</span>
          <span className="labaya-key__note">
            {waiting > 0 ? 'À traiter en priorité' : 'Tout est à jour, bravo'}
          </span>
        </a>
        <div className="labaya-dash__kpi labaya-key labaya-key--soon">
          <span className="labaya-dash__kpi-value">—</span>
          <span className="labaya-dash__kpi-label">Visiteurs du site</span>
          <span className="labaya-key__note">Disponible à la mise en ligne du site</span>
        </div>
      </div>
    </div>
  )
}

/** Évolution par rapport aux 30 jours précédents (flèche + texte, jamais la couleur seule). */
function Trend({ now, before }: { now: number; before: number }) {
  let text: string
  let arrow = ''
  if (before === 0) text = now > 0 ? 'Aucune sur les 30 jours précédents' : 'Aucune sur les 60 derniers jours'
  else {
    const pct = Math.round(((now - before) / before) * 100)
    arrow = pct > 0 ? '▲' : pct < 0 ? '▼' : '='
    text = `${pct > 0 ? '+' : ''}${pct} % par rapport aux 30 jours précédents`
  }
  return (
    <span className="labaya-key__note">
      {arrow ? (
        <span className="labaya-key__arrow" aria-hidden="true">
          {arrow}{' '}
        </span>
      ) : null}
      {text}
    </span>
  )
}

/** Mini-courbe : devis par semaine sur 12 semaines. */
function Spark({ weeks }: { weeks: number[] }) {
  const max = Math.max(1, ...weeks)
  return (
    <span className="labaya-key__spark" role="img" aria-label={`Devis par semaine sur 12 semaines : ${weeks.map(nf).join(', ')}`}>
      {weeks.map((w, i) => (
        <span key={i} style={{ height: `${Math.max(8, (w / max) * 100)}%` }} className={w === 0 ? 'is-zero' : undefined} />
      ))}
    </span>
  )
}
