import type { CollectionConfig } from 'payload'

import { isAdminOrEditor, publishedOrLoggedIn } from '../access'
import { slugField } from '../fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidateSite'
import { productHref } from '../v2/adresses'
import { ICONES_CONSEIL } from '../v2/pages/ficheProduit'

/*
 * Champs `hidden: true` : utilisés seulement par la V1, débranchée. Masqués, jamais supprimés,
 * pour garder les données déjà saisies.
 */

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'Produit', plural: 'Produits' },
  admin: {
    preview: (doc, { locale }) => (doc.slug ? productHref(String(doc.slug), locale === 'ar' ? 'ar' : 'fr') : null),
    useAsTitle: 'name',
    defaultColumns: ['name', 'brand', 'category', 'format', '_status', 'updatedAt'],
    group: 'Catalogue',
  },
  defaultSort: 'ordre',
  versions: { drafts: true, maxPerDoc: 10 },
  access: {
    read: publishedOrLoggedIn,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: {
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nom du produit', localized: true, required: true, maxLength: 120 },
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
      admin: { hidden: true },
    },
    {
      name: 'ordre',
      type: 'number',
      label: 'Ordre d’affichage',
      defaultValue: 100,
      admin: { position: 'sidebar', description: 'Dans sa famille, sur la page Nos produits. Le plus petit en premier.' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Présentation',
          fields: [
            {
              name: 'shortDescription',
              type: 'textarea',
              label: 'Description produit',
              localized: true,
              required: true,
              maxLength: 240,
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'format',
                  type: 'text',
                  label: 'Format',
                  localized: true,
                  maxLength: 60,
                  admin: { description: 'Ex. : 400 g · En sachet · 7 × 7 mm · 2,5 kg' },
                },
                {
                  name: 'preparation',
                  type: 'text',
                  label: 'Préparation',
                  localized: true,
                  maxLength: 60,
                  admin: { description: 'Ex. : À cuire · Au four ou en friteuse' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'article',
                  type: 'text',
                  label: 'Nom avec son article',
                  localized: true,
                  maxLength: 80,
                  admin: { description: 'Ex. : les brocolis · la macédoine. Sert aux phrases : « Conserver les brocolis ».' },
                },
                {
                  name: 'accord',
                  type: 'text',
                  label: 'Mot après le nom, accordé',
                  localized: true,
                  maxLength: 30,
                  admin: { description: 'Ex. : surgelés · surgelée. Affiché en italique doré dans le titre.' },
                },
              ],
            },
            {
              name: 'description',
              type: 'richText',
              label: 'Description complète',
              localized: true,
              // Plus affichée sur le site : masquée dans l'admin, les textes déjà saisis sont conservés.
              admin: { hidden: true },
            },
            {
              name: 'homeImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Photo du sachet (facultatif)',
              admin: {
                description:
                  'Sachet détouré sur fond transparent, carré. Affiché dans la galerie de la fiche. Pour le carrousel de l’accueil, ajoutez aussi le produit dans Accueil › Gamme The Nile.',
              },
            },
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              label: 'Photo du produit',
              required: true,
              admin: {
                description:
                  'Le produit seul, en gros plan, sans texte. En hauteur de préférence (800 × 1200 px ou plus). Affichée sur la carte, la fiche et le PDF.',
              },
            },
            {
              name: 'gallery',
              type: 'array',
              label: 'Autres photos de la fiche (facultatif)',
              labels: { singular: 'photo', plural: 'photos' },
              maxRows: 6,
              admin: {
                description:
                  'Ajoutées dans la galerie, après la photo du produit et le sachet.',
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
              admin: { hidden: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', label: 'Libellé (ex. Sachet 1 kg)', localized: true, required: true },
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
                  ],
                },
              ],
            },
            { name: 'origin', type: 'text', label: 'Origine', localized: true, admin: { description: 'Vide : « Voir le sachet ».' } },
            { name: 'storage', type: 'text', label: 'Conservation', localized: true, defaultValue: '−18 °C' },
            { name: 'shelfLife', type: 'text', label: 'Durée de conservation', localized: true, admin: { hidden: true } },
            {
              name: 'datasheet',
              type: 'upload',
              relationTo: 'media',
              label: 'Fiche produit (PDF)',
              admin: { description: 'Facultatif. Vide : le site crée lui-même le PDF à partir de cette fiche.' },
            },
          ],
        },
        {
          label: 'Nutrition',
          description: 'Ingrédients et tableau de la fiche produit. Recopiez les valeurs de l’étiquette du sachet.',
          fields: [
            { name: 'ingredients', type: 'textarea', label: 'Ingrédients', localized: true },
            {
              name: 'nutrition',
              type: 'array',
              label: 'Valeurs nutritionnelles (pour 100 g)',
              labels: { singular: 'valeur', plural: 'valeurs' },
              fields: [
                { name: 'nutrient', type: 'text', label: 'Élément (ex. Énergie)', localized: true },
                // Même chiffre dans les deux langues : saisi une seule fois.
                { name: 'value', type: 'text', label: 'Valeur (ex. 32 kcal)' },
                { name: 'detail', type: 'checkbox', label: 'Ligne de détail (« dont sucres »)', defaultValue: false },
              ],
            },
            { name: 'provenance', type: 'textarea', label: 'D’où vient ce produit ?', localized: true, admin: { hidden: true } },
            { name: 'cooking', type: 'textarea', label: 'Cuisson', localized: true, admin: { hidden: true } },
            { name: 'storageTips', type: 'textarea', label: 'Conservation (conseils)', localized: true, admin: { hidden: true } },
          ],
        },
        {
          label: 'Conseils',
          description: 'Vide : les conseils communs à la famille sont affichés (Pages du site › Fiche produit).',
          fields: [
            {
              name: 'conseils',
              type: 'array',
              label: 'Conseils propres à ce produit',
              labels: { singular: 'conseil', plural: 'conseils' },
              maxRows: 3,
              admin: { components: { RowLabel: '/components/admin/LigneLabel#LigneLabel' } },
              fields: [
                {
                  name: 'icone',
                  type: 'select',
                  label: 'Icône',
                  defaultValue: 'pot',
                  options: Object.entries(ICONES_CONSEIL).map(([value, label]) => ({ value, label })),
                },
                { name: 'titre', type: 'text', label: 'Titre', localized: true, maxLength: 40 },
                { name: 'texte', type: 'textarea', label: 'Texte', localized: true, maxLength: 260 },
              ],
            },
          ],
        },
        {
          label: 'Idée recette',
          description:
            'La fiche affiche la première recette qui utilise ce produit (Contenu › Recettes). Sans recette, elle affiche l’idée saisie ici. Sans les deux, la section n’apparaît pas.',
          fields: [
            { name: 'ideeTitre', type: 'text', label: 'Titre', localized: true, maxLength: 120 },
            {
              type: 'row',
              fields: [
                { name: 'ideeTemps', type: 'text', label: 'Temps (ex. 15 min)', localized: true, maxLength: 30 },
                { name: 'ideePortions', type: 'text', label: 'Portions (ex. 4 personnes)', localized: true, maxLength: 40 },
              ],
            },
            { name: 'ideeIngredients', type: 'textarea', label: 'Ingrédients', localized: true, admin: { description: 'Un ingrédient par ligne.' } },
            { name: 'ideeEtapes', type: 'textarea', label: 'Étapes', localized: true, admin: { description: 'Une étape par ligne.' } },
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
