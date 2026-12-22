import type { CollectionConfig } from 'payload'

import { isAdminOrEditor, publishedOrLoggedIn } from '../access'
import { slugField } from '../fields/slug'
import { recipeHref } from '../v2/adresses'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidateSite'

export const Recipes: CollectionConfig = {
  slug: 'recipes',
  labels: { singular: 'Recette', plural: 'Recettes' },
  admin: {
    preview: (doc, { locale }) => (doc.slug ? recipeHref({ slug: String(doc.slug) }, locale === 'ar' ? 'ar' : 'fr') : null),
    useAsTitle: 'title',
    defaultColumns: ['title', 'difficulty', 'ordre', '_status', 'updatedAt'],
    group: 'Contenu',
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
    { name: 'title', type: 'text', label: 'Titre', localized: true, required: true, maxLength: 120 },
    slugField('title'),
    {
      name: 'featured',
      type: 'checkbox',
      label: "Mettre en avant sur l'accueil",
      defaultValue: false,
      admin: { hidden: true }, // V1, débranchée
    },
    {
      name: 'ordre',
      type: 'number',
      label: 'Ordre d’affichage',
      defaultValue: 100,
      admin: { position: 'sidebar', description: 'Le plus petit en premier.' },
    },
    {
      name: 'difficulty',
      type: 'select',
      label: 'Difficulté',
      defaultValue: 'easy',
      options: [
        { label: 'Facile', value: 'easy' },
        { label: 'Moyenne', value: 'medium' },
        { label: 'Avancée', value: 'hard' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'mealType',
      type: 'select',
      label: 'Type de plat',
      hasMany: true,
      options: [
        { label: 'Entrée', value: 'starter' },
        { label: 'Plat', value: 'main' },
        { label: 'Dessert', value: 'dessert' },
        { label: 'Boisson / smoothie', value: 'drink' },
        { label: 'Accompagnement', value: 'side' },
      ],
      admin: { hidden: true }, // V1, débranchée
    },
    {
      name: 'accent',
      type: 'text',
      label: 'Fin du titre en italique',
      localized: true,
      maxLength: 80,
      admin: { description: 'Recopiez la fin du titre. Ex. : « au citron et aux amandes » pour « Brocolis poêlés au citron et aux amandes ».' },
    },
    // V1, débranchée : la V2 n'affiche pas d'introduction.
    { name: 'intro', type: 'textarea', label: 'Introduction', localized: true, maxLength: 400, admin: { hidden: true } },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Photo du plat', required: true },
    {
      type: 'row',
      fields: [
        { name: 'prepTime', type: 'number', label: 'Préparation (min)', min: 0, required: true, admin: { description: 'Le site affiche préparation + cuisson.' } },
        { name: 'cookTime', type: 'number', label: 'Cuisson (min)', min: 0, defaultValue: 0 },
        { name: 'servings', type: 'number', label: 'Nombre de personnes', min: 1, required: true },
      ],
    },
    {
      name: 'ingredients',
      type: 'array',
      label: 'Ingrédients',
      labels: { singular: 'ingrédient', plural: 'ingrédients' },
      minRows: 1,
      required: true,
      fields: [
        { name: 'quantity', type: 'text', label: 'Quantité (ex. 300 g)', localized: true },
        { name: 'item', type: 'text', label: 'Ingrédient', localized: true, required: true },
      ],
    },
    {
      name: 'steps',
      type: 'array',
      label: 'Étapes',
      labels: { singular: 'étape', plural: 'étapes' },
      minRows: 1,
      required: true,
      fields: [{ name: 'text', type: 'textarea', label: 'Étape', localized: true, required: true }],
    },
    {
      name: 'relatedProducts',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      label: 'Produits LaBaya utilisés',
      admin: { description: 'Le premier donne la famille de la recette et le bouton « Voir la fiche ».' },
      index: true,
    },
  ],
}
