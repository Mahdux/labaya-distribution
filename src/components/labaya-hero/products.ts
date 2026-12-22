export const products = {
  wedges: {
    slug: 'wedges',
    brand: 'Crown',
    title: 'Potato Wedges',
    image: 'wedges-800.webp',
    intro:
      'Des quartiers épais de pommes de terre à la peau dorée. Leur coupe généreuse garde un cœur fondant après cuisson.',
    idea: 'Servez-les avec une sauce au yaourt, au citron et à la harissa.',
  },
  frites: {
    slug: 'allumettes',
    brand: 'Hot & Crispy',
    title: 'Frites allumettes',
    image: 'allumettes-736.webp',
    intro:
      'Une coupe fine et régulière pour des frites croustillantes qui accompagnent aussi bien un sandwich qu’une assiette de grillades.',
    idea: 'Ajoutez une pincée de paprika fumé et servez avec une mayonnaise au citron confit.',
  },
  brocolis: {
    slug: 'brocolis',
    brand: 'The Nile',
    title: 'Brocolis',
    image: 'brocolis-800.webp',
    intro:
      'Des fleurettes vertes pour les veloutés, les gratins et les poêlées de légumes.',
    idea: 'Préparez un gratin de brocolis et de pommes de terre, relevé d’une pointe de muscade.',
  },
  fraises: {
    slug: 'fraises',
    brand: 'The Nile',
    title: 'Fraises',
    image: 'fraises-800.webp',
    intro:
      'Une note fruitée pour les garnitures de tartes, les confitures et les sauces pour desserts.',
    idea: 'Préparez un coulis de fraises à la fleur d’oranger pour napper une panna cotta.',
  },
  pois: {
    slug: 'petits-pois',
    brand: 'The Nile',
    title: 'Petits pois',
    image: 'petits-pois-800.webp',
    intro:
      'Les petits pois apportent leur douceur aux plats en sauce, aux soupes et aux accompagnements.',
    idea: 'Faites mijoter un ragoût de petits pois et de fonds d’artichauts aux épices.',
  },
  framboises: {
    slug: 'framboises',
    brand: 'The Nile',
    title: 'Framboises',
    image: 'framboises-800.webp',
    intro:
      'Un fruit acidulé qui équilibre les saveurs douces des pâtisseries au chocolat et des desserts crémeux.',
    idea: 'Tamisez une compotée de framboises pour réaliser un cœur fruité dans un gâteau au chocolat.',
  },
  haricots: {
    slug: 'haricots',
    brand: 'The Nile',
    title: 'Haricots verts',
    image: 'haricots-1600.webp',
    intro:
      'Un légume facile à associer à vos grillades ou à intégrer dans une salade composée.',
    idea: 'Après cuisson, faites revenir les haricots avec de l’ail et quelques amandes effilées.',
  },
  myrtilles: {
    slug: 'myrtilles',
    brand: 'The Nile',
    title: 'Myrtilles',
    image: 'myrtilles-800.webp',
    intro:
      'De petites baies à la couleur profonde, à incorporer aux gâteaux ou à transformer en compote.',
    idea: 'Ajoutez les myrtilles dans une pâte à muffins au citron avant d’enfourner.',
  },
}
export const slides: [keyof typeof products, number, number][][] = [
  [
    ['frites', 34, 36],
    ['wedges', 72, 60],
  ],
  [
    ['brocolis', 26, 35],
    ['pois', 62, 33.8],
    ['haricots', 50, 76],
  ],
  [
    ['fraises', 37, 27],
    ['myrtilles', 80, 45],
    ['framboises', 47, 80],
  ],
]
