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

/** Poids ou volume dans un libellé : « Sachet 1 kg » → « 1 kg », « Carton 6 × 2,5 kg » → « 6 × 2,5 kg ». */
const SIZE_IN_LABEL = /(\d+\s?[×x]\s?)?\d+(?:[.,]\d+)?\s?(?:kg|g|l|cl|ml|كغ|غ|ل)(?![\p{L}])/iu

/**
 * Tailles d'un produit pour sa carte : champ « Taille » du back-office, sinon le poids lu dans
 * le libellé, sinon le libellé entier. Sans doublon, dans l'ordre du back-office.
 */
export const productSizes = (product: Product) => [
  ...new Set(
    (product.packaging ?? [])
      .map((p) => p.size?.trim() || p.label.match(SIZE_IN_LABEL)?.[0] || p.label)
      .filter(Boolean),
  ),
]
