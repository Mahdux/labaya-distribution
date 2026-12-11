import type { CollectionConfig } from 'payload'

import { isAdminOrEditor } from '../access'
import { slugField } from '../fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidateSite'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Catégorie', plural: 'Catégories' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'type', 'order'],
    group: 'Catalogue',
  },
  defaultSort: 'order',
  access: {
    read: () => true,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: {
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nom', localized: true, required: true, maxLength: 120 },
    slugField('name'),
    {
      name: 'type',
      type: 'select',
      label: 'Famille',
      required: true,
      defaultValue: 'fruits',
      // L'ordre de cette liste est celui des rayons sur la page Nos produits.
      options: [
        { label: 'Légumes surgelés', value: 'legumes' },
        { label: 'Fruits surgelés', value: 'fruits' },
        { label: 'Frites surgelées', value: 'frites' },
        { label: 'Mélanges et autres', value: 'autres' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Range la catégorie dans son rayon : Légumes, Fruits, Frites, puis Mélanges.',
      },
    },
    { name: 'description', type: 'textarea', label: 'Description', localized: true },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Image' },
    {
      name: 'order',
      type: 'number',
      label: "Ordre d'affichage",
      defaultValue: 100,
      admin: { position: 'sidebar', description: 'Ordre à l’intérieur d’un même rayon (le plus petit en premier).' },
    },
  ],
}
