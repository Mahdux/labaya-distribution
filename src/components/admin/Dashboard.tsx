import type { ServerProps, Where } from 'payload'

import type { PartnershipRequest, QuoteRequest } from '@/payload-types'

import { ACCUEIL } from '@/v2/adresses'

import { nf } from './format'
import { KeyStats } from './KeyStats'

/**
 * Tableau de bord Labaya, affiché en haut de l'accueil du back-office.
 * Il s'adapte au rôle : le commercial voit les demandes, l'éditeur le contenu, l'admin tout.
 */

const QUOTE_STATUS: Record<QuoteRequest['status'], string> = {
  new: 'Nouveau',
  in_progress: 'En cours',
  quoted: 'Devis envoyé',
  won: 'Gagné',
  lost: 'Perdu',
}

const PARTNERSHIP_STATUS: Record<PartnershipRequest['status'], string> = {
  new: 'Nouveau',
  in_progress: 'En cours',
  accepted: 'Accepté',
  declined: 'Refusé',
}

const dateFr = new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })

function greeting(date = new Date()) {
  const hour = Number(new Intl.DateTimeFormat('fr-FR', { hour: 'numeric', timeZone: 'Africa/Tunis' }).format(date))
  return hour < 18 ? 'Bonjour' : 'Bonsoir'
}

export async function Dashboard({ payload, user }: ServerProps) {
  if (!user) return null

  const roles = ((user as { roles?: string[] }).roles ?? []) as string[]
  const isAdmin = roles.includes('admin')
  const seesLeads = isAdmin || roles.includes('sales')
  const seesContent = isAdmin || roles.includes('editor')
  const admin = payload.config.routes.admin

  const monthStart = new Date()
  monthStart.setDate(1)
  monthStart.setHours(0, 0, 0, 0)

  // Le rôle est vérifié ci-dessus : seuls les chiffres autorisés pour ce rôle sont calculés.
  const count = async (collection: 'quote-requests' | 'partnership-requests' | 'contact-messages' | 'products' | 'recipes', where?: Where) =>
    (await payload.count({ collection, where, overrideAccess: true })).totalDocs

  const [leads, content] = await Promise.all([
    seesLeads
      ? Promise.all([
          count('quote-requests', { status: { equals: 'new' } }),
          count('quote-requests', { status: { in: ['in_progress', 'quoted'] } }),
          count('quote-requests', { createdAt: { greater_than_equal: monthStart.toISOString() } }),
          count('partnership-requests', { status: { equals: 'new' } }),
          payload.find({ collection: 'quote-requests', limit: 5, sort: '-createdAt', depth: 0, overrideAccess: true }),
          payload.find({ collection: 'partnership-requests', limit: 5, sort: '-createdAt', depth: 0, overrideAccess: true }),
          count('contact-messages', { status: { equals: 'new' } }),
        ])
      : null,
    seesContent
      ? Promise.all([
          count('products', { _status: { equals: 'published' } }),
          count('products', { _status: { equals: 'draft' } }),
          count('recipes', { _status: { equals: 'published' } }),
          count('recipes', { _status: { equals: 'draft' } }),
        ])
      : null,
  ])

  const firstName = ((user as { name?: string }).name ?? '').split(' ')[0]
  const listUrl = (slug: string, query = '') => `${admin}/collections/${slug}${query}`

  return (
    <section className="labaya-dash" aria-label="Tableau de bord Labaya">
      <div className="labaya-dash__hero">
        <div>
          <h2>
            {greeting()}
            {firstName ? ` ${firstName}` : ''} 👋
          </h2>
          <p>Bienvenue dans le back-office de Labaya Distribution.</p>
        </div>
        <a href={ACCUEIL} target="_blank" rel="noopener noreferrer">
          Voir le site ↗
        </a>
      </div>

      {seesLeads ? <KeyStats payload={payload} admin={admin} /> : null}

      {leads ? (
        <div>
          <h2 className="labaya-dash__section-title">Demandes reçues</h2>
          <div className="labaya-dash__kpis">
            <Kpi
              value={leads[0]}
              label="Nouveaux devis à traiter"
              href={listUrl('quote-requests', '?where[status][equals]=new')}
              alert={leads[0] > 0}
            />
            <Kpi value={leads[1]} label="Devis en cours" href={listUrl('quote-requests', '?where[status][in]=in_progress,quoted')} />
            <Kpi value={leads[2]} label="Devis reçus ce mois-ci" href={listUrl('quote-requests')} />
            <Kpi
              value={leads[3]}
              label="Nouveaux partenariats"
              href={listUrl('partnership-requests', '?where[status][equals]=new')}
              alert={leads[3] > 0}
            />
            <Kpi
              value={leads[6]}
              label="Nouveaux messages"
              href={listUrl('contact-messages', '?where[status][equals]=new')}
              alert={leads[6] > 0}
            />
          </div>
        </div>
      ) : null}

      {leads ? (
        <div className="labaya-dash__columns">
          <Panel title="Dernières demandes de devis" href={listUrl('quote-requests')}>
            {leads[4].docs.map((q) => (
              <Item
                key={q.id}
                href={listUrl('quote-requests', `/${q.id}`)}
                title={q.company}
                name={q.contactName}
                date={dateFr.format(new Date(q.createdAt))}
                status={QUOTE_STATUS[q.status]}
                isNew={q.status === 'new'}
              />
            ))}
          </Panel>
          <Panel title="Dernières demandes de partenariat" href={listUrl('partnership-requests')}>
            {leads[5].docs.map((p) => (
              <Item
                key={p.id}
                href={listUrl('partnership-requests', `/${p.id}`)}
                title={p.company}
                name={p.contactName}
                date={dateFr.format(new Date(p.createdAt))}
                status={PARTNERSHIP_STATUS[p.status]}
                isNew={p.status === 'new'}
              />
            ))}
          </Panel>
        </div>
      ) : null}

      {content ? (
        <div>
          <h2 className="labaya-dash__section-title">Contenu du site</h2>
          <div className="labaya-dash__kpis">
            <Kpi value={content[0]} label="Produits publiés" href={listUrl('products')} />
            <Kpi
              value={content[1]}
              label="Produits en brouillon"
              href={listUrl('products', '?where[_status][equals]=draft')}
              alert={content[1] > 0}
            />
            <Kpi value={content[2]} label="Recettes publiées" href={listUrl('recipes')} />
            <Kpi
              value={content[3]}
              label="Recettes en brouillon"
              href={listUrl('recipes', '?where[_status][equals]=draft')}
              alert={content[3] > 0}
            />
          </div>
        </div>
      ) : null}

      {seesContent ? (
        <div>
          <h2 className="labaya-dash__section-title">Actions rapides</h2>
          <div className="labaya-dash__actions">
            <a className="labaya-dash__action" href={listUrl('products', '/create')}>
              ＋ Ajouter un produit
            </a>
            <a className="labaya-dash__action" href={listUrl('recipes', '/create')}>
              ＋ Ajouter une recette
            </a>
            <a className="labaya-dash__action" href={listUrl('categories', '/create')}>
              ＋ Ajouter une catégorie
            </a>
            <a className="labaya-dash__action" href={`${admin}/globals/site-settings`}>
              ⚙ Coordonnées et réseaux sociaux
            </a>
          </div>
        </div>
      ) : null}
    </section>
  )
}

function Kpi({ value, label, href, alert }: { value: number; label: string; href: string; alert?: boolean }) {
  return (
    <a className={`labaya-dash__kpi${alert ? ' labaya-dash__kpi--alert' : ''}`} href={href}>
      <span className="labaya-dash__kpi-value">{nf(value)}</span>
      <span className="labaya-dash__kpi-label">{label}</span>
    </a>
  )
}

function Panel({ title, href, children }: { title: string; href: string; children: React.ReactNode[] }) {
  return (
    <div className="labaya-dash__panel">
      <div className="labaya-dash__panel-head">
        <h3>{title}</h3>
        <a href={href}>Tout voir</a>
      </div>
      {children.length === 0 ? (
        <p className="labaya-dash__empty">Aucune demande pour le moment.</p>
      ) : (
        <ul className="labaya-dash__list">
          {children.map((child, i) => (
            <li key={i}>{child}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Item({
  href,
  title,
  name,
  date,
  status,
  isNew,
}: {
  href: string
  title: string
  name: string
  date: string
  status: string
  isNew: boolean
}) {
  return (
    <a className="labaya-dash__item" href={href}>
      <span>
        {/* <bdi> : un nom en arabe ne doit pas inverser l'ordre « nom · date ». */}
        <strong>
          <bdi>{title}</bdi>
        </strong>
        <small>
          <bdi>{name}</bdi> · {date}
        </small>
      </span>
      <span className={`labaya-dash__badge${isNew ? ' labaya-dash__badge--new' : ''}`}>{status}</span>
    </a>
  )
}
