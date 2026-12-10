import type { GlobalConfig } from 'payload'

import { isAdminOrEditor } from '../access'
import { revalidateGlobal } from '../hooks/revalidateSite'

/** Contenus de la page d'accueil gérés dans le back-office. */
export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: "Page d'accueil",
  admin: { group: 'Contenu' },
  access: { read: () => true, update: isAdminOrEditor },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      name: 'nileCarousel',
      type: 'array',
      label: 'Carrousel The Nile',
      labels: { singular: 'produit', plural: 'produits' },
      admin: {
        description:
          'Produits affichés dans le carrousel « The Nile », dans cet ordre (6 conseillés). Seuls les produits publiés apparaissent sur le site.',
        initCollapsed: true,
      },
      maxRows: 12,
      fields: [
        {
          name: 'product',
          type: 'relationship',
          relationTo: 'products',
          label: 'Produit',
          required: true,
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Visuel du sachet',
          admin: {
            description: "Photo du sachet sur fond clair ou détourée. Si vide, l'image principale du produit est utilisée.",
          },
        },
      ],
    },
  ],
}
