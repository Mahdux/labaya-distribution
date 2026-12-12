export type Language = 'fr' | 'ar'
export type Picture = { src: string; width: number; height: number }
export type Product = {
  image: Picture
  /** Clé de traduction : home.scenes.products.<name> */
  name: 'mais' | 'brocoli' | 'carottes' | 'petitsPois' | 'fraise' | 'myrtille' | 'mure' | 'framboise' | 'mangue' | 'frites' | 'wedges' | 'ailHache' | 'macedoine'
  slot: 'nw' | 'ne' | 'sw' | 'se' | 'south' | 'front' | 'back'
  /** Marque affichée sur la carte, dans le nom accessible et la fenêtre. Par défaut : The Nile. */
  brand?: string
}
export type Scene = {
  id: 'legumes' | 'fruits' | 'frites' | 'mamie' | 'chef' | 'restaurateur'
  main: Picture
  duration: number
  products: Product[]
}
