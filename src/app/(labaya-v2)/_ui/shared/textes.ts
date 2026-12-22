import type { Ui } from '@/v2/ui'

/** Textes que Behaviors écrit lui-même dans la page : seuls ceux-là partent dans le navigateur. */
export const textesInteractions = ({ nav, hero, accueil, recherche, catalogue, produit, recettes, familles, unites }: Ui) => ({
  ouvrir: nav.ouvrir,
  fermer: nav.fermer,
  menu: nav.menu,
  fermerCourt: nav.fermerCourt,
  suspendrePhotos: hero.suspendre,
  relancerPhotos: hero.relancer,
  suspendreSachets: accueil.suspendreSachets,
  relancerSachets: accueil.relancerSachets,
  suspendreLogos: accueil.suspendreLogos,
  relancerLogos: accueil.relancerLogos,
  aucunProduit: catalogue.aucun,
  tousLesProduits: nav.tous,
  photoRang: produit.photoRang,
  recettesCompte: recettes.compte,
  familles,
  recherche,
  produits: unites.produits,
  recettes: unites.recettes,
})
export type TextesInteractions = ReturnType<typeof textesInteractions>
