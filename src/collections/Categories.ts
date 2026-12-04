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
      options: [
        { label: 'Fruits surgelés', value: 'fruits' },
        { label: 'Légumes surgelés', value: 'legumes' },
        { label: 'Mélanges et autres', value: 'autres' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'description', type: 'textarea', label: 'Description', localized: true },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Image' },
    {
      name: 'order',
      type: 'number',
      label: "Ordre d'affichage",
      defaultValue: 100,
      admin: { position: 'sidebar' },
    },
  ],
}
