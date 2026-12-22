import type { CollectionConfig } from 'payload'

import { isAdminOrEditor } from '../access'
import { slugField } from '../fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidateSite'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Catégorie', plural: 'Catégories' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'type'],
    group: 'Catalogue',
    description: 'Une catégorie par famille suffit. Les textes et photos des familles se modifient dans Pages du site › Nos produits.',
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
      options: [
        { label: 'Légumes surgelés', value: 'legumes' },
        { label: 'Fruits surgelés', value: 'fruits' },
        { label: 'Frites surgelées', value: 'frites' },
        { label: 'Mélanges et autres (affichés avec les légumes)', value: 'autres' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Le rayon de la page Nos produits où ces produits s’affichent.',
      },
    },
    { name: 'description', type: 'textarea', label: 'Description', localized: true, admin: { hidden: true } },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Image', admin: { hidden: true } },
    {
      name: 'order',
      type: 'number',
      label: "Ordre d'affichage",
      defaultValue: 100,
      admin: { hidden: true },
    },
  ],
}
