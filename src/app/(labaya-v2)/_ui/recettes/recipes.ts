export type RecipeSample = {
  id: string
  /** Adresse de la page : /recettes/<slug>. Ne plus la changer une fois en ligne. */
  slug: string
  title: string
  /** Fin du titre, affichée en italique. */
  accent: string
  image: string
  time: string
  portions: string
  ingredients: readonly string[]
  steps: readonly string[]
  link: string
  label: string
  category: 'Légumes' | 'Fruits' | 'Frites'
}
export const recipes = [
  {
    id: 'recipe-brocolis',
    slug: 'brocolis-citron-amandes',
    title: 'Brocolis poêlés au citron et aux amandes',
    accent: 'au citron et aux amandes',
    image: '/labaya-v2/assets/recettes/brocolis.webp',
    time: '20 min',
    portions: '4 personnes',
    ingredients: [
      '600 g de brocolis The Nile',
      '40 g d’amandes effilées',
      '1 citron',
      '2 gousses d’ail',
      '2 c. à soupe d’huile d’olive',
      'Sel et poivre',
    ],
    steps: [
      'Faites cuire les brocolis à cœur selon les indications du sachet. Égouttez-les.',
      'Faites dorer les brocolis et l’ail émincé dans l’huile d’olive.',
      'Hors du feu, ajoutez le zeste, un filet de jus de citron et les amandes. Salez et poivrez.',
    ],
    link: '/labaya-v2.preview/produits/brocolis',
    label: 'Voir la fiche des brocolis',
    category: 'Légumes',
  },
  {
    id: 'recipe-myrtilles',
    slug: 'compotee-myrtilles-yaourt',
    title: 'Compotée de myrtilles au yaourt',
    accent: 'au yaourt',
    image: '/labaya-v2/assets/recettes/myrtilles.webp',
    time: '15 min',
    portions: '2 personnes',
    ingredients: [
      '150 g de myrtilles surgelées',
      '2 yaourts nature',
      '1 c. à café de miel',
    ],
    steps: [
      'Faites cuire les myrtilles selon les indications du sachet.',
      'Ajoutez le miel et laissez réduire à feu doux en écrasant quelques baies.',
      'Laissez tiédir puis versez la compotée sur les yaourts.',
    ],
    link: '/labaya-v2.preview/produits/myrtilles',
    label: 'Voir la fiche des myrtilles',
    category: 'Fruits',
  },
  {
    id: 'recipe-wedges',
    slug: 'wedges-paprika-sauce-citronnee',
    title: 'Wedges au paprika et sauce citronnée',
    accent: 'et sauce citronnée',
    image: '/labaya-v2/assets/recettes/wedges.webp',
    time: '30 min',
    portions: '4 personnes',
    ingredients: [
      '600 g de quartiers de pommes de terre surgelés',
      '1 yaourt grec',
      '½ citron',
      '1 c. à café de paprika fumé',
    ],
    steps: [
      'Parsemez les quartiers de pommes de terre de paprika.',
      'Faites-les dorer au four en suivant les indications du sachet.',
      'Mélangez le yaourt avec le jus et le zeste du demi-citron. Servez la sauce à part.',
    ],
    link: '/labaya-v2.preview/produits/wedges',
    label: 'Voir la fiche des potato wedges',
    category: 'Frites',
  },
  {
    id: 'recipe-pois',
    slug: 'veloute-petits-pois-menthe',
    title: 'Velouté de petits pois à la menthe',
    accent: 'à la menthe',
    image: '/labaya-v2/assets/recettes/pois.webp',
    time: '20 min',
    portions: '4 personnes',
    ingredients: [
      '500 g de petits pois surgelés',
      '60 cl de bouillon de légumes',
      '8 feuilles de menthe',
      '2 c. à soupe de crème',
    ],
    steps: [
      'Portez le bouillon à ébullition.',
      'Ajoutez les petits pois et faites-les cuire selon les indications du sachet, jusqu’à ce qu’ils soient tendres.',
      'Ajoutez la menthe et la crème hors du feu. Mixez au mixeur plongeant.',
    ],
    link: '/labaya-v2.preview/produits/petits-pois',
    label: 'Voir la fiche des petits pois',
    category: 'Légumes',
  },
  {
    id: 'recipe-carottes',
    slug: 'carottes-fondantes-cumin',
    title: 'Carottes fondantes au cumin',
    accent: 'au cumin',
    image: '/labaya-v2/assets/recettes/carottes.webp',
    time: '20 min',
    portions: '4 personnes',
    ingredients: [
      '500 g de carottes surgelées en rondelles',
      '1 c. à soupe d’huile d’olive',
      '1 c. à café de cumin',
      '½ citron',
    ],
    steps: [
      'Faites cuire les carottes selon les indications du sachet puis égouttez-les.',
      'Chauffez l’huile dans une poêle et ajoutez le cumin.',
      'Faites revenir les carottes quelques minutes puis arrosez-les de jus de citron.',
    ],
    link: '/labaya-v2.preview/produits/carottes',
    label: 'Voir la fiche des carottes',
    category: 'Légumes',
  },
  {
    id: 'recipe-mangue',
    slug: 'mangue-poelee-citron-vert',
    title: 'Mangue poêlée au citron vert',
    accent: 'au citron vert',
    image: '/labaya-v2/assets/recettes/mangue.webp',
    time: '15 min',
    portions: '2 personnes',
    ingredients: [
      '250 g de mangue surgelée',
      '1 citron vert',
      '10 g de beurre',
      '1 c. à café de sucre roux',
    ],
    steps: [
      'Prélevez le zeste puis pressez le citron vert.',
      'Faites fondre le beurre dans une poêle. Ajoutez la mangue et le sucre puis faites cuire selon les indications du sachet.',
      'Quand les fruits sont dorés, versez un filet de jus de citron vert et parsemez de zeste.',
    ],
    link: '/labaya-v2.preview/produits/mangues',
    label: 'Voir la fiche des mangues',
    category: 'Fruits',
  },
  {
    id: 'recipe-frites',
    slug: 'frites-persillade',
    title: 'Frites dorées à la persillade',
    accent: 'à la persillade',
    image: '/labaya-v2/assets/recettes/frites.webp',
    time: '25 min',
    portions: '4 personnes',
    ingredients: [
      '600 g de frites surgelées',
      '1 gousse d’ail',
      '½ bouquet de persil',
      '1 c. à soupe d’huile d’olive',
    ],
    steps: [
      'Faites cuire les frites selon les instructions du sachet.',
      'Hachez le persil. Faites revenir l’ail émincé dans l’huile, puis incorporez le persil hors du feu.',
      'Mélangez la persillade aux frites chaudes juste avant de servir.',
    ],
    link: '/labaya-v2.preview/produits/allumettes',
    label: 'Voir la fiche des frites allumettes',
    category: 'Frites',
  },
] as const satisfies readonly RecipeSample[]

export const recipeHref = (r: { slug: string }) => `/labaya-v2.preview/recettes/${r.slug}`
export const recipeBySlug = (slug: string): RecipeSample | undefined =>
  recipes.find((r) => r.slug === slug)
