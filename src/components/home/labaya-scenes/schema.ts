export type Language = 'fr' | 'ar'
export type Label = Record<Language, string>
export type Picture = { src: string; width: number; height: number }
export type Product = {
  image: Picture
  label: Label
  slot: 'nw' | 'ne' | 'sw' | 'se' | 'south' | 'front' | 'back'
}
export type Scene = {
  id: 'legumes' | 'fruits' | 'mamie' | 'chef'
  title: Label
  main: Picture
  duration: number
  products: Product[]
}
