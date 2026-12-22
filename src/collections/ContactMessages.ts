import type { CollectionConfig } from 'payload'

import { isAdmin, isAdminOrSales } from '../access'
import { notifyLead } from '../lib/notify'

/** Messages du formulaire de la page Contact. */
export const ContactMessages: CollectionConfig = {
  slug: 'contact-messages',
  labels: { singular: 'Message de contact', plural: 'Messages de contact' },
  admin: {
    useAsTitle: 'contactName',
    defaultColumns: ['contactName', 'subject', 'email', 'status', 'createdAt'],
    group: 'Espace pro',
    listSearchableFields: ['contactName', 'email', 'phone'],
  },
  defaultSort: '-createdAt',
  access: {
    create: () => false, // uniquement via le formulaire du site
    read: isAdminOrSales,
    update: isAdminOrSales,
    delete: isAdmin,
  },
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== 'create') return doc
        await notifyLead(req.payload, {
          kind: 'contact',
          id: doc.id,
          locale: doc.locale === 'ar' ? 'ar' : 'fr',
          contactName: doc.contactName,
          email: doc.email,
          rows: [
            ['Nom', doc.contactName],
            ['Email', doc.email],
            ['Téléphone', doc.phone],
            ['Objet', doc.subject],
            ['Message', doc.message],
          ],
        })
        return doc
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'status',
          type: 'select',
          label: 'Statut',
          defaultValue: 'new',
          required: true,
          index: true,
          options: [
            { label: 'Nouveau', value: 'new' },
            { label: 'En cours', value: 'in_progress' },
            { label: 'Traité', value: 'done' },
          ],
        },
        {
          name: 'locale',
          type: 'select',
          label: 'Langue du client',
          defaultValue: 'fr',
          options: [
            { label: 'Français', value: 'fr' },
            { label: 'العربية', value: 'ar' },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'contactName', type: 'text', label: 'Nom', required: true },
        { name: 'email', type: 'email', label: 'Email', required: true },
        { name: 'phone', type: 'text', label: 'Téléphone' },
      ],
    },
    { name: 'subject', type: 'text', label: 'Objet' },
    { name: 'message', type: 'textarea', label: 'Message', required: true },
    {
      name: 'internalNotes',
      type: 'textarea',
      label: 'Notes internes',
      admin: { position: 'sidebar', description: 'Visibles uniquement par l’équipe.' },
    },
  ],
}
