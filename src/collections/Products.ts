import type { CollectionConfig } from 'payload'

import { isAdminOrEditor, publishedOrLoggedIn } from '../access'
import { fillArabicTwins, withArabic } from '../fields/arabic'
import { slugField } from '../fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidateSite'

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'Produit', plural: 'Produits' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'brand', 'category', 'featured', '_status', 'updatedAt'],
    group: 'Catalogue',
  },
  versions: { drafts: true, maxPerDoc: 10 },
  access: {
    read: publishedOrLoggedIn,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: {
    // Back-office : chaque champ texte français est suivi de son champ arabe (voir fields/arabic.ts).
    afterRead: [
      fillArabicTwins('products', {
        fields: ['name', 'shortDescription', 'origin', 'storage', 'shelfLife', 'ingredients', 'provenance', 'cooking', 'storageTips'],
        arrays: { packaging: ['label', 'size'], nutrition: ['nutrient'] },
      }),
    ],
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    ...withArabic({ name: 'name', type: 'text', label: 'Nom du produit', localized: true, required: true, maxLength: 120 }, 'اسم المنتج'),
    slugField('name'),
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      label: 'Catégorie',
      required: true,
      index: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'brand',
      type: 'relationship',
      relationTo: 'brands',
      label: 'Marque',
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Marque inscrite sur l’emballage. Absente de la liste ? Créez-la dans Catalogue › Marques (ou avec le bouton +).',
      },
    },
    {
      name: 'featured',
      type: 'checkbox',
      label: "Mettre en avant sur l'accueil",
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Présentation',
          fields: [
            ...withArabic(
              {
                name: 'shortDescription',
                type: 'textarea',
                label: 'Description produit',
                localized: true,
                required: true,
                maxLength: 240,
              },
              'وصف المنتج',
            ),
            {
              name: 'description',
              type: 'richText',
              label: 'Description complète',
              localized: true,
              // Plus affichée sur le site : masquée dans l'admin, les textes déjà saisis sont conservés.
              admin: { hidden: true },
            },
            // Trois photos, trois emplacements du site : chacune se choisit séparément.
            {
              name: 'homeImage',
              type: 'upload',
              relationTo: 'media',
              label: '1. Photo du carrousel de l’accueil',
              admin: {
                description:
                  'Photo qui défile dans le carrousel The Nile de la page d’accueil (et dans les produits en vedette). Idéal : sachet détouré sur fond transparent. Vide = photo de la carte (2).',
              },
            },
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              label: '2. Photo de la carte produit',
              required: true,
              admin: {
                description:
                  'Carte du produit sur les pages Nos produits et Catégories (format carré). Sert aussi de photo de secours aux deux autres emplacements.',
              },
            },
            {
              name: 'gallery',
              type: 'array',
              label: '3. Galerie de la fiche produit',
              labels: { singular: 'photo', plural: 'photos' },
              admin: {
                description:
                  'Photos montrées sur la page détaillée du produit, dans cet ordre (la première est la grande). Vide = photo de la carte (2).',
              },
              fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }],
            },
          ],
        },
        {
          label: 'Fiche technique',
          fields: [
            {
              name: 'packaging',
              type: 'array',
              label: 'Conditionnements disponibles',
              labels: { singular: 'conditionnement', plural: 'conditionnements' },
              admin: {
                description:
                  'Les 2 premières tailles apparaissent en capsules sur la carte produit (au-delà : « +2 »). Le libellé complet reste sur la fiche produit.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    withArabic({ name: 'label', type: 'text', label: 'Libellé (ex. Sachet 1 kg)', localized: true, required: true }, 'التسمية')[0],
                    withArabic(
                      {
                        name: 'size',
                        type: 'text',
                        label: 'Taille (ex. 1 kg)',
                        localized: true,
                        maxLength: 20,
                        admin: {
                          description: 'Affichée sur la carte. Vide : le poids est repris du libellé quand il y figure.',
                        },
                      },
                      'الحجم',
                    )[0],
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    withArabic({ name: 'label', type: 'text', localized: true }, 'التسمية')[1],
                    withArabic({ name: 'size', type: 'text', localized: true }, 'الحجم')[1],
                  ],
                },
              ],
            },
            ...withArabic({ name: 'origin', type: 'text', label: 'Origine', localized: true }, 'المنشأ'),
            ...withArabic({ name: 'storage', type: 'text', label: 'Conservation', localized: true, defaultValue: '-18 °C' }, 'الحفظ'),
            ...withArabic({ name: 'shelfLife', type: 'text', label: 'Durée de conservation', localized: true }, 'مدة الصلاحية'),
            {
              name: 'datasheet',
              type: 'upload',
              relationTo: 'media',
              label: 'Fiche technique (PDF)',
            },
          ],
        },
        {
          label: 'Tout savoir',
          description:
            'Section dépliante sur la fiche produit (fond beige). Une rubrique vide n’apparaît pas sur le site.',
          fields: [
            ...withArabic({ name: 'ingredients', type: 'textarea', label: 'Ingrédients', localized: true }, 'المكونات'),
            {
              name: 'nutrition',
              type: 'array',
              label: 'Valeurs nutritionnelles (pour 100 g)',
              labels: { singular: 'valeur', plural: 'valeurs' },
              fields: [
                ...withArabic({ name: 'nutrient', type: 'text', label: 'Élément (ex. Énergie)', localized: true }, 'العنصر'),
                // Même chiffre dans les deux langues : saisi une seule fois.
                { name: 'value', type: 'text', label: 'Valeur (ex. 32 kcal)' },
              ],
            },
            ...withArabic({ name: 'provenance', type: 'textarea', label: 'D’où vient ce produit ?', localized: true }, 'من أين يأتي هذا المنتج؟'),
            ...withArabic({ name: 'cooking', type: 'textarea', label: 'Cuisson', localized: true }, 'الطهي'),
            ...withArabic({ name: 'storageTips', type: 'textarea', label: 'Conservation (conseils)', localized: true }, 'نصائح الحفظ'),
          ],
        },
        {
          label: 'Recettes liées',
          fields: [
            {
              name: 'recipes',
              type: 'join',
              collection: 'recipes',
              on: 'relatedProducts',
              label: 'Recettes utilisant ce produit',
              admin: { description: 'Rempli automatiquement depuis les recettes.' },
            },
          ],
        },
      ],
    },
  ],
}
