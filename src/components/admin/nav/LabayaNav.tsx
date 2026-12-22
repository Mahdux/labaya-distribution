import type { ServerProps } from 'payload'

import { pages } from '@/v2/pages'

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

const PAGE_ICONS: Record<keyof typeof pages, IconName> = {
  accueil: 'dashboard',
  societe: 'company',
  produits: 'categories',
  ficheProduit: 'products',
  recettes: 'recipes',
  professionnels: 'partnerships',
  particuliers: 'users',
  contact: 'messages',
  introuvable: 'notfound',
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
  const countNew = async (collection: 'quote-requests' | 'partnership-requests' | 'contact-messages') =>
    canRead(collection)
      ? (await payload.count({ collection, where: { status: { equals: 'new' } }, overrideAccess: true })).totalDocs
      : 0
  const [newQuotes, newPartnerships, newMessages] = await Promise.all([
    countNew('quote-requests'),
    countNew('partnership-requests'),
    countNew('contact-messages'),
  ])

  // Rôle + permission : les produits sont lisibles par tous (site public), il faut donc aussi le rôle.
  const col = (slug: string, label: string, icon: IconName, badge?: number, show = true): NavItem[] =>
    show && canRead(slug) ? [{ label, href: `${admin}/collections/${slug}`, icon, badge }] : []

  const main: NavItem[] = [{ label: 'Tableau de bord', href: admin || '/', icon: 'dashboard', exact: true }]
  if (seesLeads) main.push({ label: 'Statistiques', href: `${admin}/statistiques`, icon: 'stats' })

  const sections: NavSection[] = [
    { title: 'Principal', items: main },
    {
      title: 'Demandes reçues',
      items: [
        ...col('quote-requests', 'Demandes de devis', 'quotes', newQuotes, seesLeads),
        ...col('partnership-requests', 'Partenariats', 'partnerships', newPartnerships, seesLeads),
        ...col('contact-messages', 'Messages de contact', 'messages', newMessages, seesLeads),
        ...col('newsletter-subscribers', 'Newsletter', 'newsletter', undefined, seesLeads),
      ],
    },
    {
      title: 'Catalogue',
      items: [...col('products', 'Produits', 'products', undefined, seesContent), ...col('categories', 'Catégories', 'categories', undefined, seesContent), ...col('brands', 'Marques', 'brands', undefined, seesContent)],
    },
    {
      // Sans la précision entre parenthèses : le menu est étroit.
      title: 'Pages du site',
      items: Object.entries(pages).flatMap(([cle, { slug, label }]) =>
        seesContent && canReadGlobal(slug)
          ? [{ label: label.replace(/ \(.*\)$/, ''), href: `${admin}/globals/${slug}`, icon: PAGE_ICONS[cle as keyof typeof pages] }]
          : [],
      ),
    },
    {
      title: 'Contenu',
      items: [
        ...col('recipes', 'Recettes', 'recipes', undefined, seesContent),
        ...col('stores', 'Points de vente', 'stores', undefined, seesContent),
        ...col('regions', 'Régions', 'regions', undefined, seesContent),
        ...col('media', 'Médias', 'media', undefined, seesContent),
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
