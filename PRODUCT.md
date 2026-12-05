# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Deux publics servis à égalité (confirmé le 5 décembre 2026) :

- **Professionnels** : restaurants, hôtels, traiteurs, commerces de Tunisie. Ils cherchent une gamme fiable, des conditionnements adaptés et un interlocuteur ; leur action est « Demander un devis » ou une demande de partenariat.
- **Particuliers** : foyers qui veulent gagner du temps en cuisine. Ils découvrent les produits et les recettes.

Le site est bilingue français / arabe (arabe en droite à gauche), consulté d'abord sur téléphone.

## Product Purpose

Site vitrine de LaBaya Distribution, distributeur de fruits et légumes surgelés : présenter la gamme, inspirer avec des recettes, et transformer les visiteurs professionnels en demandes de devis ou de partenariat. Pas de paiement en ligne. Le succès : des demandes de devis qualifiées et des particuliers qui trouvent le produit et la recette qu'ils cherchent.

## Positioning

Un distributeur à l'image sobre et premium, avec une information claire sur chaque produit et un interlocuteur identifié.

## Operating Context

Parcours : consulter un produit, demander un devis, contacter. Les demandes arrivent dans le back-office Payload (statuts, notes internes). Contenu géré par l'équipe dans Payload : produits, catégories, recettes, réglages du site.

## Capabilities and Constraints

- Next.js 16, Payload CMS 3 (SQLite), Tailwind 4, next-intl (fr, ar), hébergement sur un VPS.
- Formulaires : devis (plusieurs produits), partenariat, avec anti-spam Turnstile.
- Navigation retenue : Accueil, Produits, Recettes, Professionnels, À propos, Contact ; sélecteur FR / عربي.

## Brand Commitments

- Nom : « LaBaya » (graphie du logo, retenue le 5 décembre 2026).
- Identité existante à conserver : logos (`public/brand/`) et design system « Labaya — Design System » (https://claude.ai/artifact/UcyrzQ8Y62kvGtvHtGTGYR).
- Ton : sobre et premium ; fiable, clair, soigné, proche. Phrases courtes, faits vérifiables, vouvoiement.
- À ne pas dire sans preuve : « les meilleurs », « livraison garantie en 24 h », « 100 % bio », « sans conservateurs ».

## Evidence on Hand

- Confirmé : chaîne du froid à -18 °C.
- Confirmés comme existants, valeurs **à fournir** : zone de livraison, années d'activité et chiffres clés. Ne jamais inventer ces valeurs : emplacements visibles « à fournir » en attendant.
- Pas encore de photos réelles des produits, de l'entrepôt ni de l'équipe ; pas de témoignages ni de certifications. Ne pas en fabriquer.

## Product Principles

1. Deux portes d'entrée égales : professionnel et particulier.
2. Un fait vérifiable vaut mieux qu'une promesse.
3. Le produit d'abord : photo, nom, conditionnement, action.
4. Le français et l'arabe ont la même qualité de lecture.

## Accessibility & Inclusion

WCAG 2.2 AA : texte 4,5:1, cibles tactiles de 44 px, focus visible, navigation clavier, agrandissement 200 %, « réduire les animations » respecté, mise en page miroir en arabe.
