import type { Field } from 'payload'

import { slugify } from '../lib/slugify'

/**
 * Champ slug non localisé, généré à partir du champ source (en français).
 * Il peut être modifié à la main par l'équipe.
 */
export const slugField = (sourceField: string): Field => ({
  name: 'slug',
  type: 'text',
  label: 'Slug (URL)',
  unique: true,
  index: true,
  required: true,
  admin: {
    position: 'sidebar',
    description:
      "Généré automatiquement depuis le titre en français : créez donc d'abord le contenu en français. Ne le changez pas après publication.",
  },
  hooks: {
    beforeValidate: [
      ({ value, data, siblingData }) => {
        if (typeof value === 'string' && value.trim()) return slugify(value)
        const source = (siblingData?.[sourceField] ?? data?.[sourceField]) as unknown
        // Le champ source est localisé : on prend la valeur reçue (objet ou texte).
        const text =
          typeof source === 'string'
            ? source
            : ((source as Record<string, string> | undefined)?.fr ?? '')
        return text ? slugify(text) : value
      },
    ],
  },
})
