import { definirPage, section, texte, titre } from '../champs'

export const introuvable = definirPage({
  slug: 'page-introuvable',
  label: 'Page introuvable (404)',
  chemin: null,
  sections: {
    message: section('Message', {
      label: texte('Petit texte', 'Erreur 404'),
      titre: titre('Page *introuvable*'),
      texte: texte('Texte', 'Cette page n’existe pas ou a changé d’adresse.'),
      bouton: texte('Bouton', 'Voir nos produits'),
      lien: texte('Lien', 'Retour à l’accueil'),
    }),
  },
})
