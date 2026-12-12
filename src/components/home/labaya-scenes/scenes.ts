import type { Scene } from './schema'

// Textes (titres, noms de produits) : src/messages/fr.json et ar.json, clés home.scenes.*
// Durées en millisecondes, fondu compris. L’ordre du tableau détermine la lecture.
export const scenes: Scene[] = [
  {
    id: 'legumes',
    main: {
      src: '/images/hero/labaya-scenes/bol-legumes.webp',
      width: 1774,
      height: 887,
    },
    duration: 8000,
    products: [
      {
        slot: 'nw',
        name: 'mais',
        image: {
          src: '/images/hero/labaya-scenes/mais.webp',
          width: 530,
          height: 725,
        },
      },
      {
        slot: 'ne',
        name: 'brocoli',
        image: {
          src: '/images/hero/labaya-scenes/brocoli.webp',
          width: 530,
          height: 680,
        },
      },
      {
        slot: 'sw',
        name: 'carottes',
        image: {
          src: '/images/hero/labaya-scenes/carottes.webp',
          width: 530,
          height: 687,
        },
      },
      {
        slot: 'se',
        name: 'petitsPois',
        image: {
          src: '/images/hero/labaya-scenes/petits-pois.webp',
          width: 530,
          height: 697,
        },
      },
    ],
  },
  {
    id: 'fruits',
    main: {
      src: '/images/hero/labaya-scenes/bol-fruits.webp',
      width: 961,
      height: 887,
    },
    duration: 7000,
    products: [
      {
        slot: 'nw',
        name: 'fraise',
        image: {
          src: '/images/hero/labaya-scenes/fraise.webp',
          width: 530,
          height: 705,
        },
      },
      {
        slot: 'ne',
        name: 'myrtille',
        image: {
          src: '/images/hero/labaya-scenes/myrtille.webp',
          width: 530,
          height: 702,
        },
      },
      {
        slot: 'sw',
        name: 'mure',
        image: {
          src: '/images/hero/labaya-scenes/mure.webp',
          width: 530,
          height: 706,
        },
      },
      {
        slot: 'south',
        name: 'framboise',
        image: {
          src: '/images/hero/labaya-scenes/framboise.webp',
          width: 530,
          height: 706,
        },
      },
      {
        slot: 'se',
        name: 'mangue',
        image: {
          src: '/images/hero/labaya-scenes/mangue.webp',
          width: 530,
          height: 708,
        },
      },
    ],
  },
  {
    id: 'frites',
    main: {
      src: '/images/hero/labaya-scenes/bol-frites-wedges.webp',
      width: 1402,
      height: 1122,
    },
    duration: 7000,
    products: [
      {
        // En haut à gauche, du côté des frites fines.
        slot: 'nw',
        brand: 'Hot & Crispy',
        name: 'frites',
        image: {
          src: '/images/hero/labaya-scenes/hot-crispy-pommes-frites-450g.webp',
          width: 880,
          height: 1196,
        },
      },
      {
        // En bas à droite, du côté des quartiers.
        slot: 'se',
        brand: 'Crown',
        name: 'wedges',
        image: {
          src: '/images/hero/labaya-scenes/crown-pommes-frites-wedges.webp',
          width: 988,
          height: 1241,
        },
      },
    ],
  },
  {
    id: 'mamie',
    main: {
      src: '/images/hero/labaya-scenes/mamie.webp',
      width: 1289,
      height: 1220,
    },
    duration: 6500,
    products: [
      {
        slot: 'nw',
        name: 'carottes',
        image: {
          src: '/images/hero/labaya-scenes/carottes.webp',
          width: 530,
          height: 687,
        },
      },
      {
        slot: 'ne',
        name: 'petitsPois',
        image: {
          src: '/images/hero/labaya-scenes/petits-pois.webp',
          width: 530,
          height: 697,
        },
      },
      {
        slot: 'sw',
        name: 'ailHache',
        image: {
          src: '/images/hero/labaya-scenes/ail-hache.webp',
          width: 530,
          height: 737,
        },
      },
    ],
  },
  {
    id: 'chef',
    main: {
      src: '/images/hero/labaya-scenes/chef.webp',
      width: 1266,
      height: 1243,
    },
    duration: 6500,
    products: [
      {
        slot: 'nw',
        name: 'mais',
        image: {
          src: '/images/hero/labaya-scenes/mais.webp',
          width: 530,
          height: 725,
        },
      },
      {
        slot: 'ne',
        name: 'brocoli',
        image: {
          src: '/images/hero/labaya-scenes/brocoli.webp',
          width: 530,
          height: 680,
        },
      },
      {
        slot: 'sw',
        name: 'macedoine',
        image: {
          src: '/images/hero/labaya-scenes/macedoine.webp',
          width: 530,
          height: 739,
        },
      },
    ],
  },
  {
    id: 'restaurateur',
    main: {
      src: '/images/hero/labaya-scenes/restaurateur-vert.webp',
      width: 1254,
      height: 1254,
    },
    duration: 7000,
    products: [
      {
        slot: 'nw',
        brand: 'Hot & Crispy',
        name: 'frites',
        image: {
          src: '/images/hero/labaya-scenes/hot-crispy-pommes-frites-450g.webp',
          width: 880,
          height: 1196,
        },
      },
      {
        slot: 'ne',
        brand: 'Crown',
        name: 'wedges',
        image: {
          src: '/images/hero/labaya-scenes/crown-pommes-frites-wedges.webp',
          width: 988,
          height: 1241,
        },
      },
    ],
  },
]
