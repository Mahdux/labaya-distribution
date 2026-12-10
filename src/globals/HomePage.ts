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
      type: 'tabs',
      tabs: [
        {
          name: 'ranges',
          label: 'Gammes (4 cartes)',
          description:
            "Photo, titre, description et texte du bouton des quatre cartes de la section « Nos trois marques distribuées » de l'accueil.",
          fields: [
            {
              name: 'crown',
              type: 'group',
              label: 'Carte « Potatos » (The Crown)',
              admin: {
                description:
                  'Champs vides : le contenu actuel du site est conservé. Les textes se saisissent en français et en arabe (sélecteur de langue en haut).',
              },
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Photo de la carte',
                  admin: {
                    description:
                      'Visuel détouré (PNG ou WebP à fond transparent), carré de préférence (600 × 600 px ou plus).',
                  },
                },
                { name: 'title', type: 'text', label: 'Titre', localized: true, maxLength: 40 },
                {
                  name: 'text',
                  type: 'textarea',
                  label: 'Description',
                  localized: true,
                  maxLength: 120,
                },
                {
                  name: 'button',
                  type: 'text',
                  label: 'Texte du bouton',
                  localized: true,
                  maxLength: 30,
                },
              ],
            },
            {
              name: 'crispy',
              type: 'group',
              label: 'Carte « Frites » (Crispy)',
              admin: {
                description:
                  'Champs vides : le contenu actuel du site est conservé. Les textes se saisissent en français et en arabe (sélecteur de langue en haut).',
              },
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Photo de la carte',
                  admin: {
                    description:
                      'Visuel détouré (PNG ou WebP à fond transparent), carré de préférence (600 × 600 px ou plus).',
                  },
                },
                {
                  name: 'detailImage',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Photo de la fiche ouverte',
                  admin: {
                    description:
                      'Photo affichée quand on ouvre la carte (le sachet). Si vide, la photo de la carte est utilisée.',
                  },
                },
                { name: 'title', type: 'text', label: 'Titre', localized: true, maxLength: 40 },
                {
                  name: 'text',
                  type: 'textarea',
                  label: 'Description',
                  localized: true,
                  maxLength: 120,
                },
                {
                  name: 'button',
                  type: 'text',
                  label: 'Texte du bouton',
                  localized: true,
                  maxLength: 30,
                },
              ],
            },
            {
              name: 'fruit',
              type: 'group',
              label: 'Carte « Fruits surgelés » (The Nile)',
              admin: {
                description:
                  'Champs vides : le contenu actuel du site est conservé. Les textes se saisissent en français et en arabe (sélecteur de langue en haut).',
              },
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Photo de la carte',
                  admin: {
                    description:
                      'Visuel détouré (PNG ou WebP à fond transparent), carré de préférence (600 × 600 px ou plus).',
                  },
                },
                { name: 'title', type: 'text', label: 'Titre', localized: true, maxLength: 40 },
                {
                  name: 'text',
                  type: 'textarea',
                  label: 'Description',
                  localized: true,
                  maxLength: 120,
                },
                {
                  name: 'button',
                  type: 'text',
                  label: 'Texte du bouton',
                  localized: true,
                  maxLength: 30,
                },
              ],
            },
            {
              name: 'veg',
              type: 'group',
              label: 'Carte « Légumes surgelés » (The Nile)',
              admin: {
                description:
                  'Champs vides : le contenu actuel du site est conservé. Les textes se saisissent en français et en arabe (sélecteur de langue en haut).',
              },
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Photo de la carte',
                  admin: {
                    description:
                      'Visuel détouré (PNG ou WebP à fond transparent), carré de préférence (600 × 600 px ou plus).',
                  },
                },
                { name: 'title', type: 'text', label: 'Titre', localized: true, maxLength: 40 },
                {
                  name: 'text',
                  type: 'textarea',
                  label: 'Description',
                  localized: true,
                  maxLength: 120,
                },
                {
                  name: 'button',
                  type: 'text',
                  label: 'Texte du bouton',
                  localized: true,
                  maxLength: 30,
                },
              ],
            },
          ],
        },
        {
          label: 'Carrousel The Nile',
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
                    description:
                      "Photo du sachet détourée (PNG ou WebP à fond transparent), sans texte autour. Si vide, l'image principale du produit est utilisée.",
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
