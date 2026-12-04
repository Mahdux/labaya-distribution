import type { CollectionConfig } from 'payload'

import { isAdmin, isAdminOrSales } from '../access'
import { notifyLead } from '../lib/notify'

export const QuoteRequests: CollectionConfig = {
  slug: 'quote-requests',
  labels: { singular: 'Demande de devis', plural: 'Demandes de devis' },
  admin: {
    useAsTitle: 'company',
    defaultColumns: ['company', 'contactName', 'status', 'createdAt'],
    group: 'Espace pro',
    listSearchableFields: ['company', 'contactName', 'email'],
  },
  defaultSort: '-createdAt',
  // Les demandes arrivent uniquement via la Server Action du site (API locale),
  // jamais via l'API publique : create = false protège contre le spam direct.
  access: {
    create: () => false,
    read: isAdminOrSales,
    update: isAdminOrSales,
    delete: isAdmin,
  },
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== 'create') return doc
        await notifyLead(req.payload, {
          kind: 'quote',
          id: doc.id,
          locale: doc.locale === 'ar' ? 'ar' : 'fr',
          contactName: doc.contactName,
          email: doc.email,
          rows: [
            ['Société', doc.company],
            ['Contact', doc.contactName],
            ['Email', doc.email],
            ['Téléphone', doc.phone],
            ['Ville / Pays', doc.city],
            ["Type d'activité", doc.activityType],
            [
              'Produits demandés',
              (doc.items ?? [])
                .map((i: { productName?: string; quantity?: string }) => `${i.productName} — ${i.quantity ?? ''}`)
                .join('\n'),
            ],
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
            { label: 'Devis envoyé', value: 'quoted' },
            { label: 'Gagné', value: 'won' },
            { label: 'Perdu', value: 'lost' },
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
    {
      type: 'row',
      fields: [
        { name: 'city', type: 'text', label: 'Ville / Pays' },
        {
          name: 'activityType',
          type: 'select',
          label: "Type d'activité",
          options: [
            { label: 'Restauration / traiteur', value: 'foodservice' },
            { label: 'Grande distribution / supermarché', value: 'retail' },
            { label: 'Grossiste / distributeur', value: 'wholesale' },
            { label: 'Industrie agroalimentaire', value: 'industry' },
            { label: 'Autre', value: 'other' },
          ],
        },
      ],
    },
    {
      name: 'items',
      type: 'array',
      label: 'Produits demandés',
      labels: { singular: 'produit', plural: 'produits' },
      fields: [
        { name: 'product', type: 'relationship', relationTo: 'products', label: 'Produit du catalogue' },
        { name: 'productName', type: 'text', label: 'Produit (texte saisi)', required: true },
        { name: 'quantity', type: 'text', label: 'Quantité souhaitée' },
      ],
    },
    { name: 'message', type: 'textarea', label: 'Message' },
    {
      name: 'internalNotes',
      type: 'textarea',
      label: 'Notes internes',
      admin: { position: 'sidebar', description: 'Visibles uniquement par l’équipe.' },
    },
  ],
}
