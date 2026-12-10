---
version: 1
slug: "src-app-frontend-locale-page-tsx"
primary_target: "src/app/(frontend)/[locale]/page.tsx"
related_targets: []
---

# Accueil (/[locale])

Mode : Persuade. Public : professionnels et particuliers à égalité. Actions : « Demander un devis » (pro), « Voir les produits » / recettes (particulier). Preuve disponible : chaîne du froid -18 °C ; zone de livraison et chiffres à fournir (emplacements visibles). Pas de photos réelles : emplacements de photo propres. Build code-led (pas de génération d'image).

## Direction contract

seed: none (roll dégradé, pas de réseau ; référence locale 561ba1bcbad3fca5) (degraded roll, no challengers)

THESIS : la page d'accueil est le trajet du produit, récolte → surgélation à -18 °C → cuisine. Elle refuse le héros « titre + sous-titre + bouton » au-dessus d'une rangée de cartes.

OWN-WORLD : un grand champ vert #123D32 porte le trajet ; trois étapes reliées par une ligne beige continue, chiffres d'étape et pictogrammes au trait 1,75 px ; texte blanc et beige sur vert, ivoire #F9F6F0 et cartes blanches rayon 16 ensuite. Inter en titres serrés, Cairo pour l'arabe.

STORY : le visiteur comprend en un écran ce que fait LaBaya (fruits et légumes surgelés, qualité gardée par le froid) et choisit sa porte : professionnel ou particulier.

MEMORABLE MOMENT : la ligne beige qui court d'une étape à l'autre et aboutit aux deux portes d'entrée égales.

PROOF : -18 °C affiché comme fait ; gamme réelle depuis Payload ; recettes réelles ; emplacements « à fournir » pour zone et chiffres.

AVOID : faux chiffres, fausses photos, témoignages inventés, cartes identiques en rangée comme seule structure, crème + serif, dégradés décoratifs.

## Adaptations décidées par le client

- 10 décembre 2026 : la section « trajet » (Récolte → Surgélation à -18 °C → Votre cuisine) est masquée à la demande du client (`SHOW_JOURNEY = false` dans la page) ; elle est remplacée, juste après le héros, par la section « Pourquoi choisir LaBaya ? » (maquette fournie par le client : titre et introduction à gauche, trois points à filets à droite).
