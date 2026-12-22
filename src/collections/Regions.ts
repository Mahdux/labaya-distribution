import type { CollectionConfig } from 'payload'

import { isAdminOrEditor } from '../access'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidateSite'

/** Régions de la recherche de magasins (page Particuliers). */
export const Regions: CollectionConfig = {
  slug: 'regions',
  labels: { singular: 'Région', plural: 'Régions' },
  admin: {
    useAsTitle: 'nom',
    defaultColumns: ['nom', 'ordre', 'updatedAt'],
    group: 'Contenu',
    description: 'Les boutons de la recherche de magasins. Chaque point de vente appartient à une région.',
  },
  defaultSort: 'ordre',
  access: { read: () => true, create: isAdminOrEditor, update: isAdminOrEditor, delete: isAdminOrEditor },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'nom', type: 'text', label: 'Nom de la région', localized: true, required: true, maxLength: 60 },
    {
      name: 'villesProches',
      type: 'textarea',
      label: 'Villes sans magasin, à diriger vers cette région',
      localized: true,
      admin: {
        description: 'Une ville par ligne. Un visiteur qui cherche « Bizerte » se voit proposer la région la plus proche.',
      },
    },
    { name: 'ordre', type: 'number', label: 'Ordre d’affichage', defaultValue: 100, admin: { position: 'sidebar', description: 'Le plus petit en premier.' } },
  ],
}
