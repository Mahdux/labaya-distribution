import { definirPage, liste, photo, recette, section, seo, texte, titre } from '../champs'

const A = '/labaya-v2/assets/'
const famille = (nom: string, alt: string) => ({
  src: `${A}gammes/${nom}-720.webp`,
  srcSet: `${A}gammes/${nom}-360.webp 360w, ${A}gammes/${nom}-720.webp 720w`,
  width: 720,
  height: 720,
  alt,
})

export const particuliers = definirPage({
  slug: 'page-particuliers',
  label: 'Particuliers',
  chemin: '/particuliers',
  sections: {
    intro: section('Introduction', {
      label: texte('Petit texte', 'Espace particuliers'),
      titre: titre('Le plaisir du surgelé *au quotidien*'),
      texte: texte('Texte', 'Une poêlée, une tarte en famille… Nos fruits et légumes surgelés trouvent leur place chez vous.'),
      bouton: texte('Bouton', 'Découvrir nos produits'),
      photo: photo('Photo', {
        src: `${A}famille-gateau3-1440.webp`,
        srcSet: `${A}famille-gateau3-720.webp 720w, ${A}famille-gateau3-1440.webp 1440w`,
        width: 1440,
        height: 1019,
        alt: 'Une mère et sa fille décorent un gâteau aux fraises et aux myrtilles',
      }),
    }),
    familles: section('Nos gammes', {
      label: texte('Petit texte', 'Nos gammes'),
      titre: titre('Légumes, fruits *et frites*'),
      texte: texte('Texte', 'Choisissez une famille pour voir ses produits et leurs formats.'),
      legumes: photo('Photo des légumes', famille('legumes', 'Légumes surgelés'), 'Plat détouré.'),
      fruits: photo('Photo des fruits', famille('fruits', 'Fruits surgelés'), 'Plat détouré.'),
      frites: photo('Photo des frites', famille('frites', 'Frites surgelées'), 'Plat détouré.'),
    }),
    idees: section('Idées recettes', {
      label: texte('Petit texte', 'En cuisine'),
      titre: titre('Nos idées *recettes*'),
      texte: texte('Texte', 'Quatre idées simples pour varier les repas, du plat au dessert.'),
      recettes: liste(
        'Recettes affichées',
        ['recette', 'recettes'],
        { recette: recette('Recette', '') },
        ['brocolis-citron-amandes', 'wedges-paprika-sauce-citronnee', 'carottes-fondantes-cumin', 'compotee-myrtilles-yaourt'].map((r) => ({
          recette: r,
        })),
        { max: 4 },
      ),
      bouton: texte('Bouton', 'Toutes les recettes'),
    }),
    magasins: section(
      'Où trouver nos produits',
      {
        label: texte('Petit texte', 'En Tunisie'),
        titre: titre('Où trouver *nos produits ?*'),
        texte: texte(
          'Texte',
          'Retrouvez nos surgelés dans les magasins de nos enseignes partenaires. Tapez votre ville ou votre quartier pour voir les points de vente les plus proches.',
        ),
      },
      'La liste des magasins se modifie dans Contenu › Points de vente. Les logos, dans Accueil › Enseignes partenaires.',
    ),
    reseaux: section(
      'Réseaux sociaux',
      {
        label: texte('Petit texte', 'Actualités'),
        titre: titre('Suivez LaBaya *sur les réseaux*'),
        texte: texte('Texte', 'Idées de plats, nouveautés, coulisses… tout se passe sur nos réseaux sociaux.'),
      },
      'Les adresses Facebook, Instagram et TikTok se modifient dans Réglages du site.',
    ),
    seo: seo(
      'Fruits et légumes surgelés pour la maison · LaBaya',
      'Une poêlée, une tarte en famille… Découvrez nos fruits et légumes surgelés, des idées de recettes et où trouver nos produits.',
      'particuliers',
    ),
  },
})
