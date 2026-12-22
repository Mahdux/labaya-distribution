import type { CollectionConfig } from 'payload'

import { isAdmin, isAdminOrSales } from '../access'
import { notifyLead } from '../lib/notify'

export const PartnershipRequests: CollectionConfig = {
  slug: 'partnership-requests',
  labels: { singular: 'Demande de partenariat', plural: 'Demandes de partenariat' },
  admin: {
    useAsTitle: 'company',
    defaultColumns: ['company', 'partnershipType', 'status', 'createdAt'],
    group: 'Espace pro',
    listSearchableFields: ['company', 'contactName', 'email'],
  },
  defaultSort: '-createdAt',
  access: {
    create: () => false, // uniquement via la Server Action du site
    read: isAdminOrSales,
    update: isAdminOrSales,
    delete: isAdmin,
  },
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== 'create') return doc
        await notifyLead(req.payload, {
          kind: 'partnership',
          id: doc.id,
          locale: doc.locale === 'ar' ? 'ar' : 'fr',
          contactName: doc.contactName,
          email: doc.email,
          rows: [
            ['Société', doc.company],
            ['Contact', doc.contactName],
            ['Email', doc.email],
            ['Téléphone', doc.phone],
            ['Site web', doc.website],
            ['Type de partenariat', doc.partnershipType],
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
            { label: 'Accepté', value: 'accepted' },
            { label: 'Refusé', value: 'declined' },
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
    { name: 'company', type: 'text', label: 'Société', required: true },
    {
      type: 'row',
      fields: [
        { name: 'contactName', type: 'text', label: 'Nom du contact', required: true },
        { name: 'email', type: 'email', label: 'Email', required: true },
        { name: 'phone', type: 'text', label: 'Téléphone' },
      ],
    },
    { name: 'website', type: 'text', label: 'Site web' },
    {
      name: 'partnershipType',
      type: 'select',
      label: 'Type de partenariat',
      required: true,
      options: [
        { label: 'Revendeur (magasin, épicerie)', value: 'reseller' },
        { label: 'Distribution / revente', value: 'distribution' },
        { label: 'Fournisseur / producteur', value: 'supplier' },
        { label: 'Export / import', value: 'export' },
        { label: 'Autre', value: 'other' },
      ],
    },
    { name: 'message', type: 'textarea', label: 'Message', required: true },
    {
      name: 'internalNotes',
      type: 'textarea',
      label: 'Notes internes',
      admin: { position: 'sidebar', description: 'Visibles uniquement par l’équipe.' },
    },
  ],
}
