import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter, SetStepNav } from '@payloadcms/ui'

import { nf, plural } from '../format'
import { Bars, ColumnChart, Tile, type Row } from './parts'
import { VisitsSection } from './VisitsSection'

/**
 * Page « Statistiques » du back-office (/admin/statistiques) : activité de l'espace pro.
 * Réservée à l'administrateur et au commercial.
 * Les visites du site public viendront d'Umami une fois le site en ligne.
 */

const ACTIVITY: Record<string, string> = {
  foodservice: 'Restauration / traiteur',
  retail: 'Grande distribution',
  wholesale: 'Grossiste / distributeur',
  industry: 'Industrie agroalimentaire',
  other: 'Autre',
}

const QUOTE_STATUS: [string, string][] = [
  ['new', 'Nouveau'],
  ['in_progress', 'En cours'],
  ['quoted', 'Devis envoyé'],
  ['won', 'Gagné'],
  ['lost', 'Perdu'],
]

const PARTNERSHIP_TYPE: Record<string, string> = {
  distribution: 'Distribution / revente',
  supplier: 'Fournisseur / producteur',
  export: 'Export / import',
  other: 'Autre',
}

const monthLabel = new Intl.DateTimeFormat('fr-FR', { month: 'short' })
const monthLong = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' })


export async function StatsView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult
  const { payload, user } = req
  const roles = ((user as { roles?: string[] } | null)?.roles ?? []) as string[]
  const allowed = roles.includes('admin') || roles.includes('sales')

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={payload}
      permissions={permissions}
      searchParams={searchParams}
      user={user || undefined}
      visibleEntities={visibleEntities}
      viewType="statistiques"
    >
      <SetStepNav nav={[{ label: 'Statistiques' }]} />
      <Gutter>
        <div className="labaya-stats">
          <header className="labaya-stats__header">
            <h1>Statistiques</h1>
            <p>Visites du site et activité de l&apos;espace pro.</p>
          </header>
          {allowed ? (
            <>
              <VisitsSection />
              <h2 className="labaya-stats__section">Espace pro · 12 derniers mois</h2>
              <StatsContent payload={payload} />
            </>
          ) : <p>Cette page est réservée à l&apos;administrateur et au commercial.</p>}
        </div>
      </Gutter>
    </DefaultTemplate>
  )
}

async function StatsContent({ payload }: { payload: AdminViewServerProps['initPageResult']['req']['payload'] }) {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth() - 11, 1)
  const since = { createdAt: { greater_than_equal: start.toISOString() } }

  const [quotes, partnerships] = await Promise.all([
    payload.find({
      collection: 'quote-requests',
      where: since,
      pagination: false,
      depth: 0,
      overrideAccess: true,
      select: { createdAt: true, status: true, activityType: true, locale: true, items: true },
    }),
    payload.find({
      collection: 'partnership-requests',
      where: since,
      pagination: false,
      depth: 0,
      overrideAccess: true,
      select: { createdAt: true, partnershipType: true, locale: true },
    }),
  ])
  const q = quotes.docs
  const p = partnerships.docs

  // Devis par mois (12 mois, mois vides compris).
  const months = Array.from({ length: 12 }, (_, i) => new Date(start.getFullYear(), start.getMonth() + i, 1))
  const perMonth = months.map((m) => ({
    label: capitalize(monthLabel.format(m).replace('.', '')),
    long: monthLong.format(m),
    quotes: q.filter((d) => sameMonth(new Date(d.createdAt), m)).length,
    partnerships: p.filter((d) => sameMonth(new Date(d.createdAt), m)).length,
  }))

  const tally = (values: (string | null | undefined)[], labels: Record<string, string>): Row[] =>
    Object.entries(labels)
      .map(([key, label]) => ({ label, value: values.filter((v) => v === key).length }))
      .filter((r) => r.value > 0)
      .sort((a, b) => b.value - a.value)

  const byStatus: Row[] = QUOTE_STATUS.map(([key, label]) => ({ label, value: q.filter((d) => d.status === key).length }))
  const byActivity = tally(
    q.map((d) => d.activityType),
    ACTIVITY,
  )
  const byPartnership = tally(
    p.map((d) => d.partnershipType),
    PARTNERSHIP_TYPE,
  )

  // Produits les plus demandés (nom saisi, regroupé sans tenir compte de la casse).
  const products = new Map<string, Row>()
  for (const d of q)
    for (const item of d.items ?? []) {
      const name = item.productName?.trim()
      if (!name) continue
      const key = name.toLocaleLowerCase('fr')
      const row = products.get(key) ?? { label: name, value: 0 }
      row.value += 1
      products.set(key, row)
    }
  const topProducts = [...products.values()].sort((a, b) => b.value - a.value).slice(0, 8)

  const won = q.filter((d) => d.status === 'won').length
  const lost = q.filter((d) => d.status === 'lost').length
  const closed = won + lost
  const arabic = q.filter((d) => d.locale === 'ar').length + p.filter((d) => d.locale === 'ar').length
  const total = q.length + p.length
  const thisMonth = perMonth[11]
  const lastMonth = perMonth[10]

  return (
    <>
      <div className="labaya-stats__tiles">
        <Tile value={nf(q.length)} label="Demandes de devis" note={`${nf(thisMonth.quotes)} ce mois-ci, ${nf(lastMonth.quotes)} le mois dernier`} />
        <Tile value={nf(p.length)} label="Demandes de partenariat" note={`${nf(thisMonth.partnerships)} ce mois-ci`} />
        <Tile
          value={closed ? `${Math.round((won / closed) * 100)} %` : '—'}
          label="Taux de devis gagnés"
          note={closed ? `${plural(won, 'devis gagné', 'devis gagnés')} sur ${nf(closed)} conclus` : 'Aucun devis conclu pour le moment'}
        />
        <Tile
          value={total ? `${Math.round((arabic / total) * 100)} %` : '—'}
          label="Demandes envoyées en arabe"
          note={`${nf(arabic)} sur ${nf(total)}`}
        />
      </div>

      <section className="labaya-stats__card labaya-stats__card--wide">
        <h2>Demandes de devis par mois</h2>
        <ColumnChart
          data={perMonth.map((m) => ({ label: m.label, long: m.long, value: m.quotes }))}
          ariaLabel="Demandes de devis par mois sur 12 mois"
          unit="devis"
        />
      </section>

      <div className="labaya-stats__grid">
        <section className="labaya-stats__card">
          <h2>Suivi des devis</h2>
          <Bars rows={byStatus} empty="Aucun devis." />
        </section>
        <section className="labaya-stats__card">
          <h2>Type de clients</h2>
          <Bars rows={byActivity} empty="Type d'activité non renseigné." />
        </section>
        <section className="labaya-stats__card">
          <h2>Produits les plus demandés</h2>
          <Bars rows={topProducts} empty="Aucun produit demandé." />
        </section>
        <section className="labaya-stats__card">
          <h2>Partenariats par type</h2>
          <Bars rows={byPartnership} empty="Aucune demande de partenariat." />
        </section>
      </div>

    </>
  )
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

function sameMonth(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
}
