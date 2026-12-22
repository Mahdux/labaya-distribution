import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'
import { revalidatePath } from 'next/cache'

/**
 * Le site public est mis en cache (ISR). Quand un contenu change dans le back-office,
 * on invalide tout le site : simple et suffisant pour un site vitrine de cette taille.
 * Passer `context: { disableRevalidate: true }` pour les imports en masse.
 */
function revalidateAll(context: Record<string, unknown>, logger: { warn: (msg: string) => void }) {
  if (context.disableRevalidate) return
  try {
    // Tout le site : pages, fiches PDF et sitemap.
    revalidatePath('/', 'layout')
    revalidatePath('/labaya-v2.preview/[langue]/produits/[slug]/fiche-produit', 'page')
  } catch {
    // Hors d'une requête Next.js (script, migration) : rien à invalider.
    logger.warn('revalidatePath ignoré (hors contexte Next.js)')
  }
}

export const revalidateAfterChange: CollectionAfterChangeHook = ({ doc, req }) => {
  revalidateAll(req.context, req.payload.logger)
  return doc
}

export const revalidateAfterDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  revalidateAll(req.context, req.payload.logger)
  return doc
}

export const revalidateGlobal: GlobalAfterChangeHook = ({ doc, req }) => {
  revalidateAll(req.context, req.payload.logger)
  return doc
}
