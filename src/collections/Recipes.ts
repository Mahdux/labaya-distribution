import type { CollectionConfig } from 'payload'

import { isAdminOrEditor, publishedOrLoggedIn } from '../access'
import { slugField } from '../fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidateSite'

export const Recipes: CollectionConfig = {
  slug: 'recipes',
  labels: { singular: 'Recette', plural: 'Recettes' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'difficulty', 'featured', '_status', 'updatedAt'],
    group: 'Contenu',
  },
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
      admin: { position: 'sidebar' },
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
      admin: { position: 'sidebar' },
    },
    { name: 'intro', type: 'textarea', label: 'Introduction', localized: true, required: true, maxLength: 400 },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Photo du plat', required: true },
    {
      type: 'row',
      fields: [
        { name: 'prepTime', type: 'number', label: 'Préparation (min)', min: 0, required: true },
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
      label: 'Produits Labaya utilisés',
      index: true,
    },
  ],
}
