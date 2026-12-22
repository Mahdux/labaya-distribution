import type { Field, GlobalConfig, Tab } from 'payload'

import { isAdminOrEditor } from '../access'
import { revalidateGlobal } from '../hooks/revalidateSite'
import { ACCUEIL } from './adresses'

/*
 * Pages du site V2 modifiables dans le back-office.
 *
 * Chaque texte et chaque photo d'une page est déclaré UNE fois (src/v2/pages/*) avec son contenu
 * d'origine. Cette déclaration sert à la fois :
 * - au back-office : le champ de saisie (français, et arabe grâce à `withArabicEverywhere`) ;
 * - au site : la valeur saisie, ou le contenu d'origine si le champ est vide ;
 * - à `pnpm contenu:v2`, qui remplit le back-office avec les contenus d'origine.
 *
 * Fichier sans React : il est lu aussi par la configuration de Payload.
 */

export type Photo = {
  src: string
  srcSet?: string
  width: number
  height: number
  alt: string
  /** Petite version : cartes, vignettes, onglets. */
  mini?: { src: string; width: number; height: number }
}

/** Ce dont la lecture a besoin et qui dépend de la base (voir lire.ts). */
export type Outils = { photo: (media: unknown) => Photo | null }
/** Ce dont le remplissage a besoin (voir scripts/contenu-v2.ts). */
export type Semeur = {
  photo: (p: Photo) => Promise<number>
  lien: (collection: 'products' | 'recipes', slug: string) => Promise<number | null>
}

export type Champ<T> = {
  defaut: T
  field: (name: string) => Field
  lire: (valeur: unknown, o: Outils) => T
  semer: (defaut: T, s: Semeur) => Promise<unknown>
  /** Dans une liste : sans cette valeur, la ligne n'est pas affichée. */
  manque?: (valeur: unknown, o: Outils) => boolean
}
type Champs = Record<string, Champ<unknown>>
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- `any` : un Champ<string> doit entrer dans un groupe de champs
type AnyChamps = Record<string, Champ<any>>
type Valeur<C> = C extends Champ<infer T> ? T : never
type Valeurs<F extends AnyChamps> = { [K in keyof F]: Valeur<F[K]> }

type Options = { aide?: string; max?: number; long?: boolean }

const AIDE_TITRE = 'Mettez entre *étoiles* les mots en italique doré. Ex. : Nos *points forts*'
export const AIDE_LIEN = 'Pour un lien : [texte du lien](/contact). Pour du gras : **texte**.'

/**
 * Typographie française : espace insécable avant « ? ! : ; » » et entre un nombre et son unité.
 * L'équipe tape une espace ordinaire, le signe ne se retrouve jamais seul en début de ligne.
 */
const typographie = (t: string) =>
  t
    .replace(/ (?=[?!:;»])/g, '\u00a0')
    .replace(/« /g, '«\u00a0')
    .replace(/(\d) (?=(?:g|kg|cl|L|°C|mm|cm|min|h|%)(?![\p{L}\d]))/gu, '$1\u00a0')

/** Texte simple. Vide : le texte d'origine reste affiché. */
export const texte = (label: string, defaut: string, { aide, max, long }: Options = {}): Champ<string> => ({
  defaut,
  field: (name) => {
    const base = {
      name,
      label,
      localized: true,
      maxLength: max ?? Math.max(60, Math.ceil((defaut.length * 2) / 20) * 20),
      admin: { description: aide },
    } as const
    return long || defaut.length > 90 || defaut.includes('\n') ? { ...base, type: 'textarea' } : { ...base, type: 'text' }
  },
  lire: (v) => typographie(typeof v === 'string' && v.trim() ? v : defaut),
  semer: async (d) => d,
})

export const titre = (defaut: string, label = 'Titre'): Champ<string> =>
  texte(label, defaut, { aide: defaut.includes('\n') ? `${AIDE_TITRE}. Un retour à la ligne est gardé.` : AIDE_TITRE })

/** Texte long avec liens et gras. Une ligne vide sépare deux paragraphes. */
export const riche = (label: string, defaut: string, aide = AIDE_LIEN): Champ<string> =>
  texte(label, defaut, { aide, long: true, max: 1200 })

export const photo = (label: string, defaut: Photo, aide?: string): Champ<Photo> => ({
  defaut,
  field: (name) => ({
    name,
    type: 'upload',
    relationTo: 'media',
    label,
    admin: {
      description: `${aide ? `${aide} ` : ''}Image conseillée : ${defaut.width} × ${defaut.height} px ou plus, même forme.`,
    },
  }),
  lire: (v, o) => o.photo(v) ?? defaut,
  semer: (d, s) => s.photo(d),
})

/** Photo d'une ligne de liste (logo, certificat…) : jamais remplacée par celle d'une autre ligne. */
export const photoDeLigne = (label: string, defaut: Photo, aide?: string): Champ<Photo> => {
  const base = photo(label, defaut, aide)
  return {
    ...base,
    field: (name) => ({ ...base.field(name), required: true }) as Field,
    manque: (v, o) => !o.photo(v),
  }
}

/** Logo facultatif : sans lui, le nom s'affiche en toutes lettres. */
export const logo = (label: string, aide: string): Champ<Photo | null> => ({
  defaut: null,
  field: (name) => ({ name, type: 'upload', relationTo: 'media', label, admin: { description: aide } }),
  lire: (v, o) => o.photo(v) ?? null,
  semer: async (d, s) => (d ? s.photo(d) : undefined),
})

/** Adresse d'un lien du site : la même en français et en arabe. */
export const adresse = (label: string, defaut: string): Champ<string> => ({
  ...texte(label, defaut),
  field: (name) => ({
    name,
    type: 'text',
    label,
    admin: { description: 'Page du site, à partir du premier « / ». Ex. : /produits#fruits ou /produits/brocolis-surgeles' },
  }),
})

export const nombre = (label: string, defaut: number, aide?: string): Champ<number> => ({
  defaut,
  field: (name) => ({ name, type: 'number', label, min: 0, max: 100, admin: { description: aide } }),
  lire: (v) => (typeof v === 'number' ? v : defaut),
  semer: async (d) => d,
})

export const choix = <const T extends string>(
  label: string,
  options: Record<T, string>,
  defaut: NoInfer<T>,
): Champ<T> => ({
  defaut,
  field: (name) => ({
    name,
    type: 'select',
    label,
    defaultValue: defaut,
    options: (Object.entries(options) as Array<[string, string]>).map(([value, l]) => ({ value, label: l })),
  }),
  lire: (v) => (typeof v === 'string' && v in options ? (v as T) : defaut),
  semer: async (d) => d,
})

/** Produit ou recette choisi dans le back-office. Le site n'en garde que l'adresse (slug). */
const relation =
  (collection: 'products' | 'recipes') =>
  (label: string, defaut: string): Champ<string> => ({
    defaut,
    field: (name) => ({
      name,
      type: 'relationship',
      relationTo: collection,
      label,
    }),
    lire: (v) => (v && typeof v === 'object' && 'slug' in v ? String(v.slug) : v ? '' : defaut),
    semer: (d, s) => s.lien(collection, d),
  })
export const produit = relation('products')
export const recette = relation('recipes')

/** Liste de lignes (atouts, questions…). Vide : la liste d'origine reste affichée. */
export const liste = <F extends AnyChamps>(
  label: string,
  [un, plusieurs]: [string, string],
  champs: F,
  defaut: Array<Valeurs<F>>,
  { min, max = 12, aide }: { min?: number; max?: number; aide?: string } = {},
): Champ<Array<Valeurs<F>>> => ({
  defaut,
  field: (name) => ({
    name,
    type: 'array',
    label,
    labels: { singular: un, plural: plusieurs },
    minRows: min,
    maxRows: max,
    admin: {
      initCollapsed: true,
      description: aide ?? 'Affichés dans cet ordre. Glissez une ligne pour la déplacer.',
      components: { RowLabel: '/components/admin/LigneLabel#LigneLabel' },
    },
    fields: Object.entries(champs).map(([n, c]) => (c as Champ<unknown>).field(n)),
  }),
  lire: (v, o) => {
    const lignes = (Array.isArray(v) ? (v as Array<Record<string, unknown>>) : []).filter(
      (ligne) => !Object.entries(champs as Champs).some(([n, c]) => c.manque?.(ligne[n], o)),
    )
    return lignes.length ? lignes.map((ligne) => lireChamps(champs, ligne, o)) : defaut
  },
  semer: (lignes, s) => Promise.all(lignes.map((l) => semerChamps(champs, l, s))),
})

export function lireChamps<F extends AnyChamps>(
  champs: F,
  doc: Record<string, unknown> | null | undefined,
  o: Outils,
): Valeurs<F> {
  return Object.fromEntries(
    Object.entries(champs as Champs).map(([n, c]) => [n, c.lire(doc?.[n], o)]),
  ) as Valeurs<F>
}

async function semerChamps<F extends AnyChamps>(champs: F, valeurs: Valeurs<F>, s: Semeur) {
  const out: Record<string, unknown> = {}
  for (const [n, c] of Object.entries(champs as Champs)) out[n] = await c.semer((valeurs as Record<string, unknown>)[n], s)
  return out
}

type Section<F extends AnyChamps = AnyChamps> = { label: string; aide?: string; champs: F }
export const section = <F extends AnyChamps>(label: string, champs: F, aide?: string): Section<F> => ({ label, aide, champs })

export type Page<S extends Record<string, Section> = Record<string, Section>> = {
  slug: string
  label: string
  /** Adresse de la page sur le site, pour le lien « Voir la page ». */
  chemin: string | null
  sections: S
}
export type Contenu<P> = P extends Page<infer S> ? { [K in keyof S]: Valeurs<S[K]['champs']> } : never

export const definirPage = <S extends Record<string, Section>>(p: Page<S>): Page<S> => p

export function lirePage<S extends Record<string, Section>>(
  p: Page<S>,
  doc: Record<string, unknown> | null | undefined,
  o: Outils,
): Contenu<Page<S>> {
  return Object.fromEntries(
    Object.entries(p.sections).map(([n, s]) => [n, lireChamps(s.champs, doc?.[n] as Record<string, unknown> | undefined, o)]),
  ) as Contenu<Page<S>>
}

const estVide = (v: unknown) => v == null || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.length)

/** Complète un document avec les contenus d'origine, sans toucher à ce qui est déjà saisi. Null : rien à ajouter. */
export async function completerPage(p: Page, doc: Record<string, unknown>, s: Semeur) {
  let ajouts = 0
  const out: Record<string, Record<string, unknown>> = {}
  for (const [n, sec] of Object.entries(p.sections)) {
    const actuel = { ...((doc[n] as Record<string, unknown>) ?? {}) }
    for (const [c, champ] of Object.entries(sec.champs as Champs)) {
      if (!estVide(actuel[c])) continue
      const v = await champ.semer(champ.defaut, s)
      if (estVide(v)) continue
      actuel[c] = v
      ajouts++
    }
    out[n] = actuel
  }
  return ajouts ? { data: out, ajouts } : null
}

/** Référencement : même onglet sur chaque page. */
export const seo = (titreGoogle: string, description: string, image: string) =>
  section(
    'Google et partage',
    {
      titre: texte('Titre dans Google', titreGoogle, { aide: '60 caractères environ.', max: 90 }),
      description: texte('Description dans Google', description, { aide: '160 caractères environ.', max: 220 }),
      image: photo('Image de partage (Facebook, WhatsApp…)', {
        src: `/labaya-v2/partage/${image}-v1.jpg`,
        width: 1200,
        height: 630,
        alt: titreGoogle,
      }),
    },
    'Ce que Google et les réseaux sociaux affichent pour cette page.',
  )

/** Le global Payload d'une page : un onglet par section. */
export const globalDePage = (p: Page): GlobalConfig => ({
  slug: p.slug,
  label: p.label,
  admin: {
    group: 'Pages du site',
    ...(p.chemin === null ? {} : { preview: () => ACCUEIL + p.chemin }),
    description: 'Chaque onglet est une partie de la page. Un champ vide garde le contenu d’origine du site.',
  },
  access: { read: () => true, update: isAdminOrEditor },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: Object.entries(p.sections).map(
        ([name, s]): Tab => ({
          name,
          label: s.label,
          description: s.aide,
          fields: Object.entries(s.champs).map(([n, c]) => c.field(n)),
        }),
      ),
    },
  ],
})
