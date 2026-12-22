export type ProductSample = {
  id: string
  name: string
  brand: string
  format: string
  src: string
  srcSet: string
  sizes: string
  width: number
  height: number
  alt: string
}
export const legumes: readonly ProductSample[] = [
  {
    id: 'brocolis',
    name: 'Brocolis',
    brand: 'The Nile',
    format: '400 g',
    src: '/labaya-v2/assets/details/brocolis-400.webp',
    srcSet:
      '/labaya-v2/assets/details/brocolis-240.webp 240w, /labaya-v2/assets/details/brocolis-400.webp 400w, /labaya-v2/assets/details/brocolis-800-v2.webp 800w',
    sizes: '(max-width: 599px) 43vw, (max-width: 1650px) 14vw, 222px',
    width: 400,
    height: 600,
    alt: 'Fleurettes de brocoli',
  },
  {
    id: 'macedoine',
    name: 'Macédoine de légumes',
    brand: 'The Nile',
    format: '400 g',
    src: '/labaya-v2/assets/details/macedoine-400.webp',
    srcSet:
      '/labaya-v2/assets/details/macedoine-240.webp 240w, /labaya-v2/assets/details/macedoine-400.webp 400w, /labaya-v2/assets/details/macedoine-800.webp 800w',
    sizes: '(max-width: 599px) 43vw, (max-width: 1650px) 14vw, 222px',
    width: 400,
    height: 600,
    alt: 'Macédoine de légumes',
  },
  {
    id: 'petits-pois',
    name: 'Petits pois',
    brand: 'The Nile',
    format: '2,5 kg',
    src: '/labaya-v2/assets/details/petits-pois-400.webp',
    srcSet:
      '/labaya-v2/assets/details/petits-pois-240.webp 240w, /labaya-v2/assets/details/petits-pois-400.webp 400w, /labaya-v2/assets/details/petits-pois-800.webp 800w',
    sizes: '(max-width: 599px) 43vw, (max-width: 1650px) 14vw, 222px',
    width: 400,
    height: 600,
    alt: 'Petits pois',
  },
  {
    id: 'artichauts',
    name: 'Artichauts',
    brand: 'The Nile',
    format: '1 kg',
    src: '/labaya-v2/assets/details/artichauts-400.webp',
    srcSet:
      '/labaya-v2/assets/details/artichauts-240.webp 240w, /labaya-v2/assets/details/artichauts-400.webp 400w, /labaya-v2/assets/details/artichauts-800.webp 800w',
    sizes: '(max-width: 599px) 43vw, (max-width: 1650px) 14vw, 222px',
    width: 400,
    height: 600,
    alt: 'Fonds d’artichaut',
  },
  {
    id: 'mais',
    name: 'Maïs doux',
    brand: 'The Nile',
    format: 'En sachet',
    src: '/labaya-v2/assets/details/mais-400.webp',
    srcSet:
      '/labaya-v2/assets/details/mais-240.webp 240w, /labaya-v2/assets/details/mais-400.webp 400w, /labaya-v2/assets/details/mais-800.webp 800w',
    sizes: '(max-width: 599px) 43vw, (max-width: 1650px) 14vw, 222px',
    width: 400,
    height: 600,
    alt: 'Grains de maïs doux',
  },
  {
    id: 'carottes',
    name: 'Carottes',
    brand: 'The Nile',
    format: '400 g',
    src: '/labaya-v2/assets/details/carottes-400.webp',
    srcSet:
      '/labaya-v2/assets/details/carottes-240.webp 240w, /labaya-v2/assets/details/carottes-400.webp 400w, /labaya-v2/assets/details/carottes-800.webp 800w',
    sizes: '(max-width: 599px) 43vw, (max-width: 1650px) 14vw, 222px',
    width: 400,
    height: 600,
    alt: 'Rondelles de carottes',
  },
  {
    id: 'gombos',
    name: 'Gombos',
    brand: 'The Nile',
    format: '400 g',
    src: '/labaya-v2/assets/details/gombos-400.webp',
    srcSet:
      '/labaya-v2/assets/details/gombos-240.webp 240w, /labaya-v2/assets/details/gombos-400.webp 400w, /labaya-v2/assets/details/gombos-800.webp 800w',
    sizes: '(max-width: 599px) 43vw, (max-width: 1650px) 14vw, 222px',
    width: 400,
    height: 600,
    alt: 'Gombos fins',
  },
  {
    id: 'haricots',
    name: 'Haricots verts',
    brand: 'The Nile',
    format: 'En sachet',
    src: '/labaya-v2/assets/details/haricots-400.webp',
    srcSet:
      '/labaya-v2/assets/details/haricots-400.webp 400w, /labaya-v2/assets/details/haricots-800.webp 800w, /labaya-v2/assets/details/haricots-1600.webp 1600w, /labaya-v2/assets/details/haricots-2800.webp 2800w',
    sizes: '(max-width: 599px) 110vw, (max-width: 1650px) 36vw, 560px',
    width: 400,
    height: 169,
    alt: 'Haricots verts coupés',
  },
  {
    id: 'ail',
    name: 'Ail haché',
    brand: 'The Nile',
    format: '400 g',
    src: '/labaya-v2/assets/details/ail-400.webp',
    srcSet:
      '/labaya-v2/assets/details/ail-240.webp 240w, /labaya-v2/assets/details/ail-400.webp 400w, /labaya-v2/assets/details/ail-800.webp 800w',
    sizes: '(max-width: 599px) 43vw, (max-width: 1650px) 14vw, 222px',
    width: 400,
    height: 600,
    alt: 'Ail haché',
  },
]
export const fruits: readonly ProductSample[] = [
  {
    id: 'fraises',
    name: 'Fraises',
    brand: 'The Nile',
    format: '400 g',
    src: '/labaya-v2/assets/details/fraises-400.webp',
    srcSet:
      '/labaya-v2/assets/details/fraises-240.webp 240w, /labaya-v2/assets/details/fraises-400.webp 400w, /labaya-v2/assets/details/fraises-800.webp 800w',
    sizes: '(max-width: 599px) 43vw, (max-width: 1650px) 14vw, 222px',
    width: 400,
    height: 600,
    alt: 'Fraises équeutées',
  },
  {
    id: 'mangues',
    name: 'Mangues',
    brand: 'The Nile',
    format: '400 g',
    src: '/labaya-v2/assets/details/mangues-400.webp',
    srcSet:
      '/labaya-v2/assets/details/mangues-240.webp 240w, /labaya-v2/assets/details/mangues-400.webp 400w, /labaya-v2/assets/details/mangues-800.webp 800w',
    sizes: '(max-width: 599px) 43vw, (max-width: 1650px) 14vw, 222px',
    width: 400,
    height: 600,
    alt: 'Tranches de mangue',
  },
  {
    id: 'myrtilles',
    name: 'Myrtilles',
    brand: 'The Nile',
    format: '300 g',
    src: '/labaya-v2/assets/details/myrtilles-400.webp',
    srcSet:
      '/labaya-v2/assets/details/myrtilles-240.webp 240w, /labaya-v2/assets/details/myrtilles-400.webp 400w, /labaya-v2/assets/details/myrtilles-800.webp 800w',
    sizes: '(max-width: 599px) 43vw, (max-width: 1650px) 14vw, 222px',
    width: 400,
    height: 600,
    alt: 'Myrtilles',
  },
  {
    id: 'framboises',
    name: 'Framboises',
    brand: 'The Nile',
    format: '300 g',
    src: '/labaya-v2/assets/details/framboises-400.webp',
    srcSet:
      '/labaya-v2/assets/details/framboises-240.webp 240w, /labaya-v2/assets/details/framboises-400.webp 400w, /labaya-v2/assets/details/framboises-800.webp 800w',
    sizes: '(max-width: 599px) 43vw, (max-width: 1650px) 14vw, 222px',
    width: 400,
    height: 600,
    alt: 'Framboises',
  },
  {
    id: 'mures',
    name: 'Mûres',
    brand: 'The Nile',
    format: '300 g',
    src: '/labaya-v2/assets/details/mures-400.webp',
    srcSet:
      '/labaya-v2/assets/details/mures-240.webp 240w, /labaya-v2/assets/details/mures-400.webp 400w, /labaya-v2/assets/details/mures-800.webp 800w',
    sizes: '(max-width: 599px) 43vw, (max-width: 1650px) 14vw, 222px',
    width: 400,
    height: 600,
    alt: 'Mûres',
  },
  {
    id: 'grenades',
    name: 'Grenades',
    brand: 'The Nile',
    format: '400 g',
    src: '/labaya-v2/assets/details/grenades-400.webp',
    srcSet:
      '/labaya-v2/assets/details/grenades-240.webp 240w, /labaya-v2/assets/details/grenades-400.webp 400w, /labaya-v2/assets/details/grenades-800.webp 800w',
    sizes: '(max-width: 599px) 43vw, (max-width: 1650px) 14vw, 222px',
    width: 400,
    height: 600,
    alt: 'Grains de grenade',
  },
]
export const frites: readonly ProductSample[] = [
  {
    id: 'wedges',
    name: 'Potato Wedges',
    brand: 'Crown',
    format: 'Quartiers de pommes de terre',
    src: '/labaya-v2/assets/details/wedges-400.webp',
    srcSet:
      '/labaya-v2/assets/details/wedges-240.webp 240w, /labaya-v2/assets/details/wedges-400.webp 400w, /labaya-v2/assets/details/wedges-800.webp 800w',
    sizes: '(max-width: 599px) 43vw, (max-width: 1650px) 14vw, 222px',
    width: 400,
    height: 600,
    alt: 'Quartiers de pommes de terre dorés',
  },
  {
    id: 'allumettes',
    name: 'Frites allumettes',
    brand: 'Hot & Crispy',
    format: '7 × 7 mm · 2,5 kg',
    src: '/labaya-v2/assets/details/allumettes-400.webp',
    srcSet:
      '/labaya-v2/assets/details/allumettes-240.webp 240w, /labaya-v2/assets/details/allumettes-400.webp 400w, /labaya-v2/assets/details/allumettes-736.webp 736w',
    sizes: '(max-width: 599px) 43vw, (max-width: 1650px) 14vw, 222px',
    width: 400,
    height: 711,
    alt: 'Frites allumettes',
  },
  {
    id: 'classiques',
    name: 'Pommes frites',
    brand: 'Crown',
    format: 'Coupe classique',
    src: '/labaya-v2/assets/details/classiques-400.webp',
    srcSet:
      '/labaya-v2/assets/details/classiques-240.webp 240w, /labaya-v2/assets/details/classiques-400.webp 400w, /labaya-v2/assets/details/classiques-800.webp 800w',
    sizes: '(max-width: 599px) 43vw, (max-width: 1650px) 14vw, 222px',
    width: 400,
    height: 600,
    alt: 'Pommes frites Crown',
  },
  {
    id: 'croustillantes',
    name: 'Frites croustillantes',
    brand: 'Hot & Crispy',
    format: '450 g',
    src: '/labaya-v2/assets/details/croustillantes-400.webp',
    srcSet:
      '/labaya-v2/assets/details/croustillantes-240.webp 240w, /labaya-v2/assets/details/croustillantes-400.webp 400w, /labaya-v2/assets/details/croustillantes-800.webp 800w',
    sizes: '(max-width: 599px) 43vw, (max-width: 1650px) 14vw, 222px',
    width: 400,
    height: 600,
    alt: 'Frites croustillantes',
  },
  {
    id: 'larges',
    name: 'Frites 10 × 10 mm',
    brand: 'Hot & Crispy',
    format: '10 × 10 mm · 2,5 kg',
    src: '/labaya-v2/assets/details/larges-400.webp',
    srcSet:
      '/labaya-v2/assets/details/larges-240.webp 240w, /labaya-v2/assets/details/larges-400.webp 400w, /labaya-v2/assets/details/larges-800.webp 800w',
    sizes: '(max-width: 599px) 43vw, (max-width: 1650px) 14vw, 222px',
    width: 400,
    height: 600,
    alt: 'Frites 10 × 10 mm',
  },
]
