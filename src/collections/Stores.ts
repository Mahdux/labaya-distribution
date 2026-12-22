import type { CollectionConfig } from 'payload'

import { isAdminOrEditor } from '../access'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidateSite'

/** Points de vente affichés dans « Où trouver nos produits ? » (page Particuliers). */
export const Stores: CollectionConfig = {
  slug: 'stores',
  labels: { singular: 'Point de vente', plural: 'Points de vente' },
  admin: {
    useAsTitle: 'nom',
    defaultColumns: ['nom', 'ville', 'region', 'visible', 'updatedAt'],
    group: 'Contenu',
    listSearchableFields: ['nom', 'ville', 'quartier'],
    description: 'Les magasins de la page Particuliers. Le bouton « Itinéraire » est créé à partir du nom, de l’adresse et de la ville.',
  },
  defaultSort: 'ordre',
  access: { read: () => true, create: isAdminOrEditor, update: isAdminOrEditor, delete: isAdminOrEditor },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'nom', type: 'text', label: 'Nom du magasin', localized: true, required: true, maxLength: 80, admin: { description: 'Ex. : Carrefour Market La Marsa' } },
    {
      type: 'row',
      fields: [
        { name: 'ville', type: 'text', label: 'Ville', localized: true, required: true, maxLength: 60 },
        { name: 'quartier', type: 'text', label: 'Quartier', localized: true, maxLength: 60 },
      ],
    },
    { name: 'adresse', type: 'text', label: 'Adresse', localized: true, maxLength: 160 },
    {
      name: 'produits',
      type: 'select',
      label: 'Produits disponibles',
      hasMany: true,
      options: [
        { label: 'Légumes', value: 'legumes' },
        { label: 'Fruits', value: 'fruits' },
        { label: 'Frites', value: 'frites' },
      ],
    },
    { name: 'region', type: 'relationship', relationTo: 'regions', label: 'Région', required: true, index: true, admin: { position: 'sidebar' } },
    { name: 'visible', type: 'checkbox', label: 'Afficher sur le site', defaultValue: true, admin: { position: 'sidebar' } },
    { name: 'ordre', type: 'number', label: 'Ordre d’affichage', defaultValue: 100, admin: { position: 'sidebar', description: 'Le plus petit en premier.' } },
  ],
}
