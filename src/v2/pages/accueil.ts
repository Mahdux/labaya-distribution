import { adresse, choix, definirPage, liste, logo, nombre, photo, photoDeLigne, produit, riche, section, seo, texte, titre, type Photo } from '../champs'

const A = '/labaya-v2/assets/'
const H = '/labaya-hero/'

const plat = (nom: string, alt: string): Photo => ({
  src: `${H}${nom}.webp`,
  srcSet: `${H}${nom}-sm.webp 720w, ${H}${nom}.webp 1254w`,
  width: 1254,
  height: 1254,
  alt,
  mini: { src: `${H}${nom}-mini.webp`, width: 96, height: 96 },
})

type Point = { produit: string; x: number; y: number; texte: string; idee: string }
/** Un onglet du hero : la grande photo détourée et ses points cliquables. */
const famille = (nom: string, defaut: Photo, points: Point[]) =>
  section(
    `Hero : ${nom}`,
    {
      nom: texte('Nom de l’onglet', nom, { max: 20 }),
      photo: photo('Grande photo', defaut, 'Plat vu du dessus, détouré sur fond transparent.'),
      points: liste(
        'Points sur la photo',
        ['point', 'points'],
        {
          produit: produit('Produit', ''),
          x: nombre('Position horizontale (%)', 50, '0 : bord gauche · 100 : bord droit'),
          y: nombre('Position verticale (%)', 50, '0 : haut · 100 : bas'),
          texte: texte('Présentation', '', { long: true, max: 260 }),
          idee: texte('Idée en cuisine', '', { long: true, max: 200 }),
        },
        points,
        { max: 5, aide: 'Chaque point ouvre une petite fiche : présentation, idée en cuisine et lien vers le produit.' },
      ),
    },
    'La photo tourne toute seule avec les deux autres familles.',
  )

const gamme = (nom: string): Omit<Photo, 'alt'> => ({
  src: `${A}gamme-${nom}-cuisine-993.webp`,
  srcSet: `${A}gamme-${nom}-cuisine-480.webp 480w, ${A}gamme-${nom}-cuisine-993.webp 993w`,
  width: 993,
  height: 1092,
})
const profil = (nom: string): Omit<Photo, 'alt'> => ({
  src: `${A}profil-${nom}-1360.webp`,
  srcSet: `${A}profil-${nom}-680.webp 680w, ${A}profil-${nom}-1360.webp 1360w`,
  width: 1360,
  height: 850,
})
const nile = [
  'brocolis-surgeles',
  'fraises-surgelees',
  'petits-pois-surgeles',
  'framboises-surgelees',
  'carottes-surgelees',
  'myrtilles-surgelees',
  'artichauts-surgeles',
  'mangues-surgelees',
  'macedoine-legumes-surgelee',
  'mures-surgelees',
  'gombos-surgeles',
  'grenades-surgelees',
]

export const accueil = definirPage({
  slug: 'page-accueil',
  label: 'Accueil',
  chemin: '',
  sections: {
    hero: section('Hero', {
      label: texte('Petit texte', 'Distributeur de surgelés'),
      titre: titre('Le goût du frais,\n*toute l’année.*'),
      texte: texte('Texte', 'Des légumes, des fruits et des frites surgelés pour les professionnels et les familles en Tunisie.'),
      bouton: texte('Bouton', 'Découvrir nos produits'),
    }),
    heroFrites: famille('Frites', plat('frites', 'Frites allumettes et quartiers de pommes de terre après cuisson'), [
      {
        produit: 'frites-allumettes-surgelees',
        x: 34,
        y: 36,
        texte: 'Une coupe fine et régulière pour des frites croustillantes qui accompagnent aussi bien un sandwich qu’une assiette de grillades.',
        idee: 'Ajoutez une pincée de paprika fumé et servez avec une mayonnaise au citron confit.',
      },
      {
        produit: 'potato-wedges-surgeles',
        x: 72,
        y: 60,
        texte: 'Des quartiers épais de pommes de terre à la peau dorée. Leur coupe généreuse garde un cœur fondant après cuisson.',
        idee: 'Servez-les avec une sauce au yaourt, au citron et à la harissa.',
      },
    ]),
    heroLegumes: famille('Légumes', plat('legumes', 'Bol de légumes surgelés aux brocolis, petits pois et haricots verts'), [
      {
        produit: 'brocolis-surgeles',
        x: 26,
        y: 35,
        texte: 'Des fleurettes vertes pour les veloutés, les gratins et les poêlées de légumes.',
        idee: 'Préparez un gratin de brocolis et de pommes de terre, relevé d’une pointe de muscade.',
      },
      {
        produit: 'petits-pois-surgeles',
        x: 62,
        y: 33.8,
        texte: 'Les petits pois apportent leur douceur aux plats en sauce, aux soupes et aux accompagnements.',
        idee: 'Faites mijoter un ragoût de petits pois et de fonds d’artichauts aux épices.',
      },
      {
        produit: 'haricots-verts-surgeles',
        x: 50,
        y: 76,
        texte: 'Un légume facile à associer à vos grillades ou à intégrer dans une salade composée.',
        idee: 'Après cuisson, faites revenir les haricots avec de l’ail et quelques amandes effilées.',
      },
    ]),
    heroFruits: famille('Fruits', plat('fruits', 'Fruits surgelés, fraises, framboises et myrtilles'), [
      {
        produit: 'fraises-surgelees',
        x: 37,
        y: 27,
        texte: 'Une note fruitée pour les garnitures de tartes, les confitures et les sauces pour desserts.',
        idee: 'Préparez un coulis de fraises à la fleur d’oranger pour napper une panna cotta.',
      },
      {
        produit: 'myrtilles-surgelees',
        x: 80,
        y: 45,
        texte: 'De petites baies à la couleur profonde, à incorporer aux gâteaux ou à transformer en compote.',
        idee: 'Ajoutez les myrtilles dans une pâte à muffins au citron avant d’enfourner.',
      },
      {
        produit: 'framboises-surgelees',
        x: 47,
        y: 80,
        texte: 'Un fruit acidulé qui équilibre les saveurs douces des pâtisseries au chocolat et des desserts crémeux.',
        idee: 'Tamisez une compotée de framboises pour réaliser un cœur fruité dans un gâteau au chocolat.',
      },
    ]),
    atouts: section('Points forts', {
      titre: titre('Nos *points forts*'),
      liste: liste(
        'Points forts',
        ['point fort', 'points forts'],
        {
          icone: choix('Dessin', { field: 'Champ', cold: 'Froid', dish: 'Plat' }, 'field'),
          titre: texte('Titre', '', { max: 60 }),
          texte: texte('Texte', '', { long: true, max: 200 }),
        },
        [
          { icone: 'field', titre: 'Une offre variée', texte: 'Des fruits rouges aux frites allumettes, de quoi composer un menu de l’entrée au dessert.' },
          { icone: 'cold', titre: 'Le froid maîtrisé', texte: 'LaBaya assure le stockage et le transport des surgelés dans ses propres équipements.' },
          { icone: 'dish', titre: 'Pour toutes les tables', texte: 'Des produits faciles à portionner pour un service en salle ou un repas en famille.' },
        ],
        { max: 3 },
      ),
    }),
    gammes: section('Nos quatre gammes', {
      label: texte('Petit texte', 'Nos produits'),
      titre: titre('Nos quatre *gammes*'),
      texte: texte(
        'Texte',
        'Chaque marque couvre un usage précis en cuisine, du légume prêt à mijoter aux fruits surgelés et pommes de terre calibrées.',
      ),
      liste: liste(
        'Cartes',
        ['carte', 'cartes'],
        {
          nom: texte('Nom', '', { max: 40 }),
          marque: texte('Marque', '', { max: 40 }),
          photo: photoDeLigne('Photo', { ...gamme('wedges'), alt: '' }),
          lien: adresse('Page ouverte par la carte', '/produits'),
        },
        [
          {
            nom: 'Potato Wedges',
            marque: 'Crown',
            photo: { ...gamme('wedges'), alt: 'Quartiers de pommes de terre épicés et romarin sur une planche en bois' },
            lien: '/produits/potato-wedges-surgeles',
          },
          {
            nom: 'Frites allumettes',
            marque: 'Hot & Crispy',
            photo: { ...gamme('frites'), alt: 'Assiette de frites dorées et coupelle de ketchup' },
            lien: '/produits/frites-allumettes-surgelees',
          },
          {
            nom: 'Fruits surgelés',
            marque: 'The Nile',
            photo: { ...gamme('fruits'), alt: 'Saladier en verre rempli de fraises, framboises, myrtilles et mûres' },
            lien: '/produits#fruits',
          },
          {
            nom: 'Légumes surgelés',
            marque: 'The Nile',
            photo: { ...gamme('legumes'), alt: 'Assiette de brocolis, haricots verts, petits pois et carottes' },
            lien: '/produits#legumes',
          },
        ],
        { min: 4, max: 4 },
      ),
      bouton: texte('Lien sous les cartes', 'Voir tous les produits'),
    }),
    publics: section('Professionnel / Chez moi', {
      proTitre: titre('Je suis *professionnel*', 'Carte professionnel : titre'),
      proTexte: texte(
        'Carte professionnel : texte',
        'Pour votre restaurant ou votre commerce, précisez les références et les volumes souhaités.',
      ),
      proBouton: texte('Carte professionnel : bouton', 'Espace professionnel'),
      proPhoto: photo('Carte professionnel : photo', {
        ...profil('pro'),
        alt: 'Un chef en tablier vert fait sauter une poêlée de légumes dans une cuisine professionnelle',
      }),
      maisonTitre: titre('Je cuisine *chez moi*', 'Carte chez moi : titre'),
      maisonTexte: texte('Carte chez moi : texte', 'Indiquez-nous votre ville et le produit recherché pour savoir où le trouver.'),
      maisonBouton: texte('Carte chez moi : bouton', 'Espace particuliers'),
      maisonPhoto: photo('Carte chez moi : photo', {
        ...profil('famille'),
        alt: 'Une mère et sa fille décorent une tarte aux fruits rouges dans leur cuisine',
      }),
    }),
    nile: section('Gamme The Nile', {
      label: texte('Petit texte', 'Fruits et légumes surgelés'),
      titre: titre('La gamme *The Nile*'),
      texte: texte(
        'Texte',
        'Une sélection de fruits et légumes surgelés, choisis avec soin pour répondre aux besoins des professionnels et simplifier la cuisine au quotidien des particuliers.',
      ),
      produits: liste('Sachets du carrousel', ['produit', 'produits'], { produit: produit('Produit', '') }, nile.map((p) => ({ produit: p })), {
        max: 20,
        aide: 'Le nom et la photo du sachet viennent de la fiche du produit.',
      }),
      note: texte('Note sous le carrousel', 'Visuels des emballages non contractuels.'),
    }),
    logistique: section('Logistique', {
      label: texte('Petit texte', 'Chaîne du froid'),
      titre: titre('Une logistique au service de *nos clients*'),
      texte: texte(
        'Texte',
        'LaBaya Distribution dispose de ses propres installations frigorifiques et d’une flotte de camions réfrigérés pour maintenir la chaîne du froid du stockage à la livraison.',
      ),
      photo: photo('Photo', {
        src: `${A}logistique-quai-1440.webp`,
        srcSet: `${A}logistique-quai-720.webp 720w, ${A}logistique-quai-1440.webp 1440w`,
        width: 1440,
        height: 1072,
        alt: 'Camion frigorifique LaBaya devant les quais de chargement de l’entrepôt',
      }),
      liste: liste(
        'Atouts',
        ['atout', 'atouts'],
        {
          icone: choix('Icône', { snow: 'Flocon', truck: 'Camion', pin: 'Lieu' }, 'snow'),
          texte: texte('Texte', '', { max: 60 }),
        },
        [
          { icone: 'snow', texte: 'Stockage frigorifique' },
          { icone: 'truck', texte: 'Camions réfrigérés' },
          { icone: 'pin', texte: 'Livraison en Tunisie' },
        ],
        { max: 5 },
      ),
    }),
    enseignes: section(
      'Enseignes partenaires',
      {
        label: texte('Petit texte', 'Grande distribution'),
        titre: titre('Nos enseignes *partenaires*'),
        texte: texte(
          'Texte',
          'Nous travaillons dans la durée avec ces enseignes : vous trouvez nos produits dans leur rayon surgelés.',
        ),
        liste: liste(
          'Logos',
          ['enseigne', 'enseignes'],
          {
            nom: texte('Nom', '', { max: 40 }),
            logo: logo('Logo', 'Fond blanc ou transparent. Sans logo, le nom s’affiche en toutes lettres.'),
          },
          [
            { nom: 'Carrefour', logo: { src: `${A}partenaires/carrefour-400.webp`, width: 2000, height: 2000, alt: 'Carrefour' } },
            { nom: 'Géant', logo: { src: `${A}partenaires/geant-400.webp`, width: 900, height: 900, alt: 'Géant' } },
            { nom: 'MG', logo: { src: `${A}partenaires/mg.jpg`, width: 154, height: 71, alt: 'MG' } },
            // Logo officiel à fournir par le client.
            { nom: 'Cash & Carry', logo: null },
          ],
        ),
      },
      'Ces logos s’affichent aussi sur la page Particuliers.',
    ),
    faq: section('Questions fréquentes', {
      label: texte('Petit texte', 'FAQ'),
      titre: titre('Questions *fréquentes*'),
      texte: texte(
        'Texte',
        'Une question sur nos produits ou nos livraisons ? Vous trouverez sans doute la réponse ici.',
      ),
      liste: liste(
        'Questions',
        ['question', 'questions'],
        { question: texte('Question', '', { max: 160 }), reponse: riche('Réponse', '') },
        [
          {
            question: 'Quels produits distribue LaBaya ?',
            reponse:
              'LaBaya distribue {produits} produits surgelés en Tunisie : {legumes} légumes et {fruits} fruits The Nile, et {frites} frites Crown et Hot & Crispy. [Voir tous les produits](/produits).',
          },
          {
            question: 'Où acheter vos surgelés en Tunisie ?',
            reponse:
              'Dans le rayon surgelés de nos enseignes partenaires : Carrefour, Géant, MG et Cash & Carry. Tapez votre ville dans [la recherche de magasins](/particuliers#recherche-magasin) pour trouver le plus proche.',
          },
          {
            question: 'Comment obtenir un devis professionnel ?',
            reponse:
              'Remplissez [la demande de devis](/contact?demande=devis#formulaire) avec votre activité, les produits, les quantités et la ville de livraison. Notre équipe vous répond par e-mail ou par téléphone.',
          },
          {
            question: 'Comment assurez-vous la chaîne du froid ?',
            reponse:
              'Nos produits restent à −18 °C du stockage à la livraison. LaBaya a ses propres [installations frigorifiques](#logistique) et sa flotte de camions réfrigérés.',
          },
          {
            question: 'Quels formats sont disponibles ?',
            reponse:
              'Nos légumes et nos fruits sont en sachets, de 400 g pour la plupart. Les frites Hot & Crispy existent en 450 g et en 2,5 kg. Pour les autres produits, demandez-nous le format.',
          },
        ],
        { aide: '{produits}, {legumes}, {fruits} et {frites} sont remplacés par le nombre de produits du catalogue.' },
      ),
    }),
    newsletter: section('Newsletter', {
      titre: texte('Titre', 'Restez informé'),
      texte: texte('Texte', 'Recevez par e-mail nos nouveautés produits, nos recettes et les actualités de LaBaya.'),
    }),
    seo: seo(
      'LaBaya · Distributeur de surgelés en Tunisie',
      'Des légumes, des fruits et des frites surgelés pour les professionnels et les familles en Tunisie. Marques The Nile, Hot & Crispy et Crown.',
      'accueil',
    ),
  },
})
