import { definirPage, liste, riche, section, seo, texte, titre } from '../champs'

export const contact = definirPage({
  slug: 'page-contact',
  label: 'Contact',
  chemin: '/contact',
  sections: {
    intro: section(
      'Introduction',
      {
        label: texte('Petit texte', 'Contact'),
        titre: titre('Un échange, *en direct*'),
        texte: texte(
          'Texte',
          'Une question sur nos gammes, un devis ou un point de vente à trouver : appelez-nous, écrivez-nous ou passez à l’entrepôt, notre équipe vous répond.',
        ),
        noteWhatsapp: texte('Note sous WhatsApp', 'Écrivez-nous, nous vous répondons.'),
        noteItineraire: texte('Note sous l’adresse', 'Obtenir l’itinéraire'),
      },
      'Le téléphone, WhatsApp, l’e-mail, l’adresse, les horaires et la carte se modifient dans Réglages du site.',
    ),
    formulaire: section('Formulaire', {
      label: texte('Petit texte', 'Votre message'),
      titre: titre('Écrivez-nous *en quelques lignes.*'),
      texte: texte('Texte', 'Précisez votre demande : nous vous répondons par e-mail.'),
    }),
    faq: section('Questions fréquentes', {
      label: texte('Petit texte', 'FAQ'),
      titre: titre('Questions *fréquentes*'),
      liste: liste(
        'Questions',
        ['question', 'questions'],
        { question: texte('Question', '', { max: 160 }), reponse: riche('Réponse', '') },
        [
          {
            question: 'LaBaya Distribution livre-t-elle dans ma ville ?',
            reponse:
              'LaBaya livre en Tunisie avec ses propres camions réfrigérés. Indiquez votre ville et vos produits dans [votre demande](/contact?demande=devis#formulaire) : nous vous confirmons la livraison et ses modalités.',
          },
          {
            question: 'Où acheter les produits The Nile en Tunisie ?',
            reponse:
              'Dans le rayon surgelés de Carrefour, Géant, MG et Cash & Carry. Tapez votre ville dans [la recherche de magasins](/particuliers#recherche-magasin) pour trouver le plus proche.',
          },
          {
            question: 'Comment obtenir un devis professionnel ?',
            reponse:
              'Remplissez [votre demande de devis](/contact?demande=devis#formulaire) avec votre établissement, les produits et les quantités. Notre équipe vous répond par e-mail ou par téléphone. Découvrez aussi [l’espace professionnel](/professionnels).',
          },
          {
            question: 'Comment LaBaya maintient-elle la chaîne du froid ?',
            reponse:
              'Nos produits restent à −18 °C du stockage à la livraison, grâce à nos installations frigorifiques et à notre flotte de camions réfrigérés.',
          },
        ],
      ),
    }),
    seo: seo(
      'Contact et demande de devis · LaBaya Distribution',
      'Une question sur nos gammes, un devis ou un point de vente à trouver : contactez l’équipe LaBaya Distribution.',
      'contact',
    ),
  },
})
