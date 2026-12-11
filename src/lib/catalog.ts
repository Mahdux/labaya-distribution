import type { Category, Product } from '@/payload-types'

/** Id de la catégorie d'un produit, que la relation soit chargée (objet) ou non (id). */
export const categoryId = (product: Product) =>
  typeof product.category === 'object' ? product.category?.id : product.category

/** Ordre des rayons : légumes, fruits, frites, puis le reste (champ « Famille » du back-office). */
const FAMILY_ORDER: Category['type'][] = ['legumes', 'fruits', 'frites', 'autres']

/** Trie les catégories par rayon, puis par « Ordre d'affichage » à l'intérieur d'un rayon. */
export const sortByFamily = (categories: Category[]) =>
  [...categories].sort(
    (a, b) =>
      FAMILY_ORDER.indexOf(a.type) - FAMILY_ORDER.indexOf(b.type) || (a.order ?? 100) - (b.order ?? 100),
  )
