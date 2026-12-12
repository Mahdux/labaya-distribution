import type { Scene } from './schema'

// Durées en millisecondes, fondu compris. L’ordre du tableau détermine la lecture.
export const scenes: Scene[] = [
  {
    id: 'legumes',
    title: {
      fr: 'Bol de légumes',
      ar: 'طبق الخضروات',
    },
    main: {
      src: '/images/hero/labaya-scenes/bol-legumes.webp',
      width: 1774,
      height: 887,
    },
    duration: 8000,
    products: [
      {
        slot: 'nw',
        label: {
          fr: 'Maïs doux',
          ar: 'ذرة حلوة',
        },
        image: {
          src: '/images/hero/labaya-scenes/mais.webp',
          width: 530,
          height: 725,
        },
      },
      {
        slot: 'ne',
        label: {
          fr: 'Brocoli',
          ar: 'بروكلي',
        },
        image: {
          src: '/images/hero/labaya-scenes/brocoli.webp',
          width: 530,
          height: 680,
        },
      },
      {
        slot: 'sw',
        label: {
          fr: 'Carottes',
          ar: 'جزر',
        },
        image: {
          src: '/images/hero/labaya-scenes/carottes.webp',
          width: 530,
          height: 687,
        },
      },
      {
        slot: 'se',
        label: {
          fr: 'Petits pois',
          ar: 'بازلاء',
        },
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
    title: {
      fr: 'Bol de fruits',
      ar: 'طبق الفواكه',
    },
    main: {
      src: '/images/hero/labaya-scenes/bol-fruits.webp',
      width: 961,
      height: 887,
    },
    duration: 7000,
    products: [
      {
        slot: 'nw',
        label: {
          fr: 'Fraise',
          ar: 'فراولة',
        },
        image: {
          src: '/images/hero/labaya-scenes/fraise.webp',
          width: 530,
          height: 705,
        },
      },
      {
        slot: 'ne',
        label: {
          fr: 'Myrtille',
          ar: 'توت أزرق',
        },
        image: {
          src: '/images/hero/labaya-scenes/myrtille.webp',
          width: 530,
          height: 702,
        },
      },
      {
        slot: 'sw',
        label: {
          fr: 'Mûre',
          ar: 'توت أسود',
        },
        image: {
          src: '/images/hero/labaya-scenes/mure.webp',
          width: 530,
          height: 706,
        },
      },
      {
        slot: 'south',
        label: {
          fr: 'Framboise',
          ar: 'توت أحمر',
        },
        image: {
          src: '/images/hero/labaya-scenes/framboise.webp',
          width: 530,
          height: 706,
        },
      },
      {
        slot: 'se',
        label: {
          fr: 'Mangue',
          ar: 'مانجو',
        },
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
    title: {
      fr: 'Frites et wedges',
      ar: 'بطاطس مقلية وودجز',
    },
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
        label: {
          fr: 'Frites',
          ar: 'بطاطس مقلية',
        },
        image: {
          src: '/images/hero/labaya-scenes/hot-crispy-pommes-frites-450g.webp',
          width: 1254,
          height: 1254,
        },
      },
      {
        // En bas à droite, du côté des quartiers.
        slot: 'se',
        brand: 'Crown',
        label: {
          fr: 'Wedges',
          ar: 'بطاطس ودجز',
        },
        image: {
          src: '/images/hero/labaya-scenes/crown-pommes-frites-wedges.webp',
          width: 1254,
          height: 1254,
        },
      },
    ],
  },
  {
    id: 'mamie',
    title: {
      fr: 'La cuisine de Mamie',
      ar: 'مطبخ جدّتي',
    },
    main: {
      src: '/images/hero/labaya-scenes/mamie.webp',
      width: 1289,
      height: 1220,
    },
    duration: 6500,
    products: [
      {
        slot: 'nw',
        label: {
          fr: 'Carottes',
          ar: 'جزر',
        },
        image: {
          src: '/images/hero/labaya-scenes/carottes.webp',
          width: 530,
          height: 687,
        },
      },
      {
        slot: 'ne',
        label: {
          fr: 'Petits pois',
          ar: 'بازلاء',
        },
        image: {
          src: '/images/hero/labaya-scenes/petits-pois.webp',
          width: 530,
          height: 697,
        },
      },
    ],
  },
  {
    id: 'chef',
    title: {
      fr: 'Le chef',
      ar: 'مطبخ الشيف',
    },
    main: {
      src: '/images/hero/labaya-scenes/chef.webp',
      width: 1266,
      height: 1243,
    },
    duration: 6500,
    products: [
      {
        slot: 'nw',
        label: {
          fr: 'Maïs doux',
          ar: 'ذرة حلوة',
        },
        image: {
          src: '/images/hero/labaya-scenes/mais.webp',
          width: 530,
          height: 725,
        },
      },
      {
        slot: 'ne',
        label: {
          fr: 'Brocoli',
          ar: 'بروكلي',
        },
        image: {
          src: '/images/hero/labaya-scenes/brocoli.webp',
          width: 530,
          height: 680,
        },
      },
    ],
  },
  {
    id: 'restaurateur',
    title: {
      fr: 'Le restaurateur',
      ar: 'صاحب المطعم',
    },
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
        label: {
          fr: 'Frites',
          ar: 'بطاطس مقلية',
        },
        image: {
          src: '/images/hero/labaya-scenes/hot-crispy-pommes-frites-450g.webp',
          width: 1254,
          height: 1254,
        },
      },
      {
        slot: 'ne',
        brand: 'Crown',
        label: {
          fr: 'Wedges',
          ar: 'بطاطس ودجز',
        },
        image: {
          src: '/images/hero/labaya-scenes/crown-pommes-frites-wedges.webp',
          width: 1254,
          height: 1254,
        },
      },
    ],
  },
]
