import { adresseProduit } from './adresses'
import { legumes, fruits, frites, type ProductSample } from '../catalogue/products'

/*
 * Données des fiches produit de la maquette V2.
 * Valeurs nutritionnelles indicatives (moyennes proches de la table Ciqual) :
 * l'étiquette de chaque sachet fait foi.
 */
export type Family = 'legumes' | 'fruits' | 'frites'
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
type Extra = {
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

const extras: Record<string, Extra> = {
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

export type Fiche = ProductSample & Extra & { family: Family }

const withFamily = (list: readonly ProductSample[], family: Family) =>
  list.map((p) => ({ ...p, ...extras[p.id], family }) as Fiche)

export const fiches: readonly Fiche[] = [
  ...withFamily(legumes, 'legumes'),
  ...withFamily(fruits, 'fruits'),
  ...withFamily(frites, 'frites'),
]

export { adresseProduit, pdfHref, productHref } from './adresses'
export const ficheByAdresse = (adresse: string) =>
  fiches.find((f) => adresseProduit(f.id) === adresse)

/** Les 4 produits suivants de la même famille, en boucle : chaque fiche reçoit autant de liens. */
export const produitsAssocies = (f: Fiche): Fiche[] => {
  const famille = fiches.filter((x) => x.family === f.family)
  const i = famille.findIndex((x) => x.id === f.id)
  return [...famille.slice(i + 1), ...famille.slice(0, i)].slice(0, 4)
}

export const familyLabel: Record<Family, string> = {
  legumes: 'Légumes surgelés',
  fruits: 'Fruits surgelés',
  frites: 'Frites surgelées',
}

/**
 * Conditionnement affiché : « Sachet 400 g », « En sachet », « 7 × 7 mm · 2,5 kg ».
 * Rien quand le format ne décrit que la coupe (« Coupe classique ») : le poids est inconnu.
 */
export const packLabel = (f: Fiche): string | null => {
  if (/^\d+(,\d+)? ?k?g$/.test(f.format)) return `Sachet ${f.format}`
  return /\d ?k?g$|sachet/i.test(f.format) ? f.format : null
}

export const fmt = (v: number) => String(v).replace('.', ',')

export function cookingTips(f: Fiche) {
  if (f.family === 'fruits')
    return [
      { icon: 'cold', title: 'Sans cuisson', text: 'Laissez décongeler la quantité voulue quelques heures au réfrigérateur, sur une assiette.' },
      { icon: 'pot', title: 'En coulis ou compotée', text: 'Faites chauffer les fruits sans les décongeler, à feu doux avec un peu de sucre, puis laissez réduire.' },
      { icon: 'steam', title: 'Au mixeur', text: 'Mixez les fruits directement sortis du congélateur avec un yaourt ou un jus pour un smoothie bien frais.' },
    ]
  if (f.family === 'frites')
    return [
      { icon: 'pan', title: 'Au four', text: 'Étalez les frites sans les décongeler sur une plaque, en une seule couche, à 220 °C. Retournez-les à mi-cuisson.' },
      { icon: 'pot', title: 'À la friteuse', text: 'Plongez les frites dans l’huile chaude à 175 °C, par petites quantités. Égouttez et salez.' },
      { icon: 'steam', title: 'À la friteuse à air', text: 'Remplissez le panier à moitié et secouez-le régulièrement pour une cuisson homogène.' },
    ]
  // L'ail haché parfume un plat, il ne se cuit pas à l'eau comme un légume.
  if (f.id === 'ail')
    return [
      { icon: 'pan', title: 'À la poêle', text: 'Faites revenir l’ail haché sans le décongeler dans un filet d’huile d’olive, à feu doux, pendant 1 minute.' },
      { icon: 'pot', title: 'En sauce', text: 'Ajoutez l’ail haché sans le décongeler dans vos sauces et vos plats mijotés.' },
      { icon: 'cold', title: 'En marinade', text: 'Mélangez l’ail haché avec de l’huile d’olive, du citron et des épices, puis laissez mariner au réfrigérateur.' },
    ]
  return [
    { icon: 'pot', title: 'À l’eau', text: 'Plongez les légumes sans les décongeler dans l’eau bouillante salée. Une fois cuits, égouttez-les.' },
    { icon: 'steam', title: 'À la vapeur', text: 'Répartissez les légumes dans le panier vapeur, couvrez et laissez cuire à cœur.' },
    { icon: 'pan', title: 'À la poêle', text: 'Faites revenir les légumes sans les décongeler dans un filet d’huile d’olive, à feu moyen, en remuant.' },
  ]
}

export const storageTips = [
  { icon: 'storage-date', title: 'Sur le sachet', text: 'Respectez la date indiquée.' },
  { icon: 'cold', title: 'Au congélateur', text: 'Conservez à −18 °C.' },
  { icon: 'storage-bag', title: 'Après ouverture', text: 'Refermez le sachet et remettez-le aussitôt au congélateur. Ne recongelez jamais un produit décongelé.' },
]

/** Pronom complément (les / la / le) accordé au produit. */
export const pron = (f: Fiche) => (f.the.startsWith('les ') ? 'les' : f.the.startsWith('la ') ? 'la' : 'le')

/** Recette générique quand la gamme n’a pas encore sa propre recette. */
export function fallbackRecipe(f: Fiche) {
  const name = f.name.toLowerCase()
  if (f.family === 'fruits')
    return {
      title: `Smoothie aux ${name} et à la banane`,
      time: '5 min',
      portions: '2 personnes',
      image: f.photo,
      ingredients: [`200 g de ${name} The Nile`, '1 banane', '1 yaourt nature', '15 cl de lait ou de jus d’orange'],
      steps: ['Coupez la banane en rondelles.', `Mixez-la avec ${f.the} encore ${f.frozen}, le yaourt et le lait.`, 'Servez aussitôt, bien frais.'],
    }
  if (f.family === 'frites')
    return {
      title: 'Frites dorées à la persillade',
      time: '25 min',
      portions: '4 personnes',
      image: f.photo,
      ingredients: [`750 g de ${name}`, '2 gousses d’ail', '1 bouquet de persil', 'Sel'],
      steps: ['Faites cuire les frites selon les indications du sachet.', 'Hachez l’ail et le persil.', 'Mélangez les frites chaudes avec la persillade et salez.'],
    }
  if (f.id === 'ail')
    return {
      title: 'Sauce tomate à l’ail',
      time: '25 min',
      portions: '4 personnes',
      image: f.photo,
      ingredients: ['1 c. à café d’ail haché The Nile', '800 g de tomates concassées', '2 c. à soupe d’huile d’olive', 'Sel, poivre, basilic'],
      steps: ['Faites revenir l’ail haché sans le décongeler dans l’huile d’olive, 1 minute.', 'Ajoutez les tomates et laissez mijoter 20 minutes.', 'Salez, poivrez et ajoutez le basilic.'],
    }
  const de = /^[aeiouyéè]/i.test(name) ? 'd’' : 'de '
  return {
    title: `Poêlée ${de}${name} à l’ail`,
    time: '15 min',
    portions: '4 personnes',
    image: f.photo,
    ingredients: [`600 g ${de}${name} The Nile`, '2 gousses d’ail', '2 c. à soupe d’huile d’olive', 'Sel et poivre'],
    steps: ['Faites chauffer l’huile dans une grande poêle.', `Ajoutez ${f.the} sans ${pron(f)} décongeler et l’ail émincé.`, 'Laissez cuire à feu moyen en remuant. Salez et poivrez.'],
  }
}
