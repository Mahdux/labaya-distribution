/*
 * Contenu d'origine des fiches produit : il remplit le back-office une première fois
 * (`pnpm contenu:v2`) et s'affiche tant que la base de données n'est pas disponible.
 * Pour modifier un produit en ligne, passer par le back-office, pas par ce fichier.
 *
 * Valeurs nutritionnelles indicatives (moyennes proches de la table Ciqual) :
 * l'étiquette de chaque sachet fait foi.
 */
export type Nutrition = {
  kj: number
  kcal: number
  fat: number
  sat: number
  carbs: number
  sugars: number
  fiber: number
  protein: number
  salt: number
}
export type Extra = {
  /** « les brocolis », « la macédoine »… */
  the: string
  /** Mot en italique dans le titre : surgelés / surgelée… */
  frozen: string
  lead: string
  /** Description pour Google, quand l’accroche seule est trop courte. */
  description?: string
  ingredient: string
  prep: string
  nutrition: Nutrition
  photo: string
  photoWidth: number
  photoHeight: number
  /** Photo du sachet de CE produit. À laisser vide tant qu'on n'a pas la vraie photo. */
  sachet?: string
  recipe?: string
}

const n = (
  kj: number,
  kcal: number,
  fat: number,
  sat: number,
  carbs: number,
  sugars: number,
  fiber: number,
  protein: number,
  salt: number,
): Nutrition => ({ kj, kcal, fat, sat, carbs, sugars, fiber, protein, salt })

const D = '/labaya-v2/assets/details/'
const SACHET = '/labaya-v2/assets/sachets/'
const tall = (id: string) => ({ photo: `${D}${id}-800.webp`, photoWidth: 800, photoHeight: 1200 })

export const extras: Record<string, Extra> = {
  brocolis: {
    the: 'les brocolis',
    frozen: 'surgelés',
    lead: 'Des fleurettes prêtes à cuire. Prélevez la quantité qu’il vous faut pour une poêlée, un gratin ou un velouté.',
    ingredient: 'Brocoli en fleurettes.',
    prep: 'À cuire',
    nutrition: n(110, 26, 0.42, 0.08, 1.5, 1.24, 2.75, 2.78, 0.05),
    photo: `${D}brocolis-1024-v2.webp`,
    photoWidth: 1024,
    photoHeight: 1536,
    sachet: `${SACHET}brocolis.webp`,
    recipe: 'recipe-brocolis',
  },
  macedoine: {
    the: 'la macédoine',
    frozen: 'surgelée',
    lead: 'Carottes, petits pois, haricots et navets en dés réguliers, pour une salade composée ou un accompagnement en quelques minutes.',
    ingredient: 'Carottes, petits pois, haricots verts, navets, en proportions variables.',
    prep: 'À cuire',
    nutrition: n(193, 46, 0.4, 0.08, 6.5, 3.2, 3.3, 2.6, 0.05),
    ...tall('macedoine'),
    sachet: `${SACHET}macedoine.webp`,
  },
  'petits-pois': {
    the: 'les petits pois',
    frozen: 'surgelés',
    lead: 'Des petits pois tendres et sucrés, à cuisiner seuls, en jardinière ou en velouté.',
    ingredient: 'Petits pois.',
    prep: 'À cuire',
    nutrition: n(305, 73, 0.5, 0.1, 9.6, 4.4, 5.1, 5.4, 0.01),
    ...tall('petits-pois'),
    sachet: `${SACHET}pois.webp`,
    recipe: 'recipe-pois',
  },
  artichauts: {
    the: 'les artichauts',
    frozen: 'surgelés',
    lead: 'Des fonds d’artichaut parés, prêts pour un tajine, une farce ou une poêlée de légumes.',
    ingredient: 'Fonds d’artichaut.',
    prep: 'À cuire',
    nutrition: n(146, 35, 0.2, 0.05, 3.6, 1.0, 5.0, 2.4, 0.12),
    ...tall('artichauts'),
    sachet: `${SACHET}artichauts.webp`,
  },
  mais: {
    the: 'le maïs doux',
    frozen: 'surgelé',
    lead: 'Des grains de maïs doux et croquants pour les salades, les pizzas et les accompagnements.',
    ingredient: 'Grains de maïs doux.',
    prep: 'À cuire',
    nutrition: n(374, 89, 1.2, 0.2, 16.5, 3.8, 2.4, 3.0, 0.01),
    ...tall('mais'),
  },
  carottes: {
    the: 'les carottes',
    frozen: 'surgelées',
    lead: 'Des rondelles de carottes régulières, prêtes à mijoter, à glacer ou à mixer en velouté.',
    ingredient: 'Carottes en rondelles.',
    prep: 'À cuire',
    nutrition: n(138, 33, 0.3, 0.05, 5.6, 4.2, 2.8, 0.7, 0.1),
    ...tall('carottes'),
    sachet: `${SACHET}carottes.webp`,
    recipe: 'recipe-carottes',
  },
  gombos: {
    the: 'les gombos',
    frozen: 'surgelés',
    lead: 'Des gombos fins et entiers, pour les plats mijotés à la tomate et les sauces de la cuisine méditerranéenne.',
    ingredient: 'Gombos entiers.',
    prep: 'À cuire',
    nutrition: n(130, 31, 0.2, 0.04, 4.4, 2.6, 3.2, 1.8, 0.01),
    ...tall('gombos'),
    sachet: `${SACHET}gombos.webp`,
  },
  haricots: {
    the: 'les haricots verts',
    frozen: 'surgelés',
    lead: 'Des haricots verts coupés, à cuire à la vapeur ou à faire sauter à l’ail.',
    ingredient: 'Haricots verts coupés.',
    prep: 'À cuire',
    nutrition: n(121, 29, 0.2, 0.05, 3.6, 1.8, 3.0, 1.8, 0.01),
    photo: `${D}haricots-1600.webp`,
    photoWidth: 1600,
    photoHeight: 674,
  },
  ail: {
    the: 'l’ail haché',
    frozen: 'surgelé',
    lead: 'De l’ail déjà haché, à doser à la cuillère : plus besoin d’éplucher pour parfumer sauces et marinades.',
    ingredient: 'Ail haché.',
    prep: 'À cuire',
    nutrition: n(552, 131, 0.5, 0.1, 24, 1.2, 4.5, 6.0, 0.04),
    ...tall('ail'),
  },
  fraises: {
    the: 'les fraises',
    frozen: 'surgelées',
    lead: 'Des fraises équeutées, pour les smoothies, les coulis et les desserts toute l’année.',
    ingredient: 'Fraises.',
    prep: 'Décongeler ou cuire',
    nutrition: n(134, 32, 0.3, 0.02, 6.0, 5.0, 2.0, 0.7, 0.01),
    ...tall('fraises'),
    sachet: `${SACHET}fraises.webp`,
  },
  mangues: {
    the: 'les mangues',
    frozen: 'surgelées',
    lead: 'Des tranches de mangue mûre, prêtes pour les smoothies, les salades de fruits et les desserts.',
    ingredient: 'Mangue en tranches.',
    prep: 'Décongeler ou cuire',
    nutrition: n(266, 63, 0.3, 0.07, 13.7, 13.0, 1.7, 0.6, 0.01),
    ...tall('mangues'),
    sachet: `${SACHET}mangues.webp`,
    recipe: 'recipe-mangue',
  },
  myrtilles: {
    the: 'les myrtilles',
    frozen: 'surgelées',
    lead: 'Des myrtilles entières pour les muffins, les compotées et le petit déjeuner.',
    ingredient: 'Myrtilles.',
    prep: 'Décongeler ou cuire',
    nutrition: n(214, 51, 0.3, 0.03, 10.6, 9.0, 2.4, 0.7, 0.01),
    ...tall('myrtilles'),
    sachet: `${SACHET}myrtilles.webp`,
    recipe: 'recipe-myrtilles',
  },
  framboises: {
    the: 'les framboises',
    frozen: 'surgelées',
    lead: 'Des framboises entières pour les coulis, les tartes et les smoothies.',
    ingredient: 'Framboises.',
    prep: 'Décongeler ou cuire',
    nutrition: n(183, 44, 0.3, 0.02, 5.0, 4.5, 6.5, 1.2, 0.01),
    ...tall('framboises'),
    sachet: `${SACHET}framboises.webp`,
  },
  mures: {
    the: 'les mûres',
    frozen: 'surgelées',
    lead: 'Des mûres entières, pour les confitures, les crumbles et les coulis.',
    ingredient: 'Mûres.',
    prep: 'Décongeler ou cuire',
    nutrition: n(188, 45, 0.4, 0.02, 6.2, 6.0, 5.3, 1.2, 0.01),
    ...tall('mures'),
    sachet: `${SACHET}mures.webp`,
  },
  grenades: {
    the: 'les grains de grenade',
    frozen: 'surgelés',
    lead: 'Des grains de grenade déjà égrenés, pour les salades, les desserts et les jus.',
    ingredient: 'Grains de grenade.',
    prep: 'Décongeler',
    nutrition: n(324, 77, 1.2, 0.12, 14.7, 13.7, 4.0, 1.7, 0.01),
    ...tall('grenades'),
    sachet: `${SACHET}grenades.webp`,
  },
  wedges: {
    the: 'les potato wedges',
    frozen: 'surgelés',
    lead: 'Des quartiers de pommes de terre avec la peau, dorés au four ou à la friteuse.',
    description:
      'Des quartiers de pommes de terre avec la peau, dorés au four ou à la friteuse. Potato Wedges surgelés Crown, distribués en Tunisie par LaBaya.',
    ingredient: 'Pommes de terre, huile végétale, épices.',
    prep: 'Au four ou en friteuse',
    nutrition: n(565, 135, 4.6, 0.5, 19.8, 0.5, 2.6, 2.4, 0.6),
    ...tall('wedges'),
    recipe: 'recipe-wedges',
  },
  allumettes: {
    the: 'les frites allumettes',
    frozen: 'surgelées',
    lead: 'Des frites fines de 7 mm, croustillantes et rapides à cuire, pensées pour la restauration.',
    ingredient: 'Pommes de terre, huile végétale.',
    prep: 'Au four ou en friteuse',
    nutrition: n(615, 147, 5.2, 0.6, 21.5, 0.4, 2.2, 2.4, 0.05),
    photo: `${D}allumettes-736.webp`,
    photoWidth: 736,
    photoHeight: 1308,
    recipe: 'recipe-frites',
  },
  classiques: {
    the: 'les pommes frites',
    frozen: 'surgelées',
    lead: 'La coupe classique Crown, moelleuse à cœur et dorée à l’extérieur.',
    description:
      'La coupe classique Crown, moelleuse à cœur et dorée à l’extérieur. Pommes frites surgelées, distribuées en Tunisie par LaBaya.',
    ingredient: 'Pommes de terre, huile végétale.',
    prep: 'Au four ou en friteuse',
    nutrition: n(585, 140, 4.5, 0.5, 21.5, 0.4, 2.2, 2.4, 0.05),
    ...tall('classiques'),
    sachet: '/labaya-v2/assets/crown-pommes-frites.webp',
    recipe: 'recipe-frites',
  },
  croustillantes: {
    the: 'les frites croustillantes',
    frozen: 'surgelées',
    lead: 'Des frites enrobées pour rester croustillantes plus longtemps, en sachet familial de 450 g.',
    ingredient: 'Pommes de terre, huile végétale, enrobage (farine de riz, amidon).',
    prep: 'Au four ou en friteuse',
    nutrition: n(640, 153, 5.6, 0.6, 23.0, 0.5, 2.0, 2.3, 0.3),
    ...tall('croustillantes'),
    sachet: '/labaya-v2/assets/hot-crispy-pommes-frites-450g.webp',
    recipe: 'recipe-frites',
  },
  larges: {
    the: 'les frites 10 × 10 mm',
    frozen: 'surgelées',
    lead: 'Des frites de 10 mm, généreuses et moelleuses, en carton de 2,5 kg pour les cuisines professionnelles.',
    ingredient: 'Pommes de terre, huile végétale.',
    prep: 'Au four ou en friteuse',
    nutrition: n(570, 136, 4.2, 0.5, 21.5, 0.4, 2.3, 2.4, 0.05),
    ...tall('larges'),
    recipe: 'recipe-frites',
  },
}

