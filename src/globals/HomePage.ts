import type { GlobalConfig } from 'payload'

import { isAdminOrEditor } from '../access'
import { revalidateGlobal } from '../hooks/revalidateSite'

/** Accueil de la V1, débranchée : masqué dans le back-office, données conservées. La V2 utilise src/v2/pages. */
export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: "Page d'accueil (ancien site)",
  admin: { group: 'Contenu', hidden: true },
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
          name: 'doors',
          label: 'Professionnel / Particulier',
          description:
            "Les deux cartes « Je suis professionnel » et « Je cuisine chez moi » de l'accueil.",
          fields: [
            {
              name: 'pro',
              type: 'group',
              label: 'Carte « Je suis professionnel »',
              admin: {
                description:
                  'Champs vides : le contenu actuel du site est conservé. Les textes se saisissent en français et en arabe (sélecteur de langue en haut).',
              },
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Photo',
                  admin: {
                    description:
                      "Photo carrée (800 × 800 px ou plus), sujet au centre : elle est recadrée selon la taille d'écran.",
                  },
                },
                { name: 'title', type: 'text', label: 'Titre', localized: true, maxLength: 40 },
                {
                  name: 'text',
                  type: 'textarea',
                  label: 'Description',
                  localized: true,
                  maxLength: 140,
                },
                {
                  name: 'cta',
                  type: 'text',
                  label: 'Texte du bouton',
                  localized: true,
                  maxLength: 30,
                  admin: { description: 'Mène à la demande de devis.' },
                },
                {
                  name: 'link',
                  type: 'text',
                  label: 'Texte du lien',
                  localized: true,
                  maxLength: 40,
                  admin: { description: 'Mène à la demande de partenariat.' },
                },
              ],
            },
            {
              name: 'home',
              type: 'group',
              label: 'Carte « Je cuisine chez moi »',
              admin: {
                description:
                  'Champs vides : le contenu actuel du site est conservé. Les textes se saisissent en français et en arabe (sélecteur de langue en haut).',
              },
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Photo',
                  admin: {
                    description:
                      "Photo carrée (800 × 800 px ou plus), sujet au centre : elle est recadrée selon la taille d'écran.",
                  },
                },
                { name: 'title', type: 'text', label: 'Titre', localized: true, maxLength: 40 },
                {
                  name: 'text',
                  type: 'textarea',
                  label: 'Description',
                  localized: true,
                  maxLength: 140,
                },
                {
                  name: 'cta',
                  type: 'text',
                  label: 'Texte du bouton',
                  localized: true,
                  maxLength: 30,
                  admin: { description: 'Mène à la page Produits.' },
                },
                {
                  name: 'link',
                  type: 'text',
                  label: 'Texte du lien',
                  localized: true,
                  maxLength: 40,
                  admin: { description: 'Mène à la page Recettes.' },
                },
              ],
            },
          ],
        },
        {
          name: 'why',
          label: 'LaBaya en bref',
          description:
            "Textes de la section « LaBaya en bref », juste après le hero. Champ vide : le texte d'origine du site est conservé. Les textes se saisissent en français et en arabe (sélecteur de langue en haut).",
          fields: [
            { name: 'eyebrow', type: 'text', label: 'Surtitre (petit texte doré)', localized: true, maxLength: 40 },
            { name: 'title', type: 'text', label: 'Titre', localized: true, maxLength: 60 },
            { name: 'intro', type: 'textarea', label: 'Introduction', localized: true, maxLength: 260 },
            {
              name: 'points',
              type: 'array',
              label: 'Atouts',
              labels: { singular: 'atout', plural: 'atouts' },
              admin: {
                description:
                  "Atouts affichés en liste à droite, dans cet ordre (3 conseillés, 6 au maximum). Liste vide : les trois atouts d'origine restent affichés.",
                initCollapsed: true,
              },
              maxRows: 6,
              fields: [
                {
                  name: 'icon',
                  type: 'select',
                  label: 'Pictogramme',
                  required: true,
                  defaultValue: 'calendar',
                  options: [
                    { label: 'Calendrier (ancienneté)', value: 'calendar' },
                    { label: 'Marmite (offre, cuisine)', value: 'pot' },
                    { label: 'Entrepôt (installations)', value: 'warehouse' },
                    { label: 'Camion (livraison)', value: 'truck' },
                    { label: 'Flocon (froid)', value: 'snowflake' },
                    { label: 'Poignée de main (partenariat)', value: 'handshake' },
                  ],
                },
                { name: 'title', type: 'text', label: 'Titre', localized: true, required: true, maxLength: 60 },
                { name: 'text', type: 'textarea', label: 'Description', localized: true, maxLength: 160 },
              ],
            },
          ],
        },
        {
          name: 'logistics',
          label: 'Logistique',
          description:
            "Section « Une logistique au service de nos clients » : texte et atouts à gauche, photo à droite. Champ vide : le contenu d'origine du site est conservé. Les textes se saisissent en français et en arabe (sélecteur de langue en haut).",
          fields: [
            { name: 'eyebrow', type: 'text', label: 'Surtitre (petit texte doré)', localized: true, maxLength: 40 },
            { name: 'title', type: 'text', label: 'Titre', localized: true, maxLength: 70 },
            { name: 'intro', type: 'textarea', label: 'Description', localized: true, maxLength: 300 },
            {
              name: 'photo',
              type: 'upload',
              relationTo: 'media',
              label: 'Photo',
              admin: {
                description:
                  "Photo paysage, 1600 px de large ou plus. Pour la recadrer : ouvrez-la (crayon), puis « Modifier l'image » : recadrage à la souris et point focal. Le point focal reste toujours visible sur le site, quelle que soit la taille de l'écran.",
              },
            },
            {
              name: 'points',
              type: 'array',
              label: 'Atouts',
              labels: { singular: 'atout', plural: 'atouts' },
              admin: {
                description: "Atouts sous la description, dans cet ordre (3 conseillés, 5 au maximum). Liste vide : les trois atouts d'origine restent affichés.",
                initCollapsed: true,
              },
              maxRows: 5,
              fields: [
                {
                  name: 'icon',
                  type: 'select',
                  label: 'Pictogramme',
                  required: true,
                  defaultValue: 'storage',
                  options: [
                    { label: 'Entrepôt froid', value: 'storage' },
                    { label: 'Camion', value: 'transport' },
                    { label: 'Itinéraire (distribution)', value: 'distribution' },
                    { label: 'Flocon (froid)', value: 'snowflake' },
                    { label: 'Horloge (rapidité)', value: 'clock' },
                  ],
                },
                { name: 'label', type: 'text', label: 'Texte', localized: true, required: true, maxLength: 60 },
              ],
            },
          ],
        },
        {
          label: 'Partenaires',
          fields: [
            {
              name: 'partners',
              type: 'array',
              label: 'Logos des partenaires',
              labels: { singular: 'partenaire', plural: 'partenaires' },
              admin: {
                description:
                  "Logos qui défilent dans la section « Ils nous font confiance », dans cet ordre (8 au maximum). Liste vide : les logos d'exemple restent affichés.",
                initCollapsed: true,
              },
              maxRows: 8,
              fields: [
                { name: 'name', type: 'text', label: 'Nom du partenaire', required: true, maxLength: 60 },
                {
                  name: 'logo',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Logo',
                  required: true,
                  admin: {
                    description:
                      'Logo sur fond transparent ou blanc (PNG, WebP ou SVG), recadré au plus près, 240 px de haut ou plus.',
                  },
                },
                {
                  name: 'url',
                  type: 'text',
                  label: 'Lien (facultatif)',
                  admin: { description: 'Site du partenaire, par exemple https://www.carrefour.tn' },
                },
              ],
            },
          ],
        },
        {
          label: 'Carrousel The Nile',
          fields: [
            {
              name: 'nileIntro',
              type: 'group',
              label: 'Textes de la section',
              admin: {
                description:
                  "Textes au-dessus du carrousel. Champ vide : le texte d'origine du site est conservé. Les textes se saisissent en français et en arabe (sélecteur de langue en haut).",
              },
              fields: [
                { name: 'eyebrow', type: 'text', label: 'Surtitre (petit texte doré)', localized: true, maxLength: 40 },
                { name: 'title', type: 'text', label: 'Titre (vert)', localized: true, maxLength: 80 },
                { name: 'text', type: 'textarea', label: 'Paragraphe', localized: true, maxLength: 320 },
              ],
            },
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
