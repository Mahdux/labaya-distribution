import type { Product } from '@/payload-types'

/** Id de la catégorie d'un produit, que la relation soit chargée (objet) ou non (id). */
export const categoryId = (product: Product) =>
  typeof product.category === 'object' ? product.category?.id : product.category
