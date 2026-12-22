import { definirPage, photo, section, seo, texte, titre } from '../champs'

const A = '/labaya-v2/assets/'
const plat = (nom: string, alt: string) => ({ src: `${A}${nom}-sm.webp`, width: 720, height: 720, alt })

export const produits = definirPage({
  slug: 'page-produits',
  label: 'Nos produits',
  chemin: '/produits',
  sections: {
    intro: section(
      'Haut de page',
      {
        titre: titre('Nos *produits*'),
        texte: texte('Texte', 'Frites, légumes et fruits surgelés pour les professionnels et les familles.'),
        photo1: photo('Première photo', plat('frites', 'Assiette de frites'), 'Plat détouré.'),
        photo2: photo('Deuxième photo', plat('legumes', 'Assiette de légumes'), 'Plat détouré.'),
        photo3: photo('Troisième photo', plat('fruits', 'Assiette de fruits'), 'Plat détouré.'),
      },
      'Les produits eux-mêmes se modifient dans Catalogue › Produits.',
    ),
    familles: section('Familles', {
      legumesTitre: titre('Nos légumes *surgelés*', 'Légumes : titre'),
      legumesTexte: texte('Légumes : texte', 'Des légumes toute l’année dans vos cuisines.'),
      fruitsTitre: titre('Nos fruits *surgelés*', 'Fruits : titre'),
      fruitsTexte: texte('Fruits : texte', 'Des fruits pour vos smoothies, coulis et desserts.'),
      fritesTitre: titre('Nos frites *surgelées*', 'Frites : titre'),
      fritesTexte: texte('Frites : texte', 'Des allumettes aux quartiers, une coupe pour chaque envie.'),
      note: texte('Note sous les produits', 'Les formats indiqués correspondent aux sachets présentés.'),
    }),
    contact: section('Appel au contact', {
      titre: titre('À la recherche d’un *produit particulier ?*'),
      texte: texte('Texte', 'Notre équipe est à votre disposition pour vous renseigner sur les formats et les disponibilités.'),
      bouton: texte('Bouton', 'Nous contacter'),
    }),
    seo: seo(
      'Légumes, fruits et frites surgelés · Produits LaBaya',
      '{produits} produits surgelés pour les professionnels et les familles : légumes et fruits The Nile, frites Hot & Crispy et Crown.',
      'produits',
    ),
  },
})
