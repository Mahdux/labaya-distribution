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
    { name: 'companyName', type: 'text', label: "Nom de l'entreprise", localized: true, defaultValue: 'Labaya Distribution', admin: { hidden: true } },
    { name: 'tagline', type: 'text', label: 'Accroche', localized: true, admin: { hidden: true } },
    {
      type: 'row',
      fields: [
        { name: 'phone', type: 'text', label: 'Téléphone', admin: { description: 'Vide : un numéro d’exemple est affiché (+216 71 000 000).' } },
        { name: 'email', type: 'email', label: 'E-mail de contact', admin: { description: 'Affiché sur tout le site et dans les fiches PDF.' } },
      ],
    },
    { name: 'address', type: 'textarea', label: 'Adresse', localized: true, admin: { description: 'Vide : une adresse d’exemple est affichée.' } },
    {
      name: 'openingHours',
      type: 'textarea',
      label: 'Horaires',
      localized: true,
      maxLength: 160,
      admin: { description: 'Page Contact, une ligne par horaire. Ex. : « Lundi – vendredi : 8 h – 17 h ». Vide : des horaires d’exemple sont affichés.' },
    },
    {
      name: 'map',
      type: 'group',
      label: 'Carte (page Contact)',
      admin: {
        description:
          'Carte OpenStreetMap en haut de la page Contact. Pour trouver les coordonnées : sur openstreetmap.org ou Google Maps, clic droit sur l’emplacement, puis copier les deux nombres (latitude, longitude). Sans coordonnées, la carte montre un lieu d’exemple.',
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
              admin: { hidden: true },
            },
          ],
        },
        {
          name: 'label',
          type: 'text',
          label: 'Nom du lieu sur la carte',
          localized: true,
          maxLength: 60,
          admin: { description: 'Ex. : « Dépôt LaBaya Distribution ». Vide : LaBaya Distribution.' },
        },
      ],
    },
    {
      name: 'social',
      type: 'group',
      label: 'Réseaux sociaux et WhatsApp',
      fields: [
        { name: 'facebook', type: 'text', label: 'Facebook', admin: { description: 'Adresse complète, avec https://. Vide : l’icône est visible mais ne s’ouvre pas.' } },
        { name: 'instagram', type: 'text', label: 'Instagram', admin: { description: 'Adresse complète, avec https://' } },
        { name: 'tiktok', type: 'text', label: 'TikTok', admin: { description: 'Adresse complète, avec https://' } },
        { name: 'linkedin', type: 'text', label: 'LinkedIn (URL)', admin: { hidden: true } },
        {
          name: 'whatsapp',
          type: 'text',
          label: 'Numéro WhatsApp',
          admin: {
            placeholder: '+216 20 123 456',
            description:
              'Avec l’indicatif du pays (+216 pour la Tunisie). Affiché sur la page Contact ; un clic ouvre la conversation. Vide : un numéro d’exemple est affiché.',
          },
          validate: (value: unknown) =>
            !value || (typeof value === 'string' && /^\+?[\d\s().-]{8,20}$/.test(value) && value.replace(/\D/g, '').length >= 8)
              ? true
              : 'Numéro invalide : chiffres uniquement, avec l’indicatif (ex. +216 20 123 456).',
        },
      ],
    },
    { name: 'defaultOgImage', type: 'upload', relationTo: 'media', label: 'Image de partage par défaut', admin: { hidden: true } },
  ],
}
