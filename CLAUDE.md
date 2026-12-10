@AGENTS.md

# Règles de travail — Labaya Distribution

## Skills de design : toujours actives

Pour toute création ou modification d'interface (site public ou back-office) :

1. **Avant d'écrire du code**, charger ces skills :
   - `impeccable:impeccable` (direction et qualité visuelle)
   - `ui-ux-pro-max` (règles UI/UX, accessibilité, mise en page)
   - Emil Kowalski : `emil-design-eng`, plus `review-animations` dès qu'il y a du mouvement
   - `apple-design` (hiérarchie, typographie, retours au toucher, mouvement fluide, accessibilité)
2. **Après chaque création ou modification**, lancer des agents de vérification en parallèle,
   chacun avec une seule skill, sur les fichiers modifiés :
   - agent **Impeccable** : `impeccable:impeccable-finish-reviewer` (et `impeccable:impeccable-motion-reviewer`
     s'il y a du mouvement)
   - agent **ui-ux-pro-max** : revue UI/UX et accessibilité (contraste, tailles, cibles tactiles, RTL)
   - agent **Emil Kowalski** : revue `emil-design-eng` + `review-animations`
   - agent **Apple design** : revue `apple-design` (typographie, contraste, retours, mouvement, réglages
     d'accessibilité : mouvement réduit, contraste renforcé)
3. Corriger ce que les agents relèvent, puis seulement ensuite faire le commit et la PR.
   Résumer dans la PR ce que chaque agent a vérifié.

## Design system

La référence est l'artifact « Labaya — Design System »
(https://claude.ai/artifact/UcyrzQ8Y62kvGtvHtGTGYR) : couleurs, Inter (latin) + Cairo (arabe),
échelle typographique, espacements base 8, rayons 4/8/16, composants. Les éléments marqués [P]
sont des propositions non validées par le client.

## Git

Branche officielle du site public (front-end) : `claude/amazing-curie-y142bj`.
Tout le travail front-end s'y fait, étape après étape (un commit par étape), avec une seule PR
ouverte vers `main` ([PR #24](https://github.com/Mahdux/labaya-distribution/pull/24)) ; le client fusionne
lui-même. Jamais de force-push.
