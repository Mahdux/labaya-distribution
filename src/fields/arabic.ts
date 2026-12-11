import type { CollectionAfterReadHook, Field, FieldHook, TextareaField, TextField } from 'payload'

/**
 * Saisie bilingue sur le même écran : sous chaque champ français, son champ arabe.
 *
 * Le champ d'origine reste localisé (la base garde `fr` et `ar` comme avant). À côté, un champ
 * « jumeau » virtuel (non stocké), nommé `<champ>Ar`, montre et reçoit la version arabe :
 * - lecture : `fillArabicTwins` le remplit avec la valeur arabe enregistrée ;
 * - enregistrement : le hook du champ d'origine écrit cette valeur dans la langue `ar`, pendant
 *   la même sauvegarde (même brouillon, même version), sans toucher au français.
 */
export const AR = 'Ar'

type Localizable = TextField | TextareaField

/** Écrit la valeur du jumeau arabe dans la langue `ar` du champ d'origine. */
const writeArabic =
  (name: string): FieldHook =>
  ({ value, siblingData, siblingDocWithLocales, req }) => {
    const twin = (siblingData as Record<string, unknown> | undefined)?.[name + AR]
    if (twin === undefined || req.locale === 'ar' || !siblingDocWithLocales) return value
    const text = typeof twin === 'string' && twin.trim() ? twin : null
    const current = siblingDocWithLocales[name]
    const locales = current && typeof current === 'object' ? (current as Record<string, unknown>) : {}
    siblingDocWithLocales[name] = { ...locales, ar: text }
    return value
  }

/** Le champ français (localisé) suivi de son champ arabe, à droite à gauche. */
export function withArabic<F extends Localizable>(field: F, arabicLabel: string): [F, Field] {
  const twin = {
    name: field.name + AR,
    type: field.type,
    label: `${arabicLabel} — العربية`,
    virtual: true,
    // Payload met les champs virtuels en lecture seule par défaut : celui-ci se saisit.
    admin: { rtl: true, readOnly: false },
  } as Field
  const original = {
    ...field,
    hooks: { ...field.hooks, beforeChange: [...(field.hooks?.beforeChange ?? []), writeArabic(field.name)] },
  } as F
  return [original, twin]
}

/** Champs localisés à doubler, par chemin : champs simples et champs dans des listes. */
export type ArabicSpec = { fields: string[]; arrays?: Record<string, string[]> }

/** Lecture (back-office, fiche ouverte) : remplit les jumeaux avec le texte arabe enregistré. */
export const fillArabicTwins =
  (collection: string, spec: ArabicSpec): CollectionAfterReadHook =>
  async ({ doc, req, findMany, context }) => {
    if (findMany || !req.user || context?.skipArabic || !doc?.id || req.locale === 'ar') return doc
    let ar: Record<string, unknown>
    try {
      ar = (await req.payload.findByID({
        collection: collection as never,
        id: doc.id,
        locale: 'ar',
        fallbackLocale: false,
        depth: 0,
        // Même état que la fiche affichée : brouillon en cours, sinon version publiée.
        draft: doc._status === 'draft',
        overrideAccess: true,
        context: { skipArabic: true },
        req,
      })) as Record<string, unknown>
    } catch {
      return doc
    }
    for (const f of spec.fields) doc[f + AR] = (ar[f] as string | null | undefined) ?? ''
    for (const [arrayName, subFields] of Object.entries(spec.arrays ?? {})) {
      const rows = doc[arrayName] as Record<string, unknown>[] | undefined
      const arRows = (ar[arrayName] as Record<string, unknown>[] | undefined) ?? []
      if (!Array.isArray(rows)) continue
      for (const row of rows) {
        const arRow = arRows.find((r) => r.id === row.id)
        for (const f of subFields) row[f + AR] = (arRow?.[f] as string | null | undefined) ?? ''
      }
    }
    return doc
  }
