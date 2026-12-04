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
      name: 'social',
      type: 'group',
      label: 'Réseaux sociaux',
      fields: [
        { name: 'facebook', type: 'text', label: 'Facebook (URL)' },
        { name: 'instagram', type: 'text', label: 'Instagram (URL)' },
        { name: 'linkedin', type: 'text', label: 'LinkedIn (URL)' },
        { name: 'whatsapp', type: 'text', label: 'WhatsApp (numéro international)' },
      ],
    },
    { name: 'defaultOgImage', type: 'upload', relationTo: 'media', label: 'Image de partage par défaut' },
  ],
}
