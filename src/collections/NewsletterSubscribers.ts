import { randomBytes } from 'node:crypto'
import type { CollectionConfig, PayloadRequest } from 'payload'

import { isAdminOrSales } from '../access'

const SITE = () => process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

/** Lien de désinscription personnel, à insérer dans chaque e-mail envoyé. */
export const unsubscribeUrl = (token: string, locale: string) =>
  `${SITE()}/${locale === 'ar' ? 'ar' : 'fr'}/newsletter/desinscription?t=${token}`

const csvCell = (value: unknown) => `"${String(value ?? '').replaceAll('"', '""')}"`

const canManage = (req: PayloadRequest) =>
  Boolean((req.user as { roles?: string[] } | null)?.roles?.some((r) => r === 'admin' || r === 'sales'))

/**
 * Inscrits à la newsletter (formulaire de l'accueil).
 * - Statut « Inscrit » ou « Désinscrit » (lien de désinscription ou action manuelle).
 * - Export CSV des inscrits actifs, à importer dans l'outil d'envoi (Brevo, Mailchimp…).
 */
export const NewsletterSubscribers: CollectionConfig = {
  slug: 'newsletter-subscribers',
  labels: { singular: 'Inscrit newsletter', plural: 'Newsletter' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'status', 'locale', 'createdAt'],
    group: 'Espace pro',
    listSearchableFields: ['email'],
    components: { beforeListTable: ['/components/admin/NewsletterTools#NewsletterTools'] },
  },
  defaultSort: '-createdAt',
  access: {
    create: () => false, // uniquement via le formulaire du site
    read: isAdminOrSales,
    update: isAdminOrSales,
    delete: isAdminOrSales,
  },
  hooks: {
    beforeChange: [
      ({ data, operation }) => {
        if (operation === 'create' && !data.token) data.token = randomBytes(18).toString('base64url')
        return data
      },
    ],
  },
  endpoints: [
    {
      // GET /api/newsletter-subscribers/export : CSV des inscrits actifs (administrateurs et commerciaux).
      path: '/export',
      method: 'get',
      handler: async (req) => {
        if (!canManage(req)) return Response.json({ error: 'forbidden' }, { status: 403 })
        const { docs } = await req.payload.find({
          collection: 'newsletter-subscribers',
          where: { status: { equals: 'subscribed' } },
          limit: 0,
          pagination: false,
          sort: 'createdAt',
          req,
        })
        const rows = [
          ['email', 'langue', 'inscrit_le', 'lien_desinscription'],
          ...docs.map((d) => [d.email, d.locale ?? 'fr', d.createdAt.slice(0, 10), d.token ? unsubscribeUrl(d.token, d.locale ?? 'fr') : '']),
        ]
        // BOM UTF-8 : Excel ouvre correctement les accents et l'arabe.
        const csv = '﻿' + rows.map((r) => r.map(csvCell).join(';')).join('\r\n')
        const day = new Date().toISOString().slice(0, 10)
        return new Response(csv, {
          headers: {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `attachment; filename="newsletter-labaya-${day}.csv"`,
            'Cache-Control': 'no-store',
          },
        })
      },
    },
  ],
  fields: [
    { name: 'email', type: 'email', label: 'Email', required: true, unique: true, index: true },
    {
      type: 'row',
      fields: [
        {
          name: 'status',
          type: 'select',
          label: 'Statut',
          required: true,
          defaultValue: 'subscribed',
          index: true,
          options: [
            { label: 'Inscrit', value: 'subscribed' },
            { label: 'Désinscrit', value: 'unsubscribed' },
          ],
        },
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
    },
    { name: 'unsubscribedAt', type: 'date', label: 'Désinscrit le', admin: { readOnly: true, condition: (d) => d?.status === 'unsubscribed' } },
    { name: 'token', type: 'text', index: true, admin: { hidden: true } },
  ],
}
