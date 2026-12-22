import { choix, definirPage, liste, riche, section, texte, titre } from '../champs'

/** Icônes des conseils (src/app/(labaya-v2)/_ui/shared/Symbols.tsx). */
export const ICONES_CONSEIL = {
  pot: 'Casserole',
  steam: 'Vapeur / air',
  pan: 'Poêle',
  cold: 'Flocon',
} as const

const conseils = (label: string, defaut: Array<{ icone: keyof typeof ICONES_CONSEIL; titre: string; texte: string }>) =>
  liste(
    label,
    ['conseil', 'conseils'],
    {
      icone: choix('Icône', ICONES_CONSEIL, 'pot'),
      titre: texte('Titre', '', { max: 40 }),
      texte: texte('Texte', '', { long: true, max: 260 }),
    },
    defaut,
    { max: 3 },
  )

/** Textes communs à toutes les fiches produit. Ce qui change d'un produit à l'autre est dans Catalogue › Produits. */
export const ficheProduit = definirPage({
  slug: 'page-fiche-produit',
  label: 'Fiche produit (textes communs)',
  chemin: '/produits/brocolis-surgeles',
  sections: {
    conservation: section(
      'Conservation',
      {
        label: texte('Petit texte', 'Le bon geste'),
        titre: titre('Conserver *{produit}*'),
        liste: liste(
          'Conseils de conservation',
          ['conseil', 'conseils'],
          {
            icone: choix('Icône', { 'storage-date': 'Date', cold: 'Flocon', 'storage-bag': 'Sachet' }, 'cold'),
            titre: texte('Titre', '', { max: 40 }),
            texte: texte('Texte', '', { long: true, max: 200 }),
          },
          [
            { icone: 'storage-date', titre: 'Sur le sachet', texte: 'Respectez la date indiquée.' },
            { icone: 'cold', titre: 'Au congélateur', texte: 'Conservez à −18 °C.' },
            { icone: 'storage-bag', titre: 'Après ouverture', texte: 'Refermez le sachet et remettez-le aussitôt au congélateur. Ne recongelez jamais un produit décongelé.' },
          ],
          { max: 3 },
        ),
      },
      '{produit} est remplacé par le nom avec son article : « les brocolis ».',
    ),
    cuisson: section(
      'Cuisson',
      {
        label: texte('Petit texte', 'Préparation'),
        titre: titre('Conseils *de cuisson*', 'Titre (légumes et frites)'),
        titreFruits: titre('Conseils *d’utilisation*', 'Titre (fruits)'),
        texte: texte('Texte', 'Suivez toujours les temps de cuisson indiqués sur le sachet.'),
        legumes: conseils('Conseils : légumes', [
          { icone: 'pot', titre: 'À l’eau', texte: 'Plongez les légumes sans les décongeler dans l’eau bouillante salée. Une fois cuits, égouttez-les.' },
          { icone: 'steam', titre: 'À la vapeur', texte: 'Répartissez les légumes dans le panier vapeur, couvrez et laissez cuire à cœur.' },
          { icone: 'pan', titre: 'À la poêle', texte: 'Faites revenir les légumes sans les décongeler dans un filet d’huile d’olive, à feu moyen, en remuant.' },
        ]),
        fruits: conseils('Conseils : fruits', [
          { icone: 'cold', titre: 'Sans cuisson', texte: 'Laissez décongeler la quantité voulue quelques heures au réfrigérateur, sur une assiette.' },
          { icone: 'pot', titre: 'En coulis ou compotée', texte: 'Faites chauffer les fruits sans les décongeler, à feu doux avec un peu de sucre, puis laissez réduire.' },
          { icone: 'steam', titre: 'Au mixeur', texte: 'Mixez les fruits directement sortis du congélateur avec un yaourt ou un jus pour un smoothie bien frais.' },
        ]),
        frites: conseils('Conseils : frites', [
          { icone: 'pan', titre: 'Au four', texte: 'Étalez les frites sans les décongeler sur une plaque, en une seule couche, à 220 °C. Retournez-les à mi-cuisson.' },
          { icone: 'pot', titre: 'À la friteuse', texte: 'Plongez les frites dans l’huile chaude à 175 °C, par petites quantités. Égouttez et salez.' },
          { icone: 'steam', titre: 'À la friteuse à air', texte: 'Remplissez le panier à moitié et secouez-le régulièrement pour une cuisson homogène.' },
        ]),
      },
      'Un produit peut avoir ses propres conseils : onglet « Conseils » de sa fiche.',
    ),
    nutrition: section('Nutrition', {
      label: texte('Petit texte', 'Nutrition'),
      titre: titre('Ingrédients et *valeurs nutritionnelles*'),
      source: riche(
        'Note sous le tableau',
        'Valeurs indicatives, d’après la [table Ciqual](https://ciqual.anses.fr/). Consultez l’étiquette pour la composition et les valeurs propres à {marque}.',
      ),
    }),
    faq: section(
      'Questions fréquentes',
      {
        label: texte('Petit texte', 'Questions fréquentes'),
        titre: titre('Tout savoir sur *{produit}*'),
        lien: texte('Lien', 'Poser une autre question'),
        liste: liste(
          'Questions',
          ['question', 'questions'],
          {
            question: texte('Question', '', { max: 160 }),
            reponse: riche('Réponse', '', 'Texte simple.'),
            pour: choix('Afficher pour', { tous: 'Tous les produits', fruits: 'Les fruits', cuisson: 'Les légumes et les frites' }, 'tous'),
            bouton: texte('Texte du bouton (facultatif)', '', { max: 40 }),
            sujet: choix(
              'Le bouton prépare une demande de type',
              { renseignement: 'Renseignement produit', magasin: 'Point de vente', devis: 'Devis professionnel' },
              'renseignement',
            ),
          },
          [
            {
              question: 'Faut-il décongeler {produit} avant utilisation ?',
              reponse: 'Pour un smoothie ou une cuisson, utilisez-les directement {surgele}. Pour les déguster tels quels, laissez-les décongeler au réfrigérateur.',
              pour: 'fruits',
              bouton: '',
              sujet: 'renseignement',
            },
            {
              question: 'Faut-il décongeler {produit} avant utilisation ?',
              reponse: 'Non. Faites-{pronom} cuire sans décongélation préalable, en suivant les indications du sachet.',
              pour: 'cuisson',
              bouton: '',
              sujet: 'renseignement',
            },
            { question: 'Quel est le conditionnement ?', reponse: '{nom} {marque} : {format}.', pour: 'tous', bouton: '', sujet: 'renseignement' },
            {
              question: 'Comment conserver le sachet après ouverture ?',
              reponse: 'Refermez-le et replacez-le aussitôt au congélateur à −18 °C. Ne recongelez jamais un produit décongelé.',
              pour: 'tous',
              bouton: '',
              sujet: 'renseignement',
            },
            {
              question: 'Où acheter {produit} {marque} en Tunisie ?',
              reponse:
                'Dans le rayon surgelés de nos enseignes partenaires : Carrefour, Géant, MG et Cash & Carry. Indiquez votre ville à notre équipe pour trouver le point de vente le plus proche.',
              pour: 'tous',
              bouton: 'Trouver un revendeur',
              sujet: 'magasin',
            },
            {
              question: 'Comment obtenir un devis professionnel ?',
              reponse: 'Précisez la quantité souhaitée et vos coordonnées pour que notre équipe puisse vous répondre.',
              pour: 'tous',
              bouton: 'Demander un devis',
              sujet: 'devis',
            },
          ],
          { aide: 'Une question qui contient {format} n’apparaît que si le produit a un poids ou un sachet.' },
        ),
      },
      'Remplacés pour chaque produit : {produit} « les brocolis », {nom} « Brocolis », {marque}, {format}, {surgele} « surgelés », {pronom} « les ».',
    ),
    contact: section('Contact', {
      label: texte('Petit texte', 'Contact'),
      titre: titre('Une question *sur ce produit ?*'),
      texte: texte('Texte', 'Notre équipe vous renseigne sur les formats, les disponibilités et la distribution en Tunisie.'),
    }),
    associes: section('Autres produits', {
      label: texte('Petit texte', 'La sélection LaBaya'),
      titre: titre('À découvrir *aussi*'),
      lien: texte('Lien', 'Voir tous les produits'),
    }),
  },
})
