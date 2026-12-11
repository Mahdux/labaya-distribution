import type { CollectionConfig } from 'payload'

import { isAdminOrEditor } from '../access'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidateSite'

/** Marques des produits (ex. The Nile) : créées une fois, puis choisies sur chaque produit. */
export const Brands: CollectionConfig = {
  slug: 'brands',
  labels: { singular: 'Marque', plural: 'Marques' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'updatedAt'],
    group: 'Catalogue',
    description: 'Les marques des produits. Choisissez ensuite la marque dans chaque fiche produit.',
  },
  defaultSort: 'name',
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
    {
      name: 'name',
      type: 'text',
      label: 'Nom de la marque',
      localized: true,
      required: true,
      maxLength: 80,
      admin: { description: 'Tel qu’il est écrit sur l’emballage (ex. The Nile). En arabe, laissez vide pour garder le nom français.' },
    },
    { name: 'logo', type: 'upload', relationTo: 'media', label: 'Logo (facultatif)' },
  ],
}
