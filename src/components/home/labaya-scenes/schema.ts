export type Language = 'fr' | 'ar'
export type Label = Record<Language, string>
export type Picture = { src: string; width: number; height: number }
export type Product = {
  image: Picture
  label: Label
  slot: 'nw' | 'ne' | 'sw' | 'se' | 'south' | 'front' | 'back'
  /** Marque affichée sur la carte, dans le nom accessible et la fenêtre. Par défaut : The Nile. */
  brand?: string
}
export type Scene = {
  id: 'legumes' | 'fruits' | 'frites' | 'mamie' | 'chef' | 'restaurateur'
  title: Label
  main: Picture
  duration: number
  products: Product[]
}
