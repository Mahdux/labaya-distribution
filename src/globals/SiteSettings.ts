import type { GlobalConfig } from 'payload'

import { isAdminOrEditor } from '../access'
import { revalidateGlobal } from '../hooks/revalidateSite'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Réglages du site',
  admin: { group: 'Administration' },
  access: { read: () => true, update: isAdminOrEditor },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    { name: 'companyName', type: 'text', label: "Nom de l'entreprise", localized: true, defaultValue: 'Labaya Distribution' },
    { name: 'tagline', type: 'text', label: 'Accroche', localized: true },
    {
      type: 'row',
      fields: [
        { name: 'phone', type: 'text', label: 'Téléphone' },
        { name: 'email', type: 'email', label: 'Email de contact' },
      ],
    },
    { name: 'address', type: 'textarea', label: 'Adresse', localized: true },
    {
      name: 'openingHours',
      type: 'textarea',
      label: 'Horaires',
      localized: true,
      maxLength: 160,
      admin: { description: 'Affichés sous le téléphone, page Contact. Ex. : « Lundi – samedi, 8 h – 17 h ». Vide : rien n’est affiché.' },
    },
    {
      name: 'map',
      type: 'group',
      label: 'Carte (page Contact)',
      admin: {
        description:
          'Carte OpenStreetMap en haut de la page Contact. Pour trouver les coordonnées : sur openstreetmap.org ou Google Maps, clic droit sur l’emplacement, puis copier les deux nombres (latitude, longitude). Sans coordonnées, la carte n’est pas affichée.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'latitude', type: 'number', label: 'Latitude', min: -90, max: 90, admin: { step: 0.000001, placeholder: '36.8065' } },
            { name: 'longitude', type: 'number', label: 'Longitude', min: -180, max: 180, admin: { step: 0.000001, placeholder: '10.1815' } },
            {
              name: 'zoom',
              type: 'number',
              label: 'Zoom',
              min: 5,
              max: 19,
              defaultValue: 15,
              admin: { step: 1, description: '5 : pays · 12 : ville · 15 : quartier · 18 : rue' },
            },
          ],
        },
        {
          name: 'label',
          type: 'text',
          label: 'Nom du lieu sur la carte',
          localized: true,
          maxLength: 60,
          admin: { description: 'Ex. : « Dépôt LaBaya Distribution ». Vide : nom de l’entreprise.' },
        },
      ],
    },
    {
      name: 'social',
      type: 'group',
      label: 'Réseaux sociaux et WhatsApp',
      fields: [
        { name: 'facebook', type: 'text', label: 'Facebook (URL)' },
        { name: 'instagram', type: 'text', label: 'Instagram (URL)' },
        { name: 'tiktok', type: 'text', label: 'TikTok (URL)' },
        { name: 'linkedin', type: 'text', label: 'LinkedIn (URL)' },
        {
          name: 'whatsapp',
          type: 'text',
          label: 'Numéro WhatsApp',
          admin: {
            placeholder: '+216 20 123 456',
            description:
              'Avec l’indicatif du pays (+216 pour la Tunisie). Affiché sur la page Contact et dans le pied de page ; un clic ouvre la conversation WhatsApp. Vide : le bouton WhatsApp est masqué.',
          },
          validate: (value: unknown) =>
            !value || (typeof value === 'string' && /^\+?[\d\s().-]{8,20}$/.test(value) && value.replace(/\D/g, '').length >= 8)
              ? true
              : 'Numéro invalide : chiffres uniquement, avec l’indicatif (ex. +216 20 123 456).',
        },
      ],
    },
    { name: 'defaultOgImage', type: 'upload', relationTo: 'media', label: 'Image de partage par défaut' },
  ],
}
