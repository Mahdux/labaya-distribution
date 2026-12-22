import { choix, definirPage, liste, photo, photoDeLigne, riche, section, seo, texte, titre } from '../champs'

const A = '/labaya-v2/assets/'

export const societe = definirPage({
  slug: 'page-societe',
  label: 'La société',
  chemin: '/societe',
  sections: {
    intro: section('Introduction', {
      label: texte('Petit texte', 'LaBaya Distribution'),
      titre: titre('Distributeur de\nsurgelés *en Tunisie*'),
      texte: texte('Texte', 'Depuis 2015, nous distribuons des frites, des fruits et des légumes surgelés aux particuliers comme aux professionnels.'),
      lien: texte('Lien', 'Découvrir LaBaya'),
      photo: photo('Photo', {
        src: `${A}entrepot-quais-1536.webp`,
        srcSet: `${A}entrepot-quais-768.webp 768w, ${A}entrepot-quais-1536.webp 1536w`,
        width: 1536,
        height: 711,
        alt: 'Camions frigorifiques LaBaya Distribution devant les quais de l’entrepôt',
      }),
    }),
    histoire: section('Qui sommes-nous ?', {
      label: texte('Petit texte', 'Qui sommes-nous ?'),
      titre: titre('Une entreprise,\nune expertise,\n*un engagement*'),
      texte: riche(
        'Texte',
        'Depuis 2015, LaBaya Distribution travaille aux côtés des enseignes, des restaurateurs et des traiteurs en Tunisie.\n\nUn restaurateur cherche la bonne coupe de frites pour ses sandwichs. Une enseigne souhaite proposer des formats adaptés aux familles. Ces échanges nous aident à choisir nos produits et à adapter notre service aux besoins de chacun.',
        'Une ligne vide sépare deux paragraphes.',
      ),
    }),
    metier: section('Notre métier', {
      label: texte('Petit texte', 'Notre métier'),
      titre: titre('La distribution, du rayon *à l’assiette*'),
      texte: texte(
        'Texte',
        'Nous sélectionnons les produits et assurons leur distribution. De nos installations frigorifiques à la livraison en camion réfrigéré, nous veillons au maintien de la chaîne du froid.',
      ),
      photo: photo('Photo', { src: `${A}chef.webp`, width: 623, height: 623, alt: 'Un chef prépare une poêlée de légumes en cuisine' }),
      liste: liste(
        'Clients',
        ['client', 'clients'],
        {
          icone: choix('Icône', { magasin: 'Magasin', cloche: 'Cloche (restaurant)', maison: 'Maison' }, 'magasin'),
          titre: texte('Titre', '', { max: 60 }),
          texte: texte('Texte', '', { long: true, max: 200 }),
        },
        [
          { icone: 'magasin', titre: 'Grande distribution', texte: 'Une sélection de fruits, de légumes et de frites pour les enseignes et les réseaux de magasins.' },
          { icone: 'cloche', titre: 'Restauration et hôtellerie', texte: 'Des formats professionnels pour les restaurants, les hôtels, la restauration rapide et les traiteurs.' },
          { icone: 'maison', titre: 'Particuliers', texte: 'Des produits pratiques pour les repas du quotidien, disponibles dans nos points de vente partenaires.' },
        ],
        { max: 5 },
      ),
    }),
    evolution: section('Notre évolution', {
      label: texte('Petit texte', 'Notre évolution'),
      titre: titre('Une offre qui évolue avec *le marché tunisien*'),
      texte: riche(
        'Texte',
        'Au fil des années, nous avons élargi notre gamme et développé nos propres marques de frites surgelées, **Crown** et **Hot & Crispy**.\n\nAvec nos partenaires, nous voulons proposer ces produits dans davantage de points de vente en Tunisie et accompagner les professionnels dans la durée.',
        'Une ligne vide sépare deux paragraphes. Pour du gras : **texte**.',
      ),
      lien: texte('Lien', 'Découvrir nos frites'),
      photo1: photo('Premier sachet', { src: `${A}crown-pommes-frites.webp`, width: 660, height: 660, alt: 'Sachet de pommes frites Crown' }, 'Sachet détouré.'),
      photo2: photo('Deuxième sachet', { src: `${A}hot-crispy-pommes-frites-450g.webp`, width: 660, height: 660, alt: 'Sachet de frites Hot & Crispy 450 g' }, 'Sachet détouré.'),
    }),
    engagements: section('Nos engagements', {
      label: texte('Petit texte', 'Notre vision'),
      titre: titre('Nos engagements *au quotidien*'),
      texte: texte(
        'Texte',
        'Pour grandir durablement avec nos clients, nous devons mériter leur confiance à chaque commande. Quatre valeurs guident notre travail.',
      ),
      liste: liste(
        'Valeurs',
        ['valeur', 'valeurs'],
        {
          icone: choix('Icône', { feuille: 'Feuille', bouclier: 'Bouclier', horloge: 'Horloge', equipe: 'Équipe' }, 'feuille'),
          titre: texte('Titre', '', { max: 40 }),
          texte: texte('Texte', '', { max: 160 }),
        },
        [
          { icone: 'feuille', titre: 'Qualité', texte: 'Nous choisissons chaque produit avec soin.' },
          { icone: 'bouclier', titre: 'Fiabilité', texte: 'Nous tenons les engagements pris avec nos clients.' },
          { icone: 'horloge', titre: 'Écoute', texte: 'Notre équipe répond à chacune de vos demandes.' },
          { icone: 'equipe', titre: 'Proximité', texte: 'Nous gardons un contact direct avec nos partenaires.' },
        ],
        { min: 4, max: 4 },
      ),
    }),
    certifications: section('Certifications', {
      label: texte('Petit texte', 'The Nile'),
      titre: titre('Les certifications de *notre fournisseur The Nile*'),
      texte: riche(
        'Texte',
        'Nous veillons au respect des exigences de qualité et des normes applicables à la distribution de produits surgelés.\n\nCes deux certificats délivrés par Certiva à **The Nile Egyptian For Food Industries** couvrent la réception, le tri, le conditionnement et la congélation des fruits et légumes.',
        'Une ligne vide sépare deux paragraphes. Pour du gras : **texte**.',
      ),
      liste: liste(
        'Certificats',
        ['certificat', 'certificats'],
        {
          nom: texte('Norme', '', { max: 60 }),
          texte: texte('Sujet', '', { max: 100 }),
          image: photoDeLigne('Image du certificat', { src: `${A}89ISO22E.webp`, width: 1456, height: 2104, alt: '' }),
        },
        [
          { nom: 'ISO 22000:2018', texte: 'Sécurité des denrées alimentaires', image: { src: `${A}89ISO22E.webp`, width: 1456, height: 2104, alt: 'Certificat ISO 22000:2018' } },
          { nom: 'ISO 45001:2018', texte: 'Santé et sécurité au travail', image: { src: `${A}89ISO45E.webp`, width: 898, height: 1302, alt: 'Certificat ISO 45001:2018' } },
        ],
        { max: 4 },
      ),
      lien: texte('Lien sous chaque certificat', 'Voir le certificat'),
    }),
    contact: section('Appel au contact', {
      titre: titre('Construisons ensemble *une relation durable*'),
      texte: texte(
        'Texte',
        'Vous souhaitez mieux connaître LaBaya Distribution ou découvrir notre offre ? Notre équipe est à votre disposition pour répondre à vos questions.',
      ),
      bouton: texte('Bouton', 'Nous contacter'),
      photo: photo('Photo de fond', {
        src: `${A}baies-2172.webp`,
        srcSet: `${A}baies-1086.webp 1086w, ${A}baies-2172.webp 2172w`,
        width: 2172,
        height: 724,
        alt: 'Fruits rouges surgelés',
      }),
    }),
    seo: seo(
      'La société · LaBaya, surgelés en Tunisie depuis 2015',
      'Depuis 2015, LaBaya distribue des frites, des fruits et des légumes surgelés en Tunisie, aux particuliers comme aux professionnels.',
      'societe',
    ),
  },
})
