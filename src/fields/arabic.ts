import type {
  CollectionAfterReadHook,
  CollectionConfig,
  Config,
  Field,
  FieldHook,
  GlobalAfterReadHook,
  GlobalConfig,
  PayloadRequest,
} from 'payload'

/**
 * RÈGLE DU SITE : tout texte saisi en français se saisit aussi en arabe, sur le même écran.
 *
 * Ce module l'applique automatiquement à toute la configuration (`withArabicEverywhere` dans
 * payload.config.ts) : chaque champ `text` ou `textarea` localisé de chaque collection et de chaque
 * global reçoit, juste en dessous, un champ « jumeau » arabe (`<champ>Ar`). Un champ ajouté plus
 * tard avec `localized: true` reçoit donc son champ arabe sans rien faire de plus.
 *
 * - La base ne change pas : le champ d'origine reste localisé (`fr` et `ar`). Le jumeau est virtuel
 *   (non stocké).
 * - Lecture (fiche ouverte au back-office) : le jumeau est rempli avec le texte arabe enregistré.
 * - Enregistrement : la valeur du jumeau est écrite dans la langue `ar` pendant la même sauvegarde
 *   (même brouillon, même version), sans toucher au français.
 * Exclus : champs masqués, texte enrichi (richText), champs non localisés (même valeur dans les
 * deux langues, ex. téléphone, « 32 kcal »).
 */
export const AR = 'Ar'

type AnyField = Field & {
  name?: string
  type: string
  localized?: boolean
  label?: unknown
  admin?: { hidden?: boolean; [k: string]: unknown }
  hooks?: { beforeChange?: FieldHook[]; [k: string]: unknown }
  fields?: AnyField[]
  tabs?: { name?: string; fields: AnyField[]; [k: string]: unknown }[]
}

const isTwinnable = (f: AnyField) =>
  (f.type === 'text' || f.type === 'textarea') &&
  f.localized === true &&
  typeof f.name === 'string' &&
  !f.name.endsWith(AR) &&
  !f.admin?.hidden &&
  !('hasMany' in f && f.hasMany)

const labelOf = (f: AnyField) =>
  typeof f.label === 'string' ? f.label : typeof f.label === 'object' && f.label ? ((f.label as Record<string, string>).fr ?? f.name) : f.name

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

const twinOf = (f: AnyField): AnyField =>
  ({
    name: f.name + AR,
    type: f.type,
    label: `${labelOf(f)} — العربية`,
    virtual: true,
    // Payload met les champs virtuels en lecture seule par défaut : celui-ci se saisit.
    admin: { rtl: true, readOnly: false, ...(f.admin?.width ? { width: f.admin.width } : {}) },
  }) as AnyField

const withHook = (f: AnyField): AnyField => ({
  ...f,
  hooks: { ...f.hooks, beforeChange: [...(f.hooks?.beforeChange ?? []), writeArabic(f.name!)] },
})

/** Parcourt les champs et place chaque jumeau arabe juste après son champ français. */
function twinFields(fields: AnyField[]): AnyField[] {
  const out: AnyField[] = []
  for (const f of fields) {
    if (isTwinnable(f)) {
      out.push(withHook(f), twinOf(f))
    } else if (f.type === 'row' && f.fields) {
      // Une ligne : la ligne française, puis la même ligne en arabe dessous.
      out.push({ ...f, fields: f.fields.map((x) => (isTwinnable(x) ? withHook(x) : x)) })
      const twins = f.fields.filter(isTwinnable).map(twinOf)
      if (twins.length) out.push({ type: 'row', fields: twins } as AnyField)
    } else if (f.type === 'tabs' && f.tabs) {
      out.push({ ...f, tabs: f.tabs.map((t) => ({ ...t, fields: twinFields(t.fields) })) })
    } else if (f.fields && ['group', 'array', 'collapsible'].includes(f.type)) {
      out.push({ ...f, fields: twinFields(f.fields) })
    } else if (f.type === 'blocks' && 'blocks' in f) {
      const blocks = (f as unknown as { blocks: { fields: AnyField[] }[] }).blocks
      out.push({ ...f, blocks: blocks.map((b) => ({ ...b, fields: twinFields(b.fields) })) } as AnyField)
    } else {
      out.push(f)
    }
  }
  return out
}

/** Copie le texte arabe (`ar`) dans les jumeaux, en suivant la même structure de champs. */
function fill(fields: AnyField[], doc: Record<string, unknown>, ar: Record<string, unknown> | undefined) {
  for (const f of fields) {
    if (f.name?.endsWith(AR) && (f as { virtual?: boolean }).virtual) {
      const base = f.name.slice(0, -AR.length)
      doc[f.name] = (ar?.[base] as string | null | undefined) ?? ''
    } else if (f.type === 'row' || f.type === 'collapsible') {
      fill(f.fields ?? [], doc, ar)
    } else if (f.type === 'tabs') {
      for (const t of f.tabs ?? []) {
        if (t.name) {
          const sub = doc[t.name] as Record<string, unknown> | undefined
          if (sub && typeof sub === 'object') fill(t.fields, sub, ar?.[t.name] as Record<string, unknown> | undefined)
        } else fill(t.fields, doc, ar)
      }
    } else if (f.type === 'group' && f.name) {
      const sub = doc[f.name] as Record<string, unknown> | undefined
      if (sub && typeof sub === 'object') fill(f.fields ?? [], sub, ar?.[f.name] as Record<string, unknown> | undefined)
    } else if (f.type === 'array' && f.name) {
      const rows = doc[f.name] as Record<string, unknown>[] | undefined
      const arRows = (ar?.[f.name] as Record<string, unknown>[] | undefined) ?? []
      if (Array.isArray(rows))
        for (const row of rows) fill(f.fields ?? [], row, arRows.find((r) => r.id === row.id))
    } else if (f.type === 'blocks' && f.name) {
      const rows = doc[f.name] as Record<string, unknown>[] | undefined
      const arRows = (ar?.[f.name] as Record<string, unknown>[] | undefined) ?? []
      const blocks = (f as unknown as { blocks: { slug: string; fields: AnyField[] }[] }).blocks
      if (Array.isArray(rows))
        for (const row of rows) {
          const block = blocks.find((b) => b.slug === row.blockType)
          if (block) fill(block.fields, row, arRows.find((r) => r.id === row.id))
        }
    }
  }
}

const hasTwins = (fields: AnyField[]): boolean =>
  fields.some(
    (f) =>
      f.name?.endsWith(AR) ||
      hasTwins(f.fields ?? []) ||
      (f.tabs ?? []).some((t) => hasTwins(t.fields)) ||
      ((f as unknown as { blocks?: { fields: AnyField[] }[] }).blocks ?? []).some((b) => hasTwins(b.fields)),
  )

const shouldFill = (req: PayloadRequest, context: Record<string, unknown> | undefined) =>
  Boolean(req.user) && !context?.skipArabic && req.locale !== 'ar'

function collectionWithArabic(c: CollectionConfig): CollectionConfig {
  const fields = twinFields(c.fields as AnyField[])
  if (!hasTwins(fields)) return c
  const hook: CollectionAfterReadHook = async ({ doc, req, findMany, context }) => {
    if (findMany || !doc?.id || !shouldFill(req, context)) return doc
    try {
      const ar = await req.payload.findByID({
        collection: c.slug as never,
        id: doc.id,
        locale: 'ar',
        fallbackLocale: false,
        depth: 0,
        // Même état que la fiche affichée : brouillon en cours, sinon version publiée.
        draft: doc._status === 'draft',
        overrideAccess: true,
        context: { skipArabic: true },
        req,
      })
      fill(fields, doc, ar as unknown as Record<string, unknown>)
    } catch {
      // Lecture arabe impossible : la fiche s'ouvre quand même, jumeaux vides.
    }
    return doc
  }
  return { ...c, fields: fields as Field[], hooks: { ...c.hooks, afterRead: [...(c.hooks?.afterRead ?? []), hook] } }
}

function globalWithArabic(g: GlobalConfig): GlobalConfig {
  const fields = twinFields(g.fields as AnyField[])
  if (!hasTwins(fields)) return g
  const hook: GlobalAfterReadHook = async ({ doc, req, context }) => {
    if (!shouldFill(req, context)) return doc
    try {
      const ar = await req.payload.findGlobal({
        slug: g.slug as never,
        locale: 'ar',
        fallbackLocale: false,
        depth: 0,
        draft: doc?._status === 'draft',
        overrideAccess: true,
        context: { skipArabic: true },
        req,
      })
      fill(fields, doc, ar as unknown as Record<string, unknown>)
    } catch {
      // idem
    }
    return doc
  }
  return { ...g, fields: fields as Field[], hooks: { ...g.hooks, afterRead: [...(g.hooks?.afterRead ?? []), hook] } }
}

/**
 * Applique la règle français + arabe à toutes les collections et à tous les globals.
 * À placer en DERNIER dans `plugins` : il voit aussi les champs ajoutés par les autres plugins (SEO).
 */
export function withArabicEverywhere(config: Config): Config {
  return {
    ...config,
    collections: (config.collections ?? []).map(collectionWithArabic),
    globals: (config.globals ?? []).map(globalWithArabic),
  }
}
