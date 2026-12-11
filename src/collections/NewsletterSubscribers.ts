import type { CollectionConfig } from 'payload'

import { isAdminOrSales } from '../access'

/** Inscrits à la newsletter (formulaire de l'accueil). Export CSV possible depuis la liste. */
export const NewsletterSubscribers: CollectionConfig = {
  slug: 'newsletter-subscribers',
  labels: { singular: 'Inscrit newsletter', plural: 'Newsletter' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'locale', 'createdAt'],
    group: 'Espace pro',
    listSearchableFields: ['email'],
    description: "Adresses inscrites depuis le formulaire « Newsletter » de l'accueil. Supprimer une ligne désinscrit l'adresse.",
  },
  defaultSort: '-createdAt',
  access: {
    create: () => false, // uniquement via le formulaire du site
    read: isAdminOrSales,
    update: isAdminOrSales,
    delete: isAdminOrSales,
  },
  fields: [
    { name: 'email', type: 'email', label: 'Email', required: true, unique: true, index: true },
    {
      name: 'locale',
      type: 'select',
      label: 'Langue',
      defaultValue: 'fr',
      options: [
        { label: 'Français', value: 'fr' },
        { label: 'Arabe', value: 'ar' },
      ],
    },
  ],
}
