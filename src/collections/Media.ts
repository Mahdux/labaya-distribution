import type { CollectionConfig } from 'payload'

import { isAdminOrEditor } from '../access'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidateSite'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Média', plural: 'Médias' },
  admin: { group: 'Contenu' },
  access: {
    read: () => true,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: {
    beforeChange: [
      ({ data, originalDoc, operation }) => {
        const change = (['filename', 'filesize', 'width', 'height', 'focalX', 'focalY'] as const).some(
          (k) => data[k] !== undefined && data[k] !== originalDoc?.[k],
        )
        if (operation === 'update' && originalDoc?.origine && change) data.origine = null
        return data
      },
    ],
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Texte alternatif',
      localized: true,
      required: true,
      admin: { description: "Décrit l'image (accessibilité et SEO), en français puis en arabe." },
    },
    // Fichiers déjà optimisés d'une photo d'origine du site (src/v2/photo.ts). Oublié dès que l'image change.
    { name: 'origine', type: 'json', admin: { hidden: true } },
  ],
  upload: {
    mimeTypes: ['image/*', 'application/pdf'],
    // Chaque taille est aussi convertie en WebP (formatOptions ne s'applique sinon qu'à l'original).
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 300, position: 'centre', formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'card', width: 800, height: 600, position: 'centre', formatOptions: { format: 'webp', options: { quality: 82 } } },
      // Tailles entières, sans recadrage : photos du site V2.
      { name: 'petit', width: 480, height: undefined, position: 'centre', formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'moyen', width: 960, height: undefined, position: 'centre', formatOptions: { format: 'webp', options: { quality: 82 } } },
      { name: 'hero', width: 1600, height: undefined, position: 'centre', formatOptions: { format: 'webp', options: { quality: 82 } } },
    ],
    adminThumbnail: 'thumbnail',
    formatOptions: { format: 'webp', options: { quality: 82 } },
  },
}
