import type { Photo } from './champs'

/* Produits, recettes et magasins tels que le site V2 les affiche, quelle que soit leur origine. */

export type Famille = 'legumes' | 'fruits' | 'frites'
export type Conseil = { icone: string; titre: string; texte: string }
export type IdeeRecette = { title: string; time: string; portions: string; ingredients: string[]; steps: string[] }

export type Fiche = {
  /** Adresse de la page : /produits/<slug>. C'est aussi l'identifiant du produit sur tout le site. */
  slug: string
  /** Numéro dans la base : absent quand le contenu d'origine est affiché. */
  dbId?: number
  name: string
  brand: string
  family: Famille
  /** « 400 g », « En sachet », « 7 × 7 mm · 2,5 kg »… */
  format: string
  /** « les brocolis », « la macédoine »… */
  the: string
  /** Mot en italique dans le titre : surgelés / surgelée… */
  frozen: string
  lead: string
  /** Description pour Google, quand l’accroche seule est trop courte. */
  description?: string
  ingredient: string
  prep: string
  origine: string
  conservation: string
  nutrition: Array<{ label: string; value: string; detail: boolean }>
  photo: Photo
  sachet?: Photo
  galerie: Photo[]
  /** Conseils propres au produit, à la place de ceux de sa famille. */
  conseils?: Conseil[]
  /** Idée recette propre au produit, quand aucune recette du site ne l'utilise. */
  idee?: IdeeRecette
  /** PDF ajouté à la main : il remplace la fiche générée par le site. */
  pdf?: string
}

export type Categorie = 'Légumes' | 'Fruits' | 'Frites'
export type Recette = {
  slug: string
  title: string
  /** Fin du titre, affichée en italique. */
  accent: string
  image: Photo
  minutes: number
  time: string
  portions: string
  difficulte: string
  ingredients: string[]
  steps: string[]
  category: Categorie
  /** Adresses (slugs) des produits utilisés, le principal en premier. */
  produits: string[]
  description?: string
}
export type Catalogue = { fiches: Fiche[]; recettes: Recette[] }

export type Magasin = {
  id: string
  name: string
  zone: string
  city: string
  district: string
  address: string
  products: Categorie[]
}
export type Magasins = {
  zones: string[]
  magasins: Magasin[]
  villesProches: Array<{ ville: string; zone: string }>
}

export type Reglages = {
  email: string
  phone: string
  whatsapp: string
  /** Vrai tant que les coordonnées affichées sont celles de la maquette. */
  exemple: boolean
  adresse: string
  horaires: Array<[string, string]>
  lat: number
  lon: number
  nom: string
  facebook?: string
  instagram?: string
  tiktok?: string
}

export const CATEGORIE: Record<Famille, Categorie> = { legumes: 'Légumes', fruits: 'Fruits', frites: 'Frites' }
export const enMinutes = (n: number) => `${n} min`
export const enPersonnes = (n: number) => `${n} personne${n > 1 ? 's' : ''}`
export const lignes = (t?: string | null) =>
  (t ?? '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
