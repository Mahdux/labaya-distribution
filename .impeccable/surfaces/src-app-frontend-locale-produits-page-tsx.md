---
version: 1
slug: "src-app-frontend-locale-produits-page-tsx"
primary_target: "src/app/(frontend)/[locale]/produits/page.tsx"
related_targets:
  - "src/app/(frontend)/[locale]/categories/[slug]/page.tsx"
  - "src/components/catalog/ProductCard.tsx"
  - "src/components/catalog/CategoryNav.tsx"
  - "src/components/catalog/QuoteBand.tsx"
---

# Catalogue : Produits (/[locale]/produits) et catégories (/[locale]/categories/[slug])

Mode : Operate (parcourir la gamme). Précision et retenue ; le monde de l'accueil est repris
sans ses effets (pas de ligne animée, pas d'entrée en cascade). Build code-led.

## Décisions

- Catégories = vrais liens (une page par catégorie, indexable), pas des filtres ; page courante
  marquée par aria-current, nombre de produits sur chaque puce (unité lue par les lecteurs d'écran).
- /produits : produits groupés par catégorie, le titre de section est le lien vers la catégorie.
- Carte produit : photo, nom (seul texte du lien, étendu à toute la carte), phrase courte,
  conditionnements. Deux colonnes dès le téléphone (phrase courte masquée sous 640 px).
- Fin de page : bandeau vert « Vous achetez pour un établissement ? » vers le devis (porte pro),
  raccordé au pied de page.
- En-tête (tablette et bureau) : barre verte, logo blanc, Produits / Recettes / À propos / Contact
  au centre, « Espace pro » en beige et langue à droite (maquette du client, décembre 2026).

## À éviter

Photos ou valeurs inventées, filtres qui masquent la gamme, animations d'entrée sur une page
visitée souvent, traits gris génériques entre sections.
