import { definirPage, photo, recette, section, seo, texte, titre } from '../champs'

const A = '/labaya-v2/assets/'

export const recettes = definirPage({
  slug: 'page-recettes',
  label: 'Nos recettes',
  chemin: '/recettes',
  sections: {
    une: section(
      'Recette à la une',
      {
        label: texte('Petit texte', 'Nos idées recettes'),
        recette: recette('Recette à la une', 'brocolis-citron-amandes'),
        texte: texte(
          'Texte',
          'Un filet d’huile d’olive, du zeste de citron et des amandes effilées pour donner du croquant aux fleurettes dorées à la poêle.',
        ),
        photo: photo('Grande photo', {
          src: `${A}brocolis-citron.webp`,
          width: 1240,
          height: 827,
          alt: 'Poêlée de brocolis aux amandes et au citron',
        }),
        bouton: texte('Bouton', 'Voir la recette'),
      },
      'Le titre, le temps et le nombre de personnes viennent de la recette choisie. Les recettes se modifient dans Contenu › Recettes.',
    ),
    carnet: section('Le carnet', { titre: titre('Le carnet *de recettes*') }),
    cuisine: section('À vous de cuisiner', {
      titre: titre('À vous *de cuisiner*'),
      texte: texte(
        'Texte',
        'Une recette vous tente ? Choisissez vos ingrédients et retrouvez-les au rayon surgelés de nos enseignes partenaires.',
      ),
      bouton: texte('Bouton', 'Découvrir nos produits'),
      lien: texte('Lien', 'Où acheter ?'),
      photo: photo('Photo', {
        src: `${A}famille.webp`,
        width: 623,
        height: 623,
        alt: 'Une mère et sa fille préparent une tarte aux fruits rouges',
      }),
    }),
    seo: seo(
      'Recettes avec des légumes et fruits surgelés · LaBaya',
      '{recettes} recettes simples avec des légumes, des fruits et des frites surgelés : ingrédients, étapes et temps de préparation.',
      'recettes',
    ),
  },
})
