import type { ServerProps } from 'payload'

import type { IconName } from './icons'
import { LabayaNavClient } from './LabayaNavClient'

/**
 * Menu latéral du back-office Labaya (remplace le menu Payload par défaut).
 * Chaque lien n'apparaît que si le rôle de l'utilisateur donne accès à la page.
 */

export type NavItem = { label: string; href: string; icon: IconName; badge?: number; exact?: boolean }
export type NavSection = { title: string; items: NavItem[] }

const ROLE_LABELS: Record<string, string> = {
  admin: 'Administrateur',
  editor: 'Éditeur média',
  sales: 'Commercial',
}

export async function LabayaNav({ payload, user, permissions }: ServerProps) {
  if (!user) return null

  const admin = payload.config.routes.admin
  const canRead = (slug: string) =>
    Boolean((permissions?.collections as Record<string, { read?: boolean }> | undefined)?.[slug]?.read)
  const canReadGlobal = (slug: string) =>
    Boolean((permissions?.globals as Record<string, { read?: boolean }> | undefined)?.[slug]?.read)

  const roles = ((user as { roles?: string[] }).roles ?? []) as string[]
  const isAdmin = roles.includes('admin')
  const seesLeads = isAdmin || roles.includes('sales')
  const seesContent = isAdmin || roles.includes('editor')

  // Pastilles : nombre de demandes « Nouveau » à traiter.
  const countNew = async (collection: 'quote-requests' | 'partnership-requests') =>
    canRead(collection)
      ? (await payload.count({ collection, where: { status: { equals: 'new' } }, overrideAccess: true })).totalDocs
      : 0
  const [newQuotes, newPartnerships] = await Promise.all([
    countNew('quote-requests'),
    countNew('partnership-requests'),
  ])

  // Rôle + permission : les produits sont lisibles par tous (site public), il faut donc aussi le rôle.
  const col = (slug: string, label: string, icon: IconName, badge?: number, show = true): NavItem[] =>
    show && canRead(slug) ? [{ label, href: `${admin}/collections/${slug}`, icon, badge }] : []

  const main: NavItem[] = [{ label: 'Tableau de bord', href: admin || '/', icon: 'dashboard', exact: true }]
  if (seesLeads) main.push({ label: 'Statistiques', href: `${admin}/statistiques`, icon: 'stats' })

  const sections: NavSection[] = [
    { title: 'Principal', items: main },
    {
      title: 'Catalogue',
      items: [...col('products', 'Produits', 'products', undefined, seesContent), ...col('categories', 'Catégories', 'categories', undefined, seesContent), ...col('brands', 'Marques', 'brands', undefined, seesContent)],
    },
    {
      title: 'Contenu',
      items: [
        ...(seesContent && canReadGlobal('home-page')
          ? [{ label: "Page d'accueil", href: `${admin}/globals/home-page`, icon: 'site' as IconName }]
          : []),
        ...col('recipes', 'Recettes', 'recipes', undefined, seesContent),
        ...col('media', 'Médias', 'media', undefined, seesContent),
      ],
    },
    {
      title: 'Espace pro',
      items: [
        ...col('quote-requests', 'Demandes de devis', 'quotes', newQuotes, seesLeads),
        ...col('partnership-requests', 'Partenariats', 'partnerships', newPartnerships, seesLeads),
      ],
    },
  ].filter((s) => s.items.length > 0)

  const account: NavItem[] = col('users', 'Utilisateurs', 'users', undefined, isAdmin)
  if (seesContent && canReadGlobal('site-settings'))
    account.push({ label: 'Réglages du site', href: `${admin}/globals/site-settings`, icon: 'settings' })

  const name = (user as { name?: string }).name || (user as { email?: string }).email || ''
  const roleLabel = roles.map((r) => ROLE_LABELS[r] ?? r).join(', ')

  return (
    <LabayaNavClient
      sections={sections}
      account={account}
      user={{ name, role: roleLabel }}
      accountHref={`${admin}/account`}
      logoutHref={`${admin}/logout`}
    />
  )
}
