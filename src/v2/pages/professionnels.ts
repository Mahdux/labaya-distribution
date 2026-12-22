import { choix, definirPage, liste, photo, section, seo, texte, titre } from '../champs'

const A = '/labaya-v2/assets/'

export const professionnels = definirPage({
  slug: 'page-professionnels',
  label: 'Professionnels',
  chemin: '/professionnels',
  sections: {
    intro: section('Introduction', {
      label: texte('Petit texte', 'Espace professionnels'),
      titre: titre('Le surgelé au service\n*de votre métier*'),
      texte: texte('Texte', 'Au buffet, à la carte ou en rayon… Nos fruits et légumes surgelés s’adaptent à vos besoins.'),
      bouton: texte('Bouton', 'Demander un devis'),
      lien: texte('Lien', 'Voir tous les produits'),
      photo: photo('Photo', {
        src: `${A}assiette-legumes-1254.webp`,
        srcSet: `${A}assiette-legumes-640.webp 640w, ${A}assiette-legumes-1254.webp 1254w`,
        width: 1254,
        height: 1254,
        alt: 'Assiette de brocolis, petits pois, carottes et champignons',
      }),
    }),
    secteurs: section('Secteurs d’activité', {
      label: texte('Petit texte', 'Nos clients'),
      titre: titre('Nos secteurs *d’activité*'),
      texte: texte('Texte', 'À chaque métier, ses besoins en cuisine ou en magasin.'),
      liste: liste(
        'Secteurs',
        ['secteur', 'secteurs'],
        {
          icone: choix('Icône', { hotel: 'Hôtel', couverts: 'Couverts', frites: 'Frites', cloche2: 'Cloche', magasin2: 'Magasin' }, 'hotel'),
          titre: texte('Titre', '', { max: 60 }),
          texte: texte('Texte', '', { long: true, max: 160 }),
        },
        [
          { icone: 'hotel', titre: 'Hôtellerie', texte: 'Fruits pour les buffets et petits déjeuners.' },
          { icone: 'couverts', titre: 'Restaurants', texte: 'Légumes à la carte et garnitures du jour.' },
          { icone: 'frites', titre: 'Restauration rapide', texte: 'Frites et quartiers de pommes de terre à servir en portions.' },
          { icone: 'cloche2', titre: 'Traiteurs', texte: 'Mélanges de légumes pour les réceptions et banquets.' },
          { icone: 'magasin2', titre: 'Grande distribution', texte: 'Assortiments de surgelés pour les rayons de vos magasins.' },
        ],
        { max: 6 },
      ),
    }),
    atouts: section('Nos atouts', {
      label: texte('Petit texte', 'Nos atouts'),
      titre: titre('Du conseil *à la livraison*'),
      texte: texte('Texte', 'Nous vous aidons à choisir vos produits, puis nous les livrons sans rompre la chaîne du froid.'),
      photo: photo('Photo', {
        src: `${A}distribution-1536.webp`,
        srcSet: `${A}distribution-768.webp 768w, ${A}distribution-1536.webp 1536w`,
        width: 1536,
        height: 1024,
        alt: 'Illustration des camions frigorifiques devant l’entrepôt LaBaya Distribution',
      }),
      liste: liste(
        'Atouts',
        ['atout', 'atouts'],
        {
          icone: choix('Icône', { conseil: 'Équipe', camion: 'Camion' }, 'conseil'),
          titre: texte('Titre', '', { max: 60 }),
          texte: texte('Texte', '', { long: true, max: 260 }),
        },
        [
          {
            icone: 'conseil',
            titre: 'Conseil sur les références',
            texte: 'Parlez-nous de vos menus, de vos rayons et de vos volumes : nous vous aidons à choisir les références et les conditionnements.',
          },
          {
            icone: 'camion',
            titre: 'Stockage et livraison au froid',
            texte: 'Vos produits restent au froid dans nos installations frigorifiques, puis dans nos camions réfrigérés jusqu’à la livraison.',
          },
        ],
        { max: 4 },
      ),
    }),
    devis: section('Demande de devis', {
      label: texte('Petit texte', 'Demande de devis'),
      titre: titre('Parlons de *votre activité*'),
      texte: texte(
        'Texte',
        'Vous cherchez un fournisseur pour votre établissement ou votre réseau de distribution ? Précisez les produits, les quantités et la ville de livraison souhaités.',
      ),
    }),
    seo: seo(
      'Surgelés pour professionnels en Tunisie · LaBaya',
      'Au buffet, à la carte ou en rayon : des frites, des fruits et des légumes surgelés adaptés à votre métier. Demandez votre devis.',
      'professionnels',
    ),
  },
})
