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
        components: { RowLabel: '/components/admin/NileRowLabel#NileRowLabel' },
      },
      maxRows: 12,
      fields: [
        {
          name: 'product',
          type: 'relationship',
          relationTo: 'products',
          label: 'Produit',
          required: true,
          // Un brouillon n'apparaîtrait pas sur le site : on ne propose que les produits publiés.
          filterOptions: { _status: { equals: 'published' } },
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Visuel du sachet',
          admin: {
            description: "Photo du sachet détourée (PNG ou WebP à fond transparent), sans texte autour. Si vide, l'image principale du produit est utilisée.",
          },
        },
      ],
    },
  ],
}
