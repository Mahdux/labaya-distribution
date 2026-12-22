/*
 * Langues du site V2. Fichier sans import : il sert au serveur comme au navigateur.
 * Le français est à la racine du site, l'arabe sous /ar.
 */
export const LANGUES = ['fr', 'ar'] as const
export type Langue = (typeof LANGUES)[number]
export const autreLangue = (l: Langue): Langue => (l === 'fr' ? 'ar' : 'fr')
export const sens = (l: Langue) => (l === 'ar' ? 'rtl' : 'ltr')

/** Remplace {produit}, {nom}, {n}… dans un texte. Une valeur inconnue reste telle quelle. */
export const remplacer = (texte: string, valeurs: Record<string, string | number>) =>
  texte.replace(/\{(\w+)\}/g, (entier, cle: string) => (cle in valeurs ? String(valeurs[cle]) : entier))

/** Un texte par forme du pluriel : deux en français, jusqu'à six en arabe. */
export type Formes = { other: string } & Partial<Record<Intl.LDMLPluralRule, string>>

/** « 1 produit », « 3 produits », « منتجان ». {n} est remplacé par le nombre. */
export const compter = (langue: Langue, formes: Formes, n: number, valeurs: Record<string, string | number> = {}) =>
  remplacer(formes[new Intl.PluralRules(langue).select(n)] ?? formes.other, { n, ...valeurs })

/** Vrai quand le texte contient au moins une lettre arabe. */
export const estArabe = (t: string) => /\p{Script=Arabic}/u.test(t)
